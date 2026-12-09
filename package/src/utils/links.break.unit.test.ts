import { splitLinks } from './links';

describe('splitLinks break-it', () => {
  it('splits an address followed by a hundred thousand closing brackets without overflowing the stack', () => {
    const brackets = ')]'.repeat(50_000);
    expect(splitLinks(`https://mantine.dev${brackets}`)).toEqual([
      { text: 'https://mantine.dev', href: 'https://mantine.dev' },
      brackets,
    ]);
  });
});

describe('splitLinks with long punctuation', () => {
  it('splits an address followed by two hundred thousand dots and a letter in well under a second', () => {
    const dots = '.'.repeat(200_000);
    const start = performance.now();
    const pieces = splitLinks(`https://mantine.dev${dots}x`);
    expect(performance.now() - start).toBeLessThan(1000);
    expect(pieces).toEqual([
      { text: `https://mantine.dev${dots}x`, href: `https://mantine.dev${dots}x` },
    ]);
  });
});

describe('splitLinks in brackets', () => {
  it('leaves the bracket around an address that has brackets of its own out of it', () => {
    expect(splitLinks('(see https://en.wikipedia.org/wiki/Mars_(planet))')).toEqual([
      '(see ',
      {
        text: 'https://en.wikipedia.org/wiki/Mars_(planet)',
        href: 'https://en.wikipedia.org/wiki/Mars_(planet)',
      },
      ')',
    ]);
  });
});
