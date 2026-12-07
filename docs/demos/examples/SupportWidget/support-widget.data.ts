import type { ChatDataPart, ChatMessage, ChatMessagePart, ChatUser } from 'mantine-chat';
import { mockupImages, planPdf } from '../../media';
import { TEXT } from './support-widget.text';

export type QuickRepliesPart = ChatDataPart<'quick-replies', { options: string[] }>;
export type EmailPart = ChatDataPart<'email', { email?: string }>;
export type RatingPart = ChatDataPart<'rating', { value?: number }>;

/** Narrows a part to one of the example's own parts by its `type` */
export const isPart = <T extends ChatDataPart>(part: ChatMessagePart, type: T['type']): part is T =>
  part.type === type;

export const me: ChatUser = { id: 'me', name: TEXT.you };
export const bot: ChatUser = { id: 'bot', name: `${TEXT.company} assistant` };
export const sam: ChatUser = { id: 'sam', name: 'Sam Rivera' };
export const team: ChatUser[] = [
  sam,
  { id: 'noor', name: 'Noor Haddad' },
  { id: 'ines', name: 'Ines Castillo' },
];

/** The conversation that "Send us a message" starts */
export const NEW = 'new';
export const INVOICE = 'invoice';

const text = (value: string): ChatMessagePart => ({ type: 'text', text: value });
const at = (time: string) => `2026-11-12T${time}:00Z`;

/** An earlier conversation with a person, with a file from each side; its last message is unread */
export const invoiceThread: ChatMessage[] = [
  { id: 'i1', role: 'user', author: me, createdAt: at('16:02'), parts: [text(TEXT.invoice[0])] },
  {
    id: 'i2',
    role: 'user',
    author: me,
    createdAt: at('16:03'),
    parts: [text(TEXT.invoice[1]), { ...mockupImages[1], name: 'billing-page.svg' }],
  },
  { id: 'i3', role: 'user', author: sam, createdAt: at('16:09'), parts: [text(TEXT.invoice[2])] },
  {
    id: 'i4',
    role: 'user',
    author: sam,
    createdAt: at('16:10'),
    parts: [text(TEXT.invoice[3]), { ...planPdf, name: 'invoice-october.pdf' }],
  },
];

let count = 0;

/** A message written now; the script of the example and the composer both use it */
export function message(
  role: ChatMessage['role'],
  author: ChatUser | undefined,
  parts: Array<ChatMessagePart | string>,
  status?: ChatMessage['status']
): ChatMessage {
  count += 1;
  return {
    id: `m${count}`,
    role,
    author,
    status,
    createdAt: new Date(),
    parts: parts.map((part) => (typeof part === 'string' ? text(part) : part)),
  };
}

export const script = {
  greeting: () =>
    message('assistant', bot, [
      TEXT.botGreeting,
      { type: 'data-quick-replies', data: { options: TEXT.topics } },
    ]),
  askEmail: () => message('assistant', bot, [TEXT.askEmail, { type: 'data-email', data: {} }]),
  joined: () => message('system', undefined, [TEXT.joined(sam.name.split(' ')[0])]),
  hello: (topic: string) =>
    message('user', sam, [
      TEXT.agentHello(topic),
      { ...planPdf, name: 'fernhill-getting-started.pdf' },
    ]),
  ask: () => message('user', sam, [TEXT.agentAsk]),
  answer: () => message('user', sam, [TEXT.agentAnswer]),
  closed: () => message('system', undefined, [TEXT.closed(sam.name.split(' ')[0])]),
  rating: () => message('assistant', bot, [TEXT.ratingAsk, { type: 'data-rating', data: {} }]),
  reopened: () => message('user', sam, [TEXT.agentReopened]),
};

/** What the composer sends. A real app uploads each file and uses the url the server returns */
export function ownMessage(value: string, files: File[] = []): ChatMessage {
  return message(
    'user',
    me,
    [
      ...(value ? [value] : []),
      ...files.map(
        (file): ChatMessagePart => ({
          type: 'file',
          name: file.name,
          size: file.size,
          mediaType: file.type,
          url: URL.createObjectURL(file),
        })
      ),
    ],
    'delivered'
  );
}
