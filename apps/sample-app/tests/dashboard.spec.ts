import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';

type RumEvent = {
  type: string;
  error?: { message: string; source: string };
  context?: Record<string, unknown>;
};

/** Stands in for Datadog: records every RUM event and sends nothing out. */
async function captureRum(context: BrowserContext): Promise<RumEvent[]> {
  const events: RumEvent[] = [];
  await context.route(/datadoghq\.com/, async (route) => {
    for (const line of (route.request().postData() ?? '').split('\n')) {
      if (line) events.push(JSON.parse(line));
    }
    await route.fulfill({ status: 202, body: '{}' });
  });
  return events;
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
}

let rum: RumEvent[];
test.beforeEach(async ({ context }) => {
  rum = await captureRum(context);
});

test('shows the data and responds to filters', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Daily visitors' })).toBeVisible();
  await expect(page.locator('.recharts-line-curve')).toBeVisible();

  const visitors = page.locator('dd').first();
  const before = await visitors.textContent();
  await page.getByLabel('Period').selectOption('7');
  await expect(visitors).not.toHaveText(before!);
  await expectAccessible(page);
});

test('shows a loading state', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/analytics*', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/');
  await expect(page.getByText('Loading analytics')).toBeAttached();
  release();
  await expect(page.getByRole('heading', { name: 'Channels' })).toBeVisible();
});

test('shows an empty state', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Region').selectOption('latam');
  await expect(page.getByRole('heading', { name: 'No visits in this region yet' })).toBeVisible();
  await expectAccessible(page);
});

test('outage: the same error ID reaches the API response, the page and RUM, then recovers, twice', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Channels' })).toBeVisible();
  const seen = new Set<string>();

  for (let round = 0; round < 2; round++) {
    const failure = page.waitForResponse((r) => r.url().includes('/api/analytics') && r.status() === 503);
    await page.getByRole('button', { name: 'Start API outage' }).click();
    const { error } = await (await failure).json();

    await expect(page.getByRole('alert').getByTestId('error-id')).toHaveText(error.errorId);
    seen.add(error.errorId);
    await expectAccessible(page);

    await page.getByRole('button', { name: 'Restore the API' }).click();
    await expect(page.getByRole('heading', { name: 'Channels' })).toBeVisible();
    await expect(page.getByTestId('error-id')).toHaveCount(0);
  }

  expect(seen.size).toBe(2);

  // RUM sends a batch when it is full, or after about 30 seconds.
  const sent = () => rum.filter((e) => e.type === 'error' && seen.has(String(e.context?.error_id)));
  await expect.poll(sent, { timeout: 45_000 }).toHaveLength(2);
  for (const event of sent()) {
    expect(event.error).toMatchObject({
      source: 'custom',
      message: 'Analytics API request failed with status 503',
    });
    expect(event.context).toMatchObject({ http_status: 503, endpoint: '/api/analytics' });
  }
});

test('outage survives a reload and does not affect other visitors', async ({ page, browser, baseURL }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start API outage' }).click();
  await expect(page.getByTestId('error-id')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('error-id')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Restore the API' })).toBeVisible();

  const other = await browser.newContext({ baseURL });
  await captureRum(other);
  const otherPage = await other.newPage();
  await otherPage.goto('/');
  await expect(otherPage.getByRole('heading', { name: 'Channels' })).toBeVisible();
  await other.close();
});

test('fits a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const table = page.getByRole('region', { name: 'Channel data' });
  await expect(table).toBeVisible();
  const overflow = (el: Element) => el.scrollWidth - el.clientWidth;
  expect(await page.locator('html').evaluate(overflow)).toBe(0);
  expect(await table.evaluate(overflow)).toBe(0);
});

test('rejects unknown filter values', async ({ request }) => {
  expect((await request.get('/api/analytics?range=9999')).status()).toBe(400);
  expect((await request.get('/api/analytics?region=mars')).status()).toBe(400);
});
