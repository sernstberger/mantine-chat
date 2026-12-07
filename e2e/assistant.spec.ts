import { expect, openStory, scrollMetrics, test } from './support/story';

test('streams reasoning, a tool step and the answer, and stays at the newest text', async ({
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
  await expect(log.getByText(/use the classNames prop with a CSS module\.$/)).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole('button', { name: 'Send' })).toBeVisible();
  await expect(log).not.toHaveAttribute('aria-busy', 'true');
  await expect.poll(async () => (await scrollMetrics(log)).fromBottom).toBeLessThanOrEqual(1);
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
