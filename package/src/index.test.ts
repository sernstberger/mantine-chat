import * as chat from './index';

describe('mantine-chat', () => {
  // readableInitials and formatShortDate: the avatars and rows an app draws next to the components need the same initials and dates
  // useMessageContext: a part an app renders inside a message, as the link of markdown, reads the message
  it('exports the four components, the markdown adapter, the avatar and date helpers and nothing else at runtime', () => {
    expect(Object.keys(chat).sort()).toEqual([
      'Composer',
      'ConversationList',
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
