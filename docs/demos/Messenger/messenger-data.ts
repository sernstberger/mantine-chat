import type {
  ChatConversation,
  ChatConversationGroup,
  ChatMessage,
  ComposerSendPayload,
} from 'mantine-chat';
import { me } from '../data';

interface Unsent {
  text: string;
  files: File[];
}

/** The row of each conversation follows its last message, and shows what is typed but not sent */
export function conversationRows(
  conversations: ChatConversation[],
  threads: Record<string, ChatMessage[]>,
  unread: Record<string, number>,
  unsentIn: (id: string) => Unsent | undefined
): ChatConversation[] {
  return conversations.map((item) => {
    const last = threads[item.id].at(-1)!;
    const body =
      (last.deleted ? 'Message deleted' : undefined) ??
      last.parts.find((part) => part.type === 'text')?.text ??
      last.parts.find((part) => part.type === 'file')?.name;
    const sender =
      last.author?.id === me.id
        ? 'You: '
        : item.participants
          ? `${last.author?.name.split(' ')[0]}: `
          : '';
    const unsent = unsentIn(item.id);
    return {
      ...item,
      draft: unsent?.text || unsent?.files[0]?.name,
      preview: `${sender}${body}`,
      lastMessageAt: last.createdAt,
      unread: unread[item.id],
    };
  });
}

/** Pinned conversations under their own heading, then the rest. The list leaves out a heading with no rows */
export function conversationSections(
  rows: ChatConversation[],
  pinned: string[]
): ChatConversationGroup[] {
  return [
    { id: 'pinned', group: 'Pinned', items: rows.filter((item) => pinned.includes(item.id)) },
    { id: 'messages', group: 'Messages', items: rows.filter((item) => !pinned.includes(item.id)) },
  ];
}

/** The message the composer sends. A real app uploads each file and uses the url the server returns */
export function newMessage(id: string, { text, files, replyTo }: ComposerSendPayload): ChatMessage {
  return {
    id,
    role: 'user',
    author: me,
    createdAt: new Date(),
    status: 'sent',
    replyTo: replyTo ?? undefined,
    parts: [
      ...(text ? [{ type: 'text', text } as const] : []),
      ...files.map(
        (file) =>
          ({
            type: 'file',
            name: file.name,
            size: file.size,
            mediaType: file.type,
            url: URL.createObjectURL(file),
          }) as const
      ),
    ],
  };
}
