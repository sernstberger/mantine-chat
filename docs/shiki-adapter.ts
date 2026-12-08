import { createShikiAdapter } from '@mantine/code-highlight';

/** Shiki themes whose every token color meets WCAG AA (4.5:1) on CodeHighlight's background */
const THEMES: Record<string, string> = {
  light: 'github-light-high-contrast',
  dark: 'catppuccin-mocha',
};

async function loadShiki() {
  const { createHighlighter } = await import('shiki');
  return createHighlighter({
    langs: ['tsx', 'scss', 'html', 'bash', 'json'],
    themes: Object.values(THEMES),
  });
}

const mantineAdapter = createShikiAdapter(loadShiki);

/** Mantine's Shiki adapter with a readable theme for each color scheme */
export const shikiAdapter: typeof mantineAdapter = {
  ...mantineAdapter,
  getHighlighter: (ctx) => {
    const highlight = mantineAdapter.getHighlighter(ctx);
    return (input) =>
      highlight({ ...input, colorScheme: THEMES[input.colorScheme] ?? input.colorScheme });
  },
};
