import type {
  ChatDataPart,
  ChatFilePart,
  ChatMessage,
  ChatMessagePart,
  ChatUser,
} from 'mantine-chat';
import { replyTo } from '../../data';
import { mockupImages, planPdf } from '../../media';
import { TEXT } from './comments-text';

export type EventKind = 'created' | 'status' | 'assignee';
export type EventPart = ChatDataPart<'event', { kind: EventKind }>;

export const STATUSES = [
  { value: 'todo', label: 'To do', color: 'gray' },
  { value: 'in-progress', label: 'In progress', color: 'blue' },
  { value: 'in-review', label: 'In review', color: 'violet' },
  { value: 'done', label: 'Done', color: 'teal' },
] as const;

export type Status = (typeof STATUSES)[number]['value'];
export const statusOf = (value: Status) => STATUSES.find((item) => item.value === value)!;

export const me: ChatUser = { id: 'jordan', name: 'Jordan Lee' };
const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };
const priya: ChatUser = { id: 'priya', name: 'Priya Nair' };
const sam: ChatUser = { id: 'sam', name: 'Sam Rivera' };
export const people = [me, maya, omar, priya, sam];
export const personOf = (id: string) => people.find((person) => person.id === id)!;

export interface Task {
  id: string;
  key: string;
  title: string;
  description: string[];
  status: Status;
  assignee: string;
  reporter: string;
  priority: string;
  due: string;
  openedAt: string;
  project: string;
  labels: string[];
}

export const initialTasks: Task[] = [
  {
    id: 'pricing',
    key: 'WEB-142',
    title: 'Redesign the pricing page',
    description: [
      'The pricing page still shows last year’s plans and has no yearly billing. Customers ask support which plan has team seats almost every day.',
      'Show the three plans side by side with a monthly and yearly switch, the savings on each plan, and the five most asked questions under them.',
    ],
    status: 'in-progress',
    assignee: maya.id,
    reporter: priya.id,
    priority: 'High',
    due: 'Dec 12, 2026',
    openedAt: 'Nov 30, 2026',
    project: 'Website refresh',
    labels: ['Design', 'Marketing'],
  },
  {
    id: 'faq',
    key: 'WEB-147',
    title: 'Add an FAQ to the checkout page',
    description: [
      'Answer the questions people ask before they pay: refunds, invoices and how to change plans later.',
    ],
    status: 'todo',
    assignee: omar.id,
    reporter: sam.id,
    priority: 'Medium',
    due: 'Dec 19, 2026',
    openedAt: 'Dec 4, 2026',
    project: 'Website refresh',
    labels: ['Content'],
  },
];

let count = 0;
const nextId = () => `c${++count}`;

/** A comment by `author`; `files` go after the text, as the composer sends them */
export function comment(
  author: ChatUser,
  createdAt: Date | string,
  text: string,
  { files = [], ...extra }: Partial<ChatMessage> & { files?: ChatFilePart[] } = {}
): ChatMessage {
  const parts: ChatMessagePart[] = [...(text ? [{ type: 'text', text } as const] : []), ...files];
  return { id: nextId(), role: 'user', author, createdAt, parts, ...extra };
}

/** A change to the task: the sentence is read out, and the kind picks the icon */
export function event(kind: EventKind, createdAt: Date | string, text: string): ChatMessage {
  return {
    id: nextId(),
    role: 'system',
    createdAt,
    parts: [
      { type: 'text', text },
      { type: 'data-event', data: { kind } },
    ],
  };
}

export const eventKind = (message: ChatMessage) =>
  message.parts.find((part): part is EventPart => part.type === 'data-event')?.data.kind;

const at = (day: string, time: string) => `2026-${day}T${time}:00Z`;
const omarComment = comment(
  omar,
  at('12-02', '15:48'),
  'Looks great. One thing: the plan cards need the same height, or the buttons won’t line up on tablets.'
);

export const initialActivity: Record<string, ChatMessage[]> = {
  pricing: [
    event('created', at('11-30', '09:12'), TEXT.created(priya.name)),
    comment(
      priya,
      at('11-30', '09:14'),
      '@Maya Chen can you take a first pass at the layout? Three plans side by side, a yearly switch, and the FAQ below.'
    ),
    event('assignee', at('11-30', '09:14'), TEXT.assigned(priya.name, maya.name)),
    comment(maya, at('11-30', '10:02'), 'On it. I’ll share a draft by Wednesday.', {
      reactions: [{ emoji: '👍', users: [priya, me] }],
    }),
    event('status', at('12-02', '08:40'), TEXT.statusChanged(maya.name, 'To do', 'In progress')),
    comment(
      maya,
      at('12-02', '15:20'),
      'First draft is up. The yearly switch sits above the cards, and the savings show as a badge on each plan.',
      {
        files: [{ ...mockupImages[1], name: 'pricing-draft-1.svg' }],
        reactions: [
          { emoji: '🎉', users: [priya, omar] },
          { emoji: '❤️', users: [me] },
        ],
      }
    ),
    omarComment,
    comment(
      me,
      at('12-02', '16:05'),
      'Agreed. @Omar Haddad can the cards read their feature lists from the plans API, so they stay in sync?',
      {
        edited: true,
        replyTo: replyTo(omarComment),
      }
    ),
    comment(
      omar,
      at('12-04', '11:30'),
      '@Jordan Lee yes, the endpoint already returns them. I’ll add a field for the highlighted plan too.'
    ),
    comment(sam, at('12-04', '14:10'), 'Final copy for the three plans is in this doc.', {
      files: [{ ...planPdf, name: 'pricing-copy-v2.pdf' }],
    }),
  ],
  faq: [],
};

const MENTION = new RegExp(`(@(?:${people.map((person) => person.name).join('|')}))`);

/** Splits words into plain text and the @mentions of people on the team */
export const splitMentions = (words: string) => words.split(MENTION);
export const isMention = (piece: string) => MENTION.test(piece) && piece.startsWith('@');

export const mentionsMe = (message: ChatMessage) =>
  message.parts.some((part) => part.type === 'text' && part.text.includes(`@${me.name}`));

/** The markup of Mantine's `Mentions`, `@[Maya Chen](maya)`, as the words people read */
export const plainMentions = (markup: string) => markup.replace(/@\[([^\]]+)\]\([^)]+\)/g, '@$1');
