import type { Locator, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import {
  type ColorScheme,
  expect,
  openStory,
  scrollMetrics,
  scrollTo,
  type StoryOptions,
  test,
} from './support/story';

const STORY = 'apps-livechat--live-chat';
const PHONE = { width: 390, height: 844 };
const PAGE_SIZE = 1500;
// Far fewer than the thousands of messages in the list: only the rows in view and a few around them
const MAX_RENDERED_ROWS = 60;

const feed = (page: Page) => page.getByRole('feed', { name: 'Chat messages' });
const rows = (page: Page) => feed(page).locator('[data-message-id]');
const composer = (page: Page) => page.getByRole('textbox', { name: 'Message' });
const pause = (page: Page) => page.getByRole('button', { name: /^(Pause|Resume) chat$/ });
const slowModeLine = (page: Page) => page.getByRole('paragraph').filter({ hasText: /^Slow mode/ });

/** How many messages the list holds: `aria-setsize` is -1 while older ones exist, so the place of the newest */
const total = async (page: Page) => Number(await rows(page).last().getAttribute('aria-posinset'));

/** Opens the example with the room paused unless `args` start it, so nothing moves under a test */
async function open(page: Page, args: StoryOptions['args'] = {}, theme: ColorScheme = 'light') {
  await openStory(page, STORY, {
    theme,
    reducedMotion: true,
    args: { defaultPaused: true, ...args },
  });
  await expect(rows(page).first()).toBeVisible();
  await expect
    .poll(async () => (await scrollMetrics(feed(page))).fromBottom)
    .toBeLessThanOrEqual(1);
}

async function send(page: Page, words: string) {
  await composer(page).fill(words);
  await composer(page).press('Enter');
}

/** Tabs into the list: Firefox stops on its scrolling viewport first */
async function tabIn(page: Page) {
  for (let presses = 0; presses < 2; presses += 1) {
    await page.keyboard.press('Tab');

    if (await page.evaluate(() => !!document.activeElement?.closest('[role="feed"]'))) {
      break;
    }
  }
}

/** Scrolls the list up while the room is paused, so no message pulls it back to the newest */
async function scrollUp(page: Page) {
  const { scrollTop } = await scrollMetrics(feed(page));
  await scrollTo(feed(page), scrollTop - 1500);
  await expect(page.locator('.mantine-MessageList-jump')).toHaveText('Jump to latest');
}

const bottomOf = async (locator: Locator) => {
  const box = (await locator.boundingBox())!;
  return box.y + box.height;
};

test('opens at the newest of thousands of messages and renders only a few', async ({ page }) => {
  await open(page);
  expect(await total(page)).toBe(PAGE_SIZE);
  expect(await rows(page).count()).toBeLessThan(MAX_RENDERED_ROWS);
  await expect(page.getByRole('region', { name: 'Pinned message' })).toContainText(
    'Dana Whitfield'
  );
  await expect(page.getByRole('region', { name: 'Pinned message' })).toContainText('Host');
  await expect(feed(page).getByText('Mod', { exact: true }).first()).toBeAttached();
});

test('scrolling to the top loads the earlier page, and the list stays virtualized', async ({
  page,
}) => {
  await open(page);
  await scrollTo(feed(page), 0);
  await expect(page.getByRole('progressbar', { name: 'Loading earlier messages' })).toBeVisible();
  await expect.poll(() => total(page)).toBe(PAGE_SIZE * 2);
  await expect(page.getByRole('progressbar')).toBeHidden();
  expect(await rows(page).count()).toBeLessThan(MAX_RENDERED_ROWS);
  // The reader stays where they were: the newest message is not in view
  expect((await scrollMetrics(feed(page))).fromBottom).toBeGreaterThan(1000);
});

test('the feed brings messages until it is paused', async ({ page }) => {
  await open(page, { defaultPaused: false, feedInterval: 150 });
  await expect(pause(page)).toHaveAccessibleName('Pause chat');
  await expect.poll(() => total(page)).toBeGreaterThan(PAGE_SIZE + 2);

  await pause(page).click();
  await expect(pause(page)).toHaveAccessibleName('Resume chat');
  await expect(pause(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status').filter({ hasText: 'Chat paused' })).toBeVisible();
  const paused = await total(page);

  // The next message is yours: nothing of the room came between
  await send(page, 'Is the room quiet?');
  await expect(rows(page).last()).toContainText('Is the room quiet?');
  expect(await total(page)).toBe(paused + 1);
  await pause(page).click();
  await expect(pause(page)).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => total(page)).toBeGreaterThan(paused + 1);
});

test('scrolling up stops following, counts new messages, and Jump to latest goes back', async ({
  page,
}) => {
  await open(page, { feedInterval: 150 });
  await scrollUp(page);
  await pause(page).click();
  const jump = page.locator('.mantine-MessageList-jump');
  await expect(jump).toHaveText(/^\d+ new messages?$/);
  await pause(page).click();
  await expect(rows(page).last()).not.toBeInViewport();

  await jump.click();
  await expect(jump).toBeHidden();
  await expect
    .poll(async () => (await scrollMetrics(feed(page))).fromBottom)
    .toBeLessThanOrEqual(1);
  expect(await rows(page).count()).toBeLessThan(MAX_RENDERED_ROWS);
});

test('slow mode disables the composer with a countdown, then gives it back', async ({ page }) => {
  await open(page, { slowModeSeconds: 2 });
  await expect(slowModeLine(page)).toHaveText('Slow mode is on: one message every 2 seconds');
  await send(page, 'First question');

  await expect(rows(page).last()).toContainText('First question');
  await expect(composer(page)).toBeDisabled();
  await expect(slowModeLine(page)).toHaveText('Slow mode: you can send again in 2 seconds');
  await expect(slowModeLine(page)).toHaveText('Slow mode: you can send again in 1 second');
  await expect(composer(page)).toBeEnabled();
  await expect(composer(page)).toBeFocused();
  await expect(slowModeLine(page)).toHaveText('Slow mode is on: one message every 2 seconds');
});

test('the whole room works from the keyboard', async ({ page }) => {
  await open(page, { defaultPaused: false, feedInterval: 400, slowModeSeconds: 1 });
  await pause(page).focus();
  await page.keyboard.press('Enter');
  await expect(pause(page)).toHaveAccessibleName('Resume chat');

  // The list is one tab stop, on the newest message, and the arrows move between messages
  await tabIn(page);
  const newest = rows(page).last();
  await expect(newest).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(rows(page).nth(-2)).toBeFocused();

  // Enter goes into the message, and its reaction button opens the quick reactions
  await page.keyboard.press('Enter');
  await expect(rows(page).nth(-2).getByRole('button', { name: 'Add reaction' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(rows(page).nth(-2)).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(composer(page)).toBeFocused();
  await page.keyboard.type('Typed with the keys');
  await page.keyboard.press('Enter');
  await expect(rows(page).last()).toContainText('Typed with the keys');
  await expect(composer(page)).toBeDisabled();
  await expect(composer(page)).toBeEnabled();
  await expect(composer(page)).toBeFocused();
});

test.describe('on a phone', () => {
  test.use({ viewport: PHONE });

  test('the chat sits under the video and nothing scrolls sideways', async ({ page }) => {
    await open(page);
    const video = page.getByRole('region', { name: 'Live video' });
    const room = page.getByRole('region', { name: 'Live chat' });
    expect((await room.boundingBox())!.y).toBeGreaterThanOrEqual(await bottomOf(video));
    expect(await bottomOf(room)).toBeLessThanOrEqual(PHONE.height);
    await expect(composer(page)).toBeInViewport();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBe(0);
  });
});

for (const theme of ['light', 'dark'] as const) {
  for (const viewport of [{ width: 1280, height: 900 }, PHONE]) {
    test.describe(`axe, ${theme} at ${viewport.width}px`, () => {
      test.use({ viewport });

      test('the room, paused', async ({ page }) => {
        await open(page, {}, theme);
        await expectNoAxeViolations(page, 'the paused room');
      });

      test('slow mode counting down', async ({ page }) => {
        await open(page, { slowModeSeconds: 30 }, theme);
        await send(page, 'Hello');
        await expect(composer(page)).toBeDisabled();
        await expectNoAxeViolations(page, 'slow mode');
      });

      test('scrolled up, with Jump to latest', async ({ page, browserName }) => {
        test.skip(
          browserName === 'firefox',
          "Playwright's Firefox crashes the page now and then in axe's color-contrast with this list scrolled up"
        );
        await open(page, {}, theme);
        await scrollUp(page);
        await expectNoAxeViolations(page, 'scrolled up');
      });
    });
  }
}
