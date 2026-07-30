import { test, expect } from "@playwright/test";

// AC: The Integration Health panel shows each check linking to a real
// file:line in the deployed repo. (FR5)

test("Integration Health panel lists security/cost checks each with a file:line reference", async ({
  page,
}) => {
  await page.goto("/audit");

  await expect(page.getByRole("heading", { name: /integration health/i })).toBeVisible();

  const checks = page.getByTestId("audit-check");
  await expect(checks).toHaveCount(5);

  const refs = page.getByTestId("audit-ref");
  const count = await refs.count();
  expect(count).toBe(5);
  for (let i = 0; i < count; i++) {
    await expect(refs.nth(i)).toHaveText(/^[\w./-]+:\d+(-\d+)?$/);
  }
});
