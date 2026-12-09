const PICTOGRAPH = '\\p{Extended_Pictographic}(?:\\uFE0F|\\p{Emoji_Modifier})?';
// A character shown as text by default, such as (c), is an emoji only with U+FE0F after it
const FIRST =
  '(?:\\p{Emoji_Presentation}\\uFE0F?|\\p{Extended_Pictographic}\\uFE0F)\\p{Emoji_Modifier}?';
const KEYCAP = '[#*0-9]\\uFE0F?\\u20E3';
// The flags of England, Scotland and Wales: a black flag, tag letters and a cancel tag
const TAG_FLAG = '\\u{1F3F4}[\\u{E0020}-\\u{E007E}]+\\u{E007F}';
/** One emoji: a keycap, a flag, or a pictograph with its variation selector or skin tone and any joined to it */
const EMOJI = new RegExp(
  `${KEYCAP}|\\p{Regional_Indicator}{2}|${TAG_FLAG}|${FIRST}(?:\\u200D${PICTOGRAPH})*`,
  'gu'
);
const MAX_LARGE_EMOJI = 3;

/** Text of one to three emoji and nothing else but whitespace, which a message shows large */
export function isEmojiOnly(text: string): boolean {
  const compact = text.replace(/\s/g, '');
  const emoji = compact.match(EMOJI) ?? [];
  return emoji.length > 0 && emoji.length <= MAX_LARGE_EMOJI && emoji.join('') === compact;
}
