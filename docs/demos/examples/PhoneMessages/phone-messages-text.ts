import type { ComposerLabels, ConversationListLabels, MessageLabels } from 'mantine-chat';

/** Every word the example shows or says, apart from the sample conversations */
export const text = {
  app: 'Phone messages',
  conversations: 'Messages',
  search: 'Search',
  newMessage: 'New message',
  to: 'To:',
  toPlaceholder: 'Type a name',
  nobodyFound: 'Nobody found',
  cancel: 'Cancel',
  back: 'Back to messages',
  pinned: 'Pinned',
  others: 'All messages',
  pin: 'Pin',
  unpin: 'Unpin',
  noMessages: 'No messages yet',
  noMessagesHint: (name: string) => `Say hello to ${name}.`,
  pickSomeone: 'Pick who to write to.',
  undoSend: 'Undo Send',
  unsent: 'Message unsent',
  you: 'You: ',
  otherUnread: (count: number) => `${count} unread in other conversations`,
  people: (count: number) => `${count} people`,
  messageLabels: {
    react: 'Tapback',
    deleteConfirm: 'Delete for me',
    deleteTitle: 'Delete message?',
    deleteDescription:
      'It is deleted for you only. The other people in the conversation still see it.',
  } satisfies Partial<MessageLabels>,
  composerLabels: {
    input: 'Text message',
    attach: 'Add photos and files',
  } satisfies Partial<ComposerLabels>,
  listLabels: {
    empty: 'No results',
  } satisfies Partial<ConversationListLabels>,
};
