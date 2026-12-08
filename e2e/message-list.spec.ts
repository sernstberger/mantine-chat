// Scrolling of MessageList in a real layout: jsdom has no scroll positions or heights
import { expect, openStory, scrollMetrics, scrollTo, test } from './support/story';

// Every check runs with all messages rendered and again with `virtualize`
for (const variant of ['', '-virtualized']) {
  test.describe(variant ? 'virtualized' : 'all rendered', () => {
    test('opens at the newest message', async ({ page }) => {
      await openStory(page, `messagelist--usage${variant}`);
      const log = page.getByRole('feed');
      await expect(log.getByText('Message 80 of 80')).toBeInViewport({ ratio: 1 });
      await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
    });

    test('keeps the view steady when older messages load above', async ({ page }) => {
      await openStory(page, `messagelist--load-older${variant}`);
      const log = page.getByRole('feed');
      const oldest = log.getByText('Message 41 of 80', { exact: true });
      await expect(log.getByText('Message 80 of 80')).toBeInViewport();

      // Scrolling to the top asks for 20 older messages, which the story adds after 800 ms; the one
      // just above stays rendered with virtualization too
      await scrollTo(log, 0);
      const top = (await oldest.boundingBox())!.y;
      await expect(log.getByText('Message 40 of 80', { exact: true })).toBeAttached();

      // It may move by the height of the loader that shows while loading, no more
      await expect(oldest).toBeInViewport();
      expect(Math.abs((await oldest.boundingBox())!.y - top)).toBeLessThanOrEqual(60);
      expect((await scrollMetrics(log)).scrollTop).toBeGreaterThan(500);
    });

    test('follows an answer as it streams, until the reader scrolls up, and jumps back on request', async ({
      page,
    }) => {
      await openStory(page, `messagelist--streaming${variant}`);
      const log = page.getByRole('feed');
      const addText = page.getByRole('button', { name: 'Add text' });
      await page.getByRole('button', { name: 'Start answer' }).click();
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
      await openStory(page, `messagelist--streaming${variant}`);
      const log = page.getByRole('feed');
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

    test('jumps to the latest message when the button is pressed near its edge', async ({
      page,
    }) => {
      await openStory(page, `messagelist--usage${variant}`);
      const log = page.getByRole('feed');
      await log.hover();
      await page.mouse.wheel(0, -400);
      const jump = page.getByRole('button', { name: 'Jump to latest' });
      await jump.click({ position: { x: 8, y: 8 } });
      await expect(jump).toBeHidden();
      await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
    });

    test('counts the messages that arrive while the reader is scrolled up', async ({ page }) => {
      await openStory(page, `messagelist--streaming${variant}`);
      const log = page.getByRole('feed');
      await scrollTo(log, 0);
      const jump = page.locator('.mantine-MessageList-jump');
      await expect(jump).toHaveText('Jump to latest');
      await page.getByRole('button', { name: 'Start answer' }).click();
      await expect(jump).toHaveText('1 new message');
      await jump.click();
      await expect(jump).toBeHidden();
      await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
    });

    test('topSection scrolls with the messages, and the list still opens at the newest one', async ({
      page,
    }) => {
      await openStory(page, `messagelist--top-section${variant}`);
      const log = page.getByRole('feed');
      const intro = page.getByText('This is the start of the conversation.');
      await expect(log.getByText('Message 80 of 80')).toBeInViewport({ ratio: 1 });
      await expect(intro).not.toBeInViewport();

      await scrollTo(log, 0);
      await expect(intro).toBeInViewport({ ratio: 1 });
      await expect(log.getByText('Message 80 of 80')).not.toBeInViewport();
    });
  });
}

test('emptySection sits in the middle of the list', async ({ page }) => {
  await openStory(page, 'messagelist--empty-section');
  const section = page.locator('.mantine-MessageList-emptySection');
  const root = (await page.locator('.mantine-MessageList-root').boundingBox())!;
  const box = (await section.boundingBox())!;
  expect(Math.abs(box.height - root.height)).toBeLessThanOrEqual(1);

  const greeting = (await page.getByText('How can I help?').boundingBox())!;
  const button = (await page.getByRole('button', { name: 'Plan a launch' }).boundingBox())!;
  const middle = (greeting.y + button.y + button.height) / 2;
  expect(Math.abs(middle - (root.y + root.height / 2))).toBeLessThanOrEqual(2);
});

test('the floating toolbar of the first message goes below it, where the scroll area does not cut it off', async ({
  page,
}) => {
  await openStory(page, 'messagelist--floating-toolbar');
  const viewport = page.locator('.mantine-ScrollArea-viewport');
  const messages = page.locator('.mantine-Message-root');
  await viewport.evaluate((element) => element.scrollTo({ top: 0 }));
  const top = (await viewport.boundingBox())!.y;

  for (const message of [messages.first(), messages.nth(1)]) {
    await message.hover();
    const bar = message.locator('.mantine-Message-actions');
    await expect(bar).toHaveCSS('opacity', '1');
    expect((await bar.boundingBox())!.y).toBeGreaterThanOrEqual(top);
    await bar.getByRole('button', { name: 'Copy' }).hover();
    await expect(bar).toHaveCSS('opacity', '1');
  }
  const [first, second] = await Promise.all(
    [messages.first(), messages.nth(1)].map((message) =>
      message.locator('.mantine-Message-actions').evaluate((bar) => {
        const own = bar.getBoundingClientRect();
        const root = bar.parentElement!.getBoundingClientRect();
        return { below: own.top >= root.bottom - 0.5, above: own.bottom <= root.top + 0.5 };
      })
    )
  );
  expect(first).toEqual({ below: true, above: false });
  expect(second).toEqual({ below: false, above: true });
});
