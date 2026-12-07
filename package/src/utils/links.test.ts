import { splitLinks } from './links';

const link = (text: string, href = text) => ({ text, href });

describe('splitLinks', () => {
  it('returns text without links as it is', () => {
    expect(splitLinks('See you at 10')).toEqual(['See you at 10']);
    expect(splitLinks('')).toEqual([]);
  });

  it('finds http and https links between text', () => {
    expect(splitLinks('Docs: https://mantine.dev/core/button and http://a.co now')).toEqual([
      'Docs: ',
      link('https://mantine.dev/core/button'),
      ' and ',
      link('http://a.co'),
      ' now',
    ]);
  });

  it('links www addresses over https', () => {
    expect(splitLinks('www.mantine.dev')).toEqual([
      link('www.mantine.dev', 'https://www.mantine.dev'),
    ]);
  });

  it('leaves punctuation after a link out of it', () => {
    expect(splitLinks('Is it https://mantine.dev?')).toEqual([
      'Is it ',
      link('https://mantine.dev'),
      '?',
    ]);
    expect(splitLinks('(see https://mantine.dev/a).')).toEqual([
      '(see ',
      link('https://mantine.dev/a'),
      ').',
    ]);
  });

  it('keeps a closing bracket that the link opened', () => {
    expect(splitLinks('https://en.wikipedia.org/wiki/Mantine_(library)')).toEqual([
      link('https://en.wikipedia.org/wiki/Mantine_(library)'),
    ]);
  });

  it('does not link inside code', () => {
    expect(splitLinks('Run `curl https://example.com` or open https://example.com')).toEqual([
      'Run `curl https://example.com` or open ',
      link('https://example.com'),
    ]);
  });

  it('does not link other schemes or bare words', () => {
    expect(splitLinks('ftp://files.example.com mailto:a@b.co wwwx.co')).toEqual([
      'ftp://files.example.com mailto:a@b.co wwwx.co',
    ]);
  });
});
