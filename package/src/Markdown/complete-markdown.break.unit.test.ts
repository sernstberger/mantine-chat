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

describe('completeMarkdown with underscores', () => {
  it.each([
    ['Some _soft', 'Some _soft_'],
    ['Some __bold', 'Some __bold__'],
    ['Some __bold _both', 'Some __bold _both___'],
    ['Done _soft_ and __more', 'Done _soft_ and __more__'],
    ['Run __init_', 'Run __init__'],
    ['_soft at the start', '_soft at the start_'],
  ])('closes underscore emphasis that is still open: %j', (text, completed) => {
    expect(completeMarkdown(text)).toBe(completed);
  });

  it('holds back an underscore with nothing after it yet', () => {
    expect(completeMarkdown('Some _')).toBe('Some');
    expect(completeMarkdown('Some __')).toBe('Some');
  });

  it('leaves underscores inside words alone, as in snake_case and file names', () => {
    expect(completeMarkdown('Call snake_case_name')).toBe('Call snake_case_name');
    expect(completeMarkdown('Open file_')).toBe('Open file_');
    expect(completeMarkdown('Run __init__')).toBe('Run __init__');
  });
});
