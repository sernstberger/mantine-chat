import type { Locator, Page } from '@playwright/test';
import { expect, openStory, test } from './support/story';

/** Presses `key` until `target` has focus, as someone who uses only the keyboard does */
async function pressUntilFocused(page: Page, target: Locator, key = 'Tab') {
  for (let presses = 0; presses < 30; presses += 1) {
    if (await target.evaluate((node) => node === document.activeElement).catch(() => false)) {
      break;
    }
    await page.keyboard.press(key);
  }
  await expect(target).toBeFocused();
}

const message = (page: Page, text: string) =>
  page.getByRole('feed', { name: 'Messages' }).locator('[data-message-id]', { hasText: text });

test('the whole Messenger works without a mouse', async ({ page, consoleErrors }) => {
  await openStory(page, 'apps-messenger--messenger', { reducedMotion: true });
  const composer = page.getByRole('textbox', { name: 'Message' });
  const feed = page.getByRole('feed', { name: 'Messages' });

  // Open a conversation: the list is one tab stop, the arrow keys move between its rows
  const row = (title: RegExp) => page.getByRole('button', { name: title });
  await pressUntilFocused(page, row(/Maya Chen/));
  await page.keyboard.press('ArrowDown');
  await expect(row(/Sam Rivera/)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(row(/Maya Chen/)).toHaveAttribute('aria-current', 'true');
  await expect(composer).toBeFocused();

  // The messages are one tab stop, at the newest one; the arrow keys, Home and End move between them
  // By its id: the reply sent below quotes its text
  const newestId = await message(page, 'Perfect, see you at 10').getAttribute('data-message-id');
  const newest = feed.locator(`[data-message-id="${newestId}"]`);
  await pressUntilFocused(page, newest, 'Shift+Tab');
  await page.keyboard.press('ArrowUp');
  await expect(feed.locator('[data-message-id]').nth(-2)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(feed.locator('[data-message-id]').first()).toBeFocused();
  await page.keyboard.press('End');
  await expect(newest).toBeFocused();

  // Reply: Enter moves into the message, Tab between its controls; the answer is typed and sent
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, newest.getByRole('button', { name: 'Reply' }));
  await page.keyboard.press('Enter');
  await expect(composer).toBeFocused();
  await page.keyboard.type('On my way');
  await page.keyboard.press('Enter');
  const sent = message(page, 'On my way');
  await expect(sent).toBeVisible();
  await expect(composer).toBeFocused();

  // React: the quick reactions open from the message, and focus comes back to their button
  // The reader left the list from the newest message: the tab stop is the one that came since
  await pressUntilFocused(page, sent, 'Shift+Tab');
  await page.keyboard.press('ArrowUp');
  await expect(newest).toBeFocused();
  await page.keyboard.press('F2');
  const react = newest.getByRole('button', { name: 'Add reaction' });
  await pressUntilFocused(page, react);
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('button', { name: '❤️' }));
  await page.keyboard.press('Enter');
  await expect(newest.getByRole('button', { name: '❤️ 1: You' })).toBeVisible();
  await expect(react).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(newest).toBeFocused();

  // Edit an own message from its menu: focus returns to the message when it is saved
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, sent.getByRole('button', { name: 'More actions' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('menuitem', { name: 'Edit' }), 'ArrowDown');
  await page.keyboard.press('Enter');
  const editor = page.getByRole('textbox', { name: 'Edit message' });
  await expect(editor).toBeFocused();
  await editor.press('ControlOrMeta+a');
  await page.keyboard.type('Leaving now');
  await page.keyboard.press('Enter');
  const edited = message(page, 'Leaving now');
  await expect(edited).toBeFocused();

  // Delete it: focus stays on the message, which now says it was deleted
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, edited.getByRole('button', { name: 'More actions' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('menuitem', { name: 'Delete' }), 'ArrowDown');
  await page.keyboard.press('Enter');
  // Delete asks first: Cancel has focus, Delete is one Tab on
  await expect(page.getByRole('dialog', { name: 'Delete message?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Delete' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(message(page, 'Message deleted')).toBeFocused();

  // An image opens in the viewer, and Escape brings focus back to it
  const withImage = feed
    .locator('[data-message-id]')
    .filter({ has: page.getByRole('button', { name: /^Open image/ }) })
    .last();
  const image = withImage.getByRole('button', { name: /^Open image/ }).first();
  await pressUntilFocused(page, withImage, 'ArrowUp');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, image);
  await page.keyboard.press('Enter');
  await expect(page.locator('.mantine-Lightbox-overlay')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.mantine-Lightbox-overlay')).toBeHidden();
  await expect(image).toBeFocused();

  // A thread opens beside the conversation, and closing it brings focus back to its button
  await page.keyboard.press('Escape');
  await expect(withImage).toBeFocused();
  await pressUntilFocused(page, row(/Maya Chen/), 'Shift+Tab');
  await pressUntilFocused(page, row(/Design team/), 'ArrowDown');
  await page.keyboard.press('Enter');
  await expect(composer).toBeFocused();
  const withThread = feed
    .locator('[data-message-id]')
    .filter({ has: page.getByRole('button', { name: /^\d+ repl/ }) })
    .last();
  const thread = withThread.getByRole('button', { name: /^\d+ repl/ });
  await pressUntilFocused(page, feed.locator('[data-message-id]').last(), 'Shift+Tab');
  await pressUntilFocused(page, withThread, 'ArrowUp');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, thread);
  await page.keyboard.press('Enter');
  const panel = page.getByRole('complementary', { name: 'Thread' });
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('textbox', { name: 'Reply in thread' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(thread).toBeFocused();

  expect(consoleErrors()).toEqual([]);
});

test('a code block that scrolls sideways is reached from its message with Enter and Tab', async ({
  page,
  consoleErrors,
}) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await openStory(page, 'apps-assistant--assistant', { reducedMotion: true });
  const composer = page.getByRole('textbox', { name: 'Ask the assistant' });
  await composer.fill('How do style props work?');
  await composer.press('Enter');
  await expect(page.getByRole('button', { name: 'Regenerate' })).toBeVisible({ timeout: 30_000 });

  const answer = page.locator('[data-message-id]').last();
  const code = answer.getByLabel('Code').first();
  await pressUntilFocused(page, answer, 'Shift+Tab');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, code);
  await page.keyboard.press('Escape');
  await expect(answer).toBeFocused();

  expect(consoleErrors()).toEqual([]);
});

test('timeDisplay="click" shows the time of the message that has keyboard focus, and the action bar is a toolbar', async ({
  page,
  browserName,
  consoleErrors,
}) => {
  await openStory(page, 'message--click-time', { reducedMotion: true });
  const items = page.getByRole('feed').locator('[data-message-id]');
  const timeOf = (scope: Locator) => scope.locator('.mantine-Message-time');
  const width = async (locator: Locator) => (await locator.boundingBox())!.width;
  const [newest, before] = [items.last(), items.nth(-2)];

  // Hidden for everyone who sees, until the message is pressed or has keyboard focus
  expect(await width(timeOf(newest))).toBeLessThanOrEqual(1);
  await pressUntilFocused(page, newest);
  await expect.poll(() => width(timeOf(newest))).toBeGreaterThan(20);
  expect(await width(timeOf(before))).toBeLessThanOrEqual(1);

  await page.keyboard.press('ArrowUp');
  await expect(before).toBeFocused();
  await expect.poll(() => width(timeOf(before))).toBeGreaterThan(20);
  expect(await width(timeOf(newest))).toBeLessThanOrEqual(1);

  // It stays while a control of the message has focus; the arrow keys move in its toolbar
  await page.keyboard.press('Enter');
  const bar = before.getByRole('toolbar', { name: 'Message actions' });
  await pressUntilFocused(page, bar.getByRole('button').first());
  await page.keyboard.press('ArrowRight');
  await expect(bar.getByRole('button').nth(1)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(bar.getByRole('button').first()).toBeFocused();
  expect(await width(timeOf(before))).toBeGreaterThan(20);

  // A message outside a list: the time shows while its link has keyboard focus
  const alone = page.getByRole('article').last();
  expect(await width(timeOf(alone))).toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  // Safari's Tab skips links; Option+Tab reaches them
  await pressUntilFocused(
    page,
    alone.getByRole('link'),
    browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  );
  await expect.poll(() => width(timeOf(alone))).toBeGreaterThan(20);

  expect(consoleErrors()).toEqual([]);
});
