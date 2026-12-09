import { createShikiAdapter } from '@mantine/code-highlight';

/** Shiki themes whose every token color meets WCAG AA (4.5:1) on CodeHighlight's background */
const THEMES: Record<string, string> = {
  light: 'github-light-high-contrast',
  dark: 'catppuccin-mocha',
};

/** Languages Shiki ships, with their aliases; filled once Shiki loads */
let bundled: Record<string, unknown> = {};

async function loadShiki() {
  const { createHighlighter, bundledLanguages } = await import('shiki');
  bundled = bundledLanguages;
  return createHighlighter({
    langs: ['tsx', 'scss', 'html', 'bash', 'json'],
    themes: Object.values(THEMES),
  });
}

const mantineAdapter = createShikiAdapter(loadShiki, { resolveLanguage: (language) => language });

/** A language Shiki has loaded or ships; a fence such as ```foo in a message is not one */
const isKnown = (ctx: any, language: string | undefined) =>
  !language ||
  Object.hasOwn(bundled, language) ||
  (ctx?.getLoadedLanguages?.() ?? []).includes(language);

/**
 * Mantine's Shiki adapter with a readable theme for each color scheme. Languages Shiki ships load
 * on demand; any other shows as plain text without a console warning
 */
export const shikiAdapter: typeof mantineAdapter = {
  ...mantineAdapter,
  loadLanguage: (ctx, language) =>
    isKnown(ctx, language) ? mantineAdapter.loadLanguage!(ctx, language) : undefined,
  getHighlighter: (ctx) => {
    const highlight = mantineAdapter.getHighlighter(ctx);
    return (input) =>
      highlight({
        ...input,
        language: isKnown(ctx, input.language) ? input.language : 'text',
        colorScheme: THEMES[input.colorScheme] ?? input.colorScheme,
      });
  },
};
