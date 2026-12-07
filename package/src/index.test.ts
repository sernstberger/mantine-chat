import * as chat from './index';

describe('mantine-chat', () => {
  // readableInitials: the avatars an app draws next to the components need the same readable initials
  it('exports the four components, the markdown adapter, the avatar helper and nothing else at runtime', () => {
    expect(Object.keys(chat).sort()).toEqual([
      'Composer',
      'ConversationList',
      'MarkdownAdapterProvider',
      'Message',
      'MessageList',
      'createReactMarkdownAdapter',
      'readableInitials',
    ]);
    expect(Object.values(chat).every((value) => value !== undefined)).toBe(true);
  });
});
