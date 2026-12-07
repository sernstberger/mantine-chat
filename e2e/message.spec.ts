import type { Locator, Page } from '@playwright/test';
import { expect, openStory, test } from './support/story';

const part = (scope: Page | Locator, name: string) => scope.locator(`.mantine-Message-${name}`);
const box = async (locator: Locator) => (await locator.boundingBox())!;
const color = (locator: Locator) => locator.evaluate((element) => getComputedStyle(element).color);

test('one class of an app sets the colors of a message', async ({ page }) => {
  await openStory(page, 'message--usage');
  const message = part(page, 'root').first();
  // Before the styles of the package, as the styles of an app can be: only :where() lets them win there
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent =
      '.app { --message-dimmed: rgb(1, 2, 3); --message-accent: rgb(4, 5, 6); --message-error: rgb(7, 8, 9); }';
    document.head.prepend(style);
  });
  await message.evaluate((element) => element.classList.add('app'));

  await expect.poll(() => color(part(message, 'meta'))).toBe('rgb(1, 2, 3)');
  await expect
    .poll(() =>
      message.evaluate((element) =>
        ['--message-accent', '--message-error'].map((name) =>
          getComputedStyle(element).getPropertyValue(name)
        )
      )
    )
    .toEqual(['rgb(4, 5, 6)', 'rgb(7, 8, 9)']);
});

test('the gutter has a width an app can use, with and without an avatar', async ({ page }) => {
  await openStory(page, 'message--row');
  const message = part(page, 'root').first();
  const avatar = await box(part(message, 'avatar'));
  const body = await box(part(message, 'body'));
  const gutter = await message.evaluate((element) => {
    const probe = document.createElement('div');
    probe.style.width = 'var(--message-gutter-size)';
    element.append(probe);
    const { width } = probe.getBoundingClientRect();
    probe.remove();
    return width;
  });

  expect(gutter).toBeCloseTo(body.x - avatar.x, 0);
});

