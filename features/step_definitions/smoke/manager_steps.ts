import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { SaturdayWorld } from '@orieken/saturday-cucumber';
import { BaseSite } from '@orieken/saturday-core';
import { Page } from 'playwright';

class TestSite extends BaseSite {
  constructor(page: Page) {
    super(page, 'https://example.com');
  }

  protected initializePages(): void {}
  protected initializeFlows(): void {}
}

Given('I register a test site', function (this: SaturdayWorld) {
  this.siteManager.register('test', new TestSite(this.page));
});

When('I retrieve the site by name', function (this: SaturdayWorld) {
  const site = this.siteManager.get('test');
  expect(site).toBeDefined();
});

Then('the site should be accessible', function (this: SaturdayWorld) {
  const site = this.siteManager.get('test');
  expect(site).toBeInstanceOf(TestSite);
});

Then('I can use site methods', function (this: SaturdayWorld) {
  // Just checking we can access the manager
  expect(this.siteManager.count()).toBe(1);
});

Given('I have the main tab', function (this: SaturdayWorld) {
  expect(this.tabManager.count()).toBe(1);
  expect(this.tabManager.getActiveName()).toBe('main');
});

When('I open a new tab', async function (this: SaturdayWorld) {
  await this.tabManager.openInNewTab('second', 'about:blank');
});

Then('I should have {int} tabs', function (this: SaturdayWorld, count: number) {
  expect(this.tabManager.count()).toBe(count);
});

Then('I can switch between tabs', async function (this: SaturdayWorld) {
  this.tabManager.setActive('main');
  expect(this.tabManager.getActiveName()).toBe('main');
  
  this.tabManager.setActive('second');
  expect(this.tabManager.getActiveName()).toBe('second');
});
