import type { Page } from '@playwright/test';

/**
 * The key that moves focus to the next control, or with `back` to the one before. Safari stops
 * only at text boxes and at what has a `tabindex` unless Option is held: its setting "Press Tab
 * to highlight each item on a webpage" is off by default
 */
export function tabKey(page: Page, back = false) {
  const option = page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+' : '';
  return `${option}${back ? 'Shift+' : ''}Tab`;
}
