// MessageList with `virtualize` and 3,000 messages: only the messages in view are rendered
import type { Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { expect, openStory, scrollMetrics, scrollTo, test } from './support/story';

const message = (page: Page, number: number) =>
  page.getByRole('feed').locator(`[data-message-id="${number}"]`);

async function open(page: Page) {
  await openStory(page, 'messagelist--virtualized', { reducedMotion: true });
  await expect(message(page, 3000)).toBeInViewport();
  return page.getByRole('feed');
}

/** Moves focus from the button under the list back into it, past the jump button when it shows */
async function tabIn(page: Page) {
  await page.getByRole('button', { name: 'Receive' }).focus();

  for (let presses = 0; presses < 3; presses += 1) {
    await page.keyboard.press('Shift+Tab');

    if (await page.evaluate(() => !!document.activeElement?.closest('[role="feed"]'))) {
      break;
    }
  }
}

test('renders a few of 3,000 messages and opens at the newest one', async ({ page }) => {
  const feed = await open(page);
  await expect.poll(async () => (await scrollMetrics(feed)).fromBottom).toBeLessThanOrEqual(1);
  expect(await feed.locator('[data-message-id]').count()).toBeLessThan(60);
  await expect(message(page, 3000)).toHaveAttribute('aria-posinset', '3000');
  await expect(message(page, 3000)).toHaveAttribute('aria-setsize', '3000');
  await expect(feed.getByText('New messages')).toBeInViewport();
  await expectNoAxeViolations(page, 'the virtualized feed');
});

test('moves between messages with the keys, also to ones that were not rendered', async ({
  page,
}) => {
  await open(page);
  await tabIn(page);
  await expect(message(page, 3000)).toBeFocused();

  await page.keyboard.press('ArrowUp');
  await expect(message(page, 2999)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(message(page, 1)).toBeFocused();
  await expect(message(page, 1)).toBeInViewport();
  await page.keyboard.press('ArrowDown');
  await expect(message(page, 2)).toBeFocused();
  await page.keyboard.press('PageDown');
  const focused = page.locator('[data-message-id]:focus');
  await expect(focused).toBeInViewport();
  expect(Number(await focused.getAttribute('data-message-id'))).toBeGreaterThan(3);
  await page.keyboard.press('End');
  await expect(message(page, 3000)).toBeFocused();
  await expect(message(page, 3000)).toBeInViewport();

  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Reply to 3000' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(message(page, 3000)).toBeFocused();
});

test('keeps the tab stop rendered while it is scrolled out, and brings it back into view', async ({
  page,
}) => {
  const feed = await open(page);
  await tabIn(page);
  await page.keyboard.press('ArrowUp');
  await expect(message(page, 2999)).toBeFocused();

  // Focus stays on the message while the reader scrolls far away from it
  await scrollTo(feed, 0);
  await expect(message(page, 2999)).not.toBeInViewport();
  await expect(message(page, 2999)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(message(page, 2998)).toBeFocused();
  await expect(message(page, 2998)).toBeInViewport();

  // The reader leaves the list, scrolls away and comes back with Tab
  await page.getByRole('button', { name: 'Receive' }).focus();
  await scrollTo(feed, 0);
  await expect(message(page, 2998)).toHaveAttribute('tabindex', '0');
  await tabIn(page);
  await expect(message(page, 2998)).toBeFocused();
  await expect(message(page, 2998)).toBeInViewport();
});

test('scrolls to a message that was not rendered', async ({ page }) => {
  await open(page);
  await expect(message(page, 10)).not.toBeAttached();
  await page.getByRole('button', { name: 'Go to message 10' }).click();
  await expect(message(page, 10)).toBeFocused();
  await expect(message(page, 10)).toBeInViewport();
  await expect(message(page, 10)).toHaveAttribute('data-highlighted');
});

test('counts new messages while the reader is away, and jumps to them', async ({ page }) => {
  const feed = await open(page);
  await scrollTo(feed, 0);
  await page.getByRole('button', { name: 'Receive' }).click();
  const jump = page.locator('.mantine-MessageList-jump');
  await expect(jump).toHaveText('1 new message');
  await jump.click();
  await expect(jump).toBeHidden();
  await expect.poll(async () => (await scrollMetrics(feed)).fromBottom).toBeLessThanOrEqual(1);
  await expect(feed.getByText('New message 3001')).toBeInViewport();
});
