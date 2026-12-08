import type { Browser, Locator, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { PLAYWRIGHT_FIREFOX_NOTICE } from './support/firefox';
import { expect, openStory, test, watchConsole, type ColorScheme } from './support/story';

const STORY = 'apps-teamchat--team-chat';

const feedOf = (page: Page) => page.getByRole('feed', { name: 'Messages' });
const message = (page: Page, text: string) =>
  feedOf(page).locator('[data-message-id]', { hasText: text });
const sidebarOf = (page: Page) =>
  page.getByRole('navigation', { name: 'Channels and direct messages' });
const channel = (page: Page, name: RegExp) => sidebarOf(page).getByRole('button', { name });
const thread = (page: Page) => page.getByRole('complementary', { name: 'Thread' });
const toast = (page: Page, text: string) => page.getByRole('status').filter({ hasText: text });

async function openMenu(page: Page, row: Locator) {
  await row.hover();
  await row.getByRole('button', { name: 'More actions' }).click();
  await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
}

async function openPhone(browser: Browser, theme: ColorScheme = 'light') {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 740 },
  });
  const page = await context.newPage();
  const unexpected = watchConsole(page, [PLAYWRIGHT_FIREFOX_NOTICE]);
  await openStory(page, STORY, { theme, reducedMotion: true });
  return { context, page, unexpected };
}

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

test('the sidebar has sections, bold unread channels and mention counts', async ({ page }) => {
  await openStory(page, STORY);
  const sidebar = sidebarOf(page);
  await expect(sidebar.locator('.mantine-ConversationList-groupLabel')).toHaveText([
    'Starred',
    'Channels',
    'Direct messages',
  ]);
  await expect(channel(page, /launch/)).toHaveAttribute('aria-current', 'true');

  const general = channel(page, /general/);
  await expect(general).toHaveAccessibleName('general 2 mentions');
  await expect(general).toHaveCSS('font-weight', '700');
  // Unread without a mention: bold, and no count
  const design = channel(page, /design/);
  await expect(design).toHaveAccessibleName('design unread');
  await expect(design).toHaveCSS('font-weight', '700');
  await expect(design.locator('.mantine-Badge-root')).toHaveCount(0);
  await expect(channel(page, /random/)).toHaveCSS('font-weight', '400');
  await expect(channel(page, /Maya Chen/)).toHaveAccessibleName('Active Maya Chen 1 mention');

  await design.click();
  await expect(page.getByRole('heading', { name: '#design', exact: true })).toBeVisible();
  await expect(page.getByText('Mockups, reviews and the design system.')).toBeVisible();
  await expect(page.getByText('9 members')).toBeAttached();
  await expect(design).toHaveAccessibleName('design');
  await expect(design).toHaveCSS('font-weight', '400');
  await expect(feedOf(page).getByText('New messages')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Message' })).toHaveAttribute(
    'placeholder',
    'Message #design'
  );
  await expect(page.getByRole('textbox', { name: 'Message' })).toBeFocused();
});

test('starring moves a channel between sections, and the rail switches the workspace', async ({
  page,
}) => {
  await openStory(page, STORY);
  await channel(page, /random/).click();
  await page.getByRole('button', { name: 'Star channel' }).click();
  const starred = page.locator('.mantine-ConversationList-group').filter({ hasText: 'Starred' });
  await expect(starred.getByRole('button')).toHaveText(['launch', 'random']);

  await page.getByRole('button', { name: 'Trail Club' }).click();
  await expect(page.getByRole('heading', { name: 'Trail Club' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Trail Club' })).toHaveAttribute(
    'aria-current',
    'true'
  );
  await expect(page.getByRole('heading', { name: '#trips', exact: true })).toBeVisible();
  await expect(channel(page, /launch/)).toHaveCount(0);
});

test('rows show the name and time once per group, and the time of the rest on hover', async ({
  page,
}) => {
  await openStory(page, STORY);
  const first = message(page, 'The launch checklist is ready');
  const next = message(page, 'Two items are still open');
  await expect(first.locator('.mantine-Message-root')).toHaveAttribute('data-variant', 'row');
  await expect(first.locator('.mantine-Message-author')).toHaveText('Omar Haddad');
  await expect(first.locator('time')).toHaveText('9:31 AM');
  // The name and the time share a line
  const [name, time] = await Promise.all(
    [first.locator('.mantine-Message-author'), first.locator('time')].map((item) =>
      item.boundingBox()
    )
  );
  expect(Math.abs(name!.y + name!.height / 2 - (time!.y + time!.height / 2))).toBeLessThan(4);
  expect(time!.x).toBeGreaterThan(name!.x + name!.width);
  await expect(first.getByRole('link', { name: /launch-plan-v2\.pdf/ })).toBeVisible();

  await expect(next.locator('.mantine-Message-author')).toHaveCount(0);
  const gutter = next.locator('.mantine-Message-time');
  await expect(gutter).toHaveCSS('opacity', '0');
  await next.hover();
  await expect(gutter).toHaveCSS('opacity', '1');
  await expect(gutter).toHaveText('9:32 AM');
  const [gutterBox, body] = await Promise.all(
    [gutter, next.locator('.mantine-Message-body')].map((item) => item.boundingBox())
  );
  expect(gutterBox!.x + gutterBox!.width).toBeLessThanOrEqual(body!.x);

  await expect(message(page, 'Pricing page is mine').getByText('(edited)')).toBeVisible();
  await expect(
    feedOf(page).getByRole('link', { name: 'https://example.com/pricing-preview' })
  ).toBeVisible();
  // Mentions of you are stronger than those of others
  const mine = message(page, 'I take the migration guide').getByText('@Alex');
  await expect(mine).toHaveAttribute('data-me', 'true');
  await expect(mine).toHaveCSS('font-weight', '700');
  await expect(message(page, 'the banner is yours').getByText('@Lena')).not.toHaveAttribute(
    'data-me'
  );
});

test('the channel starts with its intro, which scrolls away with the messages', async ({
  page,
}) => {
  await openStory(page, STORY);
  await channel(page, /random/).click();
  const intro = page.getByRole('heading', { name: 'This is the very beginning of #random' });
  await expect(intro).toBeVisible();
  // Inside the scroll area, above the feed
  expect(
    await intro.evaluate(
      (node) => node.closest('.mantine-MessageList-topSection')?.nextElementSibling?.role
    )
  ).toBe('feed');
});

test('the toolbar floats over the top right of a hovered row', async ({ page }) => {
  await openStory(page, STORY, { reducedMotion: true });
  const row = message(page, 'Two items are still open');
  const bar = row.locator('.mantine-Message-actions');
  await expect(bar).toHaveCSS('opacity', '0');
  await row.hover();
  await expect(bar).toHaveCSS('opacity', '1');
  await expect(bar.getByRole('button')).toHaveCount(4);
  for (const name of ['Add reaction', 'Reply in thread', 'Share message', 'More actions']) {
    await expect(bar.getByRole('button', { name })).toBeVisible();
  }
  const [rowBox, barBox] = await Promise.all([row.boundingBox(), bar.boundingBox()]);
  expect(barBox!.y).toBeLessThan(rowBox!.y);
  expect(rowBox!.x + rowBox!.width - (barBox!.x + barBox!.width)).toBeLessThan(24);

  await bar.getByRole('button', { name: 'Add reaction' }).click();
  await page.getByRole('button', { name: '❤️' }).click();
  await expect(row.getByRole('button', { name: /^❤️ 1/ })).toHaveAttribute('aria-pressed', 'true');
  // The reactions end with a chip that adds one
  await expect(row.locator('.mantine-Message-reactionAdd')).toBeVisible();
});

test('a thread opens beside the channel, and its unread replies are read', async ({ page }) => {
  await openStory(page, STORY);
  const parent = message(page, 'Status banner: do we show it');
  const summary = parent.locator('.mantine-Message-thread');
  await expect(summary).toContainText('2 new');
  const read = message(page, 'Three things block').locator('.mantine-Message-thread');
  await expect(read).toContainText('3 replies');
  await expect(read).not.toContainText('new');

  await summary.click();
  const panel = thread(page);
  await expect(panel).toBeVisible();
  await expect(feedOf(page)).toBeVisible();
  await expect(summary).not.toContainText('new');
  // The parent sits at the top of the replies and scrolls with them
  const top = panel.locator('.mantine-MessageList-topSection');
  await expect(top.getByText('Status banner: do we show it')).toBeVisible();
  await expect(top.getByText('3 replies')).toBeVisible();
  const replies = panel.getByRole('feed', { name: 'Replies' });
  await expect(replies.locator('[data-message-id]')).toHaveCount(3);
  await expect(panel.getByRole('textbox', { name: 'Reply in thread' })).toBeFocused();

  await page.keyboard.type('The API has it: account.version.');
  await page.keyboard.press('Enter');
  await expect(replies.locator('[data-message-id]')).toHaveCount(4);
  await expect(summary).toContainText('4 replies');
  await expect(feedOf(page).getByText('The API has it')).toHaveCount(0);

  // Enter on the checkbox sends, as it submits a form
  await panel.getByRole('textbox').fill('No new field needed.');
  await panel.getByRole('checkbox', { name: 'Also send to #launch' }).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  await expect(replies.getByText('No new field needed.')).toBeVisible();
  const broadcast = message(page, 'No new field needed.');
  await expect(broadcast.locator('.mantine-Message-quote')).toContainText('Status banner');
  await expect(panel.getByRole('checkbox')).not.toBeChecked();

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(summary).toBeFocused();
});

test('Reply in thread starts a thread on any message', async ({ page }) => {
  await openStory(page, STORY);
  const row = message(page, 'QA starts Monday');
  await expect(row.locator('.mantine-Message-thread')).toHaveCount(0);
  await row.hover();
  await row.getByRole('button', { name: 'Reply in thread' }).click();
  const panel = thread(page);
  await expect(panel.locator('.mantine-MessageList-topSection')).toContainText('QA starts Monday');
  await expect(panel.getByText('No replies yet')).toBeVisible();
  // A message in the panel has no thread of its own
  await expect(panel.getByRole('button', { name: 'Reply in thread' })).toHaveCount(0);

  await panel.getByRole('textbox').fill('Two days is plenty.');
  await page.keyboard.press('Enter');
  await expect(panel.getByText('1 reply')).toBeVisible();
  await expect(panel.getByText('No replies yet')).toHaveCount(0);
  await expect(row.getByRole('button', { name: /1 reply/ })).toBeVisible();

  await panel.getByRole('button', { name: 'Close thread' }).click();
  await expect(panel).toBeHidden();
});

test('Share sends the message to another channel with a note', async ({ page }) => {
  await openStory(page, STORY, { reducedMotion: true });
  const row = message(page, 'Standup moves to 9:30');
  await row.hover();
  await row.getByRole('button', { name: 'Share message' }).click();
  const dialog = page.getByRole('dialog', { name: 'Share this message' });
  await expect(dialog.getByText('Standup moves to 9:30')).toBeVisible();
  await expect(dialog.getByLabel('Share to').locator('option')).toHaveText([
    '#general',
    '#design',
    '#random',
    'Maya Chen',
    'Omar Haddad',
    'Priya Nair',
  ]);
  await dialog.getByLabel('Share to').selectOption({ label: '#random' });
  await dialog.getByLabel('Add a note').fill('New standup time');
  await dialog.getByRole('button', { name: 'Share', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(toast(page, 'Shared to #random')).toBeVisible();

  await channel(page, /random/).click();
  const shared = message(page, 'New standup time');
  await expect(shared.locator('.mantine-Message-quote')).toContainText('Standup moves to 9:30');
});

test('the More menu copies a link and pins', async ({ page, context, browserName }) => {
  // Only Chromium lets a test read the clipboard
  const readsClipboard = browserName === 'chromium';
  if (readsClipboard) {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  }
  await openStory(page, STORY, { reducedMotion: true });
  const row = message(page, 'Standup moves to 9:30');
  await openMenu(page, row);
  await expect(page.getByRole('menuitem')).toHaveText(['Copy link', 'Pin to channel', 'Delete']);
  await page.getByRole('menuitem', { name: 'Copy link' }).click();
  await expect(toast(page, 'Link copied')).toBeVisible();
  const id = await row.getAttribute('data-message-id');
  if (readsClipboard) {
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(`message=${id}`);
  }

  await expect(page.getByText('1 pinned')).toBeVisible();
  await openMenu(page, row);
  await page.getByRole('menuitem', { name: 'Pin to channel' }).click();
  await expect(row.getByText('Pinned by you')).toBeVisible();
  await expect(row.locator('.mantine-Message-root')).toHaveAttribute('data-pinned', 'true');
  await expect(page.getByText('2 pinned')).toBeVisible();
  await openMenu(page, row);
  await page.getByRole('menuitem', { name: 'Unpin from channel' }).click();
  await expect(row.getByText('Pinned by you')).toHaveCount(0);
});

test('an admin deletes the message of someone else after a confirmation, and edits only their own', async ({
  page,
}) => {
  await openStory(page, STORY, { reducedMotion: true });
  const theirs = message(page, 'QA starts Monday');
  await openMenu(page, theirs);
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toHaveCount(0);
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete message?' });
  // No scopes: Cancel and one Delete
  await expect(dialog.locator('.mantine-Button-root')).toHaveText(['Cancel', 'Delete']);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(theirs).toBeVisible();

  await openMenu(page, theirs);
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(theirs).toHaveCount(0);

  const mine = message(page, 'Yes, send it over');
  await openMenu(page, mine);
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  const editor = mine.getByRole('textbox');
  await editor.fill('Yes, send it over tonight.');
  await editor.press('Enter');
  await expect(message(page, 'Yes, send it over tonight.').getByText('(edited)')).toBeVisible();
});

test('the composer sends with its button, someone types and answers', async ({ page }) => {
  await openStory(page, STORY);
  const composer = page.getByRole('textbox', { name: 'Message' });
  await expect(composer).toHaveAttribute('placeholder', 'Message #launch');
  const send = page.getByRole('main').getByRole('button', { name: 'Send' });
  const attach = page.getByRole('main').getByRole('button', { name: 'Attach files' });
  await expect(send).toBeDisabled();
  // Attach at the start of the bottom row, Send at its end
  const [box, attachBox, sendBox] = await Promise.all(
    [composer, attach, send].map((item) => item.boundingBox())
  );
  expect(attachBox!.y).toBeGreaterThanOrEqual(box!.y + box!.height);
  expect(sendBox!.x).toBeGreaterThan(attachBox!.x + 200);

  const chooser = page.waitForEvent('filechooser');
  await attach.click();
  await (
    await chooser
  ).setFiles({
    name: 'agenda.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Standup agenda'),
  });
  await composer.fill('Standup at 9:30 works.');
  await send.click();
  const sent = message(page, 'Standup at 9:30 works.');
  await expect(sent.getByRole('link', { name: /agenda\.txt/ })).toBeVisible();
  await expect(page.getByText('Maya is typing…')).toBeVisible();
  await expect(message(page, 'Sounds good.')).toBeVisible();
  await expect(page.getByText('Maya is typing…')).toBeHidden();
});

test('in a busy channel only the messages that mention you are announced', async ({ page }) => {
  await openStory(page, STORY);
  await page.evaluate(() => {
    const heard: string[] = [];
    (window as unknown as { heard: string[] }).heard = heard;
    new MutationObserver(() => {
      for (const region of document.querySelectorAll('[role="status"], [role="log"]')) {
        const text = region.textContent ?? '';
        if (text && heard.at(-1) !== text) {
          heard.push(text);
        }
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  await channel(page, /general/).click();
  await expect(message(page, 'Slides are in. Thanks, all.')).toBeVisible({ timeout: 15_000 });
  await expect(feedOf(page).locator('[data-message-id]')).toHaveCount(10);
  const heard = await page.evaluate(() => (window as unknown as { heard: string[] }).heard);
  expect(heard).toEqual(['Omar Haddad: @Alex you are first on the agenda.']);

  // A message that arrives in a channel that is not open marks it unread
  await channel(page, /launch/).click();
  const composer = page.getByRole('textbox', { name: 'Message' });
  await composer.fill('One');
  await composer.press('Enter');
  await expect(message(page, 'Sounds good.')).toBeVisible();
  await composer.fill('Two');
  await composer.press('Enter');
  await channel(page, /random/).click();
  await expect(channel(page, /launch/)).toHaveAccessibleName('launch 1 mention');
});

test('the whole example works without a mouse', async ({ page }) => {
  await openStory(page, STORY, { reducedMotion: true });
  const composer = page.getByRole('textbox', { name: 'Message' });

  // The channels are one tab stop; the arrow keys cross the sections
  await pressUntilFocused(page, channel(page, /launch/));
  await page.keyboard.press('ArrowDown');
  await expect(channel(page, /general/)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(composer).toBeFocused();

  // Into the newest message: its toolbar shows, and Reply in thread opens the panel
  const newest = message(page, 'Standup moves to 9:30');
  await pressUntilFocused(page, newest, 'Shift+Tab');
  await expect(newest.locator('.mantine-Message-actions')).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, newest.getByRole('button', { name: 'Reply in thread' }));
  await page.keyboard.press('Enter');
  const panel = thread(page);
  await expect(panel.getByRole('textbox')).toBeFocused();
  await page.keyboard.type('Noted.');
  await page.keyboard.press('Enter');
  await expect(panel.getByText('1 reply')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(newest.getByRole('button', { name: 'Reply in thread' })).toBeFocused();

  // Share from the toolbar, Delete from the menu; Escape steps back out to the message
  const enter = async (name: string) => {
    await page.keyboard.press('Escape');
    await expect(newest).toBeFocused();
    await page.keyboard.press('Enter');
    await pressUntilFocused(page, newest.getByRole('button', { name }));
  };
  await enter('Share message');
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Share this message' });
  await expect(dialog).toBeVisible();
  await pressUntilFocused(page, dialog.getByRole('button', { name: 'Share', exact: true }));
  await page.keyboard.press('Enter');
  await expect(toast(page, 'Shared to #general')).toBeVisible();

  await expect(dialog).toHaveCount(0);
  // A share is done: focus is on the shared message, and Enter goes back into its controls
  await expect(newest).toBeFocused();
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, newest.getByRole('button', { name: 'More actions' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('menuitem', { name: 'Delete' }), 'ArrowDown');
  await page.keyboard.press('Enter');
  const confirm = page.getByRole('dialog', { name: 'Delete message?' });
  await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(newest).toHaveCount(0);
});

test('on a phone the names of a reaction wrap inside the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openStory(page, STORY);
  await channel(page, /general/).click();
  const reaction = feedOf(page).getByRole('button', { name: /^☕/ });
  await reaction.click();
  await expect(reaction).toHaveAccessibleName(/Jonas Berg, and You$/);
  await page.mouse.move(0, 0);
  await reaction.hover();
  const tooltip = page.getByRole('tooltip').filter({ hasText: 'and You' });
  await expect(tooltip).toHaveCSS('opacity', '1');
  const box = (await tooltip.boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('on a phone the sidebar, the channel and the thread are three screens', async ({
  browser,
}) => {
  const { context, page, unexpected } = await openPhone(browser);
  const sidebar = sidebarOf(page);
  await expect(sidebar).toBeVisible();
  await expect(feedOf(page)).toBeHidden();
  expect((await sidebar.boundingBox())!.width).toBe(390);

  await channel(page, /launch/).tap();
  await expect(feedOf(page)).toBeVisible();
  await expect(sidebar).not.toBeInViewport();
  await expect(page.getByRole('heading', { name: '#launch', exact: true })).toBeVisible();

  await message(page, 'Status banner: do we')
    .getByRole('button', { name: /3 replies/ })
    .tap();
  const panel = thread(page);
  await expect(panel).toBeVisible();
  expect((await panel.boundingBox())!.width).toBe(390);
  await expect(panel.getByRole('checkbox', { name: 'Also send to #launch' })).toBeVisible();
  await panel.getByRole('button', { name: 'Close thread' }).tap();
  await expect(panel).toBeHidden();

  await page.getByRole('button', { name: 'Back to channels' }).tap();
  await expect(sidebar).toBeVisible();
  await expect(channel(page, /launch/)).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect(unexpected()).toEqual([]);
  await context.close();
});

test('on a touch screen a long press opens every action of a row as one menu', async ({
  browser,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'the touch is sent through the DevTools protocol');
  const { context, page, unexpected } = await openPhone(browser);
  await channel(page, /launch/).tap();
  const row = message(page, 'Two items are still open');
  const bar = row.locator('.mantine-Message-actions');
  await expect(bar).toHaveAttribute('data-display', 'menu');

  const box = (await row.locator('.mantine-Message-body').boundingBox())!;
  const touch = await context.newCDPSession(page);
  const touchPoints = [{ x: box.x + 20, y: box.y + 10 }];
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  await expect(page.getByRole('menu')).toBeVisible();
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  for (const name of [
    'Reply in thread',
    'Share message',
    'Copy link',
    'Pin to channel',
    'Delete',
  ]) {
    await expect(page.getByRole('menuitem', { name })).toBeVisible();
  }
  await page.getByRole('menuitem', { name: 'Reply in thread' }).tap();
  await expect(thread(page).getByText('No replies yet')).toBeVisible();
  expect(unexpected()).toEqual([]);
  await context.close();
});

for (const theme of ['light', 'dark'] as const) {
  test(`has no axe violations on a desktop: ${theme}`, async ({ page }) => {
    await openStory(page, STORY, { theme, reducedMotion: true });
    await expect(feedOf(page)).toBeVisible();
    await expectNoAxeViolations(page, 'the channel');

    const row = message(page, 'Two items are still open');
    await row.hover();
    await expectNoAxeViolations(page, 'a hovered row with its toolbar and gutter time');

    await openMenu(page, row);
    await expectNoAxeViolations(page, 'the More menu');
    await page.getByRole('menuitem', { name: 'Pin to channel' }).click();
    await expect(row.getByText('Pinned by you')).toBeVisible();
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expectNoAxeViolations(page, 'a pinned message');

    await openMenu(page, row);
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    const confirm = page.getByRole('dialog', { name: 'Delete message?' });
    await expect(confirm).toHaveCSS('opacity', '1');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expectNoAxeViolations(page, 'the delete dialog');
    await confirm.getByRole('button', { name: 'Cancel' }).click();
    await expect(confirm).toBeHidden();

    await row.hover();
    await row.getByRole('button', { name: 'Share message' }).click();
    const share = page.getByRole('dialog', { name: 'Share this message' });
    await expect(share).toHaveCSS('opacity', '1');
    await expectNoAxeViolations(page, 'the share dialog');
    await share.getByRole('button', { name: 'Share', exact: true }).click();
    await expect(toast(page, 'Shared to #general')).toBeVisible();
    await expect(share).toHaveCount(0);
    await expectNoAxeViolations(page, 'the toast');
    // It fades out after a few seconds: its text is not judged halfway
    await expect(toast(page, 'Shared to #general')).toHaveCount(0);

    await row.hover();
    await row.getByRole('button', { name: 'Reply in thread' }).click();
    await expect(thread(page).getByText('No replies yet')).toBeVisible();
    await expectNoAxeViolations(page, 'a new thread');
    await page.keyboard.press('Escape');
    await message(page, 'Status banner: do we')
      .getByRole('button', { name: /3 replies/ })
      .click();
    await expect(thread(page).getByRole('feed')).toBeVisible();
    await expectNoAxeViolations(page, 'a thread with replies');
    await page.keyboard.press('Escape');

    await channel(page, /design/).click();
    await expect(feedOf(page).getByText('New messages')).toBeVisible();
    await expectNoAxeViolations(page, 'a channel with unread messages and its intro');
    await channel(page, /Maya Chen/).click();
    await page.getByRole('textbox', { name: 'Message' }).fill('On my way');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Maya is typing…')).toBeVisible();
    await expectNoAxeViolations(page, 'a direct message while the other person types');
  });

  test(`has no axe violations on a phone: ${theme}`, async ({ browser }) => {
    const { context, page, unexpected } = await openPhone(browser, theme);
    await expectNoAxeViolations(page, 'the sidebar');
    await channel(page, /launch/).tap();
    await expect(feedOf(page)).toBeVisible();
    await expectNoAxeViolations(page, 'the channel');
    await message(page, 'Status banner: do we')
      .getByRole('button', { name: /3 replies/ })
      .tap();
    await expect(thread(page).getByRole('feed')).toBeVisible();
    await expectNoAxeViolations(page, 'the thread');
    expect(unexpected()).toEqual([]);
    await context.close();
  });
}
