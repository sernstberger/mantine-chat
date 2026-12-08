import type { Locator, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { type ColorScheme, expect, openStory, test } from './support/story';

const STORY = 'apps-supportwidget--support-widget';
const PHONE = { width: 390, height: 844 };

/** A small drawing, so the picture in the sent message has a size */
const SCREENSHOT = {
  name: 'calendar.svg',
  mimeType: 'image/svg+xml',
  buffer: Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200"><rect width="320" height="200" fill="#dee2e6"/></svg>'
  ),
};

const launcher = (page: Page) => page.getByRole('button', { name: /^(Open|Close) chat/ }).last();
const composer = (page: Page) => page.getByRole('textbox', { name: 'Message' });
const backgroundOf = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => getComputedStyle(element).backgroundColor);

async function openWidget(page: Page, theme: ColorScheme = 'light') {
  await openStory(page, STORY, { theme });
  await page.getByRole('button', { name: /^Open chat/ }).click();
  const panel = page.getByRole('dialog', { name: 'Fernhill support' });
  await expect(panel).toHaveCSS('opacity', '1');
  return panel;
}

/** Presses a star: the radio inputs of Rating are visually hidden behind their labels */
async function rate(panel: Locator, stars: number) {
  await panel.locator('.mantine-Rating-label').nth(stars).click();
  await expect(panel.getByRole('radio', { name: `${stars} stars` })).toBeChecked();
}

/** From the home view to the question of the person who took over */
async function reachAgent(page: Page, theme: ColorScheme = 'light') {
  const panel = await openWidget(page, theme);
  await panel.getByRole('button', { name: 'Send us a message' }).click();
  await panel.getByRole('button', { name: 'Billing' }).click();
  await panel.getByRole('textbox', { name: 'Email' }).fill('riley@example.com');
  await panel.getByRole('button', { name: 'Save email' }).click();
  await expect(panel.getByText('What is going wrong?')).toBeVisible();
  return panel;
}

test('the launcher opens the panel, focus moves in, and Escape gives it back', async ({ page }) => {
  await openStory(page, STORY);
  const open = page.getByRole('button', { name: 'Open chat, 1 unread message' });
  await open.focus();
  await page.keyboard.press('Enter');

  const panel = page.getByRole('dialog', { name: 'Fernhill support' });
  await expect(panel.getByRole('button', { name: 'Send us a message' })).toBeFocused();
  await expect(panel.getByText('Typically replies in a few minutes')).toBeVisible();
  await expect(launcher(page)).toHaveAttribute('aria-expanded', 'true');

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(open).toBeFocused();
});

test('the panel takes no click and no focus as it closes', async ({ page }) => {
  const panel = await openWidget(page);
  const start = panel.getByRole('button', { name: 'Send us a message' });
  const box = (await start.boundingBox())!;
  await page.keyboard.press('Escape');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(panel).toBeHidden();
  await launcher(page).click();
  await expect(start).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(launcher(page)).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  expect(await panel.evaluate((node) => node.contains(document.activeElement))).toBe(false);
});

test('an earlier conversation opens from the home view and its unread count goes', async ({
  page,
}) => {
  const panel = await openWidget(page);
  await panel.getByRole('button', { name: /Invoice for October/ }).click();
  await expect(composer(page)).toBeFocused();
  await expect(panel.getByRole('heading', { name: 'Sam Rivera' })).toBeVisible();
  await expect(panel.getByRole('link', { name: /invoice-october\.pdf/ })).toBeVisible();
  // Your messages have no avatar; the messages of a person have one for each run
  await expect(panel.locator('[data-own] .mantine-Message-avatar')).toHaveCount(0);
  await expect(panel.locator('.mantine-Message-avatar')).toHaveCount(1);

  await panel.getByRole('button', { name: 'Back to all conversations' }).click();
  await expect(panel.getByRole('button', { name: 'Send us a message' })).toBeFocused();
  await expect(panel.getByRole('button', { name: /Invoice for October/ })).not.toHaveAccessibleName(
    /unread/
  );
  await panel.getByRole('button', { name: 'Close chat' }).click();
  await expect(page.getByRole('button', { name: 'Open chat', exact: true })).toBeVisible();
});

test('a quick reply is sent as your message, the email form checks its value, and a person takes over', async ({
  page,
}) => {
  const panel = await openWidget(page);
  await panel.getByRole('button', { name: 'Send us a message' }).click();
  await expect(panel.getByRole('heading', { name: 'Fernhill assistant' })).toBeVisible();

  const replies = panel.getByRole('group', { name: 'Suggested replies' });
  await replies.getByRole('button', { name: 'My booking page' }).click();
  await expect(replies).toHaveCount(0);
  await expect(panel.locator('[data-own]').getByText('My booking page')).toBeVisible();
  await expect(composer(page)).toBeFocused();
  await expect(panel.locator('.mantine-MessageList-typing')).toHaveText('Fernhill is typing…');

  const email = panel.getByRole('textbox', { name: 'Email' });
  await panel.getByRole('button', { name: 'Save email' }).click();
  await expect(panel.getByText('Enter your email')).toBeVisible();
  await email.fill('riley@');
  await email.press('Enter');
  await expect(panel.getByText('Enter an email like name@example.com')).toBeVisible();
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await email.fill('riley@example.com');
  await email.press('Enter');

  await expect(email).toHaveCount(0);
  await expect(panel.getByText('We will reply to riley@example.com if you leave.')).toBeVisible();
  await expect(panel.getByRole('feed').getByText('Sam joined the conversation')).toBeVisible();
  await expect(composer(page)).toBeFocused();
  await expect(panel.locator('.mantine-MessageList-typing')).toHaveText('Sam is typing…');
  await expect(panel.getByRole('heading', { name: 'Sam Rivera' })).toBeVisible();
  await expect(panel.getByText('I see this is about “My booking page”')).toBeVisible();
  await expect(panel.getByRole('link', { name: /fernhill-getting-started\.pdf/ })).toBeVisible();
});

test('a file is attached and sent, and the rating thanks you', async ({ page }) => {
  const panel = await reachAgent(page);
  const chooser = page.waitForEvent('filechooser');
  await panel.getByRole('button', { name: 'Attach files' }).click();
  await (await chooser).setFiles(SCREENSHOT);
  await expect(panel.getByRole('list', { name: 'Attached files' })).toContainText('calendar.svg');
  await composer(page).fill('The calendar shows last week');
  await panel.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(
    panel.locator('[data-own]').getByRole('img', { name: 'calendar.svg' })
  ).toBeVisible();

  await expect(panel.getByRole('feed').getByText('Sam closed the conversation')).toBeVisible();
  await expect(panel.getByText('How was your conversation with Sam?')).toBeVisible();
  await rate(panel, 5);
  await expect(panel.getByText('Thank you! Your rating goes straight to Sam.')).toBeVisible();
});

test('the whole conversation works from the keyboard', async ({ page }) => {
  const panel = await openWidget(page);
  await page.keyboard.press('Enter');
  await expect(composer(page)).toBeFocused();

  // The list is one stop before the composer: Enter goes into the message with the suggested replies
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(panel.getByRole('article', { name: /What can we help you with/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(panel.getByRole('button', { name: 'Billing' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(composer(page)).toBeFocused();

  const email = panel.getByRole('textbox', { name: 'Email' });
  await expect(email).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(email).toBeFocused();
  // Escape leaves the form for its message, and only the next one would close the panel
  await page.keyboard.press('Escape');
  await expect(panel.getByRole('article', { name: /Leave your email/ })).toBeFocused();
  await expect(panel).toBeVisible();
  await page.keyboard.press('Enter');
  await page.keyboard.type('riley@example.com');
  await page.keyboard.press('Enter');
  await expect(composer(page)).toBeFocused();
  await expect(panel.getByText('What is going wrong?')).toBeVisible();

  // The emoji picker closes on its own Escape and leaves the panel open
  await panel.getByRole('button', { name: 'Add emoji' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByPlaceholder('Search emojis')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByPlaceholder('Search emojis')).toBeHidden();
  await expect(panel).toBeVisible();

  await composer(page).focus();
  await page.keyboard.type('It shows last week');
  await page.keyboard.press('Enter');
  await expect(panel.getByText('How was your conversation with Sam?')).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  // Rating shows the stars under the arrow keys, and Space picks
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect(panel.getByRole('radio', { name: '2 stars' })).toBeChecked();
  await expect(panel.getByText('Thank you! Your rating goes straight to Sam.')).toBeVisible();
});

test('an emoji goes in at the caret, and typing goes on after it', async ({ page }) => {
  const panel = await openWidget(page);
  await panel.getByRole('button', { name: /Invoice for October/ }).click();
  await composer(page).fill('Thanks Sam');
  await composer(page).press('ArrowLeft+ArrowLeft+ArrowLeft+ArrowLeft');
  await panel.getByRole('button', { name: 'Add emoji' }).click();
  await page.getByPlaceholder('Search emojis').fill('rocket');
  await page
    .getByRole('gridcell', { name: /rocket/i })
    .first()
    .click();
  // A pick closes the picker: an Escape after that would close the panel
  await expect(page.getByPlaceholder('Search emojis')).toBeHidden();
  await expect(composer(page)).toBeFocused();
  await expect(composer(page)).toHaveValue('Thanks🚀 Sam');
  await page.keyboard.type('!');
  await expect(composer(page)).toHaveValue('Thanks🚀! Sam');
});

test('a reply that arrives while the panel is closed shows on the launcher', async ({ page }) => {
  const panel = await openWidget(page);
  await panel.getByRole('button', { name: /Invoice for October/ }).click();
  await composer(page).fill('One more thing');
  await composer(page).press('Enter');
  await panel.getByRole('button', { name: 'Close chat' }).click();
  await expect(page.getByRole('button', { name: 'Open chat, 1 unread message' })).toBeVisible();

  await launcher(page).click();
  await expect(panel.getByText('I am back. Let me take a look.')).toBeVisible();
  await expect(composer(page)).toBeFocused();
  await expect(launcher(page)).toHaveAccessibleName('Close chat');
});

test('the brand color of the theme reaches the launcher, the header and your messages', async ({
  page,
}) => {
  const panel = await openWidget(page);
  await panel.getByRole('button', { name: /Invoice for October/ }).click();
  const read = async () => ({
    launcher: await launcher(page).evaluate((element) => getComputedStyle(element).backgroundColor),
    header: await backgroundOf(page, '[role="dialog"] > :first-child'),
    bubble: await backgroundOf(page, '[data-own] .mantine-Message-body'),
  });
  const violet = await read();
  expect(violet.header).toBe(violet.launcher);
  expect(violet.bubble).toBe(violet.launcher);

  await page.getByText('Pink', { exact: true }).click();
  await expect.poll(async () => (await read()).launcher).not.toBe(violet.launcher);
  const pink = await read();
  expect(pink.header).toBe(pink.launcher);
  expect(pink.bubble).toBe(pink.launcher);
});

test.describe('on a phone', () => {
  test.use({ viewport: PHONE });

  test('the panel fills the screen and nothing scrolls sideways', async ({ page }) => {
    const panel = await reachAgent(page);
    expect(await panel.boundingBox()).toEqual({ x: 0, y: 0, ...PHONE });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBe(0);

    await panel.getByRole('button', { name: 'Back to all conversations' }).click();
    await expect(panel.getByRole('button', { name: /Billing/ })).toContainText(
      'Sam: What is going'
    );
    await panel.getByRole('button', { name: 'Close chat' }).click();
    await expect(panel).toBeHidden();
    await expect(page.getByRole('button', { name: /^Open chat/ })).toBeFocused();
  });
});

/** Each state is reached from the one before it, in a fresh page: one axe scan per test */
const AXE_STATES: { state: string; reach: (page: Page) => Promise<void> }[] = [
  { state: 'the page', reach: async () => {} },
  {
    state: 'the home view',
    reach: async (page) => {
      await page.getByRole('button', { name: /^Open chat/ }).click();
      await expect(page.getByRole('dialog', { name: 'Fernhill support' })).toHaveCSS(
        'opacity',
        '1'
      );
    },
  },
  {
    state: 'the suggested replies',
    reach: async (page) => {
      const panel = page.getByRole('dialog', { name: 'Fernhill support' });
      await panel.getByRole('button', { name: 'Send us a message' }).click();
      await expect(panel.getByRole('group', { name: 'Suggested replies' })).toBeVisible();
    },
  },
  {
    state: 'the email form and its error',
    reach: async (page) => {
      const panel = page.getByRole('dialog', { name: 'Fernhill support' });
      await panel.getByRole('button', { name: 'Billing' }).click();
      await panel.getByRole('button', { name: 'Save email' }).click();
      await expect(panel.getByText('Enter your email')).toBeVisible();
    },
  },
  {
    state: 'the handoff, a file and the rating',
    reach: async (page) => {
      const panel = page.getByRole('dialog', { name: 'Fernhill support' });
      await panel.getByRole('textbox', { name: 'Email' }).fill('riley@example.com');
      await panel.getByRole('button', { name: 'Save email' }).click();
      await expect(panel.getByText('What is going wrong?')).toBeVisible();
      await composer(page).fill('It shows last week');
      await composer(page).press('Enter');
      await expect(panel.getByText('How was your conversation with Sam?')).toBeVisible();
      await rate(panel, 4);
      await expect(panel.getByText('Thank you!')).toBeVisible();
    },
  },
];

for (const theme of ['light', 'dark'] as const) {
  for (const viewport of [{ width: 1280, height: 900 }, PHONE]) {
    test.describe(`axe, ${theme} at ${viewport.width}px`, () => {
      test.use({ viewport });

      AXE_STATES.forEach(({ state }, index) => {
        test(state, async ({ page }) => {
          await openStory(page, STORY, { theme });
          for (const step of AXE_STATES.slice(0, index + 1)) {
            await step.reach(page);
          }
          await expectNoAxeViolations(page, state);
        });
      });
    });
  }
}
