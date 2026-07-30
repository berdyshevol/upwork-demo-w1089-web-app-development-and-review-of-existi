"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/select";
import { clearByok, loadByok, PROVIDER_LABELS, PROVIDER_MODELS, saveByok } from "@/lib/byok";
import type { LiveProvider } from "@/lib/types";

const PROVIDERS = Object.keys(PROVIDER_MODELS) as LiveProvider[];

export default function SettingsPage() {
  const [provider, setProvider] = useState<LiveProvider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDER_MODELS.anthropic[0]);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const existing = loadByok();
    if (existing && existing.provider !== "mock") {
      setProvider(existing.provider);
      setApiKey(existing.apiKey);
      setModel(existing.model);
      setStatus("Loaded your saved configuration.");
    }
  }, []);

  function handleProviderChange(next: LiveProvider) {
    setProvider(next);
    setModel(PROVIDER_MODELS[next][0]);
  }

  function handleSave() {
    saveByok({ provider, apiKey, model });
    setStatus("Saved. Your key is stored only in this browser's localStorage.");
  }

  function handleClear() {
    clearByok();
    setApiKey("");
    setStatus("Cleared. Live AI generation is disabled until you add a key again.");
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Bring your own key: pick a provider and paste an API key to enable live drafting. Nothing here is
          sent to our server — the key stays in your browser and is used to call the provider directly.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI Provider</CardTitle>
          <CardDescription>Without a key, Generate falls back to a seeded draft — nothing breaks.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:max-w-sm">
            <Label htmlFor="provider-select">Provider</Label>
            <Select
              id="provider-select"
              data-testid="provider-select"
              value={provider}
              onChange={(event) => handleProviderChange(event.target.value as LiveProvider)}
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {PROVIDER_LABELS[p]}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-2 sm:max-w-sm">
            <Label htmlFor="api-key-input">{PROVIDER_LABELS[provider]} API key</Label>
            <input
              id="api-key-input"
              data-testid="api-key-input"
              type="password"
              autoComplete="off"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder={`Paste your ${PROVIDER_LABELS[provider]} API key`}
              className="h-9 rounded-md border border-border bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            />
          </div>

          <div className="flex flex-col gap-2 sm:max-w-sm">
            <Label htmlFor="model-select">Model</Label>
            <Select
              id="model-select"
              data-testid="model-select"
              value={model}
              onChange={(event) => setModel(event.target.value)}
            >
              {PROVIDER_MODELS[provider].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex gap-3">
            <Button data-testid="save-byok" onClick={handleSave} disabled={!apiKey}>
              Save
            </Button>
            <Button data-testid="clear-byok" variant="outline" onClick={handleClear}>
              Clear
            </Button>
          </div>

          {status && (
            <p data-testid="byok-status" className="text-sm text-muted-foreground">
              {status}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
