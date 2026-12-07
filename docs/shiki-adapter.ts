import { createShikiAdapter } from '@mantine/code-highlight';

async function loadShiki() {
  const { createHighlighter } = await import('shiki');
  return createHighlighter({ langs: ['tsx', 'scss', 'html', 'bash', 'json'], themes: [] });
}

const mantineAdapter = createShikiAdapter(loadShiki);

/**
 * Three token colors of the dark theme that ships with Mantine's Shiki adapter are below 4.5:1
 * on the code background (dark-8): each maps to a lighter color of the same hue
 */
const READABLE: Record<string, string> = {
  '#c7444a': '#ff8787',
  '#9872a2': '#cc9fd6',
  '#ce6700': '#ff922b',
};
const UNREADABLE = new RegExp(Object.keys(READABLE).join('|'), 'gi');

/** Mantine's Shiki adapter, with token colors that meet WCAG AA in the dark scheme */
export const shikiAdapter: typeof mantineAdapter = {
  ...mantineAdapter,
  getHighlighter: (ctx) => {
    const highlight = mantineAdapter.getHighlighter(ctx);

    return (input) => {
      const result = highlight(input);
      return {
        ...result,
        highlightedCode: result.highlightedCode.replace(
          UNREADABLE,
          (color) => READABLE[color.toLowerCase()]
        ),
      };
    };
  },
};
