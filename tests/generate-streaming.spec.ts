import { test, expect } from "@playwright/test";

// AC: Clicking Generate streams a structured submittal draft in under ~2s to
// first token. (FR2, FR3) — exercised with a BYOK "mock" provider so the test
// never needs a real API key (see hard constraint on stubbing the LLM).

test("Generate streams a structured draft token-by-token once a provider key is configured", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "byok",
      JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" })
    );
  });
  await page.goto("/");

  await expect(page.getByTestId("byok-hint")).toHaveCount(0);

  await page.getByTestId("generate-button").click();
  await expect(page.getByTestId("draft-output")).toContainText("SUBMITTAL", { timeout: 2000 });
  await expect(page.getByTestId("draft-source")).toContainText(/mock/i);

  await expect(page.getByTestId("draft-output")).toContainText("Acoustical Ceilings", { timeout: 5000 });
});
