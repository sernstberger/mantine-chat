import type { Page } from '@playwright/test';
import { expect, openStory, test } from './support/story';

const focusOnPage = (page: Page) =>
  page.evaluate(() => document.activeElement === document.body || !document.activeElement);

test('Escape and Cancel on a new message put focus on the open conversation, not the page', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  const start = page.getByRole('button', { name: 'New message' });
  const openRow = page.getByRole('button', { name: /^Available Maya Chen/ });

  await start.click();
  await expect(page.getByRole('combobox', { name: 'To' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'New message' })).toBeHidden();
  await expect(openRow).toBeFocused();

  await start.click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { name: 'New message' })).toBeHidden();
  await expect(openRow).toBeFocused();
  expect(await focusOnPage(page)).toBe(false);

  // A search hides the row of the open conversation: focus goes to its text box
  await page.getByRole('textbox', { name: /Search/ }).fill('zzz');
  await start.click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('textbox', { name: 'Message' })).toBeFocused();
});

for (const story of [
  'apps-phonemessages--phone-messages',
  'apps-privatemessages--private-messages',
  'apps-materialmessages--material-messages',
]) {
  test(`${story}: the messages never scroll sideways in a narrow window with a mouse`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openStory(page, story);
    await page.locator('[data-conversation-list-item]:visible').nth(1).click();
    const feed = page.getByRole('feed');
    await expect(feed).toBeVisible();
    const sideways = await feed.evaluate((node) => {
      const viewport = node.closest<HTMLElement>('.mantine-ScrollArea-viewport')!;
      return viewport.scrollWidth - viewport.clientWidth;
    });
    expect(sideways).toBeLessThanOrEqual(0);
  });
}

test('zooming a PDF in the viewer to its limit keeps focus on the zoom button', async ({
  page,
}) => {
  await openStory(page, 'apps-messenger--messenger');
  await page
    .getByRole('feed')
    .getByRole('button', { name: /launch-plan-v2\.pdf/ })
    .click();
  const zoomIn = page.getByRole('button', { name: 'Zoom in' });
  await zoomIn.focus();
  for (let press = 0; press < 4; press += 1) {
    await page.keyboard.press('Enter');
  }
  await expect(page.getByText('300%')).toBeVisible();
  await expect(zoomIn).toBeFocused();
  await expect(zoomIn).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  await expect(page.getByText('300%')).toBeVisible();
});

for (const story of [
  'apps-messenger--messenger',
  'apps-phonemessages--phone-messages',
  'apps-privatemessages--private-messages',
  'apps-materialmessages--material-messages',
  'apps-communitychat--community-chat',
  'apps-teamchat--team-chat',
]) {
  test(`${story}: at 200% zoom, opening a conversation from the keyboard puts focus in it, not on the hidden list`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 640, height: 450 });
    await openStory(page, story);
    // A row that is not open yet
    const row = page.locator('.mantine-ConversationList-item:visible:not([aria-current])').first();
    await row.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('textarea:focus')).toBeVisible();
  });
}

for (const { story, nav, chatName } of [
  { story: 'apps-aichat--ai-chat', nav: 'Chats', chatName: 'Weekend in the mountains' },
  {
    story: 'apps-chatassistant--chat-assistant',
    nav: 'Sidebar',
    chatName: 'Reminder about an unpaid invoice',
  },
]) {
  test(`${story}: a double press on Delete or a double Enter on Rename does one thing and throws nothing`, async ({
    page,
  }) => {
    await openStory(page, story);
    const sidebar = page.getByRole('navigation', { name: nav });
    const row = sidebar.getByRole('button', { name: chatName, exact: true });
    const menu = () => row.locator('xpath=..').getByRole('button', { name: 'Chat actions' });

    await row.hover();
    await menu().click();
    await page.getByRole('menuitem', { name: 'Rename' }).click();
    const name = page.getByRole('textbox', { name: 'Name' });
    await name.fill('Renamed once');
    await name.press('Enter');
    await name.press('Enter');
    const renamed = sidebar.getByRole('button', { name: 'Renamed once', exact: true });
    await expect(renamed).toBeVisible();

    await renamed.hover();
    await renamed.locator('xpath=..').getByRole('button', { name: 'Chat actions' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page
      .getByRole('dialog', { name: 'Delete chat?' })
      .getByRole('button', { name: 'Delete' })
      .dblclick();
    await expect(renamed).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Delete chat?' })).toBeHidden();
  });
}

test('Material: a chat started from Start chat puts focus in its text box, and Escape gives it back to Start chat', async ({
  page,
}) => {
  await openStory(page, 'apps-materialmessages--material-messages');
  const startChat = page.getByRole('button', { name: 'Start chat' });
  await startChat.click();
  await page.getByRole('combobox', { name: 'To' }).fill('Pri');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Priya Nair' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Text message' })).toBeFocused();

  await startChat.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('combobox', { name: 'To' })).toBeFocused();
  // The first Escape closes the list of names, the second the dialog
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(startChat).toBeFocused();
});

test('Material: a smart reply picked from the keyboard is sent and leaves focus in the text box', async ({
  page,
}) => {
  await openStory(page, 'apps-materialmessages--material-messages');
  const replies = page.getByRole('group', { name: 'Suggested replies' });
  const reply = replies.getByRole('button').first();
  const said = await reply.textContent();
  await reply.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('feed').getByText(said!, { exact: true }).last()).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Text message' })).toBeFocused();
});

test('Phone: on a phone, Cancel of a new message while a search hides every row puts focus in the search box', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openStory(page, 'apps-phonemessages--phone-messages');
  const search = page.getByRole('textbox', { name: 'Search' });
  await search.fill('zzzz');
  await page.getByRole('button', { name: 'New message' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(search).toBeFocused();
});

test('Team chat: a double Enter in the note shares the message once, leaves focus on it and throws nothing', async ({
  page,
}) => {
  await openStory(page, 'apps-teamchat--team-chat');
  const row = page.locator('[data-message-id]', { hasText: 'Standup moves to 9:30' });
  await row.hover();
  await row.getByRole('button', { name: 'Share message' }).click();
  const dialog = page.getByRole('dialog', { name: 'Share this message' });
  await dialog.getByLabel('Share to').selectOption({ label: '#random' });
  await dialog.getByLabel('Add a note').fill('Twice?');
  await page.keyboard.press('Enter');
  await expect(row).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page.getByText('Shared to #random')).toHaveCount(1);
  await expect(row.locator(':focus')).toHaveCount(1);
  await page
    .getByRole('navigation', { name: 'Channels and direct messages' })
    .getByRole('button', { name: /random/ })
    .click();
  await expect(page.locator('[data-message-id]', { hasText: 'Twice?' })).toHaveCount(1);
});

test('Team chat: Escape in the share dialog shares nothing and puts focus back on Share', async ({
  page,
}) => {
  await openStory(page, 'apps-teamchat--team-chat');
  const row = page.locator('[data-message-id]', { hasText: 'Standup moves to 9:30' });
  await row.hover();
  const share = row.getByRole('button', { name: 'Share message' });
  await share.click();
  const dialog = page.getByRole('dialog', { name: 'Share this message' });
  await dialog.getByLabel('Add a note').fill('Never sent');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(share).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: 'Shared to' })).toHaveCount(0);
});

test('Messenger: on a phone, Cancel of a new message while a search hides every row puts focus in the search box', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openStory(page, 'apps-messenger--messenger');
  const search = page.getByRole('textbox', { name: /Search/ });
  await search.fill('zzzz');
  await page.getByRole('button', { name: 'New message' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(search).toBeFocused();
});
