import { test, expect } from "@playwright/test";

// AC: Selecting a project on the live URL loads only that project's register;
// switching projects clears prior drafts. (FR1, FR4)

test("selecting a project shows only that project's submittal register, and switching clears drafts", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByTestId("submittal-register")).toContainText("Armstrong Ultima");
  await expect(page.getByTestId("submittal-register")).not.toContainText("Ceco Series 300");

  await page.getByTestId("generate-button").click();
  await expect(page.getByTestId("draft-output")).toContainText("SUBMITTAL DRAFT", { timeout: 5000 });

  await page.getByTestId("project-select").selectOption("lakeside-office");

  await expect(page.getByTestId("submittal-register")).toContainText("Ceco Series 300");
  await expect(page.getByTestId("submittal-register")).not.toContainText("Armstrong Ultima");
  await expect(page.getByTestId("draft-output")).not.toContainText("SUBMITTAL DRAFT");
  await expect(page.getByTestId("draft-output")).toContainText("No draft generated yet");
});

test("switching back to a project does not resurrect another project's draft", async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("project-select").selectOption("harbor-logistics");
  await expect(page.getByTestId("submittal-register")).toContainText("Ready-Mix Concrete");

  await page.getByTestId("generate-button").click();
  await expect(page.getByTestId("draft-output")).toContainText("SUBMITTAL DRAFT", { timeout: 5000 });

  await page.getByTestId("project-select").selectOption("riverside-medical");
  await expect(page.getByTestId("draft-output")).toContainText("No draft generated yet");
});
