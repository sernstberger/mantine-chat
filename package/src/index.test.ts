import * as chat from './index';

describe('mantine-chat', () => {
  // readableInitials and formatShortDate: the avatars and rows an app draws next to the components need the same initials and dates
  // useMessageContext: a part an app renders inside a message, as the link of markdown, reads the message
  // DEFAULT_MESSAGE_LABELS: the English text, to spread into a translation
  it('exports the four components, the markdown adapter, the default labels, the avatar and date helpers and nothing else at runtime', () => {
    expect(Object.keys(chat).sort()).toEqual([
      'Composer',
      'ConversationList',
      'DEFAULT_MESSAGE_LABELS',
      'MarkdownAdapterProvider',
      'Message',
      'MessageList',
      'createReactMarkdownAdapter',
      'formatShortDate',
      'readableInitials',
      'useMessageContext',
    ]);
    expect(Object.values(chat).every((value) => value !== undefined)).toBe(true);
  });
});
