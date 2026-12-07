import layout from './Message.module.css';
import bar from './MessageActions.module.css';
import extras from './MessageExtras.module.css';
import parts from './MessageParts.module.css';

const pick = <T extends string>(module: Record<string, string>, names: readonly T[]) =>
  Object.fromEntries(names.map((name) => [name, module[name]])) as Record<T, string>;

/** The classes of `Message` and its parts: the layout in one stylesheet, the action bar in another, what goes inside in a third, and the optional pieces in a fourth */
export const classes = {
  ...pick(layout, [
    'root',
    'avatar',
    'author',
    'meta',
    'time',
    'status',
    'state',
    'statusIcon',
    'body',
    'deleted',
    'edited',
    'bottomSection',
    'editor',
    'editorButtons',
  ] as const),
  ...pick(bar, ['actions', 'action', 'react'] as const),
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
    'markdown',
    'codeBlock',
  ] as const),
  ...pick(extras, [
    'quoteImage',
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
