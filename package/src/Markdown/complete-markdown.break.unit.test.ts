import { completeMarkdown } from './complete-markdown';

describe('completeMarkdown break-it', () => {
  it('shows the words of a link whose text is closed and whose address has not started', () => {
    expect(completeMarkdown('See [the docs]')).toBe('See the docs');
    expect(completeMarkdown('See [`useChat`]')).toBe('See `useChat`');
  });

  it('shows the words of a link whose address has brackets of its own and is not whole yet', () => {
    expect(completeMarkdown('See [Mars](https://en.wikipedia.org/wiki/Mars_(planet)')).toBe(
      'See Mars'
    );
    expect(completeMarkdown('See [Mars](https://en.wikipedia.org/wiki/Mars_(pla')).toBe('See Mars');
    expect(completeMarkdown('See [Mars](https://en.wikipedia.org/wiki/Mars_(planet))')).toBe(
      'See [Mars](https://en.wikipedia.org/wiki/Mars_(planet))'
    );
  });
});
