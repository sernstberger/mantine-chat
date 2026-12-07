import type { Browser } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { expect, openStory, test, watchConsole, type ColorScheme } from './support/story';

const THEMES: ColorScheme[] = ['light', 'dark'];
const DEVICES = ['desktop', 'phone'] as const;
type Device = (typeof DEVICES)[number];

async function open(browser: Browser, device: Device, story: string, theme: ColorScheme) {
  const context = await browser.newContext(
    device === 'phone'
      ? { hasTouch: true, isMobile: true, viewport: { width: 390, height: 740 } }
      : { viewport: { width: 1280, height: 900 } }
  );
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const unexpected = watchConsole(page);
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
      await own.hover();
      await own.getByRole('button', { name: 'More actions' }).click();
      await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the menu of a message');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);

      await own.getByRole('button', { name: 'Add reaction' }).click();
      await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the quick reactions');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);

      await own.getByRole('button', { name: 'Reply' }).click();
      await expect(page.getByRole('button', { name: 'Cancel reply' })).toBeVisible();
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
