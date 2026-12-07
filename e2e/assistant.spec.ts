import { expect, openStory, scrollMetrics, test } from './support/story';

test('streams reasoning, a tool step and the answer as markdown, and stays at the newest text', async ({
  page,
}) => {
  await openStory(page, 'apps-assistant--assistant');
  const log = page.getByRole('log');
  const composer = page.getByRole('textbox', { name: 'Ask the assistant' });
  await composer.fill('How do style props work?');
  await composer.press('Enter');

  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(log.getByText('Thinking')).toBeVisible();
  await expect(log.getByText('Running')).toBeVisible();
  await expect(log.getByText('Search docs: "style props"')).toBeVisible();
  await expect(log.getByRole('link', { name: 'style props guide' })).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByRole('button', { name: 'Send' })).toBeVisible();
  await expect(log).not.toHaveAttribute('aria-busy', 'true');
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);

  const answer = log.locator('.mantine-Message-markdown').last();
  await expect(answer.getByRole('table')).toBeVisible();
  await expect(answer.locator('strong')).toHaveText('style props');
  await expect(answer.locator('.mantine-Message-codeBlock')).toContainText('<Box w="100%"');
  await expect(answer.getByRole('button', { name: 'Copy code' })).toBeVisible();
});

test('never shows half-written markdown as raw symbols while the answer streams', async ({
  page,
}) => {
  await openStory(page, 'apps-assistant--assistant');
  // Records every text the answer shows outside code, from the first token to the last
  await page.evaluate(() => {
    const seen = new Set<string>();
    Object.assign(window, { seen });
    new MutationObserver(() => {
      const answer = [...document.querySelectorAll('.mantine-Message-markdown')].at(-1)!;
      const prose = answer.cloneNode(true) as HTMLElement;
      prose.querySelectorAll('pre, code').forEach((node) => node.remove());
      seen.add(prose.textContent);
    }).observe(document.querySelector('[role="log"]')!, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
  const composer = page.getByRole('textbox', { name: 'Ask the assistant' });
  await composer.fill('How do style props work?');
  await composer.press('Enter');
  await expect(page.getByRole('link', { name: 'style props guide' })).toBeVisible({
    timeout: 20_000,
  });

  const seen = await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]);
  expect(seen.length).toBeGreaterThan(20);
  expect(seen.filter((text) => /[*`|[\]]/.test(text))).toEqual([]);
});

test('stops an answer', async ({ page }) => {
  await openStory(page, 'apps-assistant--assistant');
  const composer = page.getByRole('textbox', { name: 'Ask the assistant' });
  await composer.fill('Tell me more');
  await composer.press('Enter');
  await expect(page.getByText('Thinking')).toBeVisible();
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByText('Stopped')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send' })).toBeVisible();
  await expect(page.getByText('Thinking')).toBeHidden();
});
