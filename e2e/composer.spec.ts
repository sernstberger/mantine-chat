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
