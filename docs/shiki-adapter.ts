import { createShikiAdapter } from '@mantine/code-highlight';

async function loadShiki() {
  const { createHighlighter } = await import('shiki');
  return createHighlighter({ langs: ['tsx', 'scss', 'html', 'bash', 'json'], themes: [] });
}

const mantineAdapter = createShikiAdapter(loadShiki);

/**
 * Token colors of the themes that ship with Mantine's Shiki adapter that are below 4.5:1 on the
 * code background: comments in both schemes, and three reds and oranges, a blue and a teal of the
 * dark one. Each maps to a color of the same hue
 */
const READABLE: Record<string, string> = {
  '#6e7781': '#59636e',
  '#676867': '#9d9e9c',
  '#c7444a': '#ff8787',
  '#9872a2': '#cc9fd6',
  '#ce6700': '#ff922b',
  '#6089b4': '#8ab4e0',
  '#408080': '#6cc0c0',
};
const UNREADABLE = new RegExp(Object.keys(READABLE).join('|'), 'gi');

/** Mantine's Shiki adapter, with token colors that meet WCAG AA in both schemes */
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
