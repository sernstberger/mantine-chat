import { isEmojiOnly } from './emoji';

describe('isEmojiOnly', () => {
  it.each(['🎉', '👍 👍', ' 😀\n🚀 ❤️ ', '👍🏽', '👨‍👩‍👧‍👦', '🏳️‍🌈', '🇩🇪🇺🇸', '❤️'])(
    'is true for one to three emoji: %s',
    (text) => expect(isEmojiOnly(text)).toBe(true)
  );

  it.each(['', '   ', '🎉🎉🎉🎉', 'ok 👍', '👍!', '123', '#', 'Hi'])(
    'is false for no emoji, more than three or other text: "%s"',
    (text) => expect(isEmojiOnly(text)).toBe(false)
  );

  it.each(['\u00A9', '\u2122', '\u00AE', '\u2764', '\u00A9 \u2122 \u00AE'])(
    'is false for a character shown as text unless a variation selector follows: %s',
    (text) => expect(isEmojiOnly(text)).toBe(false)
  );

  it.each(['\u00A9\uFE0F', '\u2122\uFE0F \u00AE\uFE0F'])(
    'is true for such a character with a variation selector: %s',
    (text) => expect(isEmojiOnly(text)).toBe(true)
  );
});
