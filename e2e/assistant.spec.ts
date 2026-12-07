import { expect, openStory, scrollMetrics, test } from './support/story';

test('streams reasoning, a tool step and the answer as markdown, and stays at the newest text', async ({
  page,
}) => {
  await openStory(page, 'apps-assistant--assistant');
  const log = page.getByRole('feed');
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
    }).observe(document.querySelector('[role="feed"]')!, {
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
  await expect(page.getByRole('feed').getByText('Stopped')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send' })).toBeVisible();
  await expect(page.getByText('Thinking')).toBeHidden();
});

test('retries a failed answer, then regenerates the last answer with a new one', async ({
  page,
}) => {
  await openStory(page, 'apps-assistant--assistant');
  const log = page.getByRole('feed');
  const failed = log.getByRole('alert');
  await expect(failed).toContainText('Something went wrong');
  await expect(log.getByRole('button', { name: 'Regenerate' })).toBeHidden();

  await failed.getByRole('button', { name: 'Retry' }).click();
  await expect(failed).toBeHidden();
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(log.getByRole('link', { name: 'style props guide' })).toBeVisible({
    timeout: 20_000,
  });

  const regenerate = log.getByRole('button', { name: 'Regenerate' });
  await expect(regenerate).toHaveCount(1);
  await regenerate.click();
  await expect(regenerate).toBeHidden();
  await expect(log.getByText('responsive values')).toBeVisible({ timeout: 20_000 });
  await expect(log.getByRole('link', { name: 'style props guide' })).toBeHidden();
  await expect(regenerate).toBeVisible();
});

test('an answer that fails says so with Retry, and keeps what was written', async ({ page }) => {
  await openStory(page, 'apps-assistant--assistant');
  const composer = page.getByRole('textbox', { name: 'Ask the assistant' });
  await composer.fill('Please fail this one');
  await composer.press('Enter');
  const last = page.locator('.mantine-Message-root').last();
  await expect(last.getByRole('alert')).toContainText('Something went wrong', { timeout: 15_000 });
  await expect(last.getByRole('button', { name: 'Retry' })).toBeVisible();
  await expect(last.getByText('Here is what the docs say.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send' })).toBeVisible();
});

test('answer actions stay quiet until the answer is hovered or focused, and Copy says Copied', async ({
  page,
  context,
  browserName,
}) => {
  // Headless Chromium refuses the clipboard without the permission; the others have no such permission
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  }
  await openStory(page, 'apps-assistant--assistant');
  const answer = page.locator('.mantine-Message-root[data-role="assistant"]').first();
  const actions = answer.locator('.mantine-Message-actions');
  const copy = answer.getByRole('button', { name: 'Copy', exact: true });
  await expect(actions).toHaveCSS('opacity', '0');

  await answer.hover();
  await expect(actions).toHaveCSS('opacity', '1');
  await page.mouse.move(0, 0);
  await expect(actions).toHaveCSS('opacity', '0');

  await copy.focus();
  await expect(actions).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await expect(answer.getByRole('button', { name: 'Copied' })).toBeFocused();
  if (browserName === 'chromium') {
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      'The button then takes **100%** of its parent width.'
    );
  }
});
