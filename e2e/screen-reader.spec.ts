import { expect, openStory, test } from './support/story';

// What a screen reader is given, from the accessibility tree of each browser: docs/a11y.md says the same in words
test('a row, a message and the composer read as docs/a11y.md says', async ({
  page,
  consoleErrors,
}) => {
  await openStory(page, 'apps-messenger--messenger', { reducedMotion: true });
  const feed = page.getByRole('feed', { name: 'Messages' });

  await expect(page.getByRole('group', { name: 'Conversations' })).toMatchAriaSnapshot(`
    - group "Conversations":
      - group "Pinned":
        - button "Available Maya Chen Nov 13 Perfect, see you at 10"
        - button "More actions"
      - group "Messages":
        - button /Away Sam Rivera Nov 13 You. Anytime/
        - button "More actions"
        - button /Design team Nov 13 Omar. New mockups are in the folder 3 unread/
        - button "More actions"
        - button "Omar Haddad Nov 12 Thanks for the review! Muted 12 unread"
  `);
  await expect(
    page.getByRole('button', { name: 'More actions' }).first()
  ).toHaveAccessibleDescription('Maya Chen');

  await expect(feed).toMatchAriaSnapshot(`
    - feed "Messages":
      - article "Nov 12 4:20 PM Maya Chen 4:20 PM Did you get a chance to look at the launch plan?"
      - article "You 4:24 PM Reading it now. The timeline looks tight but doable."
      - article /Maya Chen 4:25 PM Agreed/
      - article "Nov 13 9:40 AM Maya Chen 9:40 AM Morning! Here is the updated plan. Open image launch-timeline.svg Open file launch-plan-v2.pdf 3.3 kB Download launch-plan-v2.pdf"
      - article "You 9:44 AM Looks great. Want to walk through it at 10? Read"
      - article /Maya Chen 9:47 AM Voice message/
      - article /Maya Chen 9:48 AM Perfect, see you at 10 👍 1. You/:
        - toolbar "Message actions":
          - button "Reply"
          - button "Add reaction"
          - button "Copy"
        - button /👍 1. You/ [pressed]
  `);

  await expect(page.getByRole('group', { name: 'Write a message' })).toMatchAriaSnapshot(`
    - group "Write a message":
      - button "Attach files"
      - textbox "Message"
      - button "Send" [disabled]
  `);

  await page.getByRole('button', { name: /Design team/ }).click();
  await expect(feed.getByRole('article', { name: /Quick poll/ }).first()).toHaveAccessibleName(
    'Nov 12 2:02 PM Lena Vogel 2:02 PM Quick poll: does the new header feel too dark to anyone? 3 replies Last reply Nov 12'
  );
  await expect(feed.getByRole('article', { name: /^Omar Haddad 8:10 AM/ })).toHaveAccessibleName(
    'Omar Haddad 8:10 AM Yes, it tested better on phones. In reply to Priya Nair Are we still going with the darker header?'
  );
  await expect(feed.getByRole('article', { name: /^New messages/ })).toHaveAccessibleName(
    /^New messages Lena Vogel 8:12 AM It now passes contrast in both themes\./
  );

  expect(consoleErrors()).toEqual([]);
});
