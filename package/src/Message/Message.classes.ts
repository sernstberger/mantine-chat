import layout from './Message.module.css';
import bar from './MessageActions.module.css';
import meta from './MessageMeta.module.css';
import quote from './MessageQuote.module.css';
import extras from './MessageExtras.module.css';
import parts from './MessageParts.module.css';

const pick = <T extends string>(module: Record<string, string>, names: readonly T[]) =>
  Object.fromEntries(names.map((name) => [name, module[name]])) as Record<T, string>;

/** The classes of `Message` and its parts: one stylesheet each for the layout, the text, the time and the status, the quote, the action bar, what goes inside, and the optional pieces */
export const classes = {
  ...pick(layout, ['root', 'avatar', 'author', 'body'] as const),
  ...pick(meta, [
    'meta',
    'time',
    'status',
    'state',
    'statusIcon',
    'text',
    'deleted',
    'edited',
    'link',
    'markdown',
  ] as const),
  ...pick(quote, ['quote', 'quoteAuthor', 'quoteText', 'quoteImage'] as const),
  ...pick(bar, ['actions', 'action', 'actionItem', 'react'] as const),
  ...pick(parts, [
    'reactions',
    'reaction',
    'reactionCount',
    'quickReactions',
    'quickReaction',
    'thread',
    'threadCount',
    'threadTime',
    'answerError',
    'file',
    'fileSize',
    'fileWrapper',
    'fileDownload',
    'imageLink',
    'image',
    'audio',
    'videoWrapper',
    'video',
    'videoOpen',
    'reasoning',
    'reasoningLabel',
    'reasoningText',
    'codeBlock',
  ] as const),
  ...pick(extras, [
    'bottomSection',
    'editor',
    'editorButtons',
    'deleteButtons',
    'reactionAdd',
    'threadUnread',
    'tool',
    'toolTitle',
    'toolState',
    'toolDetails',
    'toolResult',
    'toolResultLabel',
  ] as const),
};
