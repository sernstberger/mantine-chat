import type { Locator, Page } from '@playwright/test';
import { expect, openStory, scrollMetrics, test, type ColorScheme } from './support/story';

async function openDesignTeam(page: Page, theme: ColorScheme = 'light') {
  await openStory(page, 'apps-messenger--messenger', { theme, reducedMotion: true });
  await page.getByRole('button', { name: /Design team/ }).click();
  await expect(page.getByRole('heading', { name: 'Design team' })).toBeVisible();
}

/** Fails unless the element is as wide as something and no wider than `outer` */
async function expectInside(inner: Locator, outer: Locator) {
  const [a, b] = await Promise.all(
    [inner, outer].map((item) =>
      item.evaluate((element) => {
        const { left, right } = element.getBoundingClientRect();
        return { left, right };
      })
    )
  );
  expect(a.right - a.left).toBeGreaterThan(0);
  expect(a.left).toBeGreaterThanOrEqual(b.left);
  expect(a.right).toBeLessThanOrEqual(b.right);
}

/** Fails unless the element is as wide as something and no wider than the body of its message */
const expectInsideBubble = (inner: Locator) =>
  expectInside(inner, inner.locator('xpath=ancestor::*[contains(@class,"mantine-Message-body")]'));

/** How far the content of a scrolling element runs past it, in px */
const overflow = (scroller: Locator) =>
  scroller.evaluate((element) => ({
    x: element.scrollWidth - element.clientWidth,
    y: element.scrollHeight - element.clientHeight,
  }));

const shownSlide = (page: Page) =>
  page.getByRole('dialog', { name: 'Gallery' }).getByRole('status');

for (const theme of ['light', 'dark'] as const) {
  test(`an image opens in the viewer at that image, among every image of the conversation (${theme})`, async ({
    page,
  }) => {
    await openDesignTeam(page, theme);
    const log = page.getByRole('feed');
    await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);

    const image = log.getByRole('button', { name: 'Open image home-dark-header.svg' });
    await image.click();
    const dialog = page.getByRole('dialog', { name: 'Gallery' });
    await expect(shownSlide(page)).toHaveText('Slide 4 of 5: home-dark-header.svg');
    await expect(dialog.getByRole('img', { name: 'home-dark-header.svg' })).toBeInViewport();
    await expect(dialog.getByRole('group', { name: /^Slide/ }).getByRole('img')).toHaveCount(4);
    await expect(dialog.locator('video')).toHaveCount(1);

    await dialog.getByRole('button', { name: 'Previous slide' }).click();
    await expect(shownSlide(page)).toHaveText('Slide 3 of 5: logo-in-both-themes.mp4');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(shownSlide(page)).toHaveText('Slide 5 of 5: pricing-dark-header.svg');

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
  await expect(shownSlide(page)).toHaveText('Slide 1 of 5: logo-on-light.svg');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(image).toBeFocused();
});

test('on a phone the image fits the bubble and the viewer fits the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDesignTeam(page);
  const image = page.getByRole('button', { name: 'Open image pricing-dark-header.svg' });
  await expectInsideBubble(image);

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
  await expect(shownSlide(page)).toHaveText('Slide 6 of 6: sketch.svg');
});

for (const theme of ['light', 'dark'] as const) {
  test(`a video plays inline and opens in the viewer as a video slide (${theme})`, async ({
    page,
  }) => {
    await openDesignTeam(page, theme);
    const video = page.getByRole('feed').locator('video');
    await expect(video).toHaveAccessibleName('Video: logo-in-both-themes.mp4');
    await expect(video).toHaveJSProperty('controls', true);
    await expect(video).toHaveAttribute('preload', 'metadata');
    await expectInsideBubble(video);

    const open = page.getByRole('button', { name: 'Open video logo-in-both-themes.mp4' });
    await open.click();
    await expect(shownSlide(page)).toHaveText('Slide 3 of 5: logo-in-both-themes.mp4');
    const dialog = page.getByRole('dialog', { name: 'Gallery' });
    await expect(dialog.locator('video')).toBeInViewport();
    await expect(dialog.locator('video')).toHaveAccessibleName('logo-in-both-themes.mp4');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  });
}

test.describe('PDF files', () => {
  // Firefox's own notice while pdf.js draws a page, not a message from the app; the pages render
  test.use({
    allowConsole: [
      /^\[JavaScript Warning: "The execution of microtasks on this page was reordered to avoid unsafe execution/,
    ],
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`a PDF file opens in the viewer after the image of its conversation, with a download link (${theme})`, async ({
      page,
    }) => {
      await openStory(page, 'apps-messenger--messenger', { theme, reducedMotion: true });
      const feed = page.getByRole('feed');
      const open = feed.getByRole('button', { name: 'Open file launch-plan-v2.pdf' });
      await expect(feed.getByRole('link', { name: 'Download launch-plan-v2.pdf' })).toHaveAttribute(
        'download',
        'launch-plan-v2.pdf'
      );

      await open.click();
      const dialog = page.getByRole('dialog', { name: 'Gallery' });
      await expect(shownSlide(page)).toHaveText('Slide 2 of 2');
      await expect(dialog.getByText('3 pages')).toBeVisible();
      const pages = dialog.getByRole('group', { name: 'Pages of launch-plan-v2.pdf' });
      const first = pages.locator('[data-page-number="1"] canvas');
      await expect(first).toBeInViewport();
      await expect(pages.locator('canvas')).toHaveCount(3);
      // The header band of the page is drawn: the top left pixel is its blue, not an empty canvas
      await expect
        .poll(() =>
          first.evaluate((canvas: HTMLCanvasElement) => [
            ...canvas.getContext('2d')!.getImageData(4, 4, 1, 1).data,
          ])
        )
        .toEqual([28, 125, 214, 255]);
      await expectInside(first, pages);

      const download = dialog.getByRole('link', { name: 'Download launch-plan-v2.pdf' });
      await expect(download).toHaveAttribute('download', 'launch-plan-v2.pdf');
      await expect(download).toHaveAttribute('href', /^data:application\/pdf/);

      await dialog.getByRole('button', { name: 'Zoom in' }).click();
      await expect(dialog.getByText('150%')).toBeVisible();
      await expect.poll(async () => (await overflow(pages)).x).toBeGreaterThan(0);

      await dialog.getByRole('button', { name: 'Previous slide' }).click();
      await expect(shownSlide(page)).toHaveText('Slide 1 of 2: launch-timeline.svg');
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(open).toBeFocused();
    });
  }

  test('on a phone the pages of a PDF file fit the screen and scroll', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openStory(page, 'apps-messenger--messenger', { reducedMotion: true });
    await page.getByRole('button', { name: /Maya Chen/ }).click();
    const open = page.getByRole('button', { name: 'Open file launch-plan-v2.pdf' });
    await open.click();
    const pages = page.getByRole('group', { name: 'Pages of launch-plan-v2.pdf' });
    await expect(pages.locator('canvas')).toHaveCount(3);
    await expectInside(pages.locator('canvas').first(), pages);
    const { x, y } = await overflow(pages);
    expect(x).toBe(0);
    expect(y).toBeGreaterThan(0);
    await expect(pages).toBeInViewport({ ratio: 1 });

    await pages.focus();
    await page.keyboard.press('End');
    await expect(pages.locator('[data-page-number="3"] canvas')).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(open).toBeFocused();
  });
});

test('opening a playing video in the viewer pauses the one in the message', async ({ page }) => {
  await openDesignTeam(page);
  const video = page.getByRole('feed').locator('video');
  await video.evaluate((element: HTMLVideoElement) => {
    element.muted = true;
    return element.play();
  });
  await expect(video).toHaveJSProperty('paused', false);
  await page.getByRole('button', { name: 'Open video logo-in-both-themes.mp4' }).click();
  await expect(video).toHaveJSProperty('paused', true);
});

test('a voice message plays with the waveform player that renderPart puts in', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger', { theme: 'dark' });
  const voice = page.getByRole('group', { name: 'Voice message: voice-message.mp3' });
  await expect(voice).toBeVisible();
  await expect(page.getByRole('feed').locator('audio[controls]')).toHaveCount(0);
  await voice.getByRole('button', { name: 'Play' }).click();
  await expect(voice.getByRole('button', { name: 'Pause' })).toBeVisible();
  await voice.getByRole('button', { name: 'Pause' }).click();
  await expect(voice.getByRole('button', { name: 'Play' })).toBeVisible();
});

test('on a phone the players fit their bubbles', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Maya Chen/ }).click();
  const voice = page.getByRole('group', { name: 'Voice message: voice-message.mp3' });
  await expectInsideBubble(voice);

  const root = await openStory(page, 'message--media');
  for (const player of [root.locator('audio').first(), root.locator('video').first()]) {
    await expectInsideBubble(player);
  }
});

test('audio and video files play with the native players, labeled with the file name', async ({
  page,
}) => {
  const root = await openStory(page, 'message--media');
  const audio = root.locator('audio').first();
  await expect(audio).toBeVisible();
  await expect(audio).toHaveJSProperty('controls', true);
  await expect(audio).toHaveAccessibleName('Audio: voice-message.mp3');
  await expect(root.locator('video').first()).toHaveAccessibleName(
    'Video: logo-in-both-themes.mp4'
  );
  // Only the message with onMediaClick has the button
  await expect(root.getByRole('button', { name: /^Open video/ })).toHaveCount(1);
});
