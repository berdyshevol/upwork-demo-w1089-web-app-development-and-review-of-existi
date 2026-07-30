"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label, Select } from "@/components/ui/select";
import { loadByok } from "@/lib/byok";
import { generateSubmittal } from "@/lib/llm";
import type { ByokConfig, DraftSource, Project, SpecSection, Submittal } from "@/lib/types";

const STATUS_VARIANT: Record<string, "success" | "warning" | "muted"> = {
  Approved: "success",
  "Pending Review": "muted",
  "Revise & Resubmit": "warning",
};

const SOURCE_LABEL: Record<DraftSource, string> = {
  live: "Live — provider",
  mock: "Mock provider",
  fallback: "Seeded fallback",
};

interface DashboardProps {
  projects: Project[];
  specSections: SpecSection[];
  submittals: Submittal[];
}

export function Dashboard({ projects, specSections, submittals }: DashboardProps) {
  const [projectId, setProjectId] = useState(projects[0].id);
  const projectSections = useMemo(
    () => specSections.filter((section) => section.projectId === projectId),
    [specSections, projectId]
  );
  const [sectionId, setSectionId] = useState(projectSections[0]?.id ?? "");
  const selectedSection = useMemo(
    () => projectSections.find((section) => section.id === sectionId) ?? projectSections[0],
    [projectSections, sectionId]
  );
  const [specText, setSpecText] = useState(selectedSection?.text ?? "");
  const [draftText, setDraftText] = useState("");
  const [draftSource, setDraftSource] = useState<DraftSource | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [byok, setByok] = useState<ByokConfig | null>(null);
  const generationRef = useRef(0);

  useEffect(() => {
    setByok(loadByok());
  }, []);

  const project = projects.find((candidate) => candidate.id === projectId)!;
  const projectSubmittals = submittals.filter((submittal) => submittal.projectId === projectId);

  function handleProjectChange(nextProjectId: string) {
    generationRef.current += 1;
    const nextSections = specSections.filter((section) => section.projectId === nextProjectId);
    setProjectId(nextProjectId);
    setSectionId(nextSections[0]?.id ?? "");
    setSpecText(nextSections[0]?.text ?? "");
    setDraftText("");
    setDraftSource(null);
    setIsGenerating(false);
  }

  function handleSectionChange(nextSectionId: string) {
    const section = projectSections.find((candidate) => candidate.id === nextSectionId);
    setSectionId(nextSectionId);
    setSpecText(section?.text ?? "");
  }

  async function handleGenerate() {
    if (!selectedSection) return;
    const generationId = ++generationRef.current;
    setIsGenerating(true);
    setDraftSource(null);

    const activeSection: SpecSection = { ...selectedSection, text: specText };

    const result = await generateSubmittal({
      byok,
      specSection: activeSection,
      project,
      onPhaseStart: () => {
        if (generationRef.current !== generationId) return;
        setDraftText("");
      },
      onChunk: (chunk) => {
        if (generationRef.current !== generationId) return;
        setDraftText((prev) => prev + chunk);
      },
    });

    if (generationRef.current === generationId) {
      setDraftSource(result.source);
      setIsGenerating(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Submittal Copilot</h1>
        <p className="text-sm text-muted-foreground">
          Pick a project, draft a submittal from its spec section, and watch the structured draft stream in.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project &amp; Submittal Register</CardTitle>
          <CardDescription>Switching projects scopes the register to that project and clears any draft.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:max-w-sm">
            <Label htmlFor="project-select">Project</Label>
            <Select
              id="project-select"
              data-testid="project-select"
              value={projectId}
              onChange={(event) => handleProjectChange(event.target.value)}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
            <p className="text-xs text-muted-foreground">{project.client}</p>
          </div>

          <div data-testid="submittal-register" className="divide-y divide-border rounded-md border border-border">
            {projectSubmittals.map((submittal) => (
              <div
                key={submittal.id}
                data-testid="submittal-row"
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <span>{submittal.item}</span>
                <Badge variant={STATUS_VARIANT[submittal.status] ?? "muted"}>{submittal.status}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generate Submittal</CardTitle>
          <CardDescription>Select a spec section (or paste your own) and draft a structured submittal.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {!byok && (
            <p data-testid="byok-hint" className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
              Choose a provider and paste your API key in{" "}
              <a href="/settings" className="font-medium underline">
                Settings
              </a>{" "}
              to enable live AI. Generate will use a seeded draft until then.
            </p>
          )}

          <div className="flex flex-col gap-2 sm:max-w-sm">
            <Label htmlFor="spec-select">Spec Section</Label>
            <Select
              id="spec-select"
              data-testid="spec-select"
              value={sectionId}
              onChange={(event) => handleSectionChange(event.target.value)}
            >
              {projectSections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.code} — {section.title}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="spec-text">Spec Section Text</Label>
            <textarea
              id="spec-text"
              data-testid="spec-text"
              value={specText}
              onChange={(event) => setSpecText(event.target.value)}
              rows={5}
              className="rounded-md border border-border bg-background p-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            />
          </div>

          <div>
            <Button data-testid="generate-button" onClick={handleGenerate} disabled={isGenerating || !selectedSection}>
              {isGenerating ? "Generating…" : "Generate Submittal"}
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Draft</Label>
              {draftSource && (
                <Badge data-testid="draft-source" variant={draftSource === "live" ? "success" : "muted"}>
                  {SOURCE_LABEL[draftSource]}
                </Badge>
              )}
            </div>
            <pre
              data-testid="draft-output"
              className="min-h-[160px] whitespace-pre-wrap rounded-md border border-border bg-muted/40 p-4 font-mono text-xs leading-relaxed"
            >
              {draftText || "No draft generated yet. Pick a spec section and click Generate."}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
