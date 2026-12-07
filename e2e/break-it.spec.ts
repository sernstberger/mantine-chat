import type { Page } from '@playwright/test';
import { expect, openStory, test } from './support/story';

const focusOnPage = (page: Page) =>
  page.evaluate(() => document.activeElement === document.body || !document.activeElement);

test('Escape and Cancel on a new message put focus on the open conversation, not the page', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const start = page.getByRole('button', { name: 'New message' });
  const openRow = page.getByRole('button', { name: /^Available Maya Chen/ });

  await start.click();
  await expect(page.getByRole('combobox', { name: 'To' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'New message' })).toBeHidden();
  await expect(openRow).toBeFocused();

  await start.click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { name: 'New message' })).toBeHidden();
  await expect(openRow).toBeFocused();
  expect(await focusOnPage(page)).toBe(false);
});

for (const story of [
  'apps-phonemessages--phone-messages',
  'apps-privatemessages--private-messages',
  'apps-materialmessages--material-messages',
]) {
  test(`${story}: the messages never scroll sideways in a narrow window with a mouse`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openStory(page, story);
    await page.locator('[data-conversation-list-item]:visible').nth(1).click();
    const feed = page.getByRole('feed');
    await expect(feed).toBeVisible();
    const sideways = await feed.evaluate((node) => {
      const viewport = node.closest<HTMLElement>('.mantine-ScrollArea-viewport')!;
      return viewport.scrollWidth - viewport.clientWidth;
    });
    expect(sideways).toBeLessThanOrEqual(0);
  });
}
