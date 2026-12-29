import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function expectGoodPage(page: Page) {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    const overflow = await page.evaluate(() => document.body.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
}

const next = (page: Page) => page.getByRole('button', { name: 'Continue' }).click();

/** The cause and first action for each scenario. */
const RIGHT_ANSWERS = [
    ['The analytics service is down', 'Escalate to the Back-end Team'],
    ['The Top Products fix also changed', 'Undo the release'],
    ['The Top Products service is down', 'say only Top Products is affected'],
];

const versions = [
    { name: 'light', colorScheme: 'light', width: 1100 },
    { name: 'dark', colorScheme: 'dark', width: 1100 },
    { name: 'phone', colorScheme: 'light', width: 375 },
] as const;

for (const { name, colorScheme, width } of versions) {
    test.describe(name, () => {
        test.use({ colorScheme, viewport: { width, height: 800 } });

        test('introduces the feature, then opens First Response', async ({ page }) => {
            await page.goto('/');
            const store = page.getByRole('region', { name: 'Store analytics' });
            const topProducts = page.getByRole('region', { name: 'Top Products', exact: true });
            await expect(
                page.getByRole('heading', { name: 'You ship a feature. Then it breaks.' }),
            ).toBeVisible();
            await expect(store.locator('.recharts-line-curve')).toBeVisible();
            await expect(topProducts).toHaveCount(0);
            const visitors = store.locator('dd').first();
            const before = await visitors.textContent();
            await store.getByLabel('Period').selectOption('7');
            await expect(visitors).not.toHaveText(before!);
            await expectGoodPage(page);

            await page.getByRole('button', { name: 'Build the feature' }).click();
            await expect(page.getByRole('heading', { name: 'Ask AI to build it' })).toBeFocused();
            await expectGoodPage(page);
            await page.getByRole('button', { name: 'Send' }).click();
            await expect(page.getByLabel('Build progress').getByRole('listitem')).toHaveCount(4);
            // The story moves on by itself.
            await expect(page.getByRole('heading', { name: 'Ready to ship?' })).toBeFocused();
            if (width > 960) await expect(topProducts).toBeInViewport({ ratio: 0.9 });
            const row = topProducts.getByRole('row', { name: /Water bottle/ });
            const orders = await row.textContent();
            await store.getByLabel('Region').selectOption('eu');
            await expect(row).not.toHaveText(orders!);
            await expectGoodPage(page);

            await expect(page.getByText('14 files changed')).toBeVisible();
            await expectGoodPage(page);
            await page.getByRole('button', { name: 'Start First Response' }).click();
            await expect(page.getByRole('heading', { name: 'Changed files' })).toBeVisible();
            await expect(store).toBeHidden();
        });

        test('runs all four steps on its own, with saved data', async ({ page, baseURL }) => {
            const outside: string[] = [];
            const problems: string[] = [];
            page.on('request', (request) => {
                const url = request.url();
                if (!url.startsWith(baseURL!) && !url.startsWith('data:')) outside.push(url);
            });
            page.on('console', (message) => {
                if (message.type() === 'error') problems.push(message.text());
            });
            page.on('pageerror', (error) => problems.push(error.message));

            await page.goto('/');
            await page.getByRole('button', { name: 'Build the feature' }).click();
            await page.getByRole('button', { name: 'Send' }).click();
            await page.getByRole('button', { name: 'Start First Response' }).click({ timeout: 8000 });
            await expect(page.getByRole('heading', { name: 'Changed files' })).toBeVisible();
            await expect(page.getByRole('button', { name: /Who owns what/ })).toBeDisabled();
            await expect(page.getByText('Captured errors')).toHaveCount(0);
            await expect(page.getByText('Open in GitHub')).toHaveCount(0);
            const files = page.locator('.file');
            await expect(files).toHaveCount(4);
            await page.getByRole('button', { name: 'View all 14 files' }).click();
            await expect(files).toHaveCount(14);
            await page.getByRole('button', { name: 'Show fewer files' }).click();
            await expect(files).toHaveCount(4);
            await expectGoodPage(page);

            await next(page);
            // The analysis has to match the saved pull request, or it says so on the page.
            await expect(page.getByText('Verified in code')).toHaveCount(3);
            await expect(page.getByText(/has changed since this was written/)).toHaveCount(0);
            await page.getByText('Show the code behind this').first().click();
            await expectGoodPage(page);

            await next(page);
            await expect(page.getByText('Experience Engineering').first()).toBeVisible();
            await expectGoodPage(page);

            await next(page);
            for (const [index, [cause, action]] of RIGHT_ANSWERS.entries()) {
                await expect(
                    page.getByRole('heading', { name: `Scenario ${index + 1} of 3` }),
                ).toBeVisible();
                await expect(page.getByRole('button', { name: 'Check answers' })).toBeDisabled();
                await page.getByLabel(cause).check();
                await page.getByLabel(action).check();
                await page.getByRole('button', { name: 'Check answers' }).click();
                const result = page.locator('.result');
                await expect(result).toHaveText('2 of 2 answers right');
                await expect(result).toBeFocused();
                await expectGoodPage(page);
                if (index < 2) await page.getByRole('button', { name: 'Next scenario' }).click();
            }
            await page.getByRole('button', { name: 'Finish' }).click();
            await expect(
                page.getByRole('heading', { name: 'You’re ready for the on-call' }),
            ).toBeVisible();
            await expect(page.getByText('You answered 6 of 6 questions right')).toBeVisible();
            await expect(page.locator('.practiced-right')).toHaveCount(3);
            await expectGoodPage(page);

            expect(outside).toEqual([]);
            expect(problems).toEqual([]);
        });
    });
}

test('shows the finished build at once when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('button', { name: 'Build the feature' }).click();
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByLabel('Build progress').getByRole('listitem')).toHaveCount(4, {
        timeout: 500,
    });
});

test('stops the build when people go back', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Build the feature' }).click();
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByLabel('Build progress').getByRole('listitem').first()).toBeVisible();
    await page.getByRole('button', { name: 'Back' }).click();
    await page.waitForTimeout(6000);
    await page.getByRole('button', { name: 'Build the feature' }).click();
    await expect(page.getByRole('button', { name: 'Send' })).toBeEnabled();
});

test('shows what was missed, goes back, and starts over', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('button', { name: 'Build the feature' }).click();
    await page.getByRole('button', { name: 'Send' }).click();
    await page.getByRole('button', { name: 'Start First Response' }).click();
    for (let step = 0; step < 3; step++) await next(page);

    // Right on the first scenario, wrong on both questions in the others.
    const [first] = RIGHT_ANSWERS;
    for (const index of [0, 1, 2]) {
        if (index === 0) {
            for (const answer of first) await page.getByLabel(answer).check();
        } else {
            for (const question of await page.getByRole('group').all()) {
                await question.getByRole('radio').nth(index === 1 ? 2 : 0).check();
            }
        }
        await page.getByRole('button', { name: 'Check answers' }).click();
        await page.getByRole('button', { name: /Next scenario|Finish/ }).click();
    }

    const title = page.getByRole('heading', { name: 'Good practice for the real thing' });
    await expect(title).toBeVisible();
    await expect(page.getByText('You answered 2 of 6 questions right')).toBeVisible();
    await expect(page.locator('.practiced-right')).toHaveCount(1);
    await expect(page.locator('.practiced-missed')).toHaveCount(2);
    await expectGoodPage(page);

    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.getByRole('heading', { name: 'Scenario 3 of 3' })).toBeVisible();
    await expect(page.getByText('0 of 2 answers right')).toBeVisible();
    await page.getByRole('button', { name: 'Finish' }).click();

    await page.getByRole('button', { name: 'Start over' }).click();
    await expect(
        page.getByRole('heading', { name: 'You ship a feature. Then it breaks.' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Build the feature' }).click();
    await page.getByRole('button', { name: 'Send' }).click();
    await page.getByRole('button', { name: 'Start First Response' }).click();
    await expect(page.getByRole('heading', { name: 'Changed files' })).toBeVisible();
    await expect(page.getByRole('button', { name: /What could go wrong/ })).toBeDisabled();
});

test('has an image for shared links', async ({ page, request }) => {
    await page.goto('/');
    const address = await page.locator('meta[property="og:image"]').getAttribute('content');
    const image = await request.get(new URL(address!).pathname);
    expect(image.headers()['content-type']).toBe('image/png');
});
