// Scrolling of MessageList in a real layout: jsdom has no scroll positions or heights
import { expect, openStory, scrollMetrics, scrollTo, test } from './support/story';

test('opens at the newest message', async ({ page }) => {
  await openStory(page, 'messagelist--usage');
  const log = page.getByRole('log');
  await expect(log.getByText('Message 80 of 80')).toBeInViewport({ ratio: 1 });
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
});

test('keeps the view steady when older messages load above', async ({ page }) => {
  await openStory(page, 'messagelist--load-older');
  const log = page.getByRole('log');
  const oldest = log.getByText('Message 41 of 80', { exact: true });
  await expect(log.getByText('Message 80 of 80')).toBeInViewport();

  // Scrolling to the top asks for 20 older messages, which the story adds after 800 ms
  await scrollTo(log, 0);
  const top = (await oldest.boundingBox())!.y;
  await expect(log.getByText('Message 21 of 80', { exact: true })).toBeAttached();

  // It may move by the height of the loader that shows while loading, no more
  await expect(oldest).toBeInViewport();
  expect(Math.abs((await oldest.boundingBox())!.y - top)).toBeLessThanOrEqual(60);
  expect((await scrollMetrics(log)).scrollTop).toBeGreaterThan(500);
});

test('follows an answer as it streams, until the reader scrolls up, and jumps back on request', async ({
  page,
}) => {
  await openStory(page, 'messagelist--streaming');
  const log = page.getByRole('log');
  const addText = page.getByRole('button', { name: 'Add text' });
  await page.getByRole('button', { name: 'Start answer' }).click();
  await expect(log).toHaveAttribute('aria-busy', 'true');

  for (let index = 0; index < 4; index += 1) {
    await addText.click();
    await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
  }

  const jump = page.getByRole('button', { name: 'Jump to latest' });
  await expect(jump).toBeHidden();
  await log.hover();
  await page.mouse.wheel(0, -300);
  await expect(jump).toBeVisible();
  const { scrollTop } = await scrollMetrics(log);

  await addText.click();
  await addText.click();
  expect((await scrollMetrics(log)).scrollTop).toBe(scrollTop);

  await jump.click();
  await expect(jump).toBeHidden();
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
});

test('lets the reader move up a little while an answer streams, without pulling them back', async ({
  page,
}) => {
  await openStory(page, 'messagelist--streaming');
  const log = page.getByRole('log');
  const addText = page.getByRole('button', { name: 'Add text' });
  await page.getByRole('button', { name: 'Start answer' }).click();
  await addText.click();
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);

  await log.hover();
  await page.mouse.wheel(0, -30);
  await expect(page.getByRole('button', { name: 'Jump to latest' })).toBeVisible();
  const { scrollTop, scrollHeight } = await scrollMetrics(log);

  await addText.click();
  await addText.click();
  await expect
    .poll(async () => (await scrollMetrics(log)).scrollHeight)
    .toBeGreaterThan(scrollHeight);
  expect((await scrollMetrics(log)).scrollTop).toBe(scrollTop);
});

test('jumps to the latest message when the button is pressed near its edge', async ({ page }) => {
  await openStory(page, 'messagelist--usage');
  const log = page.getByRole('log');
  await log.hover();
  await page.mouse.wheel(0, -400);
  const jump = page.getByRole('button', { name: 'Jump to latest' });
  await jump.click({ position: { x: 8, y: 8 } });
  await expect(jump).toBeHidden();
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
});

test('counts the messages that arrive while the reader is scrolled up', async ({ page }) => {
  await openStory(page, 'messagelist--streaming');
  const log = page.getByRole('log');
  await scrollTo(log, 0);
  const jump = page.locator('.mantine-MessageList-jump');
  await expect(jump).toHaveText('Jump to latest');
  await page.getByRole('button', { name: 'Start answer' }).click();
  await expect(jump).toHaveText('1 new message');
  await jump.click();
  await expect(jump).toBeHidden();
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
});
