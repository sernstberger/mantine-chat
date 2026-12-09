import type { Browser, Locator, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { PLAYWRIGHT_FIREFOX_NOTICE } from './support/firefox';
import { expect, openStory, test, watchConsole, type ColorScheme } from './support/story';

const STORY = 'apps-communitychat--community-chat';

const feedOf = (page: Page) => page.getByRole('main').getByRole('feed', { name: 'Messages' });
const message = (page: Page, text: string) =>
  feedOf(page).locator('[data-message-id]', { hasText: text });
const sidebarOf = (page: Page) => page.getByRole('navigation', { name: 'Channels' });
const channel = (page: Page, name: RegExp) => sidebarOf(page).getByRole('button', { name });
const composerOf = (page: Page) => page.getByRole('main').getByRole('textbox', { name: 'Message' });
const members = (page: Page) => page.getByRole('complementary', { name: 'Members' });
const thread = (page: Page) => page.getByRole('complementary', { name: 'Thread' });
const scrollerOf = (page: Page) =>
  page.getByRole('main').locator('.mantine-MessageList-scrollArea .mantine-ScrollArea-viewport');

async function openMenu(page: Page, row: Locator) {
  await row.hover();
  await row.getByRole('button', { name: 'More actions' }).click();
  await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
}

async function openPhone(browser: Browser, theme: ColorScheme = 'dark') {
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

const color = (item: Locator) => item.evaluate((node) => getComputedStyle(node).color);

test('the sidebar has a rail of servers, categories, bold unread channels and red mention counts', async ({
  page,
}) => {
  await openStory(page, STORY, { theme: 'dark' });
  const sidebar = sidebarOf(page);
  const rail = sidebar.getByRole('group', { name: 'Servers' });
  await expect(rail.getByRole('button')).toHaveText([
    'PGPixel Garden',
    'SSSynth Shed',
    'TCTrail Club',
  ]);
  await expect(rail.getByRole('button', { name: 'Pixel Garden' })).toHaveAttribute(
    'aria-current',
    'true'
  );
  await expect(rail.getByRole('button', { name: 'Pixel Garden' })).toHaveCSS(
    'border-radius',
    '16px'
  );
  await expect(rail.getByRole('button', { name: 'Synth Shed' })).toHaveCSS('border-radius', '24px');

  const categories = sidebar.locator('.mantine-ConversationList-groupLabel');
  await expect(categories).toHaveText(['Text channels', 'Voice channels']);
  await expect(categories.first()).toHaveCSS('text-transform', 'uppercase');
  await expect(channel(page, /^general/)).toHaveAttribute('aria-current', 'true');

  const jam = channel(page, /game-jam/);
  await expect(jam).toHaveAccessibleName('game-jam 2 mentions');
  await expect(jam).toHaveCSS('font-weight', '600');
  await expect(jam.locator('.mantine-Badge-root')).toHaveText('2');
  await expect(jam.locator('.mantine-Badge-root')).toHaveCSS(
    'background-color',
    'rgb(224, 49, 49)'
  );
  // Unread without a mention: bold, and no count
  const showcase = channel(page, /showcase/);
  await expect(showcase).toHaveAccessibleName('showcase unread');
  await expect(showcase).toHaveCSS('font-weight', '600');
  await expect(showcase.locator('.mantine-Badge-root')).toHaveCount(0);
  await expect(channel(page, /off-topic/)).toHaveCSS('font-weight', '400');
  expect(await color(showcase)).not.toBe(await color(channel(page, /off-topic/)));

  // Voice channels are rows of the list that cannot be opened
  const voice = sidebar.getByRole('group', { name: 'Voice channels' });
  const voiceRows = voice.locator('[data-conversation-list-item][aria-disabled="true"]');
  await expect(voiceRows).toHaveText(['Lounge3 in voice', 'Co-working']);
  await voiceRows.first().click({ force: true });
  await expect(channel(page, /^general/)).toHaveAttribute('aria-current', 'true');
  await expect(voiceRows.first()).not.toHaveAttribute('aria-current');

  // A category folds, and the open channel stays in view in a folded one
  const voiceHeading = sidebar.getByRole('button', { name: 'Voice channels' });
  await expect(voiceHeading).toHaveAttribute('aria-expanded', 'true');
  await voiceHeading.click();
  await expect(voiceHeading).toHaveAttribute('aria-expanded', 'false');
  await expect(voiceRows).toHaveCount(0);
  await voiceHeading.click();
  await expect(voiceRows).toHaveCount(2);
  const textHeading = sidebar.getByRole('button', { name: 'Text channels' });
  await textHeading.click();
  await expect(channel(page, /^general/)).toBeVisible();
  await expect(channel(page, /showcase/)).toHaveCount(0);
  await textHeading.click();
  await expect(sidebar.getByText('Robin', { exact: true })).toBeVisible();

  await showcase.click();
  await expect(page.getByRole('heading', { name: 'showcase', exact: true })).toBeVisible();
  await expect(showcase).toHaveAccessibleName('showcase');
  await expect(feedOf(page).getByText('New messages')).toBeVisible();
  await expect(composerOf(page)).toHaveAttribute('placeholder', 'Message #showcase');
  await expect(composerOf(page)).toBeFocused();

  await rail.getByRole('button', { name: 'Synth Shed' }).click();
  await expect(sidebar.getByRole('heading', { name: 'Synth Shed' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'patches', exact: true })).toBeVisible();
  await expect(voiceRows).toHaveText(['Jam room1 in voice']);
});

test('rows are dense: a colored name and the time once per group, the time of the rest on hover', async ({
  page,
}) => {
  await openStory(page, STORY, { theme: 'dark' });
  const first = message(page, 'On it.');
  const next = message(page, 'mind if I link your tiles');
  await expect(first.locator('.mantine-Message-root')).toHaveAttribute('data-variant', 'row');
  const name = first.locator('.mantine-Message-author');
  await expect(name).toHaveText('RobinMod');
  await expect(name).toHaveAttribute('data-role', 'moderator');
  await expect(first.locator('time')).toHaveText('9:33 AM');
  // The role colors the name, and a moderator has a badge as well
  const maker = message(page, 'Go for it!').locator('.mantine-Message-author');
  const member = message(page, 'Baking doubles').locator('.mantine-Message-author');
  await expect(maker).toHaveText('Alex');
  const colors = await Promise.all([name, maker, member].map(color));
  expect(new Set(colors).size).toBe(3);
  // The name and the time share a line
  const [nameBox, time] = await Promise.all(
    [name, first.locator('time')].map((item) => item.boundingBox())
  );
  expect(Math.abs(nameBox!.y + nameBox!.height / 2 - (time!.y + time!.height / 2))).toBeLessThan(4);
  expect(time!.x).toBeGreaterThan(nameBox!.x + nameBox!.width);

  await expect(next.locator('.mantine-Message-author')).toHaveCount(0);
  await expect(next.locator('.mantine-Message-avatar')).toHaveCount(0);
  const gutter = next.locator('.mantine-Message-time');
  await expect(gutter).toHaveCSS('opacity', '0');
  await next.hover();
  await expect(gutter).toHaveCSS('opacity', '1');
  await expect(gutter).toHaveText('9:33 AM');
  const [gutterBox, body] = await Promise.all(
    [gutter, next.locator('.mantine-Message-body')].map((item) => item.boundingBox())
  );
  expect(gutterBox!.x + gutterBox!.width).toBeLessThanOrEqual(body!.x);
  // Rows of a group sit closer than groups do
  const [firstBox, nextBox, afterBox] = await Promise.all(
    [first, next, message(page, 'Go for it!')].map((item) =>
      item.locator('.mantine-Message-root').boundingBox()
    )
  );
  expect(nextBox!.y - (firstBox!.y + firstBox!.height)).toBeLessThan(2);
  expect(afterBox!.y - (nextBox!.y + nextBox!.height)).toBeGreaterThan(10);

  await expect(message(page, 'drop two of the greens').getByText('(edited)')).toBeVisible();
});

test('a message that mentions you is a tinted row with an edge, and the mention is bold', async ({
  page,
}) => {
  await openStory(page, STORY, { theme: 'dark' });
  const mentioned = message(page, 'can you pin the palette guide').locator('.mantine-Message-root');
  const plain = message(page, 'Baking doubles').locator('.mantine-Message-root');
  await expect(mentioned).toHaveAttribute('data-mentioned', 'true');
  await expect(plain).not.toHaveAttribute('data-mentioned');
  await expect(mentioned).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(mentioned).not.toHaveCSS('box-shadow', 'none');
  await expect(plain).toHaveCSS('box-shadow', 'none');
  // The tint spans the list
  const [row, feed] = await Promise.all(
    [mentioned, feedOf(page)].map((item) => item.boundingBox())
  );
  expect(row!.width).toBe(feed!.width);

  const mine = mentioned.getByText('@Robin');
  await expect(mine).toHaveAttribute('data-me', 'true');
  await expect(mine).toHaveCSS('font-weight', '700');
  const other = message(page, 'mind if I link your tiles').getByText('@Alex');
  await expect(other).not.toHaveAttribute('data-me');
  await expect(other).toHaveCSS('font-weight', '500');
});

test('an answer names what it answers above the row, a link has a preview card, a thread a summary', async ({
  page,
}) => {
  await openStory(page, STORY, { theme: 'dark' });
  const answer = message(page, 'Night scenes were the weak spot');
  const quote = answer.getByRole('button', { name: /Replying to/ });
  await expect(quote).toHaveText(/Replying toAlexMorning! I redid the palette/);
  // "@" stands before the name, and the line sits above the avatar and the name
  expect(
    await quote
      .locator('.mantine-Message-quoteAuthor')
      .evaluate((node) => getComputedStyle(node, '::before').content)
  ).toBe('"@"');
  const [quoteBox, avatar, author] = await Promise.all(
    [
      quote,
      answer.locator('.mantine-Message-avatar'),
      answer.locator('.mantine-Message-author'),
    ].map((item) => item.boundingBox())
  );
  expect(quoteBox!.y + quoteBox!.height).toBeLessThanOrEqual(avatar!.y);
  expect(quoteBox!.y + quoteBox!.height).toBeLessThanOrEqual(author!.y);
  expect(quoteBox!.x).toBe(author!.x);
  // Pressing it goes to the message that is answered
  await scrollerOf(page).evaluate((node) => node.scrollTo({ top: node.scrollHeight }));
  await quote.click();
  await expect(message(page, 'Morning! I redid the palette').first()).toBeFocused();

  const card = message(page, 'This is the guide I followed').locator('.mantine-Paper-root');
  await expect(card.getByText('Pixel Garden Guides')).toBeVisible();
  await expect(
    card.getByRole('link', { name: 'Limited palettes: how to pick sixteen colors' })
  ).toHaveAttribute('href', 'https://example.com/guides/limited-palettes');
  await expect(card.getByText('Start from the light')).toBeVisible();
  // The link in the text stays a link
  await expect(
    message(page, 'This is the guide I followed').getByRole('link', {
      name: 'https://example.com/guides/limited-palettes',
    })
  ).toBeVisible();

  const summary = message(page, 'Question for the tile people').getByRole('button', {
    name: /3 replies/,
  });
  await expect(summary).toHaveAttribute('data-unread', 'true');
  await expect(summary).toContainText('1 new');
  await summary.click();
  const panel = thread(page);
  await expect(panel.getByRole('feed').locator('[data-message-id]')).toHaveCount(3);
  await expect(panel.getByText('Question for the tile people')).toBeVisible();
  await expect(members(page)).toHaveCount(0);
  await expect(summary).not.toHaveAttribute('data-unread');
  await panel.getByRole('textbox').fill('Noted, thanks.');
  await page.keyboard.press('Enter');
  await expect(
    message(page, 'Question for the tile people').getByRole('button', { name: /4 replies/ })
  ).toBeVisible();
  await panel.getByRole('button', { name: 'Close thread' }).click();
  await expect(panel).toHaveCount(0);
  await expect(members(page)).toBeVisible();
});

test('the toolbar floats over the corner of the row: React, Reply, Create thread and More', async ({
  page,
}) => {
  await openStory(page, STORY, { theme: 'dark' });
  const row = message(page, 'Baking doubles').first();
  const bar = row.locator('.mantine-Message-actions');
  await expect(bar).toHaveCSS('opacity', '0');
  await row.hover();
  await expect(bar).toHaveCSS('opacity', '1');
  await expect(row.locator('.mantine-Message-root')).toHaveAttribute(
    'data-actions-position',
    'floating'
  );
  expect(
    await bar
      .getByRole('button')
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label')))
  ).toEqual(['Add reaction', 'Reply', 'Create thread', 'More actions']);
  const [barBox, rowBox] = await Promise.all([bar, row].map((item) => item.boundingBox()));
  expect(barBox!.y).toBeLessThan(rowBox!.y + 4);
  expect(barBox!.x + barBox!.width).toBeGreaterThan(rowBox!.x + rowBox!.width - 40);

  // Reply names the message in the composer, and the answer shows the line above it
  await row.getByRole('button', { name: 'Reply' }).click();
  await expect(composerOf(page)).toBeFocused();
  await expect(page.getByRole('main').locator('.mantine-Composer-replyAuthor')).toBeVisible();
  await page.keyboard.type('Same here.');
  await page.keyboard.press('Enter');
  await expect(
    message(page, 'Same here.').getByRole('button', { name: /Replying to/ })
  ).toContainText('TessTint at runtime.');

  // Create thread opens an empty thread; a message with a thread has its summary instead
  await row.hover();
  await row.getByRole('button', { name: 'Create thread' }).click();
  const panel = thread(page);
  await expect(panel.getByText('No replies yet.')).toBeVisible();
  await expect(panel.getByRole('textbox')).toBeFocused();
  await page.keyboard.type('Starting a thread.');
  await page.keyboard.press('Enter');
  await expect(row.getByRole('button', { name: /1 reply/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await row.hover();
  await expect(row.getByRole('button', { name: 'Create thread' })).toHaveCount(0);
});

test('reactions show counts, your own are marked, and a chip adds one', async ({ page }) => {
  await openStory(page, STORY, { theme: 'dark' });
  const row = message(page, 'Night scenes were the weak spot');
  const mine = row.getByRole('button', { name: /🌲/ });
  const theirs = row.getByRole('button', { name: /👍/ });
  await expect(mine).toHaveText('🌲2');
  await expect(mine).toHaveAttribute('aria-pressed', 'true');
  await expect(mine).toHaveAttribute('data-active', 'true');
  await expect(theirs).toHaveAttribute('aria-pressed', 'false');
  expect(await mine.evaluate((node) => getComputedStyle(node).borderColor)).not.toBe(
    await theirs.evaluate((node) => getComputedStyle(node).borderColor)
  );

  await theirs.click();
  await expect(theirs).toHaveText('👍2');
  await expect(theirs).toHaveAttribute('aria-pressed', 'true');
  await mine.click();
  await expect(mine).toHaveText('🌲1');

  // The chip at the end of the row opens the quick reactions
  await row.locator('.mantine-Message-reactionAdd').click();
  await page.getByRole('button', { name: '😂' }).click();
  await expect(row.getByRole('button', { name: /😂/ })).toHaveText('😂1');
  // A message without reactions has no chip
  await expect(message(page, 'On it.').locator('.mantine-Message-reactionAdd')).toHaveCount(0);
});

test('a moderator deletes the messages of others: Delete asks first, Shift skips the question', async ({
  page,
}) => {
  await openStory(page, STORY, { theme: 'dark' });
  const theirs = message(page, 'Baking doubles');
  await openMenu(page, theirs);
  await expect(page.getByRole('menuitem')).toHaveText(['Copy', 'Delete']);
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete message?' });
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(theirs).toBeVisible();

  await openMenu(page, theirs);
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(theirs).toHaveCount(0);

  // Shift: no dialog
  const other = message(page, 'Go for it!');
  await openMenu(page, other);
  await page.getByRole('menuitem', { name: 'Delete' }).click({ modifiers: ['Shift'] });
  await expect(other).toHaveCount(0);
  await expect(dialog).toHaveCount(0);

  // Your own message has Edit as well
  const mine = message(page, 'On it.');
  await openMenu(page, mine);
  await expect(page.getByRole('menuitem')).toHaveText(['Copy', 'Edit', 'Delete']);
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  const editor = mine.getByRole('textbox');
  await editor.fill('On it. Give me ten minutes.');
  await editor.press('Enter');
  await expect(message(page, 'On it. Give me ten minutes.').getByText('(edited)')).toBeVisible();
});

test('the composer has "+" before the box and emoji after it; typing shows under the composer', async ({
  page,
}) => {
  await openStory(page, STORY, { theme: 'dark' });
  const composer = composerOf(page);
  await expect(composer).toHaveAttribute('placeholder', 'Message #general');
  const main = page.getByRole('main');
  const attach = main.getByRole('button', { name: 'Attach files' });
  const emoji = main.getByRole('button', { name: 'Add emoji' });
  const [box, attachBox, emojiBox] = await Promise.all(
    [composer, attach, emoji].map((item) => item.boundingBox())
  );
  expect(attachBox!.x + attachBox!.width).toBeLessThanOrEqual(box!.x);
  expect(emojiBox!.x).toBeGreaterThanOrEqual(box!.x + box!.width);

  const chooser = page.waitForEvent('filechooser');
  await attach.click();
  await (
    await chooser
  ).setFiles({ name: 'tiles.txt', mimeType: 'text/plain', buffer: Buffer.from('Forest tiles') });
  await composer.fill('Linked the tiles');
  await emoji.click();
  await page.getByPlaceholder('Search emojis').fill('rocket');
  await page
    .getByRole('gridcell', { name: /rocket/i })
    .first()
    .click();
  await page.keyboard.press('Escape');
  await expect(composer).toBeFocused();
  await expect(composer).toHaveValue('Linked the tiles🚀');
  await page.keyboard.press('Enter');
  await expect(
    message(page, 'Linked the tiles🚀').getByRole('link', { name: /tiles\.txt/ })
  ).toBeVisible();

  // The line is under the composer, and the messages do not move when it shows
  const typing = page.getByText('Alex is typing…');
  await expect(typing).toBeVisible();
  const [typingBox, composerBox] = await Promise.all(
    [typing, main.getByRole('group', { name: 'Write a message' })].map((item) => item.boundingBox())
  );
  expect(typingBox!.y).toBeGreaterThanOrEqual(composerBox!.y + composerBox!.height);
  await expect(message(page, 'Sounds good to me.')).toBeVisible();
  await expect(typing).toBeHidden();
  const [after, feed] = await Promise.all(
    [main.getByRole('group', { name: 'Write a message' }), scrollerOf(page)].map((item) =>
      item.boundingBox()
    )
  );
  expect(after!.y).toBe(composerBox!.y);
  expect(feed!.y + feed!.height).toBeLessThanOrEqual(after!.y);
});

test('in a busy channel only mentions are announced, and a bar counts what arrived above the composer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await openStory(page, STORY, { theme: 'dark' });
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
  await channel(page, /game-jam/).click();
  await expect(feedOf(page).getByText('New messages')).toBeVisible();
  // Reading older messages while the burst comes in
  await scrollerOf(page).evaluate((node) => node.scrollTo({ top: 0 }));
  const bar = page.getByRole('main').getByRole('button', { name: /new messages/ });
  await expect(bar).toHaveText('6 new messages', { timeout: 15_000 });
  await expect(feedOf(page).locator('[data-message-id]')).toHaveCount(20);
  const heard = await page.evaluate(() => (window as unknown as { heard: string[] }).heard);
  expect(heard).toEqual(['Tess: @Robin is a two-screen game still one room?']);

  // The bar spans the messages, at their foot
  const [barBox, scroller, composer] = await Promise.all(
    [
      bar,
      scrollerOf(page),
      page.getByRole('main').getByRole('group', { name: 'Write a message' }),
    ].map((item) => item.boundingBox())
  );
  expect(barBox!.width).toBeGreaterThan(scroller!.width - 40);
  expect(barBox!.y + barBox!.height).toBeLessThanOrEqual(composer!.y);
  expect(barBox!.y + barBox!.height).toBeGreaterThan(scroller!.y + scroller!.height - 4);
  await bar.click();
  await expect(bar).toHaveCount(0);
  await expect(message(page, 'Love the energy. Rules are pinned.')).toBeInViewport();
  await expect(
    message(page, 'is a two-screen game still one room').locator('.mantine-Message-root')
  ).toHaveAttribute('data-mentioned', 'true');

  // A message that arrives in a channel that is not open marks it unread
  await channel(page, /^general/).click();
  await composerOf(page).fill('One');
  await composerOf(page).press('Enter');
  await expect(message(page, 'Sounds good to me.')).toBeVisible();
  await composerOf(page).fill('Two');
  await composerOf(page).press('Enter');
  await channel(page, /off-topic/).click();
  await expect(channel(page, /^general/)).toHaveAccessibleName('general 1 mention');
});

test('the member list groups people by role with their presence, and closes', async ({ page }) => {
  await openStory(page, STORY, { theme: 'dark' });
  const list = members(page);
  await expect(list.getByRole('heading')).toHaveText([
    'Moderators — 2',
    'Online — 4',
    'Offline — 2',
  ]);
  const moderators = list.getByRole('region', { name: 'Moderators — 2' });
  await expect(moderators.getByRole('listitem')).toHaveText(['RobinROOnline', 'JunoJUOnline']);
  await expect(list.getByRole('region', { name: 'Online — 4' }).getByRole('listitem')).toHaveText([
    'AlexDrawing tilesALOnline',
    'MikaMIIdle',
    'KaiIn a buildKADo not disturb',
    'TessTEOnline',
  ]);
  await expect(list.getByRole('region', { name: 'Offline — 2' }).getByRole('listitem')).toHaveText([
    'OdinODOffline',
    'PiaPIOffline',
  ]);
  const names = ['Robin', 'Alex', 'Tess'].map((name) => list.getByText(name, { exact: true }));
  expect(new Set(await Promise.all(names.map(color))).size).toBe(3);

  const toggle = page.getByRole('button', { name: 'Members' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  const wide = (await feedOf(page).boundingBox())!.width;
  await toggle.click();
  await expect(list).not.toBeInViewport();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(async () => (await feedOf(page).boundingBox())!.width).toBeGreaterThan(wide);

  // On a narrow screen it is closed until asked for, and covers the channel
  await page.setViewportSize({ width: 900, height: 700 });
  await expect(list).not.toBeInViewport();
  await expect(sidebarOf(page)).toBeVisible();
  await toggle.click();
  await expect(list).toBeInViewport();
  await list.getByRole('button', { name: 'Hide member list' }).click();
  await expect(list).not.toBeInViewport();
});

test('the whole example works without a mouse', async ({ page }) => {
  await openStory(page, STORY, { theme: 'dark', reducedMotion: true });
  const composer = composerOf(page);

  // The channels are one tab stop
  await pressUntilFocused(page, channel(page, /^general/));
  await page.keyboard.press('ArrowDown');
  await expect(channel(page, /game-jam/)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(composer).toBeFocused();

  // Into the newest message: its toolbar shows, and Reply goes to the composer
  const newest = message(page, 'Go for it!');
  await pressUntilFocused(page, newest, 'Shift+Tab');
  await expect(newest.locator('.mantine-Message-actions')).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, newest.getByRole('button', { name: 'Reply' }));
  await page.keyboard.press('Enter');
  await expect(composer).toBeFocused();
  await expect(page.getByRole('main').locator('.mantine-Composer-replyAuthor')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('main').locator('.mantine-Composer-replyAuthor')).toHaveCount(0);

  // Create thread opens the panel, and Escape gives focus back
  await pressUntilFocused(page, newest, 'Shift+Tab');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, newest.getByRole('button', { name: 'Create thread' }));
  await page.keyboard.press('Enter');
  const panel = thread(page);
  await expect(panel.getByRole('textbox')).toBeFocused();
  await page.keyboard.type('Noted.');
  await page.keyboard.press('Enter');
  await expect(newest.getByRole('button', { name: /1 reply/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  // Create thread is gone now that there is a thread: its summary is the way back
  await expect(newest.getByRole('button', { name: /1 reply/ })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(newest).toBeFocused();

  // Delete from the menu, with Shift held: no dialog
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, newest.getByRole('button', { name: 'More actions' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('menuitem', { name: 'Delete' }), 'ArrowDown');
  await page.keyboard.press('Shift+Enter');
  await expect(newest).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // And without Shift the dialog asks, with Cancel first
  const next = message(page, 'mind if I link your tiles');
  await pressUntilFocused(page, next, 'Shift+Tab');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, next.getByRole('button', { name: 'More actions' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('menuitem', { name: 'Delete' }), 'ArrowDown');
  await page.keyboard.press('Enter');
  const confirm = page.getByRole('dialog', { name: 'Delete message?' });
  await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(next).toHaveCount(0);
});

test('on a phone the servers and channels are one screen and the channel another', async ({
  browser,
}) => {
  const { context, page, unexpected } = await openPhone(browser);
  const sidebar = sidebarOf(page);
  await expect(sidebar).toBeVisible();
  await expect(sidebar.getByRole('group', { name: 'Servers' })).toBeVisible();
  await expect(feedOf(page)).toBeHidden();
  expect((await sidebar.boundingBox())!.width).toBe(390);

  await channel(page, /help/).tap();
  await expect(feedOf(page)).toBeVisible();
  await expect(sidebar).not.toBeInViewport();
  await expect(page.getByRole('heading', { name: 'help', exact: true })).toBeVisible();
  await expect(members(page)).not.toBeInViewport();

  await page.getByRole('button', { name: 'Members' }).tap();
  await expect(members(page)).toBeInViewport();
  expect((await members(page).boundingBox())!.width).toBeCloseTo(390, 0);
  await members(page).getByRole('button', { name: 'Hide member list' }).tap();
  await expect(members(page)).not.toBeInViewport();

  await page.getByRole('button', { name: 'Back to channels' }).tap();
  await expect(sidebar).toBeVisible();
  await expect(channel(page, /help/)).toBeFocused();
  await expect(channel(page, /help/)).toHaveAccessibleName('help');

  await channel(page, /^general/).tap();
  await message(page, 'Question for the tile people')
    .getByRole('button', { name: /3 replies/ })
    .tap();
  const panel = thread(page);
  await expect(panel).toBeVisible();
  expect((await panel.boundingBox())!.width).toBeCloseTo(390, 0);
  await panel.getByRole('button', { name: 'Close thread' }).tap();
  await expect(panel).toHaveCount(0);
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
  await channel(page, /^general/).tap();
  const row = message(page, 'Baking doubles');
  await expect(row.locator('.mantine-Message-actions')).toHaveAttribute('data-display', 'menu');

  const box = (await row.locator('.mantine-Message-body').boundingBox())!;
  const touch = await context.newCDPSession(page);
  const touchPoints = [{ x: box.x + 20, y: box.y + 10 }];
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  await expect(page.getByRole('menu')).toBeVisible();
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  for (const name of ['Reply', 'Create thread', 'Copy', 'Delete']) {
    await expect(page.getByRole('menuitem', { name, exact: true })).toBeVisible();
  }
  await page.getByRole('menuitem', { name: 'Create thread' }).tap();
  await expect(thread(page).getByText('No replies yet.')).toBeVisible();
  expect(unexpected()).toEqual([]);
  await context.close();
});

/** Each state is reached from the one before it, in a fresh page: one axe scan per test */
const DESKTOP_STATES: { state: string; reach: (page: Page) => Promise<void> }[] = [
  {
    state: 'the channel with the member list',
    reach: async (page) => {
      await expect(feedOf(page)).toBeVisible();
    },
  },
  {
    state: 'a hovered row with its toolbar and gutter time',
    reach: async (page) => {
      await message(page, 'mind if I link your tiles').first().hover();
    },
  },
  {
    state: 'a hovered row that mentions you',
    reach: async (page) => {
      await message(page, 'can you pin the palette guide').hover();
    },
  },
  {
    state: 'the More menu',
    reach: async (page) => {
      await openMenu(page, message(page, 'mind if I link your tiles').first());
    },
  },
  {
    state: 'the delete dialog',
    reach: async (page) => {
      await page.getByRole('menuitem', { name: 'Delete' }).click();
      await expect(page.getByRole('dialog', { name: 'Delete message?' })).toHaveCSS('opacity', '1');
      await expect(page.getByRole('menu')).toHaveCount(0);
    },
  },
  {
    state: 'the reply bar of the composer',
    reach: async (page) => {
      const confirm = page.getByRole('dialog', { name: 'Delete message?' });
      await confirm.getByRole('button', { name: 'Cancel' }).click();
      await expect(confirm).toBeHidden();
      const row = message(page, 'mind if I link your tiles').first();
      await row.hover();
      await row.getByRole('button', { name: 'Reply' }).click();
      await expect(page.getByRole('main').locator('.mantine-Composer-replyAuthor')).toBeVisible();
      // The tooltip of Reply fades out: its text is not judged halfway
      await expect(page.getByRole('tooltip')).toHaveCount(0);
    },
  },
  {
    state: 'an answer with its line, while someone types',
    reach: async (page) => {
      await composerOf(page).fill('Yes, please.');
      await page.keyboard.press('Enter');
      await expect(page.getByText('Alex is typing…')).toBeVisible();
    },
  },
  {
    state: 'a new thread',
    reach: async (page) => {
      const row = message(page, 'mind if I link your tiles').first();
      await row.hover();
      await row.getByRole('button', { name: 'Create thread' }).click();
      await expect(thread(page).getByText('No replies yet.')).toBeVisible();
      await expect(page.getByRole('tooltip')).toHaveCount(0);
    },
  },
  {
    state: 'a thread with replies',
    reach: async (page) => {
      await page.keyboard.press('Escape');
      await message(page, 'Question for the tile people')
        .getByRole('button', { name: /3 replies/ })
        .click();
      await expect(thread(page).getByRole('feed')).toBeVisible();
    },
  },
  {
    state: 'a busy channel with its intro and the new messages bar',
    reach: async (page) => {
      await page.keyboard.press('Escape');
      await channel(page, /game-jam/).click();
      await expect(feedOf(page).getByText('New messages')).toBeVisible();
      await scrollerOf(page).evaluate((node) => node.scrollTo({ top: 0 }));
      await expect(
        page.getByRole('main').getByRole('button', { name: /new messages/ })
      ).toBeVisible({ timeout: 15_000 });
    },
  },
];

const PHONE_STATES: { state: string; reach: (page: Page) => Promise<void> }[] = [
  { state: 'the servers and channels', reach: async () => {} },
  {
    state: 'the channel',
    reach: async (page) => {
      await channel(page, /^general/).tap();
      await expect(feedOf(page)).toBeVisible();
    },
  },
  {
    state: 'the member list',
    reach: async (page) => {
      await page.getByRole('button', { name: 'Members' }).tap();
      await expect(members(page)).toBeInViewport();
    },
  },
  {
    state: 'the thread',
    reach: async (page) => {
      await members(page).getByRole('button', { name: 'Hide member list' }).tap();
      await message(page, 'Question for the tile people')
        .getByRole('button', { name: /3 replies/ })
        .tap();
      await expect(thread(page).getByRole('feed')).toBeVisible();
    },
  },
];

for (const theme of ['dark', 'light'] as const) {
  DESKTOP_STATES.forEach(({ state }, index) => {
    test(`has no axe violations on a desktop: ${theme}, ${state}`, async ({
      page,
      browserName,
    }) => {
      test.skip(
        browserName === 'firefox',
        'Firefox 159 segfaults in this example once axe-core has read ariaLabelledByElements of a section and the page changes'
      );
      await openStory(page, STORY, { theme, reducedMotion: true });
      for (const step of DESKTOP_STATES.slice(0, index + 1)) {
        await step.reach(page);
      }
      await expectNoAxeViolations(page, state);
    });
  });

  PHONE_STATES.forEach(({ state }, index) => {
    test(`has no axe violations on a phone: ${theme}, ${state}`, async ({ browser }) => {
      const { context, page, unexpected } = await openPhone(browser, theme);
      for (const step of PHONE_STATES.slice(0, index + 1)) {
        await step.reach(page);
      }
      // A panel is in view while it still slides, and axe on a page that changes crashes Firefox
      await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
      await expectNoAxeViolations(page, state);
      expect(unexpected()).toEqual([]);
      await context.close();
    });
  });
}
