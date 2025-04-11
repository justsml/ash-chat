import { Page, expect } from '@playwright/test';

export class ProvidersPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto('/settings/providers');
  }

  async createProvider(name: string, type: string, apiKey: string) {
    await this.page.click('text=Add Provider');
    await this.page.fill('[placeholder="Provider Name"]', name);
    await this.page.selectOption('select[name="type"]', type);
    await this.page.fill('[placeholder="API Key"]', apiKey);
    await this.page.click('text=Save');
    // Wait for the success toast
    await expect(this.page.getByText('Provider created')).toBeVisible();
  }

  async editProvider(name: string, newName: string, newApiKey: string) {
    await this.page.click(`tr:has-text("${name}") button:has-text("Edit")`);
    if (newName) {
      await this.page.fill('[placeholder="Provider Name"]', newName);
    }
    if (newApiKey) {
      await this.page.fill('[placeholder="API Key"]', newApiKey);
    }
    await this.page.click('text=Save');
    await expect(this.page.getByText('Provider updated')).toBeVisible();
  }

  async cloneProvider(name: string, newName: string) {
    await this.page.click(`tr:has-text("${name}") button:has-text("Clone")`);
    await this.page.fill('[placeholder="Provider Name"]', newName);
    await this.page.click('text=Save');
    await expect(this.page.getByText('Provider cloned')).toBeVisible();
  }

  async deleteProvider(name: string) {
    await this.page.click(`tr:has-text("${name}") button:has-text("Delete")`);
    await this.page.click('text=Confirm');
    await expect(this.page.getByText('Provider deleted')).toBeVisible();
  }

  async getProviderRow(name: string) {
    return this.page.locator(`tr:has-text("${name}")`);
  }

  async expectProviderExists(name: string) {
    await expect(await this.getProviderRow(name)).toBeVisible();
  }

  async expectProviderNotExists(name: string) {
    await expect(await this.getProviderRow(name)).not.toBeVisible();
  }
}