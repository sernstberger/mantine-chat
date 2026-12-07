import * as chat from './index';

describe('mantine-chat', () => {
  it('exports the four components, the markdown adapter and nothing else at runtime', () => {
    expect(Object.keys(chat).sort()).toEqual([
      'Composer',
      'ConversationList',
      'MarkdownAdapterProvider',
      'Message',
      'MessageList',
      'createReactMarkdownAdapter',
    ]);
    expect(Object.values(chat).every((value) => value !== undefined)).toBe(true);
  });
});
