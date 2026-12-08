import type { Locator, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { expect, openStory, test } from './support/story';

const STORY = 'apps-comments--comments';
const PHONE = { width: 390, height: 844 };

const feedOf = (page: Page) => page.getByRole('feed', { name: 'Comments and changes' });
const comment = (page: Page, text: string) =>
  feedOf(page).locator('[data-message-id]', { hasText: text });
const box = (page: Page) => page.getByRole('textbox', { name: 'Add a comment' });
const suggestions = (page: Page) => page.getByRole('listbox', { name: 'People to mention' });

async function openMenu(page: Page, row: Locator) {
  await row.hover();
  await row.getByRole('button', { name: 'More actions' }).click();
  await expect(page.getByRole('menu')).toHaveCSS('opacity', '1');
}

/** Presses `key` until `target` has focus, as someone who uses only the keyboard does */
async function pressUntilFocused(page: Page, target: Locator, key = 'Tab') {
  for (let presses = 0; presses < 40; presses += 1) {
    if (await target.evaluate((node) => node === document.activeElement).catch(() => false)) {
      break;
    }
    await page.keyboard.press(key);
  }
  await expect(target).toBeFocused();
}

test('the task page shows the task, its details and the comments with changes between them', async ({
  page,
}) => {
  await openStory(page, STORY);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Redesign the pricing page');
  const details = page.getByRole('complementary', { name: 'Details' });
  await expect(details.getByLabel('Status')).toHaveValue('In progress');
  await expect(details.getByLabel('Assignee')).toHaveValue('Maya Chen');
  await expect(page.getByText('7 comments')).toBeVisible();

  const feed = feedOf(page);
  await expect(
    feed.getByText('Maya Chen changed the status from To do to In progress')
  ).toBeVisible();
  await expect(feed.locator('.mantine-MessageList-divider').first()).toHaveText('November 30');
  // The newest is at the bottom, and a comment that mentions you is marked
  await expect(feed.getByRole('article').last()).toContainText('Final copy for the three plans');
  await expect(
    comment(page, 'the endpoint already returns them').locator('[data-mentioned]')
  ).toHaveCount(1);
  await expect(comment(page, 'Agreed.')).toContainText('(edited)');
  await expect(comment(page, 'Agreed.').locator('.mantine-Message-quote')).toContainText(
    'Omar Haddad'
  );
});

test('a comment with a mention and a file is posted at the bottom', async ({ page }) => {
  await openStory(page, STORY);
  await box(page).click();
  await page.keyboard.type('Thanks @om');
  await expect(suggestions(page).getByRole('option')).toHaveCount(1);
  await expect(suggestions(page).getByRole('option', { name: 'Omar Haddad' })).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(suggestions(page)).toBeHidden();
  await page.keyboard.type('for the API.');

  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Attach files' }).click();
  await (
    await chooser
  ).setFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('notes') });
  await page.getByRole('button', { name: 'Send', exact: true }).click();

  const posted = feedOf(page).getByRole('article').last();
  await expect(posted).toContainText('Thanks @Omar Haddad for the API.');
  await expect(posted.locator('.mantine-Message-author')).toHaveText('Jordan Lee');
  await expect(posted.getByRole('link', { name: /notes\.txt/ })).toBeVisible();
  await expect(box(page)).toHaveValue('');
  await expect(page.getByText('8 comments')).toBeVisible();
});

test('your own comment is edited and deleted, a reaction toggles and a reply quotes', async ({
  page,
}) => {
  await openStory(page, STORY);
  const mine = comment(page, 'Agreed.');
  await openMenu(page, mine);
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  const editor = mine.getByRole('textbox');
  await editor.fill('Agreed. Let’s read the lists from the plans API.');
  await editor.press('Enter');
  await expect(mine).toContainText('Let’s read the lists from the plans API.');

  // Only your own comments have Edit and Delete
  await comment(page, 'On it.').hover();
  await expect(comment(page, 'On it.').getByRole('button', { name: 'More actions' })).toHaveCount(
    0
  );

  const thumbs = comment(page, 'On it.').getByRole('button', { name: /👍/ });
  await expect(thumbs).toHaveAttribute('aria-pressed', 'true');
  await thumbs.click();
  await expect(thumbs).toHaveAttribute('aria-pressed', 'false');

  const sam = comment(page, 'Final copy');
  await sam.hover();
  await sam.getByRole('button', { name: 'Reply' }).click();
  await expect(box(page)).toBeFocused();
  await expect(page.getByText('Replying to Sam Rivera')).toBeVisible();
  await page.keyboard.type('Looks good');
  await page.keyboard.press('Enter');
  const reply = feedOf(page).getByRole('article').last();
  await expect(reply.locator('.mantine-Message-quote')).toContainText('Final copy');

  await openMenu(page, comment(page, 'Looks good'));
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete comment?' });
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(comment(page, 'Looks good')).toHaveCount(0);
});

test('changes to the status and the assignee show in the activity', async ({ page }) => {
  await openStory(page, STORY);
  const details = page.getByRole('complementary', { name: 'Details' });
  await details.getByLabel('Status').click();
  await page.getByRole('option', { name: 'In review' }).click();
  await expect(feedOf(page).getByRole('article').last()).toContainText(
    'Jordan Lee changed the status from In progress to In review'
  );
  await details.getByLabel('Assignee').click();
  await page.getByRole('option', { name: 'Omar Haddad' }).click();
  await expect(feedOf(page).getByRole('article').last()).toContainText(
    'Jordan Lee assigned the task to Omar Haddad'
  );
  await expect(page.getByRole('navigation', { name: 'Other tasks' })).toContainText(
    'WEB-142 · In review'
  );
});

test('a task with no comments shows an empty state until the first one', async ({ page }) => {
  await openStory(page, STORY);
  await page.getByRole('button', { name: /Add an FAQ to the checkout page/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Add an FAQ to the checkout page'
  );
  await expect(page.getByText('No comments yet')).toBeVisible();
  await box(page).fill('Starting with refunds.');
  await box(page).press('Enter');
  await expect(page.getByText('No comments yet')).toHaveCount(0);
  await expect(feedOf(page).getByRole('article')).toHaveCount(1);
});

test('the whole page works from the keyboard', async ({ page }) => {
  await openStory(page, STORY, { reducedMotion: true });

  await pressUntilFocused(page, box(page));
  await page.keyboard.type('@pr');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.keyboard.type('can you check the copy?');
  await page.keyboard.press('Enter');
  const posted = comment(page, 'can you check the copy?');
  await expect(posted).toContainText('@Priya Nair can you check the copy?');
  await expect(box(page)).toBeFocused();

  // Into the list: the newest comment, its toolbar, then Edit from the menu
  await pressUntilFocused(page, posted, 'Shift+Tab');
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, posted.getByRole('button', { name: 'More actions' }));
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, page.getByRole('menuitem', { name: 'Edit' }), 'ArrowDown');
  await page.keyboard.press('Enter');
  await expect(posted.getByRole('textbox')).toBeFocused();
  await page.keyboard.press('End');
  await page.keyboard.type(' Thanks!');
  await page.keyboard.press('Enter');
  await expect(posted).toContainText('copy? Thanks!');
  await expect(posted).toContainText('(edited)');

  // Reply, then Escape drops it in the box
  await page.keyboard.press('Escape');
  await expect(posted).toBeFocused();
  await page.keyboard.press('Enter');
  await pressUntilFocused(page, posted.getByRole('button', { name: 'Reply' }));
  await page.keyboard.press('Enter');
  await expect(box(page)).toBeFocused();
  await expect(page.getByText('Replying to Jordan Lee')).toBeVisible();
  // The first Escape closes the open mention list, the second cancels the reply
  await page.keyboard.type('@pr');
  await expect(suggestions(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(suggestions(page)).toBeHidden();
  await expect(page.getByText('Replying to Jordan Lee')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByText('Replying to Jordan Lee')).toBeHidden();
});

test.describe('on a phone', () => {
  test.use({ viewport: PHONE });

  test('the details stack under the activity and nothing scrolls sideways', async ({ page }) => {
    await openStory(page, STORY);
    const details = page.getByRole('complementary', { name: 'Details' });
    const composer = page.getByRole('group', { name: 'Add a comment' });
    const below = (await details.boundingBox())!.y > (await composer.boundingBox())!.y;
    expect(below).toBe(true);
    expect((await details.boundingBox())!.width).toBeLessThanOrEqual(PHONE.width);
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

      test('the task page and the mention list', async ({ page }) => {
        await openStory(page, STORY, { theme });
        await expectNoAxeViolations(page, 'the task page');
        await box(page).click();
        await page.keyboard.type('@m');
        await expect(suggestions(page)).toBeVisible();
        await expectNoAxeViolations(page, 'the mention list');
      });

      test('the empty task', async ({ page }) => {
        await openStory(page, STORY, { theme });
        await page.getByRole('button', { name: /Add an FAQ/ }).click();
        await expect(page.getByText('No comments yet')).toBeVisible();
        await expectNoAxeViolations(page, 'the empty task');
      });
    });
  }
}
