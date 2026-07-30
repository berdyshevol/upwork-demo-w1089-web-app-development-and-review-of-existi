export interface Project {
  id: string;
  name: string;
  client: string;
}

export interface SpecSection {
  id: string;
  projectId: string;
  code: string;
  title: string;
  text: string;
}

export interface Submittal {
  id: string;
  projectId: string;
  item: string;
  status: string;
}

export interface AuditCheck {
  id: string;
  label: string;
  ref: string;
  status: "pass" | "warn" | "fail";
}

export type LiveProvider = "anthropic" | "openai" | "google";
export type Provider = LiveProvider | "mock";

export interface ByokConfig {
  provider: Provider;
  apiKey: string;
  model: string;
}

export type DraftSource = "live" | "mock" | "fallback";
