import projectsJson from "@/data/projects.json";
import specSectionsJson from "@/data/specSections.json";
import submittalsJson from "@/data/submittals.json";
import auditChecksJson from "@/data/auditChecks.json";
import type { AuditCheck, Project, SpecSection, Submittal } from "@/lib/types";

export const projects: Project[] = projectsJson;
export const specSections: SpecSection[] = specSectionsJson;
export const submittals: Submittal[] = submittalsJson;
export const auditChecks: AuditCheck[] = auditChecksJson as AuditCheck[];

export function getSpecSectionsForProject(projectId: string): SpecSection[] {
  return specSections.filter((section) => section.projectId === projectId);
}

export function getSubmittalsForProject(projectId: string): Submittal[] {
  return submittals.filter((submittal) => submittal.projectId === projectId);
}

export function getProject(projectId: string): Project | undefined {
  return projects.find((project) => project.id === projectId);
}
