import type { Page } from '@playwright/test';
import { expect, openStory, scrollMetrics, test, type ColorScheme } from './support/story';

async function openDesignTeam(page: Page, theme: ColorScheme = 'light') {
  await openStory(page, 'apps-messenger--messenger', { theme, reducedMotion: true });
  await page.getByRole('button', { name: /Design team/ }).click();
  await expect(page.getByRole('heading', { name: 'Design team' })).toBeVisible();
}

const shownSlide = (page: Page) =>
  page.getByRole('dialog', { name: 'Gallery' }).getByRole('status');

for (const theme of ['light', 'dark'] as const) {
  test(`an image opens in the viewer at that image, among every image of the conversation (${theme})`, async ({
    page,
  }) => {
    await openDesignTeam(page, theme);
    const log = page.getByRole('log');
    await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);

    const image = log.getByRole('button', { name: 'Open image home-dark-header.svg' });
    await image.click();
    const dialog = page.getByRole('dialog', { name: 'Gallery' });
    await expect(shownSlide(page)).toHaveText('Slide 3 of 4: home-dark-header.svg');
    await expect(dialog.getByRole('img', { name: 'home-dark-header.svg' })).toBeInViewport();
    await expect(dialog.getByRole('group', { name: /^Slide/ }).getByRole('img')).toHaveCount(4);

    await dialog.getByRole('button', { name: 'Previous slide' }).click();
    await expect(shownSlide(page)).toHaveText('Slide 2 of 4: logo-on-dark.svg');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(shownSlide(page)).toHaveText('Slide 4 of 4: pricing-dark-header.svg');

    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await expect(image).toBeFocused();
  });
}

test('the viewer opens from the keyboard and Escape returns focus to the image', async ({
  page,
}) => {
  await openDesignTeam(page);
  const image = page.getByRole('button', { name: 'Open image logo-on-light.svg' });
  await image.focus();
  await page.keyboard.press('Enter');
  await expect(shownSlide(page)).toHaveText('Slide 1 of 4: logo-on-light.svg');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(image).toBeFocused();
});

test('on a phone the image fits the bubble and the viewer fits the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDesignTeam(page);
  const image = page.getByRole('button', { name: 'Open image pricing-dark-header.svg' });
  const bubble = page.locator('.mantine-Message-body').filter({ has: image });
  const [inner, outer] = [(await image.boundingBox())!, (await bubble.boundingBox())!];
  expect(inner.x).toBeGreaterThanOrEqual(outer.x);
  expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width);

  await image.click();
  const picture = page.getByRole('dialog').getByRole('img', { name: 'pricing-dark-header.svg' });
  await expect(picture).toBeInViewport({ ratio: 1 });
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await expect(image).toBeFocused();
});

test('a picture that was just sent joins the images of the viewer', async ({ page }) => {
  await openDesignTeam(page);
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Attach files' }).click();
  await (
    await chooser
  ).setFiles({
    name: 'sketch.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="teal"/></svg>'
    ),
  });
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await page.getByRole('button', { name: 'Open image sketch.svg' }).click();
  await expect(shownSlide(page)).toHaveText('Slide 5 of 5: sketch.svg');
});
