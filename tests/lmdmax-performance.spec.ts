import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

const EMAIL = process.env.LMDMAX_EMAIL || '';
const PASSWORD = process.env.LMDMAX_PASSWORD || '';

test.describe('LMDmax Performance � Read-Only Automation Checks', () => {
  test.beforeAll(() => {
    if (!process.env.LMDMAX_URL || !EMAIL || !PASSWORD) {
      throw new Error('Missing LMDMAX_URL, LMDMAX_EMAIL, or LMDMAX_PASSWORD in .env');
    }
  });

  test('Check 1: Successful login and navigation to Daily Highlights', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.goto();
    await loginPage.login(EMAIL, PASSWORD);
    await dashboardPage.verifyDailyHighlightsLoaded();
  });

  test('Check 2: Date-range selection updates applied range and renders data or empty state', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.goto();
    await loginPage.login(EMAIL, PASSWORD);
    await dashboardPage.verifyDailyHighlightsLoaded();

    const targetRange = 'Last 7 Days';
    await dashboardPage.selectDateRangeOption(targetRange);
    await dashboardPage.verifyDateRangeApplied(targetRange);
    await dashboardPage.verifyDataOrEmptyStateRendered();
  });
});
