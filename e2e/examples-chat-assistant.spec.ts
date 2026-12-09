import type { Browser, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { PLAYWRIGHT_FIREFOX_NOTICE } from './support/firefox';
import { tabKey } from './support/keys';
import { expect, openStory, test, watchConsole, type ColorScheme } from './support/story';

const STORY = 'apps-chatassistant--chat-assistant';
const STREAM_TIMEOUT = 30_000;

const feed = (page: Page) => page.getByRole('feed', { name: 'Conversation' });
const prompt = (page: Page) => page.getByRole('textbox', { name: 'Prompt' });
const sidebar = (page: Page) => page.getByRole('navigation', { name: 'Sidebar' });
const chat = (page: Page, name: string) => sidebar(page).getByRole('button', { name, exact: true });
const voice = (page: Page) => page.getByRole('button', { name: 'Use voice mode' });
/** Voice mode takes the place of Send again once the answer is written and the prompt box is empty */
const written = (page: Page) => expect(voice(page)).toBeVisible({ timeout: STREAM_TIMEOUT });

/** The dot after the last line of the answer that is being written */
const streamDot = (page: Page) =>
  page.evaluate(() => {
    const blocks = document.querySelectorAll(
      '[data-status="streaming"] .mantine-Message-markdown > :last-child'
    );
    const last = blocks[blocks.length - 1];
    const line = last?.matches('ul, ol') ? last.querySelector(':scope > li:last-child') : last;
    return line ? getComputedStyle(line, '::after').content : 'no text';
  });

test('a chip fills the prompt and picks a tool, and the prompt box docks once the answer starts', async ({
  page,
}) => {
  await openStory(page, STORY);
  await expect(page.getByRole('heading', { name: 'What can I help with?' })).toBeVisible();
  await expect(voice(page)).toBeVisible();
  // An automated browser has speech recognition and no microphone: dictation is left out
  await expect(page.getByRole('button', { name: 'Dictate' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Create image' }).click();
  await expect(prompt(page)).toHaveValue('A lighthouse at dusk, in watercolor');
  await expect(prompt(page)).toBeFocused();
  const chip = page.getByRole('button', { name: 'Remove Create image' });
  await expect(chip).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeEnabled();

  await chip.click();
  await expect(chip).toHaveCount(0);
  await expect(prompt(page)).toBeFocused();

  await page.getByRole('button', { name: 'Add files and tools' }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Create image' }).click();
  await expect(chip).toBeVisible();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(chat(page, 'A lighthouse at dusk, in watercolor')).toHaveAttribute(
    'aria-current',
    'true'
  );
  await expect(prompt(page)).toBeFocused();
  await expect(chip).toHaveCount(0);
  await written(page);

  const image = feed(page).getByRole('button', {
    name: 'Open image Image: A lighthouse at dusk, in watercolor',
  });
  await image.click();
  const viewer = page.getByRole('dialog', { name: 'Image: A lighthouse at dusk, in watercolor' });
  await expect(viewer.locator('img')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(image).toBeFocused();
});

test('an answer searches the web, streams with a dot at its end and cites its sources', async ({
  page,
}) => {
  await openStory(page, STORY);
  await prompt(page).fill('Which plants are easy to keep?');
  await prompt(page).press('Enter');

  await expect(feed(page).getByText('Searching the web')).toBeVisible();
  await expect(feed(page).getByText('Searched the web')).toBeVisible();
  await expect(feed(page).getByText('Three plants are hard to kill')).toBeVisible();
  expect(await streamDot(page)).toBe('""');
  // A citation is a button from the first moment it shows, not a link that turns into one
  const citation = feed(page).getByRole('button', {
    name: 'Source 1: Ten houseplants that forgive beginners',
  });
  await expect(citation.first()).toBeVisible({ timeout: STREAM_TIMEOUT });
  await written(page);
  expect(await streamDot(page)).toBe('no text');

  await citation.first().focus();
  await page.keyboard.press('Enter');
  const panel = page.getByRole('complementary', { name: 'Sources' });
  await expect(
    panel.getByRole('link', { name: 'Low-light plants, tested for a year' })
  ).toBeVisible();
  const close = panel.getByRole('button', { name: 'Close sources' });
  await expect(close).toBeFocused();
  const sources = feed(page).getByRole('button', { name: 'Sources', exact: true });
  await expect(sources).toHaveAttribute('aria-expanded', 'true');

  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  await expect(citation.first()).toBeFocused();
  await expect(sources).toHaveAttribute('aria-expanded', 'false');

  await sources.click();
  await expect(panel).toBeVisible();
  await sources.click();
  await expect(panel).toBeHidden();
});

test('Stop ends an answer, and what was written never shows as raw markdown', async ({ page }) => {
  await openStory(page, STORY);
  await prompt(page).fill('Analyze monthly sales data');
  await prompt(page).press('Enter');
  await expect(feed(page).getByRole('table')).toBeVisible({ timeout: STREAM_TIMEOUT });
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(feed(page).getByText('Stopped')).toBeVisible();
  await expect(voice(page)).toBeVisible();
  await expect(feed(page).locator('.mantine-Message-markdown').last()).not.toContainText(/[*#|]/);
});

test('the actions of an answer: thumbs, read aloud, try again with another model, and versions', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: (utterance: SpeechSynthesisUtterance) => spoken.push(utterance.text),
        cancel: () => {},
      },
    });
    Object.assign(window, { spoken });
  });
  await openStory(page, STORY);
  await chat(page, 'Houseplants for beginners').click();
  const answer = feed(page).getByRole('article').last();
  // The actions of the last answer stay in view
  const up = answer.getByRole('button', { name: 'Good response' });
  const down = answer.getByRole('button', { name: 'Bad response' });
  await expect(up).toBeVisible();

  await up.click();
  await expect(up).toHaveAttribute('aria-pressed', 'true');
  await down.click();
  await expect(down).toHaveAttribute('aria-pressed', 'true');
  await expect(up).toHaveAttribute('aria-pressed', 'false');

  await answer.getByRole('button', { name: 'Read aloud' }).click();
  const stopReading = answer.getByRole('button', { name: 'Stop reading' });
  await expect(stopReading).toHaveAttribute('aria-pressed', 'true');
  const spoken = await page.evaluate(() => (window as unknown as { spoken: string[] }).spoken[0]);
  expect(spoken).toContain('Pothos: trails from a shelf and tolerates most rooms');
  expect(spoken).not.toMatch(/[*#[\]]/);
  await stopReading.click();
  await expect(answer.getByRole('button', { name: 'Read aloud' })).toBeVisible();

  await expect(answer.getByText('2/2')).toBeVisible();
  const previous = answer.getByRole('button', { name: 'Previous version' });
  await previous.focus();
  await page.keyboard.press('Enter');
  await expect(answer.getByText('1/2')).toBeVisible();
  await expect(answer.getByText('If you want just one plant')).toBeVisible();
  await expect(previous).toBeFocused();
  await expect(previous).toHaveAttribute('aria-disabled', 'true');

  const tryAgain = answer.getByRole('button', { name: 'Try again with…' });
  await tryAgain.click();
  await expect(page.getByRole('menu').getByText('Used Lumen Core')).toBeVisible();
  await page.getByRole('menuitem', { name: /Lumen Ponder/ }).click();
  await expect(answer.getByText('Thinking')).toBeVisible();
  await written(page);
  await expect(answer.getByText('3/3')).toBeVisible();
  await expect(answer.getByText('Thought for 7s')).toBeVisible();
  await tryAgain.click();
  await expect(page.getByRole('menu').getByText('Used Lumen Ponder')).toBeVisible();
});

test('a prompt is edited into a new version', async ({ page }) => {
  await openStory(page, STORY);
  await chat(page, 'Names for a bakery').click();
  const question = feed(page).getByRole('article').first();
  await question.hover();
  await question.getByRole('button', { name: 'Edit' }).click();
  const editor = question.getByRole('textbox', { name: 'Edit prompt' });
  await editor.fill('Summarize a long article');
  await editor.press('Enter');
  await expect(question.getByText('2/2')).toBeVisible();
  await written(page);
  await expect(feed(page).getByText('Paste the article and I will summarize it')).toBeVisible();

  await question.getByRole('button', { name: 'Previous version' }).click();
  await expect(question.getByText('Brainstorm names for a neighborhood bakery')).toBeVisible();
  await expect(feed(page).getByText('Corner Loaf')).toBeVisible();
});

test('the model switcher picks a model, and a temporary chat stays out of the history', async ({
  page,
}) => {
  await openStory(page, STORY);
  const model = page.getByRole('button', { name: 'Model: Lumen Core' });
  await model.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
  await expect(page.getByRole('menuitemradio', { name: /Lumen Core/ })).toHaveAttribute(
    'aria-checked',
    'true'
  );
  await page.getByRole('menuitemradio', { name: /Lumen Ponder/ }).click();
  const ponder = page.getByRole('button', { name: 'Model: Lumen Ponder' });
  await expect(ponder).toBeFocused();

  await ponder.click();
  await page.getByRole('menuitemcheckbox', { name: /Temporary chat/ }).click();
  await expect(page.getByText('This chat will not appear in your history.')).toBeVisible();
  await prompt(page).fill('Brainstorm names for a boat');
  await prompt(page).press('Enter');
  await expect(feed(page).getByText('Thinking')).toBeVisible();
  await written(page);
  await expect(feed(page).getByText('Corner Loaf')).toBeVisible();
  await expect(chat(page, 'Brainstorm names for a boat')).toHaveCount(0);

  await chat(page, 'Monthly sales trends').click();
  await expect(feed(page).getByRole('table')).toBeVisible();
  await expect(page.getByText('Temporary chat', { exact: true })).toHaveCount(0);
});

test('the sidebar: search, an assistant, and Share, Rename, Archive and Delete of a chat', async ({
  page,
}) => {
  await openStory(page, STORY);
  await sidebar(page).getByRole('button', { name: 'Search chats' }).click();
  const search = sidebar(page).getByRole('searchbox', { name: 'Search chats' });
  await expect(search).toBeFocused();
  await search.fill('bak');
  await expect(chat(page, 'Names for a bakery')).toBeVisible();
  await expect(chat(page, 'Monthly sales trends')).toHaveCount(0);
  await search.fill('zzz');
  await expect(sidebar(page).getByText('No chats match')).toBeVisible();
  await sidebar(page).getByRole('button', { name: 'Search chats' }).click();
  await expect(chat(page, 'Monthly sales trends')).toBeVisible();

  await sidebar(page).getByRole('button', { name: 'Pantry Chef' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Pantry Chef' })).toBeVisible();
  await expect(sidebar(page).getByRole('button', { name: 'Pantry Chef' })).toHaveAttribute(
    'aria-current',
    'true'
  );
  await expect(prompt(page)).toBeFocused();

  /** The menu of a chat, by its place in the history */
  const menu = (index: number) =>
    sidebar(page).getByRole('button', { name: 'Chat actions' }).nth(index);
  await chat(page, 'Knots for a camping tarp').hover();
  await menu(5).click();
  await page.getByRole('menuitem', { name: 'Share' }).click();
  const share = page.getByRole('dialog', { name: 'Share a link to this chat' });
  await expect(share.getByRole('textbox', { name: 'Link' })).toHaveValue(
    'https://lumen.example/share/knots'
  );
  await expect(share.getByRole('button', { name: 'Copy link' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(share).toBeHidden();

  await menu(5).click();
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  const name = page.getByRole('textbox', { name: 'Name' });
  await expect(name).toBeFocused();
  await name.fill('Tarp knots');
  await name.press('Enter');
  await expect(chat(page, 'Tarp knots')).toBeVisible();

  await chat(page, 'Tarp knots').hover();
  await menu(5).click();
  await page.getByRole('menuitem', { name: 'Archive' }).click();
  await expect(chat(page, 'Tarp knots')).toHaveCount(0);

  await chat(page, 'Reminder about an unpaid invoice').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Reminder about an unpaid invoice'
  );
  await menu(4).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete chat?' });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(chat(page, 'Reminder about an unpaid invoice')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'What can I help with?' })).toBeVisible();

  await page.getByRole('button', { name: 'Close sidebar' }).click();
  const open = page.getByRole('button', { name: 'Open sidebar' });
  await expect(open).toBeFocused();
  await expect(sidebar(page)).not.toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Close sidebar' })).toBeFocused();
});

test('files from the "+" menu are attached as chips and sent with the prompt', async ({ page }) => {
  await openStory(page, STORY);
  await page.getByRole('button', { name: 'Add files and tools' }).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('menuitem', { name: 'Add photos and files' }).click();
  await (
    await chooser
  ).setFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('notes'),
  });
  const files = page.getByRole('list', { name: 'Attached files' });
  await expect(files.getByText('notes.txt')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeEnabled();

  await prompt(page).focus();
  await page.keyboard.press('Enter');
  await expect(feed(page).getByRole('link', { name: /notes\.txt/ })).toBeVisible();
  await page.getByRole('button', { name: 'Stop' }).click();
});

test('closing Share, Rename or Delete from the menu of a chat gives focus back to its menu button, and Delete of the last chat to the one before it', async ({
  page,
}) => {
  await openStory(page, STORY);
  const rows = sidebar(page).locator('[data-conversation-list-item]');
  const menu = sidebar(page).getByRole('button', { name: 'Chat actions' }).nth(5);
  await expect(rows.nth(5)).toHaveAccessibleName(/^Knots for a camping tarp/);

  await menu.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('menuitem', { name: 'Share' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Copy link' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(menu).toBeFocused();

  await menu.click();
  await page.getByRole('menuitem', { name: 'Share' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(menu).toBeFocused();

  await menu.click();
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Tarp knots');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(menu).toBeFocused();

  await menu.click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(menu).toBeFocused();

  await expect(rows).toHaveCount(6);
  const before = await rows.nth(4).innerText();
  await menu.click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(chat(page, 'Tarp knots')).toHaveCount(0);
  await expect(rows.nth(4)).toBeFocused();
  await expect(rows.nth(4)).toHaveText(before);
});

test('voice mode opens a dialog, and focus comes back to its button', async ({ page }) => {
  await openStory(page, STORY);
  await voice(page).focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Voice mode' });
  await expect(dialog.getByText('Listening')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'End' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(voice(page)).toBeFocused();
});

test('a failed answer has Retry, which writes it again', async ({ page }) => {
  await openStory(page, STORY);
  await prompt(page).fill('Please fail once');
  await prompt(page).press('Enter');
  const alert = feed(page).getByText('Something went wrong');
  await expect(alert).toBeVisible({ timeout: STREAM_TIMEOUT });
  await feed(page).getByRole('button', { name: 'Retry' }).click();
  await written(page);
  await expect(alert).toBeHidden();
  await expect(feed(page).getByText('Another version of the same scripted answer')).toBeVisible();
});

test('the keyboard reaches everything in order', async ({ page }) => {
  await openStory(page, STORY);
  await chat(page, 'Houseplants for beginners').click();
  await expect(feed(page).getByRole('article')).toHaveCount(2);

  await prompt(page).focus();
  await page.keyboard.press(tabKey(page, true));
  await expect(page.getByRole('button', { name: 'Add files and tools' })).toBeFocused();
  await page.keyboard.press(tabKey(page, true));
  const answer = feed(page).getByRole('article').last();
  await expect(answer).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(feed(page).getByRole('article').first()).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(answer.getByText('Thought for 7s')).toBeFocused();
  await page.keyboard.press(tabKey(page));
  await expect(
    answer.getByRole('button', { name: 'Source 1: Ten houseplants that forgive beginners' }).first()
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(answer).toBeFocused();

  await page.keyboard.press(tabKey(page));
  await expect(page.getByRole('button', { name: 'Add files and tools' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
  await expect(page.getByRole('menuitem', { name: 'Add photos and files' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Remove Search the web' })).toBeVisible();
  // A tool is picked to write a prompt for it: focus goes to the prompt box
  await expect(prompt(page)).toBeFocused();
  await page.keyboard.press(tabKey(page));
  await expect(voice(page)).toBeFocused();
  await page.keyboard.press(tabKey(page));
  await expect(page.getByRole('button', { name: 'Remove Search the web' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(prompt(page)).toBeFocused();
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
    test(`Chat assistant has no axe violations: ${theme}, ${device}`, async ({ browser }) => {
      const { context, page, unexpected } = await open(browser, device, theme);
      const phone = device === 'phone';
      const showSidebar = async () => {
        if (phone) {
          await page.getByRole('button', { name: 'Open sidebar' }).click();
          await expect(page.getByRole('button', { name: 'Close sidebar' })).toBeFocused();
        }
      };
      const menuShown = () => expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
      const menuClosed = async () => {
        await page.keyboard.press('Escape');
        await expect(page.getByRole('menu')).toHaveCount(0);
      };

      await expectNoViolations(page, 'the greeting');

      await page.getByRole('button', { name: 'Model: Lumen Core' }).click();
      await menuShown();
      await expectNoViolations(page, 'the model menu');
      await page.getByRole('menuitemcheckbox', { name: /Temporary chat/ }).click();
      await expect(page.getByRole('menu')).toHaveCount(0);
      await page.getByRole('button', { name: 'Create image' }).click();
      await expectNoViolations(page, 'a temporary chat with a tool chip');

      await page.getByRole('button', { name: 'Add files and tools' }).click();
      await menuShown();
      await expectNoViolations(page, 'the menu of files and tools');
      await menuClosed();

      await prompt(page).fill('');
      await voice(page).click();
      await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
      await expectNoViolations(page, 'voice mode');
      await page.getByRole('button', { name: 'End', exact: true }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);

      await showSidebar();
      await sidebar(page).getByRole('button', { name: 'Search chats' }).click();
      // Off the button: its tooltip mounts a frame after the hover, too late for the fade check to see it
      await page.mouse.move(0, 0);
      await expect(page.getByRole('tooltip')).toHaveCount(0);
      await expectNoViolations(page, 'the sidebar with search');
      await sidebar(page).getByRole('button', { name: 'Chat actions' }).first().click();
      await menuShown();
      await expectNoViolations(page, 'the menu of a chat');
      await page.getByRole('menuitem', { name: 'Share' }).click();
      await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
      await expectNoViolations(page, 'the share dialog');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await sidebar(page)
        .getByRole('button', { name: /Riley Moreno/ })
        .click();
      await menuShown();
      await expectNoViolations(page, 'the account menu');
      await menuClosed();

      await chat(page, 'Houseplants for beginners').click();
      const answer = feed(page).getByRole('article').last();
      await answer.getByRole('button', { name: 'Good response' }).click();
      await expect(page.getByRole('tooltip', { name: 'Good response' })).toHaveCSS('opacity', '1');
      await expectNoViolations(page, 'an answer with sources, versions and a pressed thumb');

      await answer.getByRole('button', { name: 'Try again with…' }).click();
      await menuShown();
      await expectNoViolations(page, 'the try again menu');
      await menuClosed();

      await feed(page).getByRole('button', { name: 'Sources', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Close sources' })).toBeFocused();
      await expectNoViolations(page, 'the sources panel');
      await page.getByRole('button', { name: 'Close sources' }).click();

      // Where nothing hovers, the actions of a prompt show once it is tapped
      const first = feed(page).getByRole('article').first();
      await (phone ? first.tap() : first.hover());
      await feed(page).getByRole('button', { name: 'Edit' }).first().click();
      await expectNoViolations(page, 'a prompt that is edited');
      await page.keyboard.press('Escape');

      // Off the Edit button: its tooltip would close whenever the answer scrolls it from under the pointer
      await page.mouse.move(0, 0);
      await prompt(page).fill('Please fail');
      await expect(page.getByRole('tooltip')).toHaveCount(0);
      // On a phone Enter makes a new line: the button sends
      await page.getByRole('button', { name: 'Send', exact: true }).click();
      // Off Send: once the box is empty the voice button with its tooltip takes its place
      await page.mouse.move(0, 0);
      await expect(feed(page).getByText('Something went wrong')).toBeVisible({
        timeout: STREAM_TIMEOUT,
      });
      await expectNoViolations(page, 'an answer that failed');

      expect(unexpected(), 'console errors, warnings and page errors').toEqual([]);
      await context.close();
    });
  }
}
