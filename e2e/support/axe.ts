import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** WCAG 2.2 A and AA, the level the components aim for */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * Mantine's own markup, not ours: the dropdown of Menu holds a focus guard, a `div` with
 * `tabindex="-1"`, next to its items, which axe does not allow inside `role="menu"`
 */
const MANTINE_MENU_FOCUS_GUARD = /^aria-required-children: #mantine-\w+-dropdown — /;

/**
 * A code block that scrolls sideways takes focus, but not from the page's tab order: a list of
 * messages is one tab stop, so its `tabindex` is -1 until Enter moves into the message, and Tab
 * reaches the code from there (covered in keyboard.spec.ts). axe counts only `tabindex="0"`
 */
const CODE_IN_A_MESSAGE = /^scrollable-region-focusable: .*\.mantine-Message-codeBlock/;
const ALLOWED = [MANTINE_MENU_FOCUS_GUARD, CODE_IN_A_MESSAGE];

/** Runs axe on the page as it is now and fails with one line per element that breaks a rule */
export async function expectNoAxeViolations(page: Page, state: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const found = violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => `${id}: ${node.target.join(' ')} — ${node.failureSummary}`)
  );
  expect(
    found.filter((line) => !ALLOWED.some((allowed) => allowed.test(line))),
    `axe violations with ${state}`
  ).toEqual([]);
}
