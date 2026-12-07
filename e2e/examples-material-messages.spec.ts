import type { Browser, Locator, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { PLAYWRIGHT_FIREFOX_NOTICE } from './support/firefox';
import { tabKey } from './support/keys';
import { expect, openStory, test, watchConsole, type ColorScheme } from './support/story';

const STORY = 'apps-materialmessages--material-messages';
const PHONE = { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } };
const NEWEST_OWN = 'No rush. I will wait by the entrance.';

/** The sample conversations count back from now: a fixed clock keeps the times of the messages the same */
async function open(page: Page, theme: ColorScheme = 'light') {
  await page.clock.setFixedTime(new Date(2026, 10, 13, 15, 30));
  await openStory(page, STORY, { theme, reducedMotion: true });
}

const row = (page: Page, title: string) =>
  page.getByRole('navigation').getByRole('button', { name: new RegExp(`^${title}`) });
const feed = (page: Page) => page.getByRole('feed', { name: 'Messages' });
const message = (page: Page, text: string) =>
  feed(page).locator('[data-message-id]', { hasText: text });
// The first: a reply that quotes the text comes after the message itself
const bubble = (page: Page, text: string) =>
  message(page, text).first().locator('.mantine-Message-body');
const root = (page: Page, text: string) => message(page, text).locator('.mantine-Message-root');
const composer = (page: Page) => page.getByRole('textbox', { name: 'Text message' });
const bar = (page: Page) => page.getByRole('toolbar', { name: 'Selected messages' });
const suggestions = (page: Page) => page.getByRole('group', { name: 'Suggested replies' });

/** Where an element is once the list has stopped scrolling to its newest message */
async function settledBox(target: Locator) {
  let box = await target.boundingBox();
  await expect(async () => {
    const before = box;
    box = await target.boundingBox();
    expect(box).toEqual(before);
  }).toPass();
  return box!;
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

test('the corners of a bubble follow its place in a run, on the side of who wrote it', async ({
  page,
}) => {
  await open(page);
  await expect(bubble(page, 'Got them! Two seats in row F.')).toHaveCSS(
    'border-radius',
    '20px 20px 4px'
  );
  await expect(bubble(page, 'Doors open at 7.')).toHaveCSS('border-radius', '20px 4px 4px 20px');
  await expect(bubble(page, 'I can pick you up on the way.')).toHaveCSS(
    'border-radius',
    '20px 4px 20px 20px'
  );
  await expect(bubble(page, 'Running a few minutes late.')).toHaveCSS(
    'border-radius',
    '20px 20px 20px 4px'
  );
  await expect(bubble(page, 'The train is stuck')).toHaveCSS('border-radius', '4px 20px 20px 4px');
  await expect(bubble(page, 'Save me a seat?')).toHaveCSS('border-radius', '4px 20px 20px');
  await expect(bubble(page, 'You are the best.')).toHaveCSS('border-radius', '20px');
  await expect(feed(page).locator('.mantine-Message-avatar')).toHaveCount(0);
});

test('the time of a message shows when its bubble is pressed, and Read stays under your last one', async ({
  page,
}) => {
  await open(page);
  const own = message(page, NEWEST_OWN);
  await expect(own.locator('.mantine-Message-status')).toHaveText('Read 3:01 PM');
  await expect(feed(page).locator('.mantine-Message-time:not([data-hidden])')).toHaveCount(0);

  await bubble(page, 'Doors open at 7.').click();
  const time = message(page, 'Doors open at 7.').locator('.mantine-Message-time');
  await expect(time).toBeVisible();
  await expect(feed(page).locator('.mantine-Message-time:not([data-hidden])')).toHaveCount(1);

  await bubble(page, 'Doors open at 7.').click();
  await expect(time).toHaveAttribute('data-hidden', 'true');
});

test('a second press on Delete while the dialog fades out deletes nothing more', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 10, 13, 15, 30));
  await openStory(page, STORY);
  await bubble(page, 'Doors open at 7.').click({ button: 'right' });
  await bar(page).getByRole('button', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete message?' });
  await dialog.getByRole('button', { name: 'Delete' }).dblclick();
  await expect(message(page, 'Doors open at 7.')).toHaveCount(0);
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText('Message deleted')).toBeAttached();
  await expect(page.getByText('0 messages deleted')).toHaveCount(0);
});

test('a right-click picks a message, presses pick more, and Delete asks before it removes them', async ({
  page,
}) => {
  await open(page);
  await bubble(page, 'Doors open at 7.').click({ button: 'right' });
  await expect(bar(page)).toBeVisible();
  await expect(bar(page).getByRole('heading')).toHaveText('1 selected');
  await expect(root(page, 'Doors open at 7.')).toHaveAttribute('data-selected', 'true');
  await expect(page.getByRole('heading', { name: 'Maya Chen' })).toHaveCount(0);
  await expect(suggestions(page)).toHaveCount(0);

  await message(page, 'Save me a seat?').click();
  await message(page, 'You are the best.').click();
  await expect(bar(page).getByRole('heading')).toHaveText('3 selected');
  // More than one: nothing to react to or to answer
  await expect(bar(page).getByRole('button', { name: 'React' })).toHaveCount(0);
  await message(page, 'You are the best.').click();
  await expect(bar(page).getByRole('heading')).toHaveText('2 selected');
  // A press picks: it does not show the time of the bubble
  await expect(feed(page).locator('.mantine-Message-time:not([data-hidden])')).toHaveCount(0);

  await bar(page).getByRole('button', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete 2 messages?' });
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(bar(page).getByRole('heading')).toHaveText('2 selected');

  await bar(page).getByRole('button', { name: 'Delete' }).click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(message(page, 'Doors open at 7.')).toHaveCount(0);
  await expect(message(page, 'Save me a seat?')).toHaveCount(0);
  await expect(bar(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Maya Chen' })).toBeVisible();
  await expect(composer(page)).toBeFocused();
  // The run closed up: the bubble before the deleted one is now the last of it
  await expect(bubble(page, 'The train is stuck')).toHaveCSS('border-radius', '4px 20px 20px');
});

test('the contextual bar copies, reacts, answers and selects all', async ({
  page,
  context,
  browserName,
}) => {
  // Only Chromium lets a test read the clipboard
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  }
  await open(page);
  await bubble(page, 'Doors open at 7.').click({ button: 'right' });
  await message(page, 'Save me a seat?').click();
  await bar(page).getByRole('button', { name: 'Copy' }).click();
  await expect(bar(page)).toHaveCount(0);
  if (browserName === 'chromium') {
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'Doors open at 7.\nSave me a seat?'
    );
  }
  await expect(message(page, 'Doors open at 7.')).toBeFocused();

  await bubble(page, 'Save me a seat?').click({ button: 'right' });
  await bar(page).getByRole('button', { name: 'React' }).click();
  await page.getByRole('button', { name: '😂' }).click();
  await expect(
    message(page, 'Save me a seat?').getByRole('button', { name: '😂 1: You' })
  ).toBeVisible();
  await expect(bar(page)).toHaveCount(0);

  await bubble(page, 'Save me a seat?').click({ button: 'right' });
  await bar(page).getByRole('button', { name: 'More' }).click();
  await page.getByRole('menuitem', { name: 'Select all' }).click();
  await expect(bar(page).getByRole('heading')).toHaveText('10 selected');
  await bar(page).getByRole('button', { name: 'Close selection' }).click();
  await expect(feed(page).locator('[data-selected]')).toHaveCount(0);

  await bubble(page, 'Save me a seat?').click({ button: 'right' });
  await bar(page).getByRole('button', { name: 'More' }).click();
  await page.getByRole('menuitem', { name: 'Reply' }).click();
  await expect(composer(page)).toBeFocused();
  await composer(page).fill('Of course');
  await composer(page).press('Enter');
  const answer = message(page, 'Of course');
  await expect(answer.locator('.mantine-Message-quote')).toContainText('Save me a seat?');
  await answer.locator('.mantine-Message-quote').click();
  await expect(message(page, 'Save me a seat?').first()).toBeFocused();
});

test('smart replies follow a question, and pressing one sends it', async ({ page }) => {
  await open(page);
  await expect(suggestions(page).getByRole('button')).toHaveText([
    'Yes, sounds great',
    'Sure, where?',
    'Not tonight',
  ]);
  await suggestions(page).getByRole('button', { name: 'Sure, where?' }).click();
  const sent = message(page, 'Sure, where?');
  await expect(sent.locator('.mantine-Message-root')).toHaveAttribute('data-own', 'true');
  await expect(suggestions(page)).toHaveCount(0);
  // Delivered, then Read, and only under the newest of your messages
  await expect(sent.locator('.mantine-Message-status')).toHaveText('Delivered');
  await expect(message(page, NEWEST_OWN).locator('.mantine-Message-status')).toHaveCount(0);
  await expect(sent.locator('.mantine-Message-status')).toHaveText('Read');
  await expect(page.getByRole('status').filter({ hasText: 'Maya is typing' })).toBeVisible();

  await expect(message(page, 'Great! Does 6 work for you?')).toBeVisible();
  await expect(suggestions(page).getByRole('button')).toHaveText([
    '6 works',
    'Can we do 6:30?',
    'Too early for me',
  ]);
});

test('the composer shows a microphone until there is something to send', async ({ page }) => {
  await open(page);
  const send = page.getByRole('button', { name: 'Send message' });
  await expect(send).toHaveCount(0);
  await expect(page.locator('[data-mic]')).toBeVisible();

  await page.getByRole('button', { name: 'Emoji' }).click();
  await page.getByPlaceholder('Search emojis').fill('rocket');
  await page
    .getByRole('gridcell', { name: /rocket/i })
    .first()
    .click();
  await page.keyboard.press('Escape');
  await expect(composer(page)).toHaveValue('🚀');
  await expect(composer(page)).toBeFocused();
  await expect(page.locator('[data-mic]')).toHaveCount(0);
  await send.click();
  await expect(message(page, '🚀')).toBeVisible();
  await expect(send).toHaveCount(0);

  await page.getByRole('button', { name: 'Share a location or a contact' }).click();
  await page.getByRole('menuitem', { name: 'Share location' }).click();
  await expect(message(page, 'Riverside Park, north gate')).toBeVisible();
});

test('a reaction sits on the edge of its bubble, and the button beside a bubble adds one', async ({
  page,
}) => {
  await open(page);
  const liked = message(page, 'You are the best.');
  await expect(liked.getByRole('button', { name: '❤️ 1: You' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await liked.hover();
  await liked.getByRole('button', { name: 'React' }).click();
  await page.getByRole('button', { name: '😮', exact: true }).click();
  await expect(liked.getByRole('button', { name: '😮 1: You' })).toBeVisible();
  await liked.getByRole('button', { name: '❤️ 1: You' }).click();
  await expect(liked.getByRole('button', { name: /❤️/ })).toHaveCount(0);
});

test('search filters the conversations, unread ones are bold, and Start chat opens a new one', async ({
  page,
}) => {
  await open(page);
  await expect(row(page, 'Sam Rivera')).toHaveAccessibleName(/2 unread/);
  await expect(row(page, 'Sam Rivera').locator('.mantine-ConversationList-title')).toHaveCSS(
    'font-weight',
    '700'
  );
  await page.getByRole('textbox', { name: 'Search conversations' }).fill('hike');
  await expect(page.getByRole('navigation').getByRole('button', { name: /./ })).toHaveCount(2);
  await page.getByRole('textbox', { name: 'Search conversations' }).fill('');

  await row(page, 'Saturday hike').click();
  await expect(feed(page).locator('.mantine-Message-author')).toHaveText([
    'Omar Haddad',
    'Priya Nair',
    'Omar Haddad',
    'Priya Nair',
    'Omar Haddad',
  ]);
  await expect(feed(page).locator('.mantine-Message-avatar')).toHaveCount(5);

  await page.getByRole('button', { name: 'Start chat' }).click();
  const to = page.getByRole('combobox', { name: 'To' });
  await expect(to).toBeFocused();
  await to.fill('Pri');
  await page.getByRole('option', { name: 'Priya Nair' }).click();
  await expect(page.getByRole('heading', { name: 'Priya Nair' })).toBeVisible();
  await expect(page.getByText('Say hello to Priya Nair.')).toBeVisible();
  await expect(row(page, 'Priya Nair')).toHaveAttribute('aria-current', 'true');
});

test('a menu opened as the new conversation dialog fades out keeps focus, and Escape closes it', async ({
  page,
}) => {
  await openStory(page, STORY);
  const share = page.getByRole('button', { name: 'Share a location or a contact' });
  const box = (await share.boundingBox())!;
  await page.getByRole('button', { name: 'Start chat' }).click();
  await page.getByRole('combobox', { name: 'To' }).fill('Lena');
  await page.getByRole('option', { name: 'Lena Vogel' }).click();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'New conversation' })).toBeHidden();
  expect(await menu.evaluate((node) => node.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});

test('the whole example works from the keyboard, selection included', async ({ page }) => {
  await open(page);
  await pressUntilFocused(page, row(page, 'Maya Chen'));
  await page.keyboard.press('Enter');
  await expect(composer(page)).toBeFocused();

  // The messages are one tab stop; Space picks the one that has focus
  const newest = message(page, 'Do you want to get dinner');
  await pressUntilFocused(page, newest, tabKey(page, true));
  await page.keyboard.press('ArrowUp');
  await expect(message(page, NEWEST_OWN)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(bar(page).getByRole('heading')).toHaveText('1 selected');
  await expect(message(page, NEWEST_OWN)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Space');
  await expect(bar(page).getByRole('heading')).toHaveText('2 selected');
  await page.keyboard.press('Space');
  await expect(bar(page).getByRole('heading')).toHaveText('1 selected');

  // Escape ends the selection and leaves the focus where it is
  await page.keyboard.press('Escape');
  await expect(bar(page)).toHaveCount(0);
  await expect(message(page, 'Save me a seat?')).toBeFocused();

  await page.keyboard.press('Space');
  await pressUntilFocused(
    page,
    bar(page).getByRole('button', { name: 'Delete' }),
    tabKey(page, true)
  );
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Delete message?' });
  await expect(dialog.getByRole('button', { name: 'Delete' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(message(page, 'Save me a seat?')).toHaveCount(0);
  await expect(composer(page)).toBeFocused();

  // A smart reply is a button before the text box
  await pressUntilFocused(
    page,
    suggestions(page).getByRole('button', { name: 'Not tonight' }),
    tabKey(page, true)
  );
  await page.keyboard.press('Enter');
  await expect(message(page, 'Not tonight')).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ ...PHONE, allowConsole: [PLAYWRIGHT_FIREFOX_NOTICE] });

  test('the list and the conversation are two screens, with a way back', async ({ page }) => {
    await open(page);
    await expect(row(page, 'Maya Chen')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start chat' })).toBeInViewport();
    await expect(feed(page)).toBeHidden();

    await row(page, 'Sam Rivera').click();
    await expect(page.getByRole('heading', { name: 'Sam Rivera' })).toBeVisible();
    await expect(page.getByRole('navigation')).not.toBeInViewport();

    await page.getByRole('button', { name: 'Back to conversations' }).click();
    await expect(row(page, 'Sam Rivera')).toBeFocused();
    await expect(row(page, 'Sam Rivera')).not.toHaveAccessibleName(/unread/);
  });

  test('a long press picks a message, and a tap picks one more', async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'the touch is sent through the DevTools protocol');
    await open(page);
    await row(page, 'Maya Chen').click();
    // Nothing hovers: the react button beside a bubble is left out
    await expect(message(page, NEWEST_OWN).locator('.mantine-Message-actions')).toBeHidden();

    const box = await settledBox(bubble(page, NEWEST_OWN));
    const touch = await context.newCDPSession(page);
    const touchPoints = [{ x: box.x + 20, y: box.y + 10 }];
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
    await expect(bar(page).getByRole('heading')).toHaveText('1 selected');
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(bar(page).getByRole('heading')).toHaveText('1 selected');
    await expect(page.getByRole('menu')).toHaveCount(0);

    await message(page, 'Save me a seat?').tap();
    await expect(bar(page).getByRole('heading')).toHaveText('2 selected');
    await bar(page).getByRole('button', { name: 'Close selection' }).tap();
    await expect(bar(page)).toHaveCount(0);

    await bubble(page, NEWEST_OWN).tap();
    await expect(message(page, NEWEST_OWN).locator('.mantine-Message-meta')).toHaveText(
      '3:00 PMRead 3:01 PM'
    );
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
        await page.getByRole('button', { name: 'Back to conversations' }).click();
      }
      await row(page, 'Maya Chen').click();
      await bubble(page, 'Doors open at 7.').click();
      await expectNoAxeViolations(
        page,
        'a conversation with smart replies, a reply, Read and a time'
      );

      await bubble(page, NEWEST_OWN).click({ button: 'right' });
      await message(page, 'Save me a seat?').click();
      await expect(bar(page).getByRole('heading')).toHaveText('2 selected');
      await expectNoAxeViolations(page, 'two messages selected');

      await message(page, 'Save me a seat?').click();
      await bar(page).getByRole('button', { name: 'React' }).click();
      await expect(page.getByRole('button', { name: '👍' })).toBeVisible();
      // The tooltip of the button leaves with the pointer
      await page.mouse.move(0, 0);
      await expect(page.getByRole('tooltip')).toHaveCount(0);
      await expectNoAxeViolations(page, 'the reactions of the contextual bar');
      await page.keyboard.press('Escape');

      await bar(page).getByRole('button', { name: 'More' }).click();
      await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the menu of the contextual bar');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);

      await bar(page).getByRole('button', { name: 'Delete' }).click();
      await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'the delete dialog');
      await page.getByRole('button', { name: 'Cancel' }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await bar(page).getByRole('button', { name: 'Close selection' }).click();

      await composer(page).fill('See you there');
      await expectNoAxeViolations(page, 'a message typed, with Send');
      await composer(page).press('Enter');
      await expect(page.getByRole('status').filter({ hasText: 'Maya is typing' })).toBeVisible();
      await expectNoAxeViolations(page, 'the typing bubble');

      if (phone) {
        await page.getByRole('button', { name: 'Back to conversations' }).click();
      }
      await page.getByRole('button', { name: 'Start chat' }).click();
      await expect(page.getByRole('combobox', { name: 'To' })).toBeFocused();
      await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
      await expectNoAxeViolations(page, 'a new conversation');

      expect(unexpected(), 'console errors and warnings').toEqual([]);
      await context.close();
    });
  }
}
