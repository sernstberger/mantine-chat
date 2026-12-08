import * as chat from './index';

const parts = {
  Message: [
    'Avatar',
    'Author',
    'Body',
    'Meta',
    'Time',
    'Edited',
    'Status',
    'Parts',
    'Reactions',
    'ReactionPicker',
    'Quote',
    'Link',
    'Actions',
    'Action',
    'ReplyAction',
    'ReactAction',
    'CopyAction',
    'EditAction',
    'DeleteAction',
    'RegenerateAction',
    'MoreAction',
    'Thread',
  ],
  MessageList: ['Typing'],
  Composer: ['Send', 'Attach'],
} as const;

const partNames = Object.entries(parts).flatMap(([component, names]) =>
  names.map((name) => `${component}${name}`)
);

describe('mantine-chat', () => {
  // INITIALS_COLORS and formatShortDate: the avatars and rows an app draws next to the components need the same initials colors and dates
  // useComposer: the controller of a composer, to insert, focus or open the file picker from the app
  // useComposerContext: content of a section reads `canSend` and the props of the composer
  // useMessageContext: a part an app renders inside a message, as the link of markdown, reads the message
  // DEFAULT_*_LABELS: the English text, to spread into a translation
  // useMessageList: the store of a MessageList, with the messages and what their actions do
  it('exports the four components and their parts, the store hook, the markdown adapter, the default labels, the avatar and date helpers and nothing else at runtime', () => {
    expect(Object.keys(chat).sort()).toEqual(
      [
        'Composer',
        'ConversationList',
        'DEFAULT_COMPOSER_LABELS',
        'DEFAULT_CONVERSATION_LIST_LABELS',
        'DEFAULT_MESSAGE_LABELS',
        'DEFAULT_MESSAGE_LIST_LABELS',
        'INITIALS_COLORS',
        'MarkdownAdapterProvider',
        'Message',
        'MessageList',
        'createReactMarkdownAdapter',
        'formatShortDate',
        'useComposer',
        'useComposerContext',
        'useMessageContext',
        'useMessageList',
        ...partNames,
      ].sort()
    );
    expect(Object.values(chat).every((value) => value !== undefined)).toBe(true);
  });

  it('exports each part by name as the same component as its static', () => {
    Object.entries(parts).forEach(([component, names]) =>
      names.forEach((name) =>
        expect(chat[`${component}${name}` as keyof typeof chat]).toBe(
          (chat[component as keyof typeof chat] as unknown as Record<string, unknown>)[name]
        )
      )
    );
  });
});
