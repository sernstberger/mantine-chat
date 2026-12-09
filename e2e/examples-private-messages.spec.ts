import type { Browser, Locator, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { PLAYWRIGHT_FIREFOX_NOTICE } from './support/firefox';
import { tabKey } from './support/keys';
import { expect, openStory, test, watchConsole, type ColorScheme } from './support/story';

const STORY = 'apps-privatemessages--private-messages';
const PHONE = { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } };
const NEWEST_OWN = 'Can you look at it before then?';

/** The sample chats count back from now: a fixed clock keeps the newest message five minutes old */
async function open(page: Page, theme: ColorScheme = 'light') {
  await page.clock.setFixedTime(new Date(2026, 10, 13, 15, 30));
  await openStory(page, STORY, { theme, reducedMotion: true });
}

const row = (page: Page, title: string) =>
  page.getByRole('navigation').getByRole('button', { name: new RegExp(`^${title}`) });
const feed = (page: Page) => page.getByRole('feed', { name: 'Messages' });
const message = (page: Page, text: string) =>
  feed(page).locator('[data-message-id]', { hasText: text });
const bubble = (item: Locator) => item.locator('.mantine-Message-body');
const composer = (page: Page) => page.getByRole('textbox', { name: 'Type a message' });
const box = async (target: Locator) => (await target.boundingBox())!;

async function openMenu(page: Page, item: Locator) {
  // The menu that was closed before has left the page
  await expect(page.getByRole('menu')).toHaveCount(0);
  await item.hover();
  const more = item.getByRole('button', { name: 'More actions' });
  await more.click();
  await expect(page.getByRole('menu')).toBeVisible();
  // The menu takes the focus a moment after it opens
  await expect(more).not.toBeFocused();
}

async function pressUntilFocused(page: Page, target: Locator, key = tabKey(page)) {
  for (let presses = 0; presses < 30; presses += 1) {
    if (await target.evaluate((node) => node === document.activeElement).catch(() => false)) {
      break;
    }
    await page.keyboard.press(key);
  }
  await expect(target).toBeFocused();
}

test('the time and the ticks are inside the bubble, and each tick has its word', async ({
  page,
}) => {
  await open(page);

  for (const [text, word] of [
    [NEWEST_OWN, 'Sent'],
    ['Here is the list for Saturday.', 'Delivered'],
    ['A box of the oranges then.', 'Read'],
  ]) {
    const inside = bubble(message(page, text));
    await expect(inside.locator('time')).toBeVisible();
    await expect(inside.getByRole('img', { name: word, exact: true })).toBeVisible();
    // The word is the name of the icon, not text beside it
    await expect(inside.locator('.mantine-Message-status')).toHaveText('');
  }

  // What others wrote has the time and no ticks
  const theirs = bubble(message(page, 'Too much to type'));
  await expect(theirs.locator('time')).toHaveText('3:09 PM');
  await expect(theirs.getByRole('img')).toHaveCount(0);

  // Yours stand on the right and theirs on the left
  const list = await box(feed(page));
  const mine = await box(bubble(message(page, NEWEST_OWN)));
  expect(mine.x + mine.width).toBeGreaterThan(list.x + list.width / 2);
  expect((await box(theirs)).x).toBeLessThan(list.x + list.width / 2);
});

test('the first bubble of a run has a tail, and the ones after it have none', async ({ page }) => {
  await open(page);
  const tail = (text: string) =>
    bubble(message(page, text)).evaluate((node) => getComputedStyle(node, '::before').content);
  expect(await tail('Yes, just in.')).not.toBe('none');
  expect(await tail('Thanks for dinner!')).toBe('none');
  expect(await tail('Did you get home OK?')).not.toBe('none');
  // A notice is a chip, not a bubble
  expect(await tail('Only the two of you')).toBe('none');
});

test('the chats show the last message with its ticks, unread counts and a muted chat', async ({
  page,
}) => {
  await open(page);
  await expect(row(page, 'Nora Lindqvist')).toContainText('Sent: Can you look at it before then?');
  await expect(row(page, 'Ines Marchetti')).toContainText('Delivered: Sure. See you at 8.');
  await expect(row(page, 'Ines Marchetti')).toContainText('Thu');
  await expect(row(page, 'Marek Novak')).toContainText('Read: Thanks again for the lift!');
  await expect(row(page, 'Theo Okafor')).toContainText('2 unread');
  await expect(row(page, 'Theo Okafor')).not.toContainText('Muted');
  await expect(row(page, 'Book club')).toContainText('Theo: Seconded.');
  await expect(row(page, 'Book club')).toContainText('Muted');
  await expect(row(page, 'Book club')).toContainText('3 unread');

  await expect(page.getByRole('heading', { name: 'Nora Lindqvist' })).toBeVisible();
  await expect(page.getByRole('main').getByText('online', { exact: true })).toBeVisible();

  // Opening a chat reads it: a line marks where the unread messages start
  await row(page, 'Theo Okafor').click();
  await expect(page.getByText('last seen today at 9:12 AM')).toBeVisible();
  await expect(row(page, 'Theo Okafor')).not.toContainText('unread');
  await expect(feed(page).getByText('Unread messages')).toBeVisible();
  await expect(composer(page)).toBeFocused();

  await row(page, 'Book club').click();
  await expect(page.getByRole('main').getByText('Nora, Ines, Theo, You')).toBeVisible();
  // In a group the first bubble of someone else starts with their name
  await expect(
    bubble(message(page, 'Something short this time.')).locator('.mantine-Message-author')
  ).toHaveText('Ines Marchetti');

  await page.getByRole('textbox', { name: 'Search' }).fill('lift');
  await expect(page.getByRole('navigation').locator('[data-conversation-list-item]')).toHaveCount(
    1
  );
  await page.getByRole('textbox', { name: 'Search' }).fill('nobody');
  await expect(page.getByRole('navigation').getByText('No chats found')).toBeVisible();
});

test('a reply shows the quote inside the bubble, with a bar and the name of who wrote it', async ({
  page,
}) => {
  await open(page);
  const answer = message(page, 'Those look amazing.');
  const quote = bubble(answer).getByRole('button', { name: /In reply to/ });
  await expect(quote).toContainText('Nora Lindqvist');
  await expect(quote).toContainText('Look what the market had this morning');
  await expect(quote.locator('img')).toBeVisible();
  expect(parseFloat(await quote.evaluate((node) => getComputedStyle(node).borderLeftWidth))).toBe(
    4
  );
  await quote.click();
  await expect(message(page, 'Look what the market had this morning').first()).toBeFocused();

  // Your own reply quotes the message with the name of its author, and a quote of you says "You"
  const theirs = message(page, 'Too much to type');
  await theirs.hover();
  await theirs.getByRole('button', { name: 'Reply' }).click();
  await expect(composer(page)).toBeFocused();
  await page.keyboard.type('Say it again?');
  await page.keyboard.press('Enter');
  await expect(
    bubble(message(page, 'Say it again?')).getByRole('button', { name: /In reply to/ })
  ).toContainText('Nora Lindqvist');
});

test('a reaction hangs under the corner of the bubble', async ({ page }) => {
  await open(page);
  const theirs = message(page, 'Too much to type');
  await theirs.hover();
  await theirs.getByRole('button', { name: 'React' }).click();
  await page.getByRole('button', { name: '😂', exact: true }).click();
  const badge = theirs.getByRole('button', { name: '😂 1: You' });
  await expect(badge).toHaveAttribute('aria-pressed', 'true');
  const around = await box(bubble(theirs));
  const chip = await box(badge);
  const bottom = around.y + around.height;
  expect(chip.y).toBeLessThan(bottom);
  expect(chip.y + chip.height).toBeGreaterThan(bottom);
  expect(chip.x).toBeGreaterThanOrEqual(around.x);

  await badge.click();
  await expect(badge).toHaveCount(0);
});

test('a recording ends when you open another chat: it is never sent there', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Record a voice message' }).click();
  const recorder = page.getByRole('group', { name: 'Recording a voice message' });
  await expect(recorder.getByRole('timer')).toBeVisible();

  await row(page, 'Book club').click();
  await expect(recorder).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Send the voice message' })).toHaveCount(0);
  await expect(composer(page)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Record a voice message' })).toBeVisible();
});

test('a voice message plays in the bubble, and the microphone records one of your own', async ({
  page,
}) => {
  await open(page);
  const player = feed(page).getByRole('group', { name: 'Voice message' });
  await expect(player).toHaveCount(1);
  await expect(player.getByRole('button').first()).toBeVisible();

  // The microphone stands where Send is while there is nothing to send
  const send = page.getByRole('button', { name: 'Send', exact: true });
  const record = page.getByRole('button', { name: 'Record a voice message' });
  await expect(record).toBeVisible();
  await expect(send).toHaveCount(0);
  await composer(page).fill('Hello');
  await expect(send).toBeVisible();
  await expect(record).toHaveCount(0);
  await composer(page).fill('');

  // Escape cancels a recording and gives the text box the focus back
  await record.click();
  const recorder = page.getByRole('group', { name: 'Recording a voice message' });
  await expect(recorder.getByRole('button', { name: 'Send the voice message' })).toBeFocused();
  await expect(recorder.getByRole('timer')).toHaveText('0:01');
  await page.keyboard.press('Escape');
  await expect(recorder).toHaveCount(0);
  await expect(composer(page)).toBeFocused();
  await expect(player).toHaveCount(1);

  await record.click();
  await recorder.getByRole('button', { name: 'Send the voice message' }).click();
  await expect(player).toHaveCount(2);
  await expect(composer(page)).toBeFocused();
  const mine = feed(page)
    .locator('[data-message-id]')
    .filter({ has: page.getByRole('group', { name: 'Voice message' }) })
    .last();
  await expect(mine.locator('.mantine-Message-root')).toHaveAttribute('data-own', 'true');
  await expect(row(page, 'Nora Lindqvist')).toContainText('Voice message');
  // One tick, two ticks, then read
  await expect(bubble(mine).getByRole('img', { name: 'Read', exact: true })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Nora is typing' })).toHaveCount(1);
  await expect(message(page, 'Perfect 👌')).toBeVisible();
});

test('your own message is deleted for you or for everyone, and theirs for you only', async ({
  page,
}) => {
  await open(page);
  const dialog = page.getByRole('dialog', { name: 'Delete message?' });

  await openMenu(page, message(page, NEWEST_OWN));
  await expect(page.getByRole('menuitem')).toHaveText(['Copy', 'Delete']);
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await expect(dialog.getByRole('button')).toHaveText([
    'Cancel',
    'Delete for me',
    'Delete for everyone',
  ]);
  await dialog.getByRole('button', { name: 'Delete for everyone' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(message(page, NEWEST_OWN)).toHaveCount(0);
  const note = feed(page).locator('[data-message-id]').last();
  await expect(note).toContainText('This message was deleted');
  await expect(note.getByRole('button')).toHaveCount(0);
  await expect(row(page, 'Nora Lindqvist')).toContainText('This message was deleted');

  const own = message(page, 'Here is the list for Saturday.');
  await openMenu(page, own);
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await dialog.getByRole('button', { name: 'Delete for me' }).click();
  await expect(own).toHaveCount(0);
  await expect(feed(page).getByText('This message was deleted')).toHaveCount(1);

  const theirs = message(page, 'Too much to type');
  await openMenu(page, theirs);
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await expect(dialog.getByRole('button')).toHaveText(['Cancel', 'Delete for me']);
  await dialog.getByRole('button', { name: 'Delete for me' }).click();
  await expect(theirs).toHaveCount(0);
});

test('emoji and attach are in the field, and the round button is after it', async ({ page }) => {
  await open(page);
  const field = await box(page.locator('.mantine-Composer-field'));
  const inField = async (name: string) => {
    const button = await box(page.getByRole('button', { name }));
    return button.x >= field.x && button.x + button.width <= field.x + field.width;
  };
  expect(await inField('Emoji')).toBe(true);
  expect(await inField('Attach photos and files')).toBe(true);
  expect(await inField('Record a voice message')).toBe(false);

  await composer(page).fill('See you Saturday');
  expect(await inField('Send')).toBe(false);
  await composer(page).press(
    'ArrowLeft+ArrowLeft+ArrowLeft+ArrowLeft+ArrowLeft+ArrowLeft+ArrowLeft+ArrowLeft+ArrowLeft'
  );
  await page.getByRole('button', { name: 'Emoji' }).click();
  await page.getByPlaceholder('Search emojis').fill('rocket');
  await page
    .getByRole('gridcell', { name: /rocket/i })
    .first()
    .click();
  await page.keyboard.press('Escape');
  await expect(composer(page)).toBeFocused();
  await expect(composer(page)).toHaveValue('See you🚀 Saturday');

  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const sent = message(page, 'See you🚀 Saturday');
  await expect(bubble(sent).getByRole('img', { name: 'Delivered', exact: true })).toBeVisible();
  await expect(bubble(sent).getByRole('img', { name: 'Read', exact: true })).toBeVisible();
  await expect(composer(page)).toBeFocused();
});

test('a photo opens in the viewer, and a document is a file in the bubble', async ({ page }) => {
  await open(page);
  await feed(page).getByRole('button', { name: 'Open image market-stall.svg' }).click();
  const viewer = page.getByRole('dialog', { name: 'Gallery' });
  await expect(viewer.getByRole('img', { name: 'market-stall.svg' }).first()).toBeInViewport();
  await viewer.getByRole('button', { name: 'Close' }).click();
  await expect(viewer).toBeHidden();

  const file = bubble(message(page, 'Here is the list for Saturday.'));
  await expect(file.getByRole('button', { name: 'Open file saturday-list.pdf' })).toBeVisible();
  await expect(file.getByRole('link', { name: 'Download saturday-list.pdf' })).toBeVisible();
});

test('the whole example works from the keyboard', async ({ page }) => {
  await open(page);
  // The chats are one tab stop, on the open one
  await pressUntilFocused(page, row(page, 'Nora Lindqvist'));
  await page.keyboard.press('ArrowDown');
  await expect(row(page, 'Theo Okafor')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(row(page, 'Theo Okafor')).toHaveAttribute('aria-current', 'true');
  await expect(composer(page)).toBeFocused();

  // The messages are one tab stop; Enter moves into a message, and Tab between its controls
  const newest = message(page, 'I can bring the cables.');
  await pressUntilFocused(page, newest, tabKey(page, true));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, newest.getByRole('button', { name: 'React' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('button', { name: '👍', exact: true }));
  await page.keyboard.press('Enter');
  await expect(newest.getByRole('button', { name: '👍 1: You' })).toBeVisible();
  await expect(newest.getByRole('button', { name: 'React' })).toBeFocused();

  await pressUntilFocused(page, newest.getByRole('button', { name: 'More actions' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('menuitem', { name: 'Delete' }), 'ArrowDown');
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Delete message?' });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press(tabKey(page));
  await page.keyboard.press('Enter');
  await expect(newest).toHaveCount(0);

  // The microphone, the recording and its send button
  await pressUntilFocused(page, page.getByRole('button', { name: 'Record a voice message' }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Send the voice message' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(feed(page).getByRole('group', { name: 'Voice message' })).toHaveCount(1);
  await expect(composer(page)).toBeFocused();
});

test.describe('on a phone', () => {
  test.use({ ...PHONE, allowConsole: [PLAYWRIGHT_FIREFOX_NOTICE] });

  test('the chats and the conversation are two screens, with a way back', async ({ page }) => {
    await open(page);
    await expect(row(page, 'Nora Lindqvist')).toBeVisible();
    await expect(feed(page)).toBeHidden();

    await row(page, 'Theo Okafor').click();
    await expect(page.getByRole('heading', { name: 'Theo Okafor' })).toBeVisible();
    await expect(page.getByRole('navigation')).not.toBeInViewport();
    const list = await box(feed(page));
    const theirs = await box(bubble(message(page, 'I can bring the cables.')));
    expect(theirs.x + theirs.width).toBeLessThanOrEqual(list.x + list.width);

    await page.getByRole('button', { name: 'Back to chats' }).click();
    await expect(row(page, 'Theo Okafor')).toBeFocused();
    await expect(row(page, 'Theo Okafor')).not.toContainText('unread');
  });

  test('a long press opens the actions as one menu', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'the touch is sent through the DevTools protocol');
    await open(page);
    await row(page, 'Nora Lindqvist').click();
    const own = message(page, NEWEST_OWN);
    await expect(own.locator('.mantine-Message-actions')).toHaveAttribute('data-display', 'menu');
    // The conversation is still settling after the row was pressed: wait until a touch reaches the bubble
    await expect
      .poll(() =>
        bubble(own).evaluate((element) => {
          const { x, y } = element.getBoundingClientRect();
          return element.contains(document.elementFromPoint(x + 20, y + 10));
        })
      )
      .toBe(true);
    const at = await box(bubble(own));
    const touch = await context.newCDPSession(page);
    const touchPoints = [{ x: at.x + 20, y: at.y + 10 }];
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
    await expect(page.getByRole('menu')).toBeVisible();
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.getByRole('menuitem')).toHaveText([
      '👍',
      '❤️',
      '😂',
      '😮',
      '😢',
      '🙏',
      // More emoji: the picker, as on the bar
      '',
      'Reply',
      'Copy',
      'Delete',
    ]);
    await expect(page.getByRole('menuitem', { name: 'More emoji' })).toBeVisible();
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
      const back = async () => {
        if (phone) {
          await page.getByRole('button', { name: 'Back to chats' }).click();
        }
      };
      await expectNoAxeViolations(page, 'the chats');

      await row(page, 'Book club').click();
      await expect(feed(page)).toBeVisible();
      await expectNoAxeViolations(page, 'a group chat with a quote');

      await back();
      await row(page, 'Theo Okafor').click();
      await expectNoAxeViolations(page, 'a chat with the unread line');

      await back();
      await row(page, 'Marek Novak').click();
      await expectNoAxeViolations(page, 'a chat with a deleted message');

      await back();
      await row(page, 'Nora Lindqvist').click();
      await expectNoAxeViolations(page, 'a chat with a photo, a voice message, a file and ticks');

      const own = message(page, NEWEST_OWN);
      await own.hover();
      await own.getByRole('button', { name: 'More actions' }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the menu of a message');

      await page.getByRole('menuitem', { name: 'Delete' }).click();
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the delete dialog with two scopes');
      await page.getByRole('button', { name: 'Cancel' }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);

      await page.getByRole('button', { name: 'Record a voice message' }).click();
      await expect(page.getByRole('timer')).toBeVisible();
      await expectNoAxeViolations(page, 'a recording');
      await page.getByRole('button', { name: 'Cancel the recording' }).click();

      await page.getByRole('button', { name: 'Emoji' }).click();
      await expect(page.getByPlaceholder('Search emojis')).toBeVisible();
      await expect(page.locator('.mantine-Popover-dropdown')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the emoji picker');
      await page.keyboard.press('Escape');
      await expect(page.getByPlaceholder('Search emojis')).toBeHidden();

      await composer(page).fill('See you there');
      await expectNoAxeViolations(page, 'a message typed, with Send');
      // On a phone Enter makes a new line: the button sends
      await page.getByRole('button', { name: 'Send', exact: true }).click();
      await expect(page.getByRole('status').filter({ hasText: 'Nora is typing' })).toBeVisible();
      await expectNoAxeViolations(page, 'the typing bubble');

      expect(unexpected(), 'console errors and warnings').toEqual([]);
      await context.close();
    });
  }
}
