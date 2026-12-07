import * as chat from './index';

describe('mantine-chat', () => {
  it('exports the four components and nothing else at runtime', () => {
    expect(Object.keys(chat).sort()).toEqual([
      'Composer',
      'ConversationList',
      'Message',
      'MessageList',
    ]);
    expect(Object.values(chat).every((value) => value !== undefined)).toBe(true);
  });
});
