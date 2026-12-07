import layout from './Message.module.css';
import extras from './MessageExtras.module.css';
import parts from './MessageParts.module.css';

const pick = <T extends string>(module: Record<string, string>, names: readonly T[]) =>
  Object.fromEntries(names.map((name) => [name, module[name]])) as Record<T, string>;

/** The classes of `Message` and its parts: the layout in one stylesheet, what goes inside in another, and the optional pieces in a third */
export const classes = {
  ...pick(layout, [
    'root',
    'actions',
    'action',
    'react',
    'avatar',
    'author',
    'meta',
    'time',
    'status',
    'state',
    'statusIcon',
    'body',
    'deleted',
    'editor',
    'editorButtons',
  ] as const),
  ...pick(parts, [
    'quote',
    'quoteAuthor',
    'quoteText',
    'reactions',
    'reaction',
    'reactionCount',
    'quickReactions',
    'quickReaction',
    'thread',
    'threadCount',
    'threadTime',
    'answerError',
    'text',
    'link',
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
    'tool',
    'toolTitle',
    'toolState',
    'markdown',
    'codeBlock',
  ] as const),
  ...pick(extras, [
    'quoteImage',
    'reactionAdd',
    'threadUnread',
    'toolDetails',
    'toolResult',
    'toolResultLabel',
  ] as const),
};
