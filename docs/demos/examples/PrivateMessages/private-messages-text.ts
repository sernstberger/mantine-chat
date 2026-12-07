import type {
  ChatMessageStatus,
  ComposerLabels,
  ConversationListLabels,
  MessageLabels,
  MessageListLabels,
} from 'mantine-chat';

/** Every word the example shows or says, apart from the sample conversations */
export const text = {
  app: 'Private messages',
  chats: 'Chats',
  search: 'Search',
  back: 'Back to chats',
  online: 'online',
  typing: 'typing…',
  lastSeen: (time: string) => `last seen today at ${time}`,
  members: (names: string[]) => names.join(', '),
  you: 'You',
  photo: 'Photo',
  voiceMessage: 'Voice message',
  deleted: 'This message was deleted',
  unread: (count: number) => `${count} unread`,
  muted: 'Muted',
  yesterday: 'Yesterday',
  emoji: 'Emoji',
  record: 'Record a voice message',
  recording: 'Recording a voice message',
  recordingStarted: 'Recording',
  recordingHint: 'Recording…',
  cancelRecording: 'Cancel the recording',
  sendRecording: 'Send the voice message',
  recordingCanceled: 'Recording canceled',
  noMessages: 'No messages yet',
  status: {
    sending: 'Sending',
    sent: 'Sent',
    delivered: 'Delivered',
    read: 'Read',
  } as Partial<Record<ChatMessageStatus, string>>,
  messageLabels: {
    deleted: 'This message was deleted',
    deleteConfirm: 'Delete for me',
    deleteTitle: 'Delete message?',
    deleteDescription:
      'Delete for me takes it out of your copy of the chat. Delete for everyone leaves a note in its place.',
    react: 'React',
  } satisfies Partial<MessageLabels>,
  listLabels: {
    unreadLine: 'Unread messages',
  } satisfies Partial<MessageListLabels>,
  composerLabels: {
    input: 'Type a message',
    attach: 'Attach photos and files',
  } satisfies Partial<ComposerLabels>,
  chatListLabels: {
    list: 'Chats',
    empty: 'No chats found',
  } satisfies Partial<ConversationListLabels>,
};
