import { expect, test } from "@playwright/test";
import { ProvidersPage } from "./pages/providers";

// Use authentication from auth.setup.ts
test.use({ storageState: "playwright/.auth/session.json" });

test.describe("AI Provider Configuration", () => {
  let providersPage: ProvidersPage;

  test.beforeEach(async ({ page }) => {
    providersPage = new ProvidersPage(page);
    await providersPage.goto();
    // Verify we're on the providers page
    await expect(
      page.getByRole("heading", { name: "AI Providers" })
    ).toBeVisible();
  });

  test("create a new provider", async ({ page }) => {
    const name = "Test OpenAI";
    const type = "openai";
    const apiKey = "sk-test-key";

    // Verify initial state
    await expect(
      page.getByRole("button", { name: "Add Provider" })
    ).toBeVisible();

    // Create provider
    await providersPage.createProvider(name, type, apiKey);

    // Verify provider was created with correct data
    const providerRow = await providersPage.getProviderRow(name);
    await expect(providerRow).toBeVisible();
    await expect(providerRow).toContainText(type);
    await expect(providerRow).toContainText("●●●●●"); // API key should be masked
  });

  test("edit an existing provider", async () => {
    const originalName = "Edit Test Provider";
    const newName = "Updated Provider";
    const apiKey = "sk-test-key";
    const newApiKey = "sk-new-test-key";

    // Create a provider first
    await providersPage.createProvider(originalName, "openai", apiKey);
    await providersPage.expectProviderExists(originalName);

    // Edit the provider
    await providersPage.editProvider(originalName, newName, newApiKey);
    await providersPage.expectProviderExists(newName);
    await providersPage.expectProviderNotExists(originalName);
  });

  test("clone a provider", async () => {
    const originalName = "Original Provider";
    const clonedName = "Cloned Provider";
    const apiKey = "sk-test-key";

    // Create original provider
    await providersPage.createProvider(originalName, "openai", apiKey);
    await providersPage.expectProviderExists(originalName);

    // Clone the provider
    await providersPage.cloneProvider(originalName, clonedName);
    await providersPage.expectProviderExists(originalName); // Original still exists
    await providersPage.expectProviderExists(clonedName); // Clone exists
  });

  test("delete a provider", async () => {
    const name = "Provider to Delete";
    const apiKey = "sk-test-key";

    // Create a provider first
    await providersPage.createProvider(name, "openai", apiKey);
    await providersPage.expectProviderExists(name);

    // Delete the provider
    await providersPage.deleteProvider(name);
    await providersPage.expectProviderNotExists(name);
  });

  test("handles validation errors", async ({ page }) => {
    // Try to create provider with empty name
    await page.click("text=Add Provider");
    await page.selectOption('select[name="type"]', "openai");
    await page.fill('[placeholder="API Key"]', "sk-test-key");
    await page.click("text=Save");

    // Expect error message
    await expect(page.getByText("Name is required")).toBeVisible();

    // Try to create provider with empty API key
    await page.fill('[placeholder="Provider Name"]', "Test Provider");
    await page.fill('[placeholder="API Key"]', "");
    await page.click("text=Save");

    // Expect error message
    await expect(page.getByText("API Key is required")).toBeVisible();
  });

  test("handles API errors gracefully", async ({ page }) => {
    // Try to create provider with invalid API key format
    await page.click("text=Add Provider");
    await page.fill('[placeholder="Provider Name"]', "Invalid Provider");
    await page.selectOption('select[name="type"]', "openai");
    await page.fill('[placeholder="API Key"]', "invalid-key");
    await page.click("text=Save");

    // Expect error message
    await expect(page.getByText("Invalid API key format")).toBeVisible();
  });
});
