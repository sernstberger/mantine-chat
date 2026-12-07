const PICTOGRAPH = '\\p{Extended_Pictographic}(?:\\uFE0F|\\p{Emoji_Modifier})?';
/** One emoji: a pictograph with its variation selector or skin tone, any joined to it, or a flag */
const EMOJI = new RegExp(`${PICTOGRAPH}(?:\\u200D${PICTOGRAPH})*|\\p{Regional_Indicator}{2}`, 'gu');
const MAX_LARGE_EMOJI = 3;

/** Text of one to three emoji and nothing else but whitespace, which a message shows large */
export function isEmojiOnly(text: string): boolean {
  const compact = text.replace(/\s/g, '');
  const emoji = compact.match(EMOJI) ?? [];
  return emoji.length > 0 && emoji.length <= MAX_LARGE_EMOJI && emoji.join('') === compact;
}
