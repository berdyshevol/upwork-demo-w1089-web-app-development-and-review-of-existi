import { streamText } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { ByokConfig, DraftSource, Project, SpecSection } from "@/lib/types";
import { buildFallbackDraft, streamChunks } from "@/lib/draft";

const LIVE_ATTEMPT_TIMEOUT_MS = 8000;
const MAX_RETRIES = 2;

// Resolves the visitor's BYOK config to a live model instance. The API key
// travels straight from the Settings form (in-memory/localStorage) to the
// provider's own SDK — it is never sent to our server.
function resolveModel(byok: ByokConfig) {
  switch (byok.provider) {
    case "anthropic":
      return createAnthropic({
        apiKey: byok.apiKey,
        headers: { "anthropic-dangerous-direct-browser-access": "true" },
      })(byok.model);
    case "openai":
      return createOpenAI({ apiKey: byok.apiKey })(byok.model);
    case "google":
      return createGoogleGenerativeAI({ apiKey: byok.apiKey })(byok.model);
    default:
      throw new Error("resolveModel called with a non-live provider");
  }
}

function buildPrompt(specSection: SpecSection, project: Project): string {
  return `You are a construction project manager's assistant. Draft a structured construction submittal for the "${project.name}" project based on the spec section below. Start the draft with the line "SUBMITTAL DRAFT" and include Project, Spec Section, Submittal Type, Description, Manufacturer / Product, Compliance Notes, and Action Requested. Keep it concise and professional.

Spec Section ${specSection.code} — ${specSection.title}
${specSection.text}`;
}

function statusOf(error: unknown): number | undefined {
  if (error && typeof error === "object") {
    const withStatus = error as { statusCode?: number; status?: number };
    return withStatus.statusCode ?? withStatus.status;
  }
  return undefined;
}

export interface GenerateResult {
  source: DraftSource;
  text: string;
}

export interface GenerateArgs {
  byok: ByokConfig | null;
  specSection: SpecSection;
  project: Project;
  onChunk: (chunk: string) => void;
  onPhaseStart?: (source: DraftSource) => void;
}

// Drives the whole "Generate Submittal" flow: no key -> seeded draft, mock
// key -> canned draft (used by tests), live key -> streamed model output that
// retries once on HTTP 429 with backoff before falling back to the seeded
// draft so the UI never shows a crash or a blank screen.
export async function generateSubmittal({
  byok,
  specSection,
  project,
  onChunk,
  onPhaseStart,
}: GenerateArgs): Promise<GenerateResult> {
  if (!byok) {
    onPhaseStart?.("fallback");
    const text = buildFallbackDraft(specSection, project);
    await streamChunks(text, onChunk);
    return { source: "fallback", text };
  }

  if (byok.provider === "mock") {
    onPhaseStart?.("mock");
    const text = buildFallbackDraft(specSection, project);
    await streamChunks(text, onChunk, 8);
    return { source: "mock", text };
  }

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    onPhaseStart?.("live");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LIVE_ATTEMPT_TIMEOUT_MS);
    try {
      const model = resolveModel(byok);
      let streamError: unknown = null;
      const result = streamText({
        model,
        prompt: buildPrompt(specSection, project),
        abortSignal: controller.signal,
        // streamText never throws for a failed request — it emits an error
        // part on the stream instead, so the failure has to be captured here.
        onError: ({ error }) => {
          streamError = error;
        },
      });
      let full = "";
      for await (const chunk of result.textStream) {
        full += chunk;
        onChunk(chunk);
      }
      if (streamError) throw streamError;
      if (!full) throw new Error("Live provider returned no output");
      clearTimeout(timeout);
      return { source: "live", text: full };
    } catch (error) {
      clearTimeout(timeout);
      const status = statusOf(error);
      if (status === 429 && attempt < MAX_RETRIES) {
        await new Promise((resolve) => setTimeout(resolve, 2 ** attempt * 500));
        continue;
      }
      break;
    }
  }

  onPhaseStart?.("fallback");
  const text = buildFallbackDraft(specSection, project);
  await streamChunks(text, onChunk);
  return { source: "fallback", text };
}
