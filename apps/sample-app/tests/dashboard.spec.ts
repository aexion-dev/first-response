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
const reportedErrors = () => rum.filter((e) => e.type === 'error' && e.context?.error_id);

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
  await expect(page.getByRole('region', { name: 'Top product data' }).getByRole('row')).toHaveCount(6);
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
  const failed: string[] = [];
  page.on('response', (r) => {
    if (r.status() === 503) failed.push(new URL(r.url()).pathname);
  });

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
  expect(failed).toEqual(['/api/analytics', '/api/analytics']);

  // RUM sends a batch when it is full, or after about 30 seconds.
  // Exactly two in total: the Top Products request must not add its own error to a full outage.
  await expect.poll(() => reportedErrors().length, { timeout: 45_000 }).toBeGreaterThanOrEqual(2);
  expect(new Set(reportedErrors().map((e) => e.context?.error_id))).toEqual(seen);
  expect(reportedErrors()).toHaveLength(2);
  for (const event of reportedErrors()) {
    expect(event.error).toMatchObject({
      source: 'custom',
      message: 'Analytics API request failed with status 503',
    });
    expect(event.context).toMatchObject({ http_status: 503, endpoint: '/api/analytics' });
  }
});

test('product outage: only that panel fails, the right error is reported, and Try again recovers', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');
  const products = page.getByRole('region', { name: 'Top Products' });
  const productTable = page.getByRole('region', { name: 'Top product data' });
  await expect(productTable).toBeVisible();

  const failure = page.waitForResponse((r) => r.url().includes('/api/top-products') && r.status() === 503);
  await page.getByRole('button', { name: 'Start product outage' }).click();
  const { error } = await (await failure).json();

  await expect(products.getByTestId('error-id')).toHaveText(error.errorId);
  await expect(page.getByRole('heading', { name: 'Daily visitors' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Channel data' })).toBeVisible();
  await expectAccessible(page);

  await expect.poll(() => reportedErrors().length, { timeout: 45_000 }).toBeGreaterThanOrEqual(1);
  expect(reportedErrors()).toHaveLength(1);
  expect(reportedErrors()[0]).toMatchObject({
    error: { source: 'custom', message: 'Top Products API request failed with status 503' },
    context: { error_id: error.errorId, http_status: 503, endpoint: '/api/top-products' },
  });

  // The service recovers without the page knowing, as it would in production.
  await page.request.delete('/api/simulation');
  await products.getByRole('button', { name: 'Try again' }).click();
  await expect(productTable).toBeVisible();
  await expect(page.getByTestId('error-id')).toHaveCount(0);
});

test('a reply the app cannot read is reported with its real status, not as a missing reply', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route('**/api/top-products*', (route) => route.fulfill({ status: 200, body: 'not json' }));
  await page.goto('/');
  const products = page.getByRole('region', { name: 'Top Products' });
  await expect(products.getByTestId('error-id')).toBeVisible();

  await expect.poll(() => reportedErrors().length, { timeout: 45_000 }).toBeGreaterThanOrEqual(1);
  expect(reportedErrors()).toHaveLength(1);
  expect(reportedErrors()[0]).toMatchObject({
    error: { message: 'Top Products API sent a reply that could not be read' },
    context: {
      error_id: await products.getByTestId('error-id').textContent(),
      http_status: 200,
      endpoint: '/api/top-products',
    },
  });
});

test('Top Products load after the main figures, and show their own loading state', async ({ page }) => {
  const order: string[] = [];
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  page.on('response', (r) => {
    const { pathname } = new URL(r.url());
    if (pathname === '/api/analytics') order.push('main loaded');
  });
  await page.route('**/api/top-products*', async (route) => {
    order.push('products requested');
    await held;
    await route.continue();
  });
  await page.goto('/');
  await expect(page.getByText('Loading Top Products')).toBeAttached();
  await expect(page.getByRole('region', { name: 'Channel data' })).toBeVisible();
  expect(order).toEqual(['main loaded', 'products requested']);
  release();
  await expect(page.getByRole('region', { name: 'Top product data' })).toBeVisible();
});

test('Top Products follow the filters and stay within the store totals', async ({ page, request }) => {
  await page.goto('/');
  const firstOrders = page.getByRole('region', { name: 'Top product data' }).locator('tbody td').first();
  const before = await firstOrders.textContent();
  const filtered = page.waitForRequest((r) => r.url().includes('/api/top-products?range=7&region=eu'));
  await page.getByLabel('Period').selectOption('7');
  await page.getByLabel('Region').selectOption('eu');
  await filtered;
  await expect(firstOrders).not.toHaveText(before!);

  for (const region of ['all', 'na', 'eu', 'latam']) {
    for (const range of [7, 30, 90]) {
      const query = `?range=${range}&region=${region}`;
      const { totals } = await (await request.get(`/api/analytics${query}`)).json();
      const list = (await (await request.get(`/api/top-products${query}`)).json()) as { orders: number; revenue: number }[];
      expect(list).toHaveLength(region === 'latam' ? 0 : 5);
      expect(list.reduce((n, p) => n + p.orders, 0)).toBeLessThanOrEqual(totals.orders);
      expect(list.reduce((n, p) => n + p.revenue, 0)).toBeLessThanOrEqual(totals.revenue);
      expect(list.map((p) => p.revenue)).toEqual(list.map((p) => p.revenue).sort((a, b) => b - a));
    }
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
  const products = page.getByRole('region', { name: 'Top product data' });
  await expect(products).toBeVisible();
  expect(await products.evaluate(overflow)).toBe(0);
});

test('rejects unknown values', async ({ request }) => {
  expect((await request.get('/api/analytics?range=9999')).status()).toBe(400);
  expect((await request.get('/api/analytics?region=mars')).status()).toBe(400);
  expect((await request.get('/api/top-products?range=9999')).status()).toBe(400);
  expect((await request.post('/api/simulation', { data: { outage: 'everything' } })).status()).toBe(400);
});
