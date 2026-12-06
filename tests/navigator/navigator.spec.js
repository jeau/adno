// @ts-check
const { test, expect } = require('@playwright/test');
const { BASE_URL, clearProjectsDB, seedProject } = require('../helpers');
const wideFixture = require('./wide.fixture.json');
const tallFixture = require('./tall.fixture.json');
const normalFixture = require('./normal.fixture.json');

const SERVICE = 'http://localhost:1234/nav-limited-iiif/roll';
const ROLL_WIDTH = 300;
const ROLL_HEIGHT = 5160;
const SERVER_LIMIT = 1000;
const IMAGE = Buffer.from(tallFixture.img_url.split(',')[1], 'base64');

const { img_url, ...tallProject } = tallFixture;

const limitedFixture = {
    ...tallProject,
    id: 'nav-limited-test',
    manifest_url: `${SERVICE}/info.json`
};

const limitedInfo = {
    '@context': 'http://iiif.io/api/image/2/context.json',
    '@id': SERVICE,
    protocol: 'http://iiif.io/api/image',
    width: ROLL_WIDTH,
    height: ROLL_HEIGHT,
    tiles: [{ width: 256, height: 256, scaleFactors: [1, 2, 4, 8, 16, 32] }],
    profile: ['http://iiif.io/api/image/2/level1.json']
};

/**
 * @param {import('@playwright/test').Page} page
 */
async function serveLimitedImage(page) {
    await page.route(`${SERVICE}/**`, route => {
        const url = route.request().url();
        const wholeImage = /\/full\/(\d+),\//.exec(url);

        if (url.endsWith('/info.json'))
            return route.fulfill({ contentType: 'application/json', body: JSON.stringify(limitedInfo) });

        if (wholeImage && Number(wholeImage[1]) * ROLL_HEIGHT / ROLL_WIDTH > SERVER_LIMIT)
            return route.fulfill({ status: 501, body: `Requested width is above server limit ${SERVER_LIMIT} px` });

        return route.fulfill({ contentType: 'image/png', body: IMAGE });
    });
}

test.describe('AdnoNavigator positioning', () => {
    test.afterEach(async ({ page }) => {
        await clearProjectsDB(page);
    });

    test('horizontal rouleau: navigator anchors bottom-center', async ({ page }) => {
        await seedProject(page, wideFixture);
        await page.goto(`${BASE_URL}/#/project/${wideFixture.id}/view`);

        const wrap = page.locator('.adno-navigator-wrap');
        await expect(wrap).toBeVisible({ timeout: 30000 });
        await expect(wrap).toHaveClass(/adno-navigator-wrap--bottom-center/);
    });

    test('vertical rouleau: navigator anchors right-vertical', async ({ page }) => {
        await seedProject(page, tallFixture);
        await page.goto(`${BASE_URL}/#/project/${tallFixture.id}/view`);

        const wrap = page.locator('.adno-navigator-wrap');
        await expect(wrap).toBeVisible({ timeout: 30000 });
        await expect(wrap).toHaveClass(/adno-navigator-wrap--right-vertical/);
    });

    test('regular image: navigator stays bottom-right', async ({ page }) => {
        await seedProject(page, normalFixture);
        await page.goto(`${BASE_URL}/#/project/${normalFixture.id}/view`);

        const wrap = page.locator('.adno-navigator-wrap');
        await expect(wrap).toBeVisible({ timeout: 30000 });
        await expect(wrap).toHaveClass(/adno-navigator-wrap--bottom-right/);
    });

    test('size-limited server: navigator falls back to a smaller image', async ({ page }) => {
        await serveLimitedImage(page);
        await seedProject(page, limitedFixture);
        await page.goto(`${BASE_URL}/#/project/${limitedFixture.id}/view`);

        const image = page.locator('.adno-navigator-img');

        await expect(image).toHaveAttribute('src', `${SERVICE}/full/!1000,1000/0/default.jpg`, { timeout: 30000 });
        await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    });

    test('view mode honours showNavigator: toggling it off hides the navigator', async ({ page }) => {
        await seedProject(page, normalFixture);
        await page.goto(`${BASE_URL}/#/project/${normalFixture.id}/view`);

        await expect(page.locator('.adno-navigator-wrap')).toBeVisible({ timeout: 30000 });

        await page.locator('button.navbar-button svg[data-icon="gear"]').first().click();
        await page.locator('.toggle-navigator').first().click();
        await page.getByRole('button', { name: /save/i }).click();

        await expect(page.locator('.adno-navigator-wrap')).toHaveCount(0);
    });
});
