import { expect, openStory, test } from './support/story';

for (const theme of ['light', 'dark'] as const) {
  test(`a filled composer that is disabled has the disabled background in ${theme}`, async ({
    page,
  }) => {
    await openStory(page, 'composer--disabled', { theme });
    const root = page.locator('.mantine-Composer-root');
    await root.evaluate((element) => element.setAttribute('data-variant', 'filled'));
    const disabled = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.backgroundColor = 'var(--mantine-color-disabled)';
      document.body.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    });

    await expect
      .poll(() => root.evaluate((element) => getComputedStyle(element).backgroundColor))
      .toBe(disabled);
  });
}

test('on a phone Enter makes a new line and the button sends; the keyboard key reads Send only where Enter sends', async ({
  browser,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await openStory(page, 'composer--usage');
  const box = page.getByRole('textbox').first();
  await expect(box).toHaveAttribute('enterkeyhint', 'enter');
  await box.fill('One');
  await box.press('Enter');
  await box.pressSequentially('Two');
  await expect(box).toHaveValue('One\nTwo');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(box).toHaveValue('');
  await context.close();
});
