# Submittal Copilot

## Live demo

https://upwork-demo-w1089-web-app-developme.vercel.app


A B2B demo for construction project managers and subcontractors: pick a seeded project, review its submittal register, and draft a structured submittal from a spec section with a streaming LLM call — plus a self-audit panel that shows the security/cost controls around that integration with `file:line` evidence.

## What it demonstrates

- **Project-scoped submittal register** — `/` lets you pick from three seeded construction projects; the register and any generated draft are scoped to the selected project, so switching projects never leaks another project's data.
- **Streaming submittal drafting** — pick or paste a spec section and click "Generate Submittal" to stream a structured draft (Description, Manufacturer/Product, Compliance Notes, Action Requested) token-by-token.
- **BYOK (bring your own key)** — `/settings` lets a visitor choose a provider (Anthropic, OpenAI, or Google), paste their own API key, and pick a model. The key is stored only in the visitor's browser (`localStorage`) and used to call the provider directly via the [Vercel AI SDK](https://sdk.vercel.ai/) — this app never bills anyone's account but the visitor's, and no key is ever sent to this app's server. Without a key, Generate still works instantly using a seeded fallback draft.
- **Resilience** — a live call that hits a rate limit (HTTP 429) retries automatically with backoff; any other failure (bad key, network error) falls back to the seeded draft immediately, so the UI never shows a crash or a blank screen.
- **Self-audit panel** — `/audit` lists the security/cost checks behind the integration (key never leaves the browser, token-by-token streaming, retry-on-429, seeded fallback, per-project isolation), each pointing at the real `file:line` in this repo that enforces it.

## Architecture note (BYOK vs. a shared server key)

Because this is a public demo deployment, the LLM call is intentionally **not** made with a key belonging to the person who built this — that would mean every visitor's usage gets billed to that account. Instead the app follows a BYOK model: the visitor's key lives only in their browser and calls the provider directly. `/api` has no LLM route; `lib/llm.ts` drives the whole generate flow client-side.

## Running locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. The app works fully with no configuration — Generate uses the seeded fallback draft until you add a key in Settings.

To run the Playwright test suite:

```bash
pnpm exec playwright install --with-deps chromium   # once
pnpm test
```
