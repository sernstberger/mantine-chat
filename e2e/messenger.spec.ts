import type { FileChooser, Page } from '@playwright/test';
import { expect, openStory, scrollMetrics, test } from './support/story';

test('opens a conversation, sends a message and stays at the newest one', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Design team/ }).click();
  await expect(page.getByRole('heading', { name: 'Design team' })).toBeVisible();
  const composer = page.getByRole('textbox', { name: 'Message' });
  await expect(composer).toBeFocused();

  const log = page.getByRole('log');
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

  const log = page.getByRole('log');
  // Lena wrote five messages in four runs
  const names = log.locator('.mantine-Message-author');
  await expect(names.filter({ hasText: 'Lena Vogel' })).toHaveCount(4);
  await expect(names.last()).toHaveText('Omar Haddad');

  const composer = page.getByRole('textbox', { name: 'Message' });
  await composer.fill('Thanks, all!');
  await composer.press('Enter');
  await expect(row).toContainText('You: Thanks, all!');
});

test('opens a long conversation at its newest message', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: /Sam Rivera/ }).click();
  const log = page.getByRole('log');
  await expect(log.locator('[data-message-id]')).toHaveCount(100);
  await expect(log.getByText('Anytime. See you in Golden!')).toBeInViewport({ ratio: 1 });
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
  await expect(page.getByRole('button', { name: 'Jump to latest' })).toBeHidden();
});

test('filters the conversations with the search box', async ({ page }) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('textbox', { name: 'Search conversations' }).fill('omar');
  await expect(page.getByRole('group', { name: 'Conversations' }).getByRole('button')).toHaveCount(
    1
  );
  await page.getByRole('textbox', { name: 'Search conversations' }).fill('nobody');
  await expect(page.getByText('No conversations match')).toBeVisible();
});

test('on a phone the conversations sit behind the burger', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, 'apps-messenger--messenger');
  const row = page.getByRole('button', { name: /Omar Haddad/ });
  await expect(row).not.toBeInViewport();
  await page.getByRole('button', { name: 'Toggle conversations' }).click();
  await expect(row).toBeInViewport();
  await row.click();
  await expect(row).not.toBeInViewport();
  await expect(page.getByRole('heading', { name: 'Omar Haddad' })).toBeVisible();
});

test('shows "Jump to latest" only after the reader scrolls up, not when the window resizes', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const log = page.getByRole('log');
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

test('starts a group conversation, which opens empty at the top of the list with the composer focused', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: 'New conversation' }).click();
  const dialog = page.getByRole('dialog', { name: 'New conversation' });
  const start = dialog.getByRole('button', { name: 'Start conversation' });
  await expect(start).toBeDisabled();
  await expect(dialog.getByRole('textbox', { name: 'Group name' })).toBeHidden();

  const people = dialog.getByLabel('People', { exact: true });
  await people.click();
  await page.getByRole('option', { name: 'Lena Vogel' }).click();
  await page.getByRole('option', { name: 'Jonas Berg' }).click();
  await dialog.getByRole('textbox', { name: 'Group name' }).fill('Lunch');
  await start.click();

  await expect(dialog).toBeHidden();
  const rows = page.getByRole('group', { name: 'Conversations' }).getByRole('button');
  await expect(rows.first()).toHaveAccessibleName(/Lunch/);
  await expect(rows.first()).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('heading', { name: 'Lunch' })).toBeVisible();
  await expect(page.getByText('Write the first message to Lunch.')).toBeVisible();
  const composer = page.getByRole('textbox', { name: 'Message' });
  await expect(composer).toBeFocused();

  await composer.fill('Tacos?');
  await composer.press('Enter');
  await expect(page.getByRole('log').getByText('Tacos?')).toBeVisible();
  await expect(rows.first()).toContainText('You: Tacos?');
});

test('picking one person who already has a conversation opens it instead of a new one', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const rows = page.getByRole('group', { name: 'Conversations' }).getByRole('button');
  await expect(rows).toHaveCount(5);
  await page.getByRole('button', { name: 'New conversation' }).click();
  const dialog = page.getByRole('dialog', { name: 'New conversation' });
  await dialog.getByLabel('People', { exact: true }).click();
  await page.getByRole('option', { name: 'Omar Haddad' }).click();
  // The open list covers the buttons; Escape closes the list, not the dialog
  await page.keyboard.press('Escape');
  await dialog.getByRole('button', { name: 'Start conversation' }).click();
  await expect(rows).toHaveCount(5);
  await expect(page.getByRole('heading', { name: 'Omar Haddad' })).toBeVisible();
  await expect(page.getByRole('log').getByText('Thanks for the review!')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Message' })).toBeFocused();
});

test('on a phone a new conversation closes the navbar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, 'apps-messenger--messenger');
  await page.getByRole('button', { name: 'Toggle conversations' }).click();
  await page.getByRole('button', { name: 'New conversation' }).click();
  const dialog = page.getByRole('dialog', { name: 'New conversation' });
  await dialog.getByLabel('People', { exact: true }).click();
  await page.getByRole('option', { name: 'Lena Vogel' }).click();
  // The open list covers the buttons; Escape closes the list, not the dialog
  await page.keyboard.press('Escape');
  await dialog.getByRole('button', { name: 'Start conversation' }).click();
  await expect(page.getByRole('heading', { name: 'Lena Vogel' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Maya Chen/ })).not.toBeInViewport();
  await expect(page.getByText('Write the first message to Lena Vogel.')).toBeInViewport();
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

  const log = page.getByRole('log');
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
