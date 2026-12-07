const PICTOGRAPH = '\\p{Extended_Pictographic}(?:\\uFE0F|\\p{Emoji_Modifier})?';
// A character shown as text by default, such as (c), is an emoji only with U+FE0F after it
const FIRST = '(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)\\p{Emoji_Modifier}?';
/** One emoji: a flag, or a pictograph with its variation selector or skin tone and any joined to it */
const EMOJI = new RegExp(`\\p{Regional_Indicator}{2}|${FIRST}(?:\\u200D${PICTOGRAPH})*`, 'gu');
const MAX_LARGE_EMOJI = 3;

/** Text of one to three emoji and nothing else but whitespace, which a message shows large */
export function isEmojiOnly(text: string): boolean {
  const compact = text.replace(/\s/g, '');
  const emoji = compact.match(EMOJI) ?? [];
  return emoji.length > 0 && emoji.length <= MAX_LARGE_EMOJI && emoji.join('') === compact;
}
