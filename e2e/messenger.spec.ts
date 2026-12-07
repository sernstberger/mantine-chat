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
