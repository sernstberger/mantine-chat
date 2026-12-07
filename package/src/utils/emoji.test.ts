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
});
