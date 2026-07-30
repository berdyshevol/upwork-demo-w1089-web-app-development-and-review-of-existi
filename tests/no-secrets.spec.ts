import { test, expect } from "@playwright/test";

// AC: No secrets appear in any client bundle or network request; the app
// never bills the deployer's account — every LLM call is made with a key the
// visitor supplies and stores only in their own browser (BYOK).

test("no hardcoded provider secrets ship in the page, and AI generation is gated until a key is set", async ({
  page,
}) => {
  await page.goto("/");

  const html = await page.content();
  expect(html).not.toMatch(/sk-ant-[a-zA-Z0-9_-]{10,}/);
  expect(html).not.toMatch(/sk-proj-[a-zA-Z0-9_-]{10,}/);
  expect(html).not.toMatch(/AIzaSy[0-9A-Za-z_-]{20,}/);

  await expect(page.getByTestId("byok-hint")).toBeVisible();

  await page.goto("/settings");
  await page.getByTestId("provider-select").selectOption("anthropic");
  await page.getByTestId("api-key-input").fill("sk-ant-fake-test-key-not-real");
  await page.getByTestId("save-byok").click();
  await expect(page.getByTestId("byok-status")).toContainText(/saved/i);

  const stored = await page.evaluate(() => window.localStorage.getItem("byok"));
  expect(stored).toContain("anthropic");

  await page.getByTestId("clear-byok").click();
  const cleared = await page.evaluate(() => window.localStorage.getItem("byok"));
  expect(cleared).toBeNull();
});
