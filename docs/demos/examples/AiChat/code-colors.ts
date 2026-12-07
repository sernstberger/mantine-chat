import { shikiAdapter } from '../../../shiki-adapter';

/**
 * Token colors of Mantine's Shiki themes that are below 4.5:1 on the code backgrounds of this
 * theme: comments in both schemes, and a blue and a teal of the dark one. Each maps to a color of the same hue
 */
const READABLE: Record<string, string> = {
  '#6e7781': '#59636e',
  '#676867': '#9d9e9c',
  '#6089b4': '#8ab4e0',
  '#408080': '#6cc0c0',
};
const UNREADABLE = new RegExp(Object.keys(READABLE).join('|'), 'gi');

/** The highlighter of the docs, with token colors that meet WCAG AA on this theme */
export const codeAdapter: typeof shikiAdapter = {
  ...shikiAdapter,
  getHighlighter: (ctx) => {
    const highlight = shikiAdapter.getHighlighter(ctx);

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
