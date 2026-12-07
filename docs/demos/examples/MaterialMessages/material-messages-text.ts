import type { ComposerLabels, ConversationListLabels, MessageLabels } from 'mantine-chat';

/** Every word the example shows or says, apart from the sample conversations */
export const text = {
  app: 'Material messages',
  conversations: 'Conversations',
  search: 'Search conversations',
  startChat: 'Start chat',
  newConversation: 'New conversation',
  to: 'To',
  toPlaceholder: 'Type a name',
  nobodyFound: 'Nobody found',
  back: 'Back to conversations',
  noMessages: 'No messages yet',
  noMessagesHint: (name: string) => `Say hello to ${name}.`,
  you: 'You: ',
  people: (count: number) => `${count} people`,
  selection: 'Selected messages',
  closeSelection: 'Close selection',
  selected: (count: number) => `${count} selected`,
  react: 'React',
  reactWith: (emoji: string) => `React with ${emoji}`,
  copy: 'Copy',
  copied: (count: number) => (count === 1 ? 'Message copied' : `${count} messages copied`),
  delete: 'Delete',
  more: 'More',
  reply: 'Reply',
  selectAll: 'Select all',
  deleteTitle: (count: number) => (count === 1 ? 'Delete message?' : `Delete ${count} messages?`),
  deleteDescription: (count: number) =>
    count === 1
      ? 'It is deleted from this device only. The other people in the conversation still see it.'
      : 'They are deleted from this device only. The other people in the conversation still see them.',
  cancel: 'Cancel',
  close: 'Close',
  deleted: (count: number) => (count === 1 ? 'Message deleted' : `${count} messages deleted`),
  suggestions: 'Suggested replies',
  moreOptions: 'Share a location or a contact',
  shareLocation: 'Share location',
  shareContact: 'Share a contact',
  location: '📍 Riverside Park, north gate',
  contact: '👤 Sam Rivera · 555-0134',
  emoji: 'Emoji',
  messageLabels: {
    react: 'React',
  } satisfies Partial<MessageLabels>,
  composerLabels: {
    input: 'Text message',
    attach: 'Attach photos and files',
    send: 'Send message',
  } satisfies Partial<ComposerLabels>,
  listLabels: {
    empty: 'No conversations found',
  } satisfies Partial<ConversationListLabels>,
};
