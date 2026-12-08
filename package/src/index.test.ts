import * as chat from './index';

describe('mantine-chat', () => {
  // INITIALS_COLORS and formatShortDate: the avatars and rows an app draws next to the components need the same initials colors and dates
  // useComposerContext: content of a section reads `canSend` and the props of the composer
  // useMessageContext: a part an app renders inside a message, as the link of markdown, reads the message
  // DEFAULT_*_LABELS: the English text, to spread into a translation
  it('exports the four components, the markdown adapter, the default labels, the avatar and date helpers and nothing else at runtime', () => {
    expect(Object.keys(chat).sort()).toEqual([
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
      'useComposerContext',
      'useMessageContext',
    ]);
    expect(Object.values(chat).every((value) => value !== undefined)).toBe(true);
  });
});
