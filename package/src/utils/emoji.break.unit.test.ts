import { isEmojiOnly } from './emoji';

describe('isEmojiOnly break-it', () => {
  it.each([
    ['a keycap', '1️⃣'],
    ['three keycaps', '#️⃣ *️⃣ 0️⃣'],
    ['the flag of England', '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}'],
    ['an emoji with a variation selector it does not need', '\u{1F600}️'],
  ])('is true for %s', (_, text) => expect(isEmojiOnly(text)).toBe(true));

  it.each(['1', '1️', '#', '\u{1F3F4}\u{E0067}'])(
    'is false for a digit or sign that is not a keycap, and half a flag: %j',
    (text) => expect(isEmojiOnly(text)).toBe(false)
  );
});
