import { completeMarkdown } from './complete-markdown';

describe('completeMarkdown', () => {
  it('leaves finished markdown as it is', () => {
    const text = '# Title\n\nSome **bold**, *soft* and `code` with [a link](https://mantine.dev).';
    expect(completeMarkdown(text)).toBe(text);
    expect(completeMarkdown('')).toBe('');
  });

  it.each([
    ['Some **bold', 'Some **bold**'],
    ['Some **bold ', 'Some **bold**'],
    ['Some **bold*', 'Some **bold**'],
    ['Some *soft', 'Some *soft*'],
    ['Some ***both', 'Some ***both***'],
    ['Some **bold *soft', 'Some **bold *soft***'],
    ['Some ~~old', 'Some ~~old~~'],
    ['One **done** and **more', 'One **done** and **more**'],
  ])('closes emphasis that is still open: %j', (text, completed) => {
    expect(completeMarkdown(text)).toBe(completed);
  });

  it.each([
    ['Some **', 'Some'],
    ['Some *', 'Some'],
    ['**', ''],
    ['Some **bold** ~~', 'Some **bold**'],
    ['Some ~', 'Some'],
    ['Some ~~old~', 'Some ~~old~~'],
  ])('holds back a marker with nothing after it yet: %j', (text, completed) => {
    expect(completeMarkdown(text)).toBe(completed);
  });

  it('leaves stars and tildes that are not emphasis: a bullet, a product, about and stars inside code', () => {
    expect(completeMarkdown('* item')).toBe('* item');
    expect(completeMarkdown('2 * 3 is 6')).toBe('2 * 3 is 6');
    expect(completeMarkdown('In ~5 minutes')).toBe('In ~5 minutes');
    expect(completeMarkdown('Use `**kwargs` here')).toBe('Use `**kwargs` here');
  });

  it('closes inline code that is still open, and the emphasis around it', () => {
    expect(completeMarkdown('Call `useSta')).toBe('Call `useSta`');
    expect(completeMarkdown('Call **`useSta')).toBe('Call **`useSta`**');
    expect(completeMarkdown('Stars in `a ** b')).toBe('Stars in `a ** b`');
    expect(completeMarkdown('Call `')).toBe('Call');
  });

  it('shows the words of a link whose address is still written', () => {
    expect(completeMarkdown('See [the docs](https://mant')).toBe('See the docs');
    expect(completeMarkdown('See [the do')).toBe('See the do');
    expect(completeMarkdown('See **[the docs](htt')).toBe('See **the docs**');
    expect(completeMarkdown('A picture ![of a cat](https://x.dev/c')).toBe('A picture of a cat');
    expect(completeMarkdown('Index `a[0` and [x](y) stay')).toBe('Index `a[0` and [x](y) stay');
  });

  it('only completes the line that is being written', () => {
    expect(completeMarkdown('2 *args\nand **bold')).toBe('2 *args\nand **bold**');
  });

  it('leaves an open code fence open, since it already shows as a code block', () => {
    expect(completeMarkdown('Text\n\n```ts\nconst a = **1')).toBe('Text\n\n```ts\nconst a = **1');
    expect(completeMarkdown('~~~\ncode\n\nmore')).toBe('~~~\ncode\n\nmore');
  });

  it('holds back a code fence until it has code, and one that is half closed', () => {
    expect(completeMarkdown('Text\n``')).toBe('Text');
    expect(completeMarkdown('Text\n\n```t')).toBe('Text\n');
    expect(completeMarkdown('Text\n\n```ts\n')).toBe('Text\n');
    expect(completeMarkdown('```ts\nconst a = 1;\n``')).toBe('```ts\nconst a = 1;');
    expect(completeMarkdown('````\n```\ncode\n```')).toBe('````\n```\ncode');
  });

  it('leaves text after a closed fence to the other rules, and inline backticks alone', () => {
    expect(completeMarkdown('```\na **\n```\nthen **bold')).toBe('```\na **\n```\nthen **bold**');
    expect(completeMarkdown('```a`b``` and **bold')).toBe('```a`b``` and **bold**');
  });

  it.each([
    ['| Name | Role |', '| Name | Role |\n| --- | --- |'],
    ['| Name | Ro', '| Name | Ro |\n| --- | --- |'],
    ['| Name | Role |\n', '| Name | Role |\n| --- | --- |'],
    ['| Name | Role |\n| --', '| Name | Role |\n| --- | --- |'],
    ['| Name | Role |\n|:--|--:', '| Name | Role |\n| --- | --- |'],
    ['Intro\n\n| Name', 'Intro\n\n| Name |\n| --- |'],
  ])('shows a table from its first cell on: %j', (text, completed) => {
    expect(completeMarkdown(text)).toBe(completed);
  });

  it('holds back a table with no cell yet, and leaves a table past its header as it is', () => {
    expect(completeMarkdown('Intro\n\n|')).toBe('Intro\n');
    const table = '| Name | Role |\n|:--|--:|\n| Maya | **De';
    expect(completeMarkdown(table)).toBe(`${table}**`);
    expect(completeMarkdown('| a |\n| - |\n| b |\n|')).toBe('| a |\n| - |\n| b |\n|');
  });

  it.each([
    ['Text\n#', 'Text'],
    ['Text\n\n##', 'Text\n'],
    ['Text\n-', 'Text'],
    ['Text\n\n- ', 'Text\n'],
    ['Text\n==', 'Text'],
    ['Text\n\n>', 'Text\n'],
    ['Text\n\n1.', 'Text\n'],
    ['- one\n  - ', '- one'],
  ])('holds back a line that is only a marker so far: %j', (text, completed) => {
    expect(completeMarkdown(text)).toBe(completed);
  });
});
