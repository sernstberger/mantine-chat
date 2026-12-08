import { devices, type FileChooser, type Page } from '@playwright/test';
import { expect, openStory, scrollMetrics, test } from './support/story';

test('opens a conversation, sends a message and stays at the newest one', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Design team/ }).click();
  await expect(page.getByRole('heading', { name: 'Design team' })).toBeVisible();
  const composer = page.getByRole('textbox', { name: 'Message' });
  await expect(composer).toBeFocused();

  const log = page.getByRole('feed');
  await composer.fill('On my way');
  await composer.press('Enter');
  await expect(composer).toHaveValue('');
  await expect(log.getByText('On my way')).toBeInViewport();
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
});

test('moves through the conversations with the arrow keys', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Maya Chen/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('button', { name: /Sam Rivera/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: /Sam Rivera/ })).toHaveAttribute(
    'aria-current',
    'true'
  );
});

test('a group shows each sender above their run of messages, and the sender in its row', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const row = page.getByRole('button', { name: /Design team/ });
  await expect(row).toContainText('Omar: New mockups are in the folder');
  await expect(row).toHaveAccessibleName(/3 unread/);
  await row.click();
  await expect(row).not.toHaveAccessibleName(/unread/);

  const log = page.getByRole('feed');
  // Lena wrote five messages in four runs; the "New messages" line splits the last run in two
  const names = log.locator('.mantine-Message-author');
  await expect(names.filter({ hasText: 'Lena Vogel' })).toHaveCount(5);
  await expect(names.last()).toHaveText('Omar Haddad');

  const composer = page.getByRole('textbox', { name: 'Message' });
  await composer.fill('Thanks, all!');
  await composer.press('Enter');
  await expect(row).toContainText('You: Thanks, all!');
});

test('opens a long conversation at its newest message', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Sam Rivera/ }).click();
  const log = page.getByRole('feed');
  await expect(log.locator('[data-message-id]')).toHaveCount(100);
  await expect(log.getByText('Anytime. See you in Golden!')).toBeInViewport({ ratio: 1 });
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
  await expect(page.getByRole('button', { name: 'Jump to latest' })).toBeHidden();
});

test('filters the conversations with the search box', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('textbox', { name: 'Search conversations' }).fill('omar');
  await expect(rows(page)).toHaveCount(1);
  await page.getByRole('textbox', { name: 'Search conversations' }).fill('nobody');
  await expect(page.getByText('No conversations match')).toBeVisible();
});

test('on a phone the list and the thread are two screens, with a back arrow and the Back button', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, 'apps-messenger--messenger');
  const row = page.getByRole('button', { name: /Omar Haddad/ });
  const heading = page.getByRole('heading', { name: 'Omar Haddad' });
  await expect(row).toBeInViewport();
  expect((await row.boundingBox())!.width).toBeGreaterThan(350);
  await expect(page.getByRole('textbox', { name: 'Message' })).toBeHidden();

  await row.click();
  await expect(heading).toBeInViewport();
  await expect(row).not.toBeInViewport();

  // Design team has 3 unread; Omar's own count is not part of the total, and muted ones are left out
  await page.getByRole('button', { name: 'Conversations, 3 unread' }).click();
  await expect(row).toBeInViewport();
  await expect(heading).toBeHidden();

  await row.click();
  await expect(heading).toBeInViewport();
  await page.goBack();
  await expect(row).toBeInViewport();
  await page.goForward();
  await expect(heading).toBeInViewport();
});

test('on a phone Tab skips the list while it is off screen, and reaches it again when it is back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, 'apps-messenger--messenger');
  const list = page.getByRole('navigation', { name: 'Conversations' });
  await page.getByRole('button', { name: /Omar Haddad/ }).click();
  await expect(page.getByRole('heading', { name: 'Omar Haddad' })).toBeInViewport();

  const inList: boolean[] = [];
  for (let step = 0; step < 15; step += 1) {
    await page.keyboard.press('Tab');
    inList.push(await list.evaluate((nav) => nav.contains(document.activeElement)));
  }
  expect(inList).not.toContain(true);

  await page.getByRole('button', { name: /^Conversations/ }).click();
  await expect(list).not.toHaveAttribute('inert');
  await page.getByRole('button', { name: /Omar Haddad/ }).focus();
  await expect(page.getByRole('button', { name: /Omar Haddad/ })).toBeFocused();
});

test('on a desktop both panes show and there is no back arrow', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Omar Haddad/ }).click();
  await expect(page.getByRole('button', { name: /Omar Haddad/ })).toBeInViewport();
  await expect(page.getByRole('heading', { name: 'Omar Haddad' })).toBeInViewport();
  await expect(page.getByRole('button', { name: /^Conversations/ })).toBeHidden();
});

test('shows "Jump to latest" only after the reader scrolls up, not when the window resizes', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  // On a narrow window the thread is its own screen: open it
  await page.getByRole('button', { name: /Maya Chen/ }).click();
  const log = page.getByRole('feed');
  const jump = page.getByRole('button', { name: 'Jump to latest' });
  // The button renders in the same commit as the state that the resize would change
  const settled = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(done)));

  for (const size of [
    { width: 1280, height: 420 },
    { width: 600, height: 420 },
    { width: 1280, height: 900 },
  ]) {
    await page.setViewportSize(size);
    await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
    await settled();
    await expect(jump).toBeHidden();
  }

  await page.setViewportSize({ width: 1280, height: 420 });
  await log.hover();
  await page.mouse.wheel(0, -200);
  await expect(jump).toBeVisible();
  await page.mouse.wheel(0, 2000);
  await expect(jump).toBeHidden();
});

const rows = (page: Page) =>
  page.getByRole('group', { name: 'Conversations' }).locator('[data-conversation-list-item]');
const menuOf = (page: Page, title: RegExp) =>
  page.getByRole('button', { name: title }).locator('xpath=following-sibling::button');

async function addPerson(page: Page, name: string) {
  await page.getByRole('combobox', { name: 'To' }).fill(name.slice(0, 3));
  await page.getByRole('option', { name }).click();
}

test('writes a new message to two people, which becomes a group conversation when it is sent', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: 'New message' }).click();
  await expect(page.getByRole('heading', { name: 'New message' })).toBeVisible();
  const to = page.getByRole('combobox', { name: 'To' });
  await expect(to).toBeFocused();
  await expect(rows(page).first()).toHaveAccessibleName(/New message/);
  await expect(rows(page).first()).toHaveAttribute('aria-current', 'true');
  const composer = page.getByRole('textbox', { name: 'Message' });
  await expect(composer).toBeDisabled();

  await addPerson(page, 'Lena Vogel');
  await addPerson(page, 'Jonas Berg');
  await expect(rows(page).first()).toContainText('Lena, Jonas');
  await expect(page.getByText('Write the first message to Lena, Jonas.')).toBeVisible();
  await expect(rows(page)).toHaveCount(6);

  await composer.fill('Tacos?');
  await composer.press('Enter');
  await expect(page.getByRole('heading', { name: 'Lena, Jonas' })).toBeVisible();
  await expect(page.getByRole('feed').getByText('Tacos?')).toBeVisible();
  await expect(rows(page)).toHaveCount(6);
  const newest = page.getByRole('group', { name: 'Messages' }).getByRole('button').first();
  await expect(newest).toHaveAccessibleName(/Lena, Jonas/);
  await expect(newest).toContainText('You: Tacos?');
  await expect(newest).toHaveAttribute('aria-current', 'true');
  await expect(composer).toBeFocused();
});

test('people who already have a conversation show its history, and the message goes into it', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: 'New message' }).click();
  await addPerson(page, 'Omar Haddad');
  const log = page.getByRole('feed');
  await expect(log.getByText('Thanks for the review!')).toBeVisible();

  // Removing the person with Backspace empties the thread again
  await page.getByRole('combobox', { name: 'To' }).press('Backspace');
  await expect(log).toBeHidden();
  await addPerson(page, 'Omar Haddad');

  const composer = page.getByRole('textbox', { name: 'Message' });
  await composer.fill('Anytime');
  await composer.press('Enter');
  await expect(rows(page)).toHaveCount(5);
  await expect(page.getByRole('heading', { name: 'Omar Haddad' })).toBeVisible();
  await expect(log.getByText('Thanks for the review!')).toBeVisible();
  await expect(log.getByText('Anytime')).toBeVisible();
  await expect(page.getByRole('button', { name: /Omar Haddad/ })).toHaveAttribute(
    'aria-current',
    'true'
  );
});

test('the people of a group find the group', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: 'New message' }).click();
  for (const name of ['Omar Haddad', 'Priya Nair', 'Lena Vogel', 'Jonas Berg']) {
    await addPerson(page, name);
  }
  await expect(page.getByRole('feed').getByText('New mockups are in the folder')).toBeVisible();
});

test('Escape closes the list of people first, then drops the new message; so do Cancel and another conversation', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const start = page.getByRole('button', { name: 'New message' });
  const heading = page.getByRole('heading', { name: 'New message' });
  const to = page.getByRole('combobox', { name: 'To' });

  await start.click();
  await to.fill('Le');
  await expect(page.getByRole('option', { name: 'Lena Vogel' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('option', { name: 'Lena Vogel' })).toBeHidden();
  await expect(heading).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(heading).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Maya Chen' })).toBeVisible();
  await expect(rows(page)).toHaveCount(5);

  await start.click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(heading).toBeHidden();

  await start.click();
  await page.getByRole('button', { name: /Sam Rivera/ }).click();
  await expect(heading).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Sam Rivera' })).toBeVisible();
  await expect(rows(page)).toHaveCount(5);
});

test('on a phone a new message fills the screen, with Cancel', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: 'New message' }).click();
  await expect(page.getByRole('button', { name: /Maya Chen/ })).not.toBeInViewport();
  await expect(page.getByRole('combobox', { name: 'To' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeInViewport();
  await addPerson(page, 'Lena Vogel');
  const composer = page.getByRole('textbox', { name: 'Message' });
  await composer.fill('Hi Lena');
  await composer.press('Enter');
  await expect(page.getByRole('heading', { name: 'Lena Vogel' })).toBeVisible();
  await expect(page.getByRole('feed').getByText('Hi Lena')).toBeInViewport();
});

// A 1x1 PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==',
  'base64'
);
const textFile = (name: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(name) });

async function pick(page: Page, files: Parameters<FileChooser['setFiles']>[0]) {
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Attach files' }).click();
  await (await chooser).setFiles(files);
}

test('attaches picked files as chips, removes one and sends the rest without text', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const send = page.getByRole('button', { name: 'Send', exact: true });
  await expect(send).toBeDisabled();
  await pick(page, [
    textFile('notes.txt'),
    { name: 'pixel.png', mimeType: 'image/png', buffer: PNG },
    textFile('draft.txt'),
  ]);
  const chips = page.getByRole('list', { name: 'Attached files' }).getByRole('listitem');
  await expect(chips).toHaveCount(3);
  await expect(page.getByRole('textbox', { name: 'Message' })).toBeFocused();
  await expect(chips.first()).toHaveText('notes.txt9 bytes');

  await page.getByRole('button', { name: 'Remove draft.txt' }).click();
  await expect(chips).toHaveCount(2);
  await expect(page.getByRole('textbox', { name: 'Message' })).toBeFocused();
  await expect(send).toBeEnabled();
  await page.keyboard.press('Enter');
  await expect(chips).toHaveCount(0);

  const log = page.getByRole('feed');
  await expect(log.getByRole('link', { name: 'notes.txt 9 bytes' })).toHaveAttribute(
    'href',
    /^blob:/
  );
  const picture = log.getByRole('img', { name: 'pixel.png' });
  await expect(picture).toBeVisible();
  await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1);
  await expect(page.getByRole('button', { name: /Maya Chen/ })).toContainText('You: notes.txt');
});

test('shows where to drop files while they are dragged over the window, and attaches them', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const overlay = page.locator('.mantine-DropzoneFullScreen-fullScreen');
  await expect(overlay).toHaveCSS('opacity', '0');
  const dataTransfer = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(['hello'], 'dropped.txt', { type: 'text/plain' }));
    return data;
  });
  await page.dispatchEvent('body', 'dragenter', { dataTransfer });
  await expect(overlay).toHaveCSS('opacity', '1');
  await expect(overlay.getByText('Drop files to attach')).toBeVisible();
  await overlay
    .locator('input[type="file"]')
    .locator('xpath=..')
    .dispatchEvent('drop', { dataTransfer });
  await expect(overlay).toHaveCSS('opacity', '0');
  await expect(page.getByRole('list', { name: 'Attached files' })).toContainText('dropped.txt');
});

test('says why files past the limit are not attached', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await pick(
    page,
    ['a', 'b', 'c', 'd', 'e', 'f'].map((name) => textFile(`${name}.txt`))
  );
  await expect(
    page.getByRole('list', { name: 'Attached files' }).getByRole('listitem')
  ).toHaveCount(5);
  await expect(page.getByRole('alert')).toHaveText('Only 5 files can be attached');
  await page.getByRole('button', { name: 'Remove a.txt' }).click();
  await expect(page.getByRole('alert')).toBeHidden();
});

test('on a phone the attached files wrap inside the composer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Maya Chen/ }).click();
  await pick(page, [
    textFile('a-very-long-file-name-that-does-not-fit-on-one-line-of-a-phone-screen.txt'),
    textFile('second.txt'),
  ]);
  const composer = page.locator('.mantine-Composer-root');
  await expect(composer.getByRole('listitem')).toHaveCount(2);
  const overflow = await composer.evaluate((node) => node.scrollWidth - node.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeInViewport({
    ratio: 1,
  });
});

test('shows a time line before each burst of messages instead of a time under every bubble', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const log = page.getByRole('feed');
  const dividers = log.locator('.mantine-MessageList-divider');
  await expect(dividers).toHaveText(['Nov 12 4:20 PM', 'Nov 13 9:40 AM']);

  // The time of each message stays for hover and for screen readers
  const reply = log.locator('[data-message-id]', { hasText: 'Reading it now' });
  await expect(reply.locator('.mantine-Message-body')).toHaveAttribute('title', '4:24 PM');
  const meta = reply.locator('.mantine-Message-meta');
  await expect(meta).toHaveText('4:24 PM');
  await expect(meta).toHaveCSS('position', 'absolute');
  await expect(meta).toHaveCSS('width', '1px');

  const read = log.locator('[data-message-id]', { hasText: 'Looks great' });
  await expect(read.locator('.mantine-Message-status')).toHaveText('Read');
  await expect(read.locator('.mantine-Message-time')).toHaveAttribute('data-hidden', 'true');
  await expect(read.locator('.mantine-Message-meta')).toHaveCSS('position', 'static');

  const composer = page.getByRole('textbox', { name: 'Message' });
  await composer.fill('On my way');
  await composer.press('Enter');
  await expect(dividers).toHaveCount(3);
  await expect(dividers.last()).toHaveText(/^Today \d{1,2}:\d{2} [AP]M$/);
  await composer.fill('Two minutes');
  await composer.press('Enter');
  await expect(dividers).toHaveCount(3);
});

test('a web address in a message is a link that opens in a new tab and wraps on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Maya Chen/ }).click();
  const log = page.getByRole('feed');
  const link = page.getByRole('link', { name: /^https:\/\/example\.com\/launch\/checklist/ });
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await expect(link).not.toHaveText(/\.$/);
  const body = log.locator('.mantine-Message-body', { has: link });
  expect(await body.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(0);
  const overflow = await log.evaluate((node) => node.scrollWidth - node.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('a line marks the first unread message of a conversation', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Design team/ }).click();
  const line = page.locator('.mantine-MessageList-unread');
  await expect(line).toHaveText('New messages');
  await expect(line).toBeVisible();
  // Three unread: the line sits above the third message from the end
  await expect(line.locator('xpath=following-sibling::*[@data-message-id]')).toHaveCount(3);
  await page.getByRole('button', { name: /Maya Chen/ }).click();
  await expect(line).toBeHidden();
});

test('keeps the unsent text of each conversation and shows it in its row', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  const composer = page.getByRole('textbox', { name: 'Message' });
  const maya = page.getByRole('button', { name: /Maya Chen/ });
  await composer.fill('Running five minutes late');
  await expect(maya).not.toContainText('Draft:');

  await page.getByRole('button', { name: /Sam Rivera/ }).click();
  await expect(composer).toHaveValue('');
  await expect(maya).toContainText('Draft: Running five minutes late');
  await composer.fill('Thanks again');

  await maya.click();
  await expect(composer).toHaveValue('Running five minutes late');
  await expect(maya).not.toContainText('Draft:');
  await expect(page.getByRole('button', { name: /Sam Rivera/ })).toContainText(
    'Draft: Thanks again'
  );
  await composer.press('Enter');
  await expect(composer).toHaveValue('');
  await page.getByRole('button', { name: /Sam Rivera/ }).click();
  await expect(maya).toContainText('You: Running five minutes late');
});

test('a message that was not delivered can be sent again', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Priya Nair/ }).click();
  const failed = page.locator('[data-message-id]', { hasText: 'Sure, here it is.' });
  await expect(failed.getByText('Not delivered')).toBeVisible();
  await failed.getByRole('button', { name: 'Retry' }).click();
  await expect(failed.getByText('Sending')).toBeVisible();
  await expect(failed.getByText('Delivered')).toBeVisible();
  await expect(failed.getByRole('button', { name: 'Retry' })).toBeHidden();
});

test('shows who is typing before their reply arrives, and counts a reply to a closed conversation as unread', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger', { reducedMotion: true });
  const log = page.getByRole('feed');
  const composer = page.getByRole('textbox', { name: 'Message' });
  await composer.fill('Are we still on for 10?');
  await composer.press('Enter');

  const typing = page.getByRole('status').filter({ hasText: 'Maya is typing…' });
  await expect(typing).toBeInViewport({ ratio: 0.95 });
  const dot = typing.locator('.mantine-MessageList-typingDots > *').first();
  await expect(dot).toHaveCSS('animation-name', 'none');
  await expect(log.locator('[data-message-id]').last()).not.toContainText('Are we still on');
  await expect(typing).toBeHidden();
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);

  await composer.fill('Great');
  await composer.press('Enter');
  const maya = page.getByRole('button', { name: /Maya Chen/ });
  await page.getByRole('button', { name: /Priya Nair/ }).click();
  await expect(maya).toHaveAccessibleName(/1 unread/);
  await maya.click();
  await expect(page.locator('.mantine-MessageList-unread')).toBeVisible();
});

test('reacts to a message with a quick reaction, the emoji picker and the keyboard', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const reacted = page.locator('[data-message-id]', { hasText: 'Perfect, see you at 10' });
  const thumb = reacted.getByRole('button', { name: /^👍/ });
  await expect(thumb).toHaveAccessibleName('👍 1: You');
  await expect(thumb).toHaveAttribute('aria-pressed', 'true');
  await thumb.click();
  await expect(thumb).toBeHidden();

  const target = page.locator('[data-message-id]', { hasText: 'Morning! Here is the updated' });
  await expect(target.locator('.mantine-Message-actions')).toHaveCSS('opacity', '0');
  await target.hover();
  await expect(target.locator('.mantine-Message-actions')).toHaveCSS('opacity', '1');
  await target.getByRole('button', { name: 'Add reaction' }).click();
  await page.getByRole('button', { name: '❤️' }).click();
  const heart = target.getByRole('button', { name: '❤️ 1: You' });
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await heart.hover();
  await expect(page.getByRole('tooltip').filter({ hasText: 'You' })).toBeVisible();

  // By keyboard: open the quick reactions, then the picker, search and pick
  await target.getByRole('button', { name: 'Add reaction' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'More emoji' }).click();
  await page.getByPlaceholder('Search emojis').fill('rocket');
  await page
    .getByRole('gridcell', { name: /rocket/i })
    .first()
    .click();
  await expect(target.getByRole('button', { name: '🚀 1: You' })).toBeVisible();
  await expect(page.getByRole('grid')).toBeHidden();
});

test('a message of only a few emoji shows them large, without a bubble', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Design team/ }).click();
  const log = page.getByRole('feed');
  const body = (text: string) =>
    log.locator('[data-message-id]', { hasText: text }).locator('.mantine-Message-body');
  const fontSize = (text: string) =>
    body(text).evaluate((node) => parseFloat(getComputedStyle(node).fontSize));

  expect(await fontSize('🎉 👏')).toBeGreaterThan(1.5 * (await fontSize('New mockups')));
  await expect(body('🎉 👏')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(body('🎉 👏')).toHaveCSS('padding-left', '0px');

  const composer = page.getByRole('textbox', { name: 'Message' });
  await composer.fill('👍👍👍👍');
  await composer.press('Enter');
  expect(await fontSize('👍👍👍👍')).toBe(await fontSize('New mockups'));
  await expect(body('👍👍👍👍')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('the quote of a reply scrolls to the original message, which flashes and takes focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 420 });
  await openStory(page, 'apps-messenger--messenger', { reducedMotion: true });
  await page.getByRole('button', { name: /Design team/ }).click();
  const log = page.getByRole('feed');
  // The reply quotes the same words, so take the first of the two
  const original = log
    .locator('[data-message-id]', { hasText: 'Quick poll: does the new header' })
    .first();
  await expect(original).not.toBeInViewport();

  const quote = log.getByRole('button', { name: /In reply to.*Lena Vogel.*Quick poll/ });
  await quote.focus();
  await page.keyboard.press('Enter');
  await expect(original).toBeInViewport({ ratio: 1 });
  await expect(original).toBeFocused();
  await expect(original).toHaveAttribute('data-highlighted', 'true');
  await expect(original).not.toHaveAttribute('data-highlighted');
  await expect(page.locator('.mantine-MessageList-jump')).toBeVisible();
});

test('replies to a message from its action bar, with the keyboard', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  const log = page.getByRole('feed');
  const target = log.locator('[data-message-id]', { hasText: 'Perfect, see you at 10' });
  const composer = page.getByRole('textbox', { name: 'Message' });

  await target.getByRole('button', { name: 'Reply' }).focus();
  await expect(target.locator('.mantine-Message-actions')).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await expect(composer).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: 'Replying to' })).toHaveText(
    'Replying to Maya ChenPerfect, see you at 10'
  );

  await page.keyboard.press('Escape');
  await expect(page.getByText('Replying to')).toBeHidden();
  await expect(composer).toBeFocused();

  await target.hover();
  await target.getByRole('button', { name: 'Reply' }).click();
  await composer.fill('On my way');
  await composer.press('Enter');
  await expect(page.getByText('Replying to')).toBeHidden();
  const sent = log.locator('[data-message-id]', { hasText: 'On my way' });
  await expect(
    sent.getByRole('button', { name: /In reply to.*Maya Chen.*Perfect, see you at 10/ })
  ).toBeVisible();
});

test('copies, edits and deletes an own message; others have no menu', async ({
  page,
  context,
  browserName,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const log = page.getByRole('feed');
  const own = log.locator('[data-message-id]', { hasText: 'Looks great. Want to walk through' });
  const theirs = log.locator('[data-message-id]', { hasText: 'Perfect, see you at 10' });
  await expect(theirs.getByRole('button', { name: 'More actions' })).toHaveCount(0);

  // Only Chromium lets a test read the clipboard
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await own.hover();
    await own.getByRole('button', { name: 'Copy' }).click();
    await expect(own.getByRole('button', { name: 'Copied' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'Looks great. Want to walk through it at 10?'
    );
  }

  await own.getByRole('button', { name: 'More actions' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  const editor = page.getByRole('textbox', { name: 'Edit message' });
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue('Looks great. Want to walk through it at 10?');
  await editor.fill('Looks great. Walk through it at 11?');
  await page.keyboard.press('Enter');
  const edited = log.locator('[data-message-id]', { hasText: 'Walk through it at 11?' });
  await expect(edited.getByText('Edited')).toBeVisible();
  await expect(edited).toBeFocused();

  await edited.getByRole('button', { name: 'More actions' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  await editor.fill('Never mind');
  await page.keyboard.press('Escape');
  await expect(editor).toBeHidden();
  await expect(edited).toBeVisible();

  await edited.hover();
  await edited.getByRole('button', { name: 'More actions' }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page
    .getByRole('dialog', { name: 'Delete message?' })
    .getByRole('button', { name: 'Delete' })
    .click();
  await expect(log.getByText('Message deleted')).toBeVisible();
  await expect(log.locator('[data-message-id]', { hasText: 'Message deleted' })).toBeFocused();
  await expect(log.getByText('Walk through it at 11?')).toBeHidden();
  await expect(log.getByText('Edited')).toBeHidden();
});

test('on a touch screen a long press opens the actions of a message as one menu', async ({
  browser,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'the touch is sent through the DevTools protocol');
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 740 },
  });
  const page = await context.newPage();
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Maya Chen/ }).click();
  const message = page.locator('[data-message-id]', { hasText: 'Perfect, see you at 10' });
  const bar = message.locator('.mantine-Message-actions');
  await expect(bar).toHaveAttribute('data-display', 'menu');
  await expect(bar).toHaveCSS('opacity', '0');
  await expect(bar).toHaveCSS('position', 'absolute');

  // The list moves until the picture above has loaded and it has scrolled to its end
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  const body = message.locator('.mantine-Message-body');
  let box = (await body.boundingBox())!;
  await expect(async () => {
    const before = box;
    box = (await body.boundingBox())!;
    expect(box).toEqual(before);
  }).toPass();
  const touch = await context.newCDPSession(page);
  const touchPoints = [{ x: box.x + 20, y: box.y + 10 }];
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  await expect(page.getByRole('menu')).toBeVisible();
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.getByRole('menuitem', { name: 'Reply' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: '👍' })).toBeVisible();

  await page.getByRole('menuitem', { name: 'Reply' }).click();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cancel reply' })).toBeVisible();

  // The menu ends its quick reactions with the emoji picker, as the bar does
  await page.getByRole('button', { name: 'Cancel reply' }).tap();
  const again = (await message.locator('.mantine-Message-body').boundingBox())!;
  touchPoints[0] = { x: again.x + 20, y: again.y + 10 };
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  await expect(page.getByRole('menu')).toBeVisible();
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.getByRole('menuitem', { name: 'More emoji' }).tap();
  const search = page.getByPlaceholder('Search emoji');
  await expect(search).toBeVisible();
  await expect(search).toBeInViewport({ ratio: 1 });
  await search.fill('rocket');
  await page
    .getByRole('gridcell', { name: /rocket/i })
    .first()
    .tap();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(message.getByRole('button', { name: /^🚀 1/ })).toBeVisible();
  await context.close();
});

test('opens a thread beside the conversation, replies in it and also sends to the conversation', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Design team/ }).click();
  const log = page.getByRole('feed', { name: 'Messages' });
  const panel = page.getByRole('complementary', { name: 'Thread' });
  const summary = log.getByRole('button', { name: /^3 replies Last reply/ });
  await expect(panel).toBeHidden();

  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  await expect(panel.getByText('Quick poll: does the new header')).toBeVisible();
  await expect(panel.getByText('3 replies')).toBeVisible();
  const replies = panel.getByRole('feed', { name: 'Replies' });
  await expect(replies.getByText('Trying that now.')).toBeVisible();
  const box = panel.getByRole('textbox', { name: 'Reply in thread' });
  await expect(box).toBeFocused();

  await box.fill('White logo works for me');
  await box.press('Enter');
  await expect(replies.getByText('White logo works for me')).toBeVisible();
  await expect(panel.getByText('4 replies')).toBeVisible();
  await expect(log.getByRole('button', { name: /^4 replies/ })).toBeVisible();
  await expect(log.getByText('White logo works for me')).toBeHidden();

  await panel.getByRole('checkbox', { name: 'Also send to Design team' }).check();
  await box.fill('Shipping it');
  await box.press('Enter');
  await expect(replies.getByText('Shipping it')).toBeVisible();
  const copy = log.locator('[data-message-id]', { hasText: 'Shipping it' });
  await expect(
    copy.getByRole('button', { name: /In reply to.*Lena Vogel.*Quick poll/ })
  ).toBeVisible();
  await expect(panel.getByRole('checkbox', { name: 'Also send to Design team' })).not.toBeChecked();

  await box.press('Escape');
  await expect(panel).toBeHidden();
  await expect(log.getByRole('button', { name: /^5 replies/ })).toBeFocused();

  await log.getByRole('button', { name: /^5 replies/ }).click();
  await panel.getByRole('button', { name: 'Close thread' }).click();
  await expect(panel).toBeHidden();
});

test('on a phone the thread covers the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Design team/ }).click();
  await page.getByRole('button', { name: /^3 replies/ }).click();
  const panel = page.getByRole('complementary', { name: 'Thread' });
  await expect(panel).toBeVisible();
  const box = await panel.boundingBox();
  expect(Math.round(box!.width)).toBe(390);
  await panel.getByRole('button', { name: 'Close thread' }).click();
  await expect(page.getByRole('feed', { name: 'Messages' })).toBeVisible();
});

test('marks a conversation as unread and as read from the menu of its row', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  const sam = page.getByRole('button', { name: /Sam Rivera/ });
  const menu = menuOf(page, /Sam Rivera/);
  await expect(menu).toHaveAccessibleName('More actions');
  await expect(menu).toHaveAccessibleDescription('Sam Rivera');
  await expect(menu).toHaveCSS('opacity', '0');
  await sam.hover();
  await expect(menu).toHaveCSS('opacity', '1');

  await menu.click();
  await page.getByRole('menuitem', { name: 'Mark as unread' }).click();
  await expect(sam).toHaveAccessibleName(/1 unread/);
  await expect(sam.locator('.mantine-ConversationList-title')).toHaveCSS('font-weight', '700');
  await expect(sam.locator('.mantine-ConversationList-unread')).toHaveText('1');
  await expect(page.getByRole('heading', { name: 'Maya Chen' })).toBeVisible();

  await menu.click();
  await page.getByRole('menuitem', { name: 'Mark as read' }).click();
  await expect(sam).not.toHaveAccessibleName(/unread/);
});

test('an open conversation that is marked as unread stays open, and is read when it is opened again', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const maya = page.getByRole('button', { name: /Maya Chen/ });
  await maya.hover();
  await menuOf(page, /Maya Chen/).click();
  await page.getByRole('menuitem', { name: 'Mark as unread' }).click();
  await expect(maya).toHaveAccessibleName(/1 unread/);
  await expect(maya).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('heading', { name: 'Maya Chen' })).toBeVisible();

  await maya.click();
  await expect(maya).not.toHaveAccessibleName(/unread/);
});

test('the menu of a row is reached with Arrow Right from the row, and Arrow Left goes back', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Maya Chen/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('button', { name: /Sam Rivera/ })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  const menu = menuOf(page, /Sam Rivera/);
  await expect(menu).toBeFocused();
  await expect(menu).toHaveCSS('opacity', '1');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('button', { name: /Sam Rivera/ })).toBeFocused();
  await page.keyboard.press('ArrowRight');

  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Mark as unread' })).toBeVisible();
  // Mantine's Menu takes the focus a moment after it shows: a key pressed before that misses it
  const focusInMenu = page.getByRole('menu').locator(':focus');
  await expect(focusInMenu).toBeAttached();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(focusInMenu).toBeAttached();
  await page.getByRole('menuitem', { name: 'Mark as unread' }).press('Enter');
  await expect(page.getByRole('button', { name: /Sam Rivera/ })).toHaveAccessibleName(/1 unread/);
  await expect(menu).toBeFocused();
});

const { defaultBrowserType: _, ...phone } = devices['Pixel 7'];

test.describe('on a touch screen', () => {
  test.use(phone);
  test.skip(({ browserName }) => browserName !== 'chromium', 'Only Chromium emulates a phone');

  test('the menu buttons of the rows always show, at phone width', async ({ page }) => {
    await openStory(page, 'apps-messenger--messenger');
    const row = page.getByRole('button', { name: /Design team/ });
    const menu = menuOf(page, /Design team/);
    await expect(menu).toHaveCSS('opacity', '1');
    const [rowBox, menuBox, badgeBox] = await Promise.all(
      [row, menu, row.locator('.mantine-ConversationList-unread')].map((item) => item.boundingBox())
    );
    expect(menuBox!.x).toBeGreaterThanOrEqual(badgeBox!.x + badgeBox!.width);
    expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(rowBox!.x + rowBox!.width);

    await menu.tap();
    await page.getByRole('menuitem', { name: 'Mark as read' }).tap();
    await expect(row).not.toHaveAccessibleName(/unread/);
    await expect(page.getByRole('heading', { name: 'Design team' })).toBeHidden();
  });

  test('the attach button offers the camera, the photo library and the file picker', async ({
    page,
  }) => {
    await openStory(page, 'apps-messenger--messenger');
    await page.getByRole('button', { name: /Maya Chen/ }).tap();
    const attach = page.getByRole('button', { name: 'Attach files' });
    const choose = async (name: string) => {
      await attach.tap();
      const chooser = page.waitForEvent('filechooser');
      await page.getByRole('menuitem', { name }).tap();
      return chooser;
    };

    await attach.tap();
    const menu = page.getByRole('menu');
    await expect(menu.getByRole('menuitem')).toHaveText(['Take photo', 'Photo library', 'Files']);
    const box = (await menu.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();

    const camera = await choose('Take photo');
    expect(camera.isMultiple()).toBe(false);
    expect(await camera.element().getAttribute('capture')).toBe('environment');
    expect(await camera.element().getAttribute('accept')).toBe('image/*');
    await camera.setFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('1') });
    const chips = page.getByRole('list', { name: 'Attached files' }).getByRole('listitem');
    await expect(chips).toHaveText([/photo\.jpg/]);

    const library = await choose('Photo library');
    expect(library.isMultiple()).toBe(true);
    expect(await library.element().getAttribute('accept')).toBe('image/*,video/*');
    await library.setFiles({ name: 'clip.mp4', mimeType: 'video/mp4', buffer: Buffer.from('2') });
    await expect(chips).toHaveText([/photo\.jpg/, /clip\.mp4/]);

    const files = await choose('Files');
    await files.setFiles({
      name: 'plan.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('3'),
    });
    await expect(chips).toHaveText([/photo\.jpg/, /clip\.mp4/, /plan\.pdf/]);
  });
});

test('pinned conversations sit under their own heading, and a row is pinned from its menu', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const pinned = page.getByRole('group', { name: 'Pinned' });
  await expect(pinned.locator('[data-conversation-list-item]')).toHaveCount(1);
  await expect(pinned.getByRole('button', { name: /Maya Chen/ })).toBeVisible();

  await page.getByRole('button', { name: /Sam Rivera/ }).hover();
  await menuOf(page, /Sam Rivera/).click();
  await page.getByRole('menuitem', { name: 'Pin' }).click();
  await expect(pinned.locator('[data-conversation-list-item]')).toHaveCount(2);

  await page.getByRole('button', { name: /Maya Chen/ }).focus();
  await page.keyboard.press('End');
  await expect(page.getByRole('button', { name: /Priya Nair/ })).toBeFocused();
});
