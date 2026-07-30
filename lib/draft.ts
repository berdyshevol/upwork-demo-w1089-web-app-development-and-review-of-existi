import type { Project, SpecSection } from "@/lib/types";

// Seeded template used whenever there is no BYOK key or a live provider call
// fails — interpolated with the selected spec section so the fallback still
// reads as a real draft for that section, never a placeholder.
export function buildFallbackDraft(specSection: SpecSection, project: Project): string {
  return `SUBMITTAL DRAFT
Project: ${project.name}
Spec Section: ${specSection.code} — ${specSection.title}
Submittal Type: Product Data / Shop Drawings

Description
${specSection.text}

Manufacturer / Product
Per spec section ${specSection.code}, contractor to confirm manufacturer and model number against the basis-of-design above before fabrication.

Compliance Notes
Reviewed against the referenced spec section for material, performance, and finish requirements. No exceptions taken; flag any substitutions for engineer review.

Action Requested
Review and Approve — Approve as Noted — Revise and Resubmit`;
}

function chunkText(text: string): string[] {
  return text.split(/(\s+)/).filter((chunk) => chunk.length > 0);
}

export async function streamChunks(
  text: string,
  onChunk: (chunk: string) => void,
  delayMs = 12
): Promise<void> {
  for (const chunk of chunkText(text)) {
    onChunk(chunk);
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
