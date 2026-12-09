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

describe('splitLinks with the punctuation of other keyboards and languages', () => {
  const link = { text: 'https://mantine.dev/x', href: 'https://mantine.dev/x' };

  it.each([
    ['“', '”'],
    ['‘', '’'],
    ['«', '»'],
    ['見て ', '。'],
    ['（', '）'],
    ['「', '」'],
    ['See ', '…'],
    ['', '，然后'],
    ['', '、そして'],
  ])('leaves the punctuation around an address out of it: %sx%s', (before, after) => {
    expect(splitLinks(`${before}https://mantine.dev/x${after}`)).toEqual([
      ...(before ? [before] : []),
      link,
      after,
    ]);
  });

  it.each(['\u200B more', '\u202Egnp.exe', '\u2066y'])(
    'ends an address at a character that shows nothing or turns the text around: %j',
    (after) => {
      expect(splitLinks(`https://mantine.dev/x${after}`)).toEqual([link, after]);
    }
  );

  it('keeps letters of other languages in an address', () => {
    const address = 'https://ja.wikipedia.org/wiki/東京';
    expect(splitLinks(`${address} です`)).toEqual([{ text: address, href: address }, ' です']);
  });

  it('does not link a scheme with no address after it', () => {
    expect(splitLinks('See https://.')).toEqual(['See https://.']);
  });
});

describe('splitLinks with capitals', () => {
  it.each(['Www.mantine.dev', 'WWW.MANTINE.DEV'])(
    'links %s, as a phone capitalizes it at the start of a sentence, over https instead of as a path of the page',
    (address) => {
      expect(splitLinks(address)).toEqual([{ text: address, href: `https://${address}` }]);
    }
  );
});
