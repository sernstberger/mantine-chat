import type { Browser, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { PLAYWRIGHT_FIREFOX_NOTICE } from './support/firefox';
import { tabKey } from './support/keys';
import { expect, openStory, test, watchConsole, type ColorScheme } from './support/story';

const STORY = 'apps-aichat--ai-chat';
const STREAM_TIMEOUT = 30_000;

const feed = (page: Page) => page.getByRole('feed', { name: 'Conversation' });
const prompt = (page: Page) => page.getByRole('textbox', { name: 'Prompt' });
const history = (page: Page) => page.getByRole('navigation', { name: 'Chats' });
const written = (page: Page) =>
  expect(page.getByRole('button', { name: 'Send', exact: true })).toBeVisible({
    timeout: STREAM_TIMEOUT,
  });

test('a suggestion starts a chat: the answer streams with reasoning and a tool step, and Stop ends it', async ({
  page,
}) => {
  await openStory(page, STORY);
  await expect(page.getByRole('heading', { name: 'How can I help you today?' })).toBeVisible();
  await page.getByRole('button', { name: 'Compare note-taking methods' }).click();

  await expect(page.getByRole('heading', { name: 'Compare note-taking methods' })).toBeVisible();
  await expect(
    history(page).getByRole('button', { name: 'Compare note-taking methods' })
  ).toHaveAttribute('aria-current', 'true');
  await expect(prompt(page)).toBeFocused();
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(feed(page).getByText('Thinking')).toBeVisible();
  await expect(feed(page).getByText('Thought for 6s')).toBeVisible({ timeout: STREAM_TIMEOUT });
  await expect(feed(page).getByText('Searching the web')).toBeVisible();
  await expect(feed(page).getByText('Searched the web')).toBeVisible();

  await feed(page).getByText('Searched the web').click();
  await expect(feed(page).getByText('Cornell vs outline vs mind map')).toBeVisible();

  await expect(feed(page).getByRole('heading', { name: 'How they work' })).toBeVisible({
    timeout: STREAM_TIMEOUT,
  });
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(feed(page).getByText('Stopped')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeDisabled();
  // What was written when it stopped never shows as raw markdown
  await expect(feed(page).locator('.mantine-Message-markdown').last()).not.toContainText(/[*#|]/);
});

test('Retry and Edit make versions, and the arrows step between them with the keyboard', async ({
  page,
}) => {
  await openStory(page, STORY);
  await history(page).getByRole('button', { name: 'Remove duplicates from a list' }).click();
  const answer = feed(page).getByRole('article').last();
  await expect(answer.getByRole('button', { name: 'Copy code' })).toBeVisible();

  await answer.getByRole('button', { name: 'Retry' }).click();
  await written(page);
  await expect(answer.getByText('2/2')).toBeVisible();
  await expect(answer.getByText('Use filter with a Set')).toBeVisible();

  const previous = answer.getByRole('button', { name: 'Previous version' });
  await previous.focus();
  await page.keyboard.press('Enter');
  await expect(answer.getByText('1/2')).toBeVisible();
  await expect(answer.getByText('For plain values, a Set')).toBeVisible();
  await expect(previous).toBeFocused();
  await expect(previous).toHaveAttribute('aria-disabled', 'true');

  const question = feed(page).getByRole('article').first();
  await question.hover();
  await question.getByRole('button', { name: 'Edit' }).click();
  const editor = question.getByRole('textbox', { name: 'Edit prompt' });
  await editor.fill('Plan a weekend in the mountains');
  await editor.press('Enter');
  await expect(question.getByText('2/2')).toBeVisible();
  await written(page);
  await expect(
    feed(page).getByRole('heading', { name: 'A weekend in the mountains' })
  ).toBeVisible();

  await question.getByRole('button', { name: 'Previous version' }).click();
  await expect(question.getByText('Write a function that removes duplicates')).toBeVisible();
  await expect(feed(page).getByText('For plain values, a Set')).toBeVisible();
});

test('thumbs up and down are pressed one at a time', async ({ page }) => {
  await openStory(page, STORY);
  await history(page).getByRole('button', { name: 'Weekend in the mountains' }).click();
  const up = feed(page).getByRole('button', { name: 'Good answer' });
  const down = feed(page).getByRole('button', { name: 'Bad answer' });

  await up.click();
  await expect(up).toHaveAttribute('aria-pressed', 'true');
  await down.click();
  await expect(down).toHaveAttribute('aria-pressed', 'true');
  await expect(up).toHaveAttribute('aria-pressed', 'false');
  await down.click();
  await expect(down).toHaveAttribute('aria-pressed', 'false');
});

test('the card of an answer opens the document in a panel, and focus comes back when it closes', async ({
  page,
}) => {
  await openStory(page, STORY);
  await history(page).getByRole('button', { name: 'Project brief for a help center' }).click();
  const card = feed(page).getByRole('button', { name: /^Project brief/ });
  await card.focus();
  await page.keyboard.press('Enter');

  const panel = page.getByRole('complementary', { name: 'Project brief' });
  await expect(panel.getByRole('heading', { name: 'Milestones' })).toBeVisible();
  await expect(card).toHaveAttribute('aria-expanded', 'true');
  const close = panel.getByRole('button', { name: 'Close panel' });
  await expect(close).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  await expect(card).toBeFocused();
});

test('a failed answer has Retry, which writes it again', async ({ page }) => {
  await openStory(page, STORY);
  await prompt(page).fill('Please fail once');
  await prompt(page).press('Enter');
  const alert = feed(page).getByText('Something went wrong');
  await expect(alert).toBeVisible({ timeout: STREAM_TIMEOUT });
  await expect(feed(page).locator('.mantine-Message-markdown').last()).not.toContainText('*');

  await feed(page).getByRole('button', { name: 'Retry' }).click();
  await written(page);
  await expect(alert).toBeHidden();
  await expect(feed(page).getByText('Take the smallest next step')).toBeVisible();
});

test('files are attached as chips and sent with the prompt', async ({ page }) => {
  await openStory(page, STORY);
  await page.locator('input[type="file"]').setInputFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('notes'),
  });
  const files = page.getByRole('list', { name: 'Attached files' });
  await expect(files.getByText('notes.txt')).toBeVisible();
  await expect(prompt(page)).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(feed(page).getByRole('link', { name: /notes\.txt/ })).toBeVisible();
  await page.getByRole('button', { name: 'Stop' }).click();
});

test('the history: a chat is renamed and deleted from its menu, and the sidebar collapses', async ({
  page,
}) => {
  await openStory(page, STORY);
  const row = history(page).getByRole('button', { name: 'Weekend in the mountains' });
  await row.click();
  await page.keyboard.press('ArrowRight');
  await expect(history(page).getByRole('button', { name: 'Chat actions' }).nth(3)).toBeFocused();
  await page.keyboard.press('Enter');
  await page.getByRole('menuitem', { name: 'Rename' }).click();

  const name = page.getByRole('textbox', { name: 'Name' });
  await expect(name).toBeFocused();
  await name.fill('Mountain weekend');
  await name.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Mountain weekend' })).toBeVisible();

  await history(page).getByRole('button', { name: 'Mountain weekend' }).hover();
  await history(page).getByRole('button', { name: 'Chat actions' }).nth(3).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete chat?' });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(history(page).getByRole('button', { name: 'Mountain weekend' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'How can I help you today?' })).toBeVisible();

  await page.getByRole('button', { name: 'Close sidebar' }).click();
  const open = page.getByRole('button', { name: 'Open sidebar' });
  await expect(open).toBeFocused();
  await expect(history(page)).not.toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Close sidebar' })).toBeFocused();
});

test('closing Rename or Delete from the menu of a chat gives focus back to its menu button, and Delete to the chat in its place', async ({
  page,
}) => {
  await openStory(page, STORY);
  const rows = history(page).locator('[data-conversation-list-item]');
  const menu = history(page).getByRole('button', { name: 'Chat actions' }).nth(3);
  await expect(rows.nth(3)).toHaveAccessibleName(/^Weekend in the mountains/);

  await menu.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('menuitem', { name: 'Rename' }).press('Enter');
  await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(menu).toBeFocused();

  await menu.click();
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Mountain weekend');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(menu).toBeFocused();

  await menu.click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(menu).toBeFocused();

  const next = await rows.nth(4).innerText();
  await menu.click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(history(page).getByRole('button', { name: 'Mountain weekend' })).toHaveCount(0);
  await expect(rows.nth(3)).toBeFocused();
  await expect(rows.nth(3)).toHaveText(next);
});

test('the keyboard reaches everything in order, and the model menu picks a model', async ({
  page,
}) => {
  await openStory(page, STORY);
  await history(page).getByRole('button', { name: 'Project brief for a help center' }).click();
  await expect(feed(page).getByRole('article')).toHaveCount(2);

  await prompt(page).focus();
  await page.keyboard.press(tabKey(page, true));
  const answer = feed(page).getByRole('article').last();
  await expect(answer).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(feed(page).getByRole('article').first()).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(answer.getByText('Thought for 8s')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(answer).toBeFocused();

  await page.keyboard.press(tabKey(page));
  await expect(prompt(page)).toBeFocused();
  await page.keyboard.press(tabKey(page));
  await expect(page.getByRole('button', { name: 'Add files' })).toBeFocused();
  await page.keyboard.press(tabKey(page));
  const model = page.getByRole('button', { name: 'Model: Quill' });
  await expect(model).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitemradio', { name: /Quill Balanced/ })).toHaveAttribute(
    'aria-checked',
    'true'
  );
  await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
  await expect(page.getByRole('menuitemradio', { name: /Quill Swift/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Model: Quill Swift' })).toBeFocused();
});

const THEMES: ColorScheme[] = ['light', 'dark'];
const DEVICES = ['desktop', 'phone'] as const;

async function open(browser: Browser, device: (typeof DEVICES)[number], theme: ColorScheme) {
  const context = await browser.newContext(
    device === 'phone'
      ? { hasTouch: true, isMobile: true, viewport: { width: 390, height: 740 } }
      : { viewport: { width: 1280, height: 900 } }
  );
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const unexpected = watchConsole(page, [PLAYWRIGHT_FIREFOX_NOTICE]);
  await openStory(page, STORY, { theme, reducedMotion: true });
  return { context, page, unexpected };
}

/** axe once nothing fades in or out: a tooltip that is half gone is measured with half its contrast */
async function expectNoViolations(page: Page, state: string) {
  const fading = () =>
    document.getAnimations().length +
    [...document.querySelectorAll('[role="tooltip"]')].filter(
      (tooltip) => getComputedStyle(tooltip).opacity !== '1'
    ).length;
  await expect.poll(() => page.evaluate(fading), { message: state }).toBe(0);
  await expectNoAxeViolations(page, state);
}

for (const theme of THEMES) {
  for (const device of DEVICES) {
    test(`AI chat has no axe violations: ${theme}, ${device}`, async ({ browser }) => {
      const { context, page, unexpected } = await open(browser, device, theme);
      const phone = device === 'phone';
      const showHistory = async () => {
        if (phone) {
          await page.getByRole('button', { name: 'Open sidebar' }).click();
          await expect(page.getByRole('button', { name: 'Close sidebar' })).toBeFocused();
        }
      };

      await expectNoViolations(page, 'the greeting');

      await page.getByRole('button', { name: 'Model: Quill' }).click();
      await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
      await expectNoViolations(page, 'the model menu');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);

      await showHistory();
      await expectNoViolations(page, 'the history');
      await history(page).getByRole('button', { name: 'Chat actions' }).first().click();
      await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
      await expectNoViolations(page, 'the menu of a chat');
      await page.getByRole('menuitem', { name: 'Delete' }).click();
      await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
      await expectNoViolations(page, 'the delete dialog');
      await page.getByRole('button', { name: 'Cancel' }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);

      await history(page).getByRole('button', { name: 'Note-taking methods compared' }).click();
      await expect(feed(page).getByRole('table')).toBeVisible();
      await feed(page).getByText('Searched the web').click();
      await feed(page).getByRole('button', { name: 'Good answer' }).first().click();
      await expect(page.getByRole('tooltip', { name: 'Good answer' })).toHaveCSS('opacity', '1');
      await expectNoViolations(page, 'a chat with versions, a table and an open tool step');

      await feed(page).getByRole('button', { name: 'Edit' }).last().click();
      // The tooltip of the thumb closes a moment after the pointer and the focus have left it
      await expect(page.getByRole('tooltip')).toHaveCount(0);
      await expectNoViolations(page, 'a prompt that is edited');
      await page.keyboard.press('Escape');

      await showHistory();
      await history(page).getByRole('button', { name: 'Remove duplicates from a list' }).click();
      await feed(page)
        .getByRole('button', { name: /^unique\.ts/ })
        .click();
      await expect(page.getByRole('button', { name: 'Close panel' })).toBeFocused();
      await expectNoViolations(page, 'the code panel');
      await page.getByRole('button', { name: 'Close panel' }).click();

      await prompt(page).fill('Please fail');
      // On a phone Enter makes a new line: the button sends
      await page.getByRole('button', { name: 'Send', exact: true }).click();
      await expect(feed(page).getByText('Something went wrong')).toBeVisible({
        timeout: STREAM_TIMEOUT,
      });
      await expectNoViolations(page, 'an answer that failed');

      expect(unexpected(), 'console errors, warnings and page errors').toEqual([]);
      await context.close();
    });
  }
}
