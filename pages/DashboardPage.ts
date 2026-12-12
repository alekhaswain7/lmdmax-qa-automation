import { Page, Locator, expect } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly dailyHighlightsTab: Locator;
  readonly dateRangeTrigger: Locator;
  readonly metricValues: Locator;
  readonly emptyStateBanner: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dailyHighlightsTab = page
      .getByRole('tab', { name: /daily highlights/i })
      .or(page.getByText(/daily highlights/i));

    this.dateRangeTrigger = page
      .locator('button:not(.MuiIconButton-root)')
      .filter({ hasText: /today|yesterday|last|week|month|date|202\d/i })
      .or(page.locator('.MuiSelect-select').filter({ hasText: /today|yesterday|last|week|month|date|202\d/i }))
      .or(page.locator('input:not([placeholder*="Driver" i])[placeholder*="date" i], input[type="date"]'));

    this.metricValues = page.locator('[data-testid*="metric"], .metric-value, [class*="score"], .MuiCard-root');
    this.emptyStateBanner = page.getByText(/no data|unavailable|no records|nothing to display/i);
  }

  async verifyDailyHighlightsLoaded() {
    await expect(this.dailyHighlightsTab.first()).toBeVisible({ timeout: 20000 });
  }

  async getCurrentDateRangeText(): Promise<string> {
    return ((await this.dateRangeTrigger.first().textContent()) || '').trim();
  }

  async selectDateRangeOption(optionLabel: string) {
    await this.dateRangeTrigger.first().click();
    const option = this.page
      .getByRole('option', { name: new RegExp(optionLabel, 'i') })
      .or(this.page.getByRole('menuitem', { name: new RegExp(optionLabel, 'i') }))
      .or(this.page.getByText(new RegExp(optionLabel, 'i')));
    await option.first().click();
  }

  async verifyDateRangeApplied(expectedLabel: string, previousText?: string) {
    const trigger = this.dateRangeTrigger.first();
    // Matches preset label (e.g. "Last 7 Days") OR formatted date range (e.g. "Dec 07, 2026 - Dec 13, 2026")
    await expect(trigger).toContainText(
      new RegExp(`(${expectedLabel}|[A-Za-z]{3}\\s+\\d{1,2},\\s+\\d{4}|\\d{1,4}[/-]\\d{1,2}[/-]\\d{1,4})`, 'i')
    );

    if (previousText) {
      await expect(trigger).not.toHaveText(previousText);
    }
  }

  async verifyDataOrEmptyStateRendered() {
    await expect(
      this.metricValues.first().or(this.emptyStateBanner.first())
    ).toBeVisible({ timeout: 10000 });
  }
}