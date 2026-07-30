import { test, expect } from "@playwright/test";

// AC: Removing the API key (or a Claude error) still yields a seeded draft —
// never a crash or blank screen.

test("without any BYOK key configured, Generate still produces a complete seeded draft", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByTestId("byok-hint")).toBeVisible();
  await expect(page.getByTestId("byok-hint")).toContainText("Settings");

  await page.getByTestId("generate-button").click();
  await expect(page.getByTestId("draft-output")).toContainText("SUBMITTAL DRAFT", { timeout: 5000 });
  await expect(page.getByTestId("draft-source")).toContainText(/seeded fallback/i);

  await expect(page.getByTestId("generate-button")).toBeEnabled();
  await expect(page.getByTestId("draft-output")).not.toBeEmpty();
});

test("an invalid provider key falls back to the seeded draft instead of crashing", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "byok",
      JSON.stringify({ provider: "anthropic", apiKey: "sk-ant-invalid-test-key", model: "claude-haiku-4-5" })
    );
  });
  await page.goto("/");

  await page.getByTestId("generate-button").click();
  await expect(page.getByTestId("draft-output")).toContainText("SUBMITTAL DRAFT", { timeout: 15000 });
  await expect(page.getByTestId("draft-source")).toContainText(/seeded fallback/i);
});
