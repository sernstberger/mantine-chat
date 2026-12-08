import type { Locator, Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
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

const rect = (locator: Locator) =>
  locator.evaluate((element) => {
    const { top, bottom, left, right, width } = element.getBoundingClientRect();
    return { top, bottom, left, right, width };
  });

/** The box of the last line of the text of a message */
const lastLine = (text: Locator) =>
  text.evaluate((element) => {
    const { top, bottom, left, right } = [...element.getClientRects()].at(-1)!;
    return { top, bottom, left, right };
  });

test('Message.Meta in the body: the time shares the last line of the text where it fits, and goes under it where it does not', async ({
  page,
}) => {
  await openStory(page, 'message--inline-time');
  const message = part(page, 'root').first();
  const seen = new Set<string>();

  for (let width = 180; width <= 420; width += 6) {
    await message.evaluate((element, px) => {
      element.parentElement!.style.maxWidth = `${px}px`;
    }, width);
    const line = await lastLine(part(message, 'text'));
    const meta = await rect(part(message, 'meta'));
    const body = await rect(part(message, 'body'));
    const shares = meta.top < line.bottom - 1;
    seen.add(shares ? 'shares' : 'under');

    if (shares) {
      expect(meta.bottom).toBeGreaterThan(line.top);
      expect(meta.left).toBeGreaterThanOrEqual(line.right);
    }

    expect(meta.right).toBeLessThanOrEqual(body.right);
    expect(meta.bottom).toBeLessThanOrEqual(body.bottom);
    expect(meta.left).toBeGreaterThanOrEqual(body.left);
  }

  expect([...seen].sort()).toEqual(['shares', 'under']);

  // Large emoji and a deleted message keep the time in the bubble as well
  for (const index of [2, 3]) {
    const bubble = part(page, 'root').nth(index);
    const meta = await rect(part(bubble, 'meta'));
    const body = await rect(part(bubble, 'body'));
    expect(meta.bottom).toBeLessThanOrEqual(body.bottom);
    expect(meta.right).toBeLessThanOrEqual(body.right);
  }
});

test('Message.Meta in the body after markdown: the time shares the last line of the last paragraph where it fits', async ({
  page,
}) => {
  await openStory(page, 'message--inline-time-markdown');
  const message = part(page, 'root').first();
  const paragraph = message.locator('p').last();
  const seen = new Set<string>();

  for (let width = 180; width <= 420; width += 6) {
    await message.evaluate((element, px) => {
      element.parentElement!.style.maxWidth = `${px}px`;
    }, width);
    const line = await lastLine(paragraph);
    const meta = await rect(part(message, 'meta'));
    const body = await rect(part(message, 'body'));
    const shares = meta.top < line.bottom - 1;
    seen.add(shares ? 'shares' : 'under');

    if (shares) {
      expect(meta.left).toBeGreaterThanOrEqual(line.right);
    }

    expect(meta.top).toBeGreaterThan((await rect(message.locator('p').first())).bottom);
    expect(meta.right).toBeLessThanOrEqual(body.right);
    expect(meta.bottom).toBeLessThanOrEqual(body.bottom);
  }

  expect([...seen].sort()).toEqual(['shares', 'under']);
});

test('a quote in the body is as wide as the bubble, with a bar, and its picture at the end', async ({
  page,
}) => {
  await openStory(page, 'message--inline-time');
  const message = part(page, 'root').nth(1);
  const quote = part(message, 'quote');
  const body = part(message, 'body');
  const padding = await body.evaluate((element) =>
    parseFloat(getComputedStyle(element).paddingLeft)
  );
  const [outer, inner] = [await rect(body), await rect(quote)];
  expect(inner.left).toBeCloseTo(outer.left + padding + 1, 0);
  expect(inner.right).toBeCloseTo(outer.right - padding - 1, 0);
  expect(
    await quote.evaluate((element) => parseFloat(getComputedStyle(element).borderInlineStartWidth))
  ).toBeGreaterThan(0);

  const image = await rect(part(quote, 'quoteImage'));
  const words = await rect(part(quote, 'quoteText'));
  expect(image.left).toBeGreaterThanOrEqual(words.right);
  expect(inner.right - image.right).toBeLessThan(12);
});

test('the styles of the reactions can hang them over the lower edge of the bubble', async ({
  page,
}) => {
  await openStory(page, 'message--inline-time');
  const message = part(page, 'root').first();
  const reactions = await rect(part(message, 'reaction'));
  const body = await rect(part(message, 'body'));
  expect(reactions.top).toBeLessThan(body.bottom);
  expect(reactions.bottom).toBeGreaterThan(body.bottom);
  expect(reactions.left).toBeGreaterThan(body.left);
});

test('keepBubble keeps the fill of a message of emoji and of a deleted one', async ({ page }) => {
  await openStory(page, 'message--inline-time');
  const fill = (index: number) =>
    part(part(page, 'root').nth(index), 'body').evaluate((element) => {
      const { backgroundColor, paddingLeft, borderStyle } = getComputedStyle(element);
      return { backgroundColor, paddingLeft, borderStyle };
    });
  const own = await fill(1);
  const other = await fill(0);
  expect(await fill(2)).toEqual(own);
  expect(await fill(3)).toEqual(other);
});

test('Message.Quote before the avatar puts the line of a reply above the avatar and the author', async ({
  page,
}) => {
  await openStory(page, 'message--quote-top');
  const [plain, reply] = await part(page, 'root').all();
  const quote = await rect(part(reply, 'quote'));
  const avatar = await rect(part(reply, 'avatar'));
  const author = await rect(part(reply, 'author'));
  expect(quote.bottom).toBeLessThanOrEqual(avatar.top);
  expect(quote.bottom).toBeLessThanOrEqual(author.top);
  expect(quote.left).toBeCloseTo(author.left, 0);

  // Without a quote the avatar stays in the first row
  const first = await rect(part(plain, 'avatar'));
  expect(first.top - (await rect(plain)).top).toBeLessThan(2);
});

test('the floating toolbar is above the message: it never covers its first line', async ({
  page,
}) => {
  await openStory(page, 'message--quote-top');
  for (const message of await part(page, 'root').all()) {
    await message.hover();
    const bar = part(message, 'actions');
    await expect(bar).toHaveCSS('opacity', '1');
    expect((await rect(bar)).bottom).toBeLessThanOrEqual((await rect(message)).top + 0.5);
    // Still hovered on the way from the message to the bar
    await bar.getByRole('button', { name: 'Reply' }).hover();
    await expect(bar).toHaveCSS('opacity', '1');
  }
});

for (const width of [390, 1280]) {
  test(`the delete dialog with two scopes stacks its buttons, Cancel last, at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await openStory(page, 'message--delete-confirm');
    await part(page, 'root').first().hover();
    await page.getByRole('button', { name: 'More actions' }).first().click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    const dialog = page.getByRole('dialog', { name: 'Delete message?' });
    const boxes = await Promise.all(
      ['Delete for everyone', 'Delete for me', 'Cancel'].map((name) =>
        rect(dialog.getByRole('button', { name }))
      )
    );
    const [everyone, mine, cancel] = boxes;
    expect(mine.top).toBeGreaterThanOrEqual(everyone.bottom);
    expect(cancel.top).toBeGreaterThanOrEqual(mine.bottom);
    expect(new Set(boxes.map(({ left }) => Math.round(left))).size).toBe(1);
    expect(new Set(boxes.map(({ width: w }) => Math.round(w))).size).toBe(1);
  });
}

for (const theme of ['light', 'dark'] as const) {
  test(`names and quote bars take the color of their author, and a mention is marked (${theme})`, async ({
    page,
  }) => {
    await openStory(page, 'message--author-colors', { theme });
    const [first, second] = await part(page, 'root').all();
    const shade = (name: string) =>
      page.evaluate(
        ([variable, light]) => {
          const probe = document.createElement('span');
          probe.style.color = light
            ? `color-mix(in srgb, var(${variable}-9) 75%, var(--mantine-color-black))`
            : `var(${variable}-3)`;
          document.body.append(probe);
          const value = getComputedStyle(probe).color;
          probe.remove();
          return value;
        },
        [`--mantine-color-${name}`, theme === 'light'] as const
      );

    expect(await color(part(first, 'author'))).toBe(await shade('grape'));
    expect(await color(part(second, 'author'))).toBe(await shade('teal'));
    expect(await color(part(second, 'quoteAuthor'))).toBe(await shade('grape'));
    expect(
      await part(second, 'quote').evaluate((element) => getComputedStyle(element).borderLeftColor)
    ).toBe(await shade('grape'));

    // The badge stands after the name, on its line
    const name = await rect(part(first, 'author'));
    const badge = await rect(part(first, 'author').locator('.mantine-Badge-root'));
    expect(badge.left).toBeGreaterThan(name.left);
    expect(badge.bottom).toBeLessThanOrEqual(name.bottom);

    await expect(second).toHaveAttribute('data-mentioned', 'true');
    await expect(first).not.toHaveAttribute('data-mentioned');
    const mark = (message: Locator) =>
      message.evaluate((element) => {
        const { boxShadow, backgroundColor } = getComputedStyle(element);
        return { boxShadow, backgroundColor };
      });
    expect((await mark(second)).boxShadow).toContain('inset');
    expect(await mark(second)).not.toEqual(await mark(first));
    await expect(page.getByRole('article', { name: /^Mentions you Omar Haddad/ })).toBeVisible();
    await expectNoAxeViolations(page, 'author colors and a mention');
  });
}

test('timeDisplay="hover" shows the time in its place while the message is hovered or has focus', async ({
  page,
}) => {
  await openStory(page, 'message--time-display', { reducedMotion: true });
  const message = part(page, 'root').first();
  const time = part(message, 'time');
  const height = (await rect(message)).bottom - (await rect(message)).top;
  await expect(time).toHaveCSS('opacity', '0');

  await message.hover();
  await expect(time).toHaveCSS('opacity', '1');
  expect((await rect(message)).bottom - (await rect(message)).top).toBe(height);
});

test('timeDisplay="click" opens the time under the message on a press, and closes it on the next', async ({
  page,
}) => {
  await openStory(page, 'message--time-display');
  const message = part(page, 'root').nth(1);
  const time = message.getByText('9:41 AM');
  const closed = await rect(message);
  expect((await rect(time)).width).toBeLessThanOrEqual(1);

  await part(message, 'body').click();
  await expect(time).toBeVisible();
  expect((await rect(time)).top).toBeGreaterThanOrEqual((await rect(part(message, 'body'))).bottom);
  expect((await rect(message)).bottom).toBeGreaterThan(closed.bottom);

  await part(message, 'body').click();
  await expect.poll(async () => (await rect(message)).bottom).toBe(closed.bottom);
});

test('where nothing hovers, the row of actionsDisplay="bar" takes no room until a long press, and goes on a press outside', async ({
  browser,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'the touch is sent through the DevTools protocol');
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 740 },
  });
  const page = await context.newPage();
  await openStory(page, 'message--touch-bar');
  const [own, answer] = await part(page, 'root').all();
  const bar = part(own, 'actions');
  await expect(bar).toBeHidden();
  // The row under an answer is always there
  await expect(part(answer, 'actions')).toBeVisible();
  const closed = await rect(own);

  const body = await box(part(own, 'body'));
  const touch = await context.newCDPSession(page);
  const touchPoints = [{ x: body.x + 20, y: body.y + 10 }];
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  await expect(bar).toBeVisible();
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(bar.getByRole('button', { name: 'Reply' })).toBeVisible();
  expect((await rect(own)).bottom).toBeGreaterThan(closed.bottom);

  await page.touchscreen.tap(380, 700);
  await expect(bar).toBeHidden();
  await context.close();
});

test('an SVG image without a width and a height still shows, in a row and in a bubble, and a small one keeps its size', async ({
  page,
}) => {
  await openStory(page, 'message--plain-parts');
  for (const image of await page.getByRole('img', { name: 'no-size.svg' }).all()) {
    const { top, bottom, width } = await rect(image);
    expect(width).toBeGreaterThan(100);
    expect(bottom - top).toBeGreaterThan(60);
    expect(bottom - top).toBeLessThanOrEqual(240);
    // A data: address is no link: a tab cannot open it
    await expect(image.locator('xpath=ancestor::a')).toHaveCount(0);
  }
  // One with a size of its own keeps it
  for (const image of await page.getByRole('img', { name: 'small.svg' }).all()) {
    expect((await rect(image)).width).toBe(24);
  }
});

test('toolVariant="plain" shows a tool step as a line: no box, and the state only for screen readers', async ({
  page,
}) => {
  await openStory(page, 'message--plain-parts');
  const [plain, boxed] = await part(page, 'root').all();
  const edge = (tool: Locator) =>
    tool.evaluate((element) => {
      const { borderTopWidth, paddingLeft } = getComputedStyle(element);
      return { borderTopWidth, paddingLeft };
    });
  expect(await edge(part(plain, 'tool').first())).toEqual({
    borderTopWidth: '0px',
    paddingLeft: '0px',
  });
  expect((await edge(part(boxed, 'tool').first())).borderTopWidth).toBe('1px');
  expect((await rect(part(plain, 'toolState').first())).width).toBeLessThanOrEqual(1);
  await expect(part(plain, 'tool').first()).toHaveText('Searching the docsRunning');
  await expect(part(plain, 'text')).toHaveAttribute('data-streaming', 'true');
  await expectNoAxeViolations(page, 'plain tool steps');
});

const background = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).backgroundColor);

for (const theme of ['light', 'dark'] as const) {
  test(`an own emoji-only, deleted or edited message has no bubble in ${theme}`, async ({
    page,
  }) => {
    await openStory(page, 'message--group-bubbles', { theme });
    const message = page.locator('.mantine-Message-root[data-own]').first();
    const body = part(message, 'body');
    await expect.poll(() => background(body)).not.toBe('rgba(0, 0, 0, 0)');

    for (const attribute of ['data-emoji-only', 'data-deleted', 'data-editing']) {
      await message.evaluate((element, name) => element.setAttribute(name, ''), attribute);
      await expect.poll(() => background(body)).toBe('rgba(0, 0, 0, 0)');
      await message.evaluate((element, name) => element.removeAttribute(name), attribute);
    }
  });
}

test('where nothing hovers, a pointer over a message does not show its time or its actions', async ({
  browser,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'only Chromium emulates a device without hover');
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 740 },
  });
  const page = await context.newPage();
  await openStory(page, 'message--time-display', { reducedMotion: true });
  const message = part(page, 'root').first();
  await message.hover();
  await expect(part(message, 'time')).toHaveCSS('opacity', '0');

  await openStory(page, 'message--usage', { reducedMotion: true });
  const withActions = page.locator('.mantine-Message-root:has(.mantine-Message-actions)').first();
  await withActions.hover();
  await expect(part(withActions, 'actions')).toHaveCSS('opacity', '0');
  await context.close();
});

for (const direction of ['ltr', 'rtl'] as const) {
  test(`Message.Author inside Message.Body puts the name and the text on one line, ${direction}`, async ({
    page,
  }) => {
    await openStory(page, 'message--inline-author', { direction });
    for (const variant of ['row', 'bubble']) {
      const message = page.locator(`[data-variant-story="${variant}"]`);
      const name = await box(part(message, 'author'));
      const text = await box(message.getByText('Is the stream starting on time?'));
      expect(Math.abs(name.y + name.height / 2 - (text.y + text.height / 2)), variant).toBeLessThan(
        4
      );
      const [before, after] = direction === 'ltr' ? [name, text] : [text, name];
      expect(before.x + before.width, variant).toBeLessThanOrEqual(after.x + 1);
    }
  });
}
