import type { Browser, Locator, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { PLAYWRIGHT_FIREFOX_NOTICE } from './support/firefox';
import { expect, openStory, test, watchConsole, type ColorScheme } from './support/story';

const STORY = 'apps-phonemessages--phone-messages';
const PHONE = { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } };
const NEWEST_OWN = 'I will bring the umbrella this time.';

/** The sample conversations count back from now: a fixed clock keeps the newest message one minute old */
async function open(page: Page, theme: ColorScheme = 'light') {
  await page.clock.setFixedTime(new Date(2026, 10, 13, 15, 30));
  await openStory(page, STORY, { theme, reducedMotion: true });
}

const row = (page: Page, title: string) =>
  page.getByRole('navigation').getByRole('button', { name: new RegExp(`^${title}`) });
const feed = (page: Page) => page.getByRole('feed', { name: 'Messages' });
const message = (page: Page, text: string) =>
  feed(page).locator('[data-message-id]', { hasText: text });
const composer = (page: Page) => page.getByRole('textbox', { name: 'Text message' });

async function openMenu(page: Page, item: Locator) {
  // The menu that was closed before has left the page
  await expect(page.getByRole('menu')).toHaveCount(0);
  await item.hover();
  const more = item.getByRole('button', { name: 'More actions' });
  await more.click();
  await expect(page.getByRole('menu')).toBeVisible();
  // The menu takes the focus a moment after it opens: Escape before that would not reach it
  await expect(more).not.toBeFocused();
}

/** The next menu opens only once this one is gone: two would be in the page while it leaves */
async function closeMenu(page: Page) {
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
}

async function pressUntilFocused(page: Page, target: Locator, key = 'Tab') {
  for (let presses = 0; presses < 30; presses += 1) {
    if (await target.evaluate((node) => node === document.activeElement).catch(() => false)) {
      break;
    }
    await page.keyboard.press(key);
  }
  await expect(target).toBeFocused();
}

test('bubbles group tightly, with a tail on the last one and no name or avatar on your own', async ({
  page,
}) => {
  await open(page);
  const first = message(page, 'Yes, I am in.').locator('.mantine-Message-root');
  const last = message(page, 'Is 7 too late?').locator('.mantine-Message-root');
  await expect(first).not.toHaveAttribute('data-last-in-group');
  await expect(last).toHaveAttribute('data-last-in-group', 'true');
  await expect(last).toHaveAttribute('data-continued', 'true');
  await expect(feed(page).locator('.mantine-Message-avatar')).toHaveCount(0);
  await expect(feed(page).locator('.mantine-Message-author')).toHaveCount(0);

  const tail = (root: Locator) =>
    root
      .locator('.mantine-Message-body')
      .evaluate((node) => getComputedStyle(node, '::after').content);
  expect(await tail(first)).toBe('none');
  expect(await tail(last)).not.toBe('none');

  // A message of only emoji is large and has no bubble
  const emoji = message(page, '🎉').locator('.mantine-Message-root');
  await expect(emoji).toHaveAttribute('data-emoji-only', 'true');
  expect(await tail(emoji)).toBe('none');

  // Times stand centered between groups, not under each bubble
  await expect(feed(page).locator('.mantine-MessageList-divider').last()).toContainText('Today');
});

test('a group names other people above their run and shows their avatar beside its last bubble', async ({
  page,
}) => {
  await open(page);
  await row(page, 'Saturday hike').click();
  const start = message(page, 'I am in if we start early.');
  const end = message(page, 'Before the heat.');
  await expect(start.locator('.mantine-Message-author')).toHaveText('Priya Nair');
  await expect(start.locator('.mantine-Message-avatar')).toHaveCount(0);
  await expect(end.locator('.mantine-Message-author')).toHaveCount(0);
  await expect(end.locator('.mantine-Message-avatar')).toBeVisible();

  const own = message(page, 'Same here.');
  await expect(own.locator('.mantine-Message-author')).toHaveCount(0);
  await expect(own.getByRole('button', { name: '👍 2: Omar Haddad and Priya Nair' })).toBeVisible();
});

test('Read with its time shows under your last message only, and follows the one you send', async ({
  page,
}) => {
  await open(page);
  const shown = feed(page).locator('.mantine-Message-meta:not([data-hidden])');
  await expect(shown).toHaveCount(1);
  await expect(message(page, NEWEST_OWN).locator('.mantine-Message-status')).toHaveText(
    'Read 3:30 PM'
  );

  // Send shows only once there is something to send
  const send = page.getByRole('button', { name: 'Send' });
  await expect(send).toHaveCount(0);
  await composer(page).fill('On my way');
  await expect(send).toBeVisible();
  await send.click();
  await expect(send).toHaveCount(0);
  await expect(composer(page)).toBeFocused();

  const sent = message(page, 'On my way');
  await expect(sent.locator('.mantine-Message-status')).toHaveText('Delivered');
  await expect(sent.locator('.mantine-Message-status')).toHaveText('Read 3:30 PM');
  await expect(shown).toHaveCount(1);
  await expect(feed(page).locator('[data-message-id]').last()).not.toContainText('On my way');
  await expect(row(page, 'Maya Chen')).not.toContainText('You:');
});

test('the menu of a message has Undo Send for two minutes and Edit for fifteen', async ({
  page,
}) => {
  await open(page);
  const items = page.getByRole('menuitem');

  await openMenu(page, message(page, 'Friday it is.'));
  await expect(items).toHaveText(['Copy', 'Edit', 'Delete']);
  await closeMenu(page);

  await openMenu(page, message(page, 'Is 7 too late?'));
  await expect(items).toHaveText(['Copy', 'Delete']);
  await closeMenu(page);

  await openMenu(page, message(page, 'Seven works.'));
  await expect(items).toHaveText(['Copy', 'Delete']);
  await closeMenu(page);

  await openMenu(page, message(page, NEWEST_OWN));
  await expect(items).toHaveText(['Copy', 'Edit', 'Undo Send', 'Delete']);
  await page.getByRole('menuitem', { name: 'Undo Send' }).click();
  await expect(message(page, NEWEST_OWN)).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: 'Message unsent' })).toHaveCount(1);
  await expect(composer(page)).toBeFocused();
  // Read moves to what is now your last message
  await expect(feed(page).locator('.mantine-Message-meta:not([data-hidden])')).toHaveCount(0);
});

test('Delete asks once, for you only, and takes the message out of the conversation', async ({
  page,
}) => {
  await open(page);
  await openMenu(page, message(page, 'Seven works.'));
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete message?' });
  await expect(dialog).toContainText('It is deleted for you only.');
  await expect(dialog.getByRole('button')).toHaveText(['Cancel', 'Delete for me']);
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(message(page, 'Seven works.')).toHaveCount(0);
});

test('a tapback sits on the corner of the bubble, and a reply shows the message it answers', async ({
  page,
}) => {
  await open(page);
  // By its id: the answer sent below quotes its text
  const id = await message(page, 'They have the spicy ones').getAttribute('data-message-id');
  const theirs = feed(page).locator(`[data-message-id="${id}"]`);
  await theirs.hover();
  await theirs.getByRole('button', { name: 'Tapback' }).click();
  await page.getByRole('button', { name: '😂' }).click();
  const badge = theirs.getByRole('button', { name: '😂 1: You' });
  await expect(badge).toHaveAttribute('aria-pressed', 'true');
  const bubble = (await theirs.locator('.mantine-Message-body').boundingBox())!;
  const corner = (await badge.boundingBox())!;
  expect(corner.y).toBeLessThan(bubble.y);
  expect(corner.x + corner.width).toBeGreaterThan(bubble.x + bubble.width);

  await theirs.hover();
  await theirs.getByRole('button', { name: 'Reply' }).click();
  await expect(composer(page)).toBeFocused();
  await page.keyboard.type('Then I am ordering two');
  await page.keyboard.press('Enter');
  const answer = message(page, 'Then I am ordering two');
  const quote = answer.getByRole('button', { name: /In reply to/ });
  await expect(quote).toContainText('They have the spicy ones back on the menu.');
  // The quote stands on the side of who wrote it
  await expect(quote).not.toHaveAttribute('data-own');
  await quote.click();
  await expect(theirs).toBeFocused();
});

test('search filters the conversations, pins move them, and a new message opens one', async ({
  page,
}) => {
  await open(page);
  const list = page.getByRole('navigation');
  await expect(list.getByRole('group', { name: 'Pinned' }).getByRole('button')).toHaveCount(4);
  await row(page, 'Sam Rivera').hover();
  await list.getByRole('button', { name: 'More actions', description: 'Sam Rivera' }).click();
  await page.getByRole('menuitem', { name: 'Pin' }).click();
  await expect(list.getByRole('group', { name: 'Pinned' }).getByRole('button')).toHaveCount(6);

  await page.getByRole('textbox', { name: 'Search' }).fill('lena');
  await expect(list.locator('[data-conversation-list-item]')).toHaveCount(1);
  await page.getByRole('textbox', { name: 'Search' }).fill('');

  await page.getByRole('button', { name: 'New message' }).click();
  const to = page.getByRole('combobox', { name: 'To:' });
  await expect(to).toBeFocused();
  await expect(composer(page)).toBeDisabled();
  await page.keyboard.type('Pri');
  await page.getByRole('option', { name: 'Priya Nair' }).click();
  await expect(page.getByRole('heading', { name: 'Priya Nair' })).toBeVisible();
  await expect(page.getByText('Say hello to Priya Nair.')).toBeVisible();
  await expect(composer(page)).toBeFocused();
  await page.keyboard.type('Hi Priya');
  await page.keyboard.press('Enter');
  await expect(row(page, 'Priya Nair')).toContainText('Hi Priya');
});

test('the whole example works from the keyboard', async ({ page }) => {
  await open(page);
  await pressUntilFocused(page, row(page, 'Maya Chen'));
  await page.keyboard.press('ArrowDown');
  await expect(row(page, 'Saturday hike')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(row(page, 'Saturday hike')).toHaveAttribute('aria-current', 'true');
  await expect(composer(page)).toBeFocused();

  // The messages are one tab stop; Enter moves into a message, and Tab between its controls
  const newest = message(page, 'It is on my phone and on paper.');
  await pressUntilFocused(page, newest, 'Shift+Tab');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, newest.getByRole('button', { name: 'Tapback' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('button', { name: '👍', exact: true }));
  await page.keyboard.press('Enter');
  await expect(newest.getByRole('button', { name: '👍 1: You' })).toBeVisible();
  // Mantine gives the focus back a moment after the popover closes, unless Tab is pressed first
  await expect(newest.getByRole('button', { name: 'Tapback' })).toBeFocused();

  await pressUntilFocused(page, newest.getByRole('button', { name: 'More actions' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('menuitem', { name: 'Delete' }), 'ArrowDown');
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Delete message?' });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(newest).toHaveCount(0);
});

test.describe('on a phone', () => {
  test.use({ ...PHONE, allowConsole: [PLAYWRIGHT_FIREFOX_NOTICE] });

  test('the list and the conversation are two screens, with a way back', async ({ page }) => {
    await open(page);
    await expect(row(page, 'Maya Chen')).toBeVisible();
    await expect(feed(page)).toBeHidden();

    await row(page, 'Sam Rivera').click();
    await expect(page.getByRole('heading', { name: 'Sam Rivera' })).toBeVisible();
    await expect(page.getByRole('navigation')).not.toBeInViewport();
    await expect(page.getByText('2 unread in other conversations')).toHaveCount(1);

    await page.getByRole('button', { name: 'Back to messages' }).click();
    await expect(row(page, 'Sam Rivera')).toBeFocused();
    await expect(row(page, 'Sam Rivera')).not.toHaveAccessibleName(/unread/);
  });

  test('a long press opens the actions as one menu: tapbacks, Reply and the rest', async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'the touch is sent through the DevTools protocol');
    await open(page);
    await row(page, 'Maya Chen').click();
    const own = message(page, NEWEST_OWN);
    await expect(own.locator('.mantine-Message-actions')).toHaveCSS('opacity', '0');

    const box = (await own.locator('.mantine-Message-body').boundingBox())!;
    const touch = await context.newCDPSession(page);
    const touchPoints = [{ x: box.x + 20, y: box.y + 10 }];
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
    await expect(page.getByRole('menu')).toBeVisible();
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.getByRole('menuitem')).toHaveText([
      '❤️',
      '👍',
      '👎',
      '😂',
      '‼️',
      '❓',
      'Reply',
      'Copy',
      'Edit',
      'Undo Send',
      'Delete',
    ]);
    await page.getByRole('menuitem', { name: '❤️' }).click();
    await expect(own.getByRole('button', { name: '❤️ 1: You' })).toBeVisible();
  });
});

async function openIn(browser: Browser, phone: boolean, theme: ColorScheme) {
  const context = await browser.newContext(
    phone ? PHONE : { viewport: { width: 1280, height: 900 } }
  );
  const page = await context.newPage();
  const unexpected = watchConsole(page, [PLAYWRIGHT_FIREFOX_NOTICE]);
  await open(page, theme);
  return { context, page, unexpected };
}

for (const theme of ['light', 'dark'] as const) {
  for (const phone of [false, true]) {
    test(`has no axe violations: ${theme}, ${phone ? 'phone' : 'desktop'}`, async ({ browser }) => {
      const { context, page, unexpected } = await openIn(browser, phone, theme);
      await expectNoAxeViolations(page, 'the list of conversations');

      await row(page, 'Saturday hike').click();
      await expect(feed(page)).toBeVisible();
      await expectNoAxeViolations(page, 'a group conversation');

      if (phone) {
        await page.getByRole('button', { name: 'Back to messages' }).click();
      }
      await row(page, 'Maya Chen').click();
      await expectNoAxeViolations(page, 'a conversation with tapbacks, a reply and Read');

      const own = message(page, NEWEST_OWN);
      await own.hover();
      await own.getByRole('button', { name: 'More actions' }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the menu of a message');

      await page.getByRole('menuitem', { name: 'Delete' }).click();
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the delete dialog');
      await page.getByRole('button', { name: 'Cancel' }).click();

      await composer(page).fill('See you there');
      await expectNoAxeViolations(page, 'a message typed, with Send');
      // On a phone Enter makes a new line: the button sends
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(page.getByRole('status').filter({ hasText: 'Maya is typing' })).toBeVisible();
      await expectNoAxeViolations(page, 'the typing bubble');

      if (phone) {
        await page.getByRole('button', { name: 'Back to messages' }).click();
      }
      await page.getByRole('button', { name: 'New message' }).click();
      await expect(page.getByRole('combobox', { name: 'To:' })).toBeFocused();
      await expectNoAxeViolations(page, 'a new message');

      expect(unexpected(), 'console errors and warnings').toEqual([]);
      await context.close();
    });
  }
}
