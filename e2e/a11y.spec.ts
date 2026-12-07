import type { Browser } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { expect, openStory, test, watchConsole, type ColorScheme } from './support/story';

const THEMES: ColorScheme[] = ['light', 'dark'];
const DEVICES = ['desktop', 'phone'] as const;
type Device = (typeof DEVICES)[number];

/** Playwright's own script in Firefox (juggler), which measures the page early when it emulates a phone */
const PLAYWRIGHT_FIREFOX_NOTICE =
  /^\[JavaScript Warning: "Layout was forced before the page was fully loaded.*chrome:\/\/juggler\//;

async function open(browser: Browser, device: Device, story: string, theme: ColorScheme) {
  const context = await browser.newContext(
    device === 'phone'
      ? { hasTouch: true, isMobile: true, viewport: { width: 390, height: 740 } }
      : { viewport: { width: 1280, height: 900 } }
  );
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const unexpected = watchConsole(page, [PLAYWRIGHT_FIREFOX_NOTICE]);
  await openStory(page, story, { theme, reducedMotion: true });
  return { context, page, unexpected };
}

for (const theme of THEMES) {
  for (const device of DEVICES) {
    test(`Messenger has no axe violations: ${theme}, ${device}`, async ({ browser }) => {
      const { context, page, unexpected } = await open(
        browser,
        device,
        'apps-messenger--messenger',
        theme
      );
      await expectNoAxeViolations(page, 'the list of conversations');

      await page.getByRole('button', { name: 'More actions' }).first().click();
      await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the menu of a row');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);

      await page.getByRole('button', { name: /Design team/ }).click();
      const feed = page.getByRole('feed', { name: 'Messages' });
      await expect(feed).toBeVisible();
      await expectNoAxeViolations(page, 'a group conversation with unread messages');

      if (device === 'phone') {
        await page.getByRole('button', { name: /^Conversations/ }).click();
      }
      await page.getByRole('button', { name: /Maya Chen/ }).click();
      const own = feed.locator('[data-message-id]', { hasText: 'Looks great. Want to walk' });
      // On a phone the menu opens on a long press; its button is for the keyboard
      const openMenu = async () => {
        await own.hover();
        await own.getByRole('button', { name: 'More actions' }).focus();
        await page.keyboard.press('Enter');
      };
      await openMenu();
      await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the menu of a message');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);

      // On a phone the actions are one menu, checked above with the quick reactions in it
      if (device === 'phone') {
        await openMenu();
        await page.getByRole('menuitem', { name: 'Reply' }).click();
        await expect(page.getByRole('menu')).toHaveCount(0);
      } else {
        await own.getByRole('button', { name: 'Add reaction' }).click();
        await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
        await expectNoAxeViolations(page, 'the quick reactions');
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await own.getByRole('button', { name: 'Reply' }).click();
      }

      await expect(page.getByRole('button', { name: 'Cancel reply' })).toBeVisible();
      // The tooltip of Reply fades out once the focus is in the composer: half gone, it has no contrast
      await expect(page.getByRole('tooltip')).toHaveCount(0);
      await expectNoAxeViolations(page, 'the reply bar');
      await page.getByRole('button', { name: 'Cancel reply' }).click();

      await feed
        .getByRole('button', { name: /^Open image/ })
        .first()
        .click();
      await expect(page.locator('.mantine-Lightbox-overlay')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the image viewer');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();

      if (device === 'phone') {
        await page.getByRole('button', { name: /^Conversations/ }).click();
      }
      await page.getByRole('button', { name: /Design team/ }).click();
      await feed.getByRole('button', { name: /repl/ }).first().click();
      await expect(page.getByRole('complementary', { name: 'Thread' })).toBeVisible();
      await expectNoAxeViolations(page, 'the thread panel');

      expect(unexpected()).toEqual([]);
      await context.close();
    });

    test(`Assistant has no axe violations: ${theme}, ${device}`, async ({ browser }) => {
      const { context, page, unexpected } = await open(
        browser,
        device,
        'apps-assistant--assistant',
        theme
      );
      await expectNoAxeViolations(page, 'the first answers');

      const composer = page.getByRole('textbox', { name: 'Ask the assistant' });
      await composer.fill('How do style props work?');
      await composer.press('Enter');
      await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
      await expectNoAxeViolations(page, 'an answer that streams');
      await expect(page.getByRole('button', { name: 'Regenerate' })).toBeVisible({
        timeout: 30_000,
      });
      await expectNoAxeViolations(page, 'a markdown answer with a table and a code block');

      expect(unexpected()).toEqual([]);
      await context.close();
    });
  }
}

for (const story of ['apps-messenger--messenger', 'apps-assistant--assistant']) {
  test(`${story} fits a 320px wide screen, which is 1280px at 400% zoom`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 640 } });
    const page = await context.newPage();
    await openStory(page, story, { reducedMotion: true });
    if (story.includes('messenger')) {
      await page.getByRole('button', { name: /Design team/ }).click();
      await expect(page.getByRole('feed', { name: 'Messages' })).toBeVisible();
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBe(0);
    await context.close();
  });
}

test('with forced colors the open row, own reactions and the unread line stay marked', async ({
  browser,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Only Chromium emulates forced colors');
  const context = await browser.newContext({
    forcedColors: 'active',
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();
  await openStory(page, 'apps-messenger--messenger', { reducedMotion: true });
  const edge = (title: RegExp) =>
    page
      .getByRole('button', { name: title })
      .evaluate((node) => getComputedStyle(node).borderInlineStartColor);
  expect(await edge(/Maya Chen/)).not.toBe(await edge(/Sam Rivera/));

  const feed = page.getByRole('feed', { name: 'Messages' });
  await expect(feed.getByRole('button', { name: '👍 1: You' })).toHaveCSS(
    'border-top-width',
    '2px'
  );
  await expect(feed.locator('.mantine-Message-body').first()).not.toHaveCSS(
    'border-top-style',
    'none'
  );

  await page.getByRole('button', { name: /Design team/ }).click();
  await expect(page.locator('.mantine-MessageList-unread')).toBeVisible();
  await context.close();
});
