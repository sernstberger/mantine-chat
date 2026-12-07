import type { ChatConversation, ChatMessage, ChatUser } from 'mantine-chat';
import { LONG_THREAD } from './long-thread';

/** Fixed, so the server and the browser render the same times */
export const DEMO_TIME_ZONE = 'UTC';

export const me: ChatUser = { id: 'me', name: 'You' };
const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };
const priya: ChatUser = { id: 'priya', name: 'Priya Nair' };
const sam: ChatUser = { id: 'sam', name: 'Sam Rivera' };
const design: ChatUser = { id: 'design', name: 'Design team' };

export const conversations: ChatConversation[] = [
  {
    id: 'maya',
    title: maya.name,
    preview: 'Perfect, see you at 10',
    lastMessageAt: '2026-11-13T09:48:00Z',
  },
  {
    id: 'sam',
    title: sam.name,
    preview: 'Anytime. See you in Golden!',
    lastMessageAt: '2026-11-13T09:21:00Z',
  },
  {
    id: 'design',
    title: design.name,
    preview: 'Omar: New mockups are in the folder',
    lastMessageAt: '2026-11-13T08:15:00Z',
    unreadCount: 3,
  },
  {
    id: 'omar',
    title: omar.name,
    preview: 'Thanks for the review!',
    lastMessageAt: '2026-11-12T17:02:00Z',
    unreadCount: 12,
    muted: true,
  },
  {
    id: 'priya',
    title: priya.name,
    preview: 'Can you send the invoice again?',
    lastMessageAt: '2026-11-10T11:30:00Z',
    muted: true,
  },
];

let count = 0;
const text = (
  author: ChatUser,
  createdAt: string,
  body: string,
  extra: Partial<ChatMessage> = {}
): ChatMessage => ({
  id: `m${++count}`,
  role: 'user',
  author,
  createdAt,
  parts: [{ type: 'text', text: body }],
  ...extra,
});

export const threads: Record<string, ChatMessage[]> = {
  maya: [
    text(maya, '2026-11-12T16:20:00Z', 'Did you get a chance to look at the launch plan?'),
    text(me, '2026-11-12T16:24:00Z', 'Reading it now. The timeline looks tight but doable.'),
    text(maya, '2026-11-12T16:25:00Z', 'Agreed. I padded QA by two days just in case.'),
    text(maya, '2026-11-13T09:40:00Z', 'Morning! Here is the updated plan.', {
      parts: [
        { type: 'text', text: 'Morning! Here is the updated plan.' },
        { type: 'file', name: 'launch-plan-v2.pdf', url: '#', size: 482_000 },
      ],
    }),
    text(me, '2026-11-13T09:44:00Z', 'Looks great. Want to walk through it at 10?', {
      status: 'read',
    }),
    text(maya, '2026-11-13T09:48:00Z', 'Perfect, see you at 10'),
  ],
  design: [
    text(priya, '2026-11-13T08:02:00Z', 'Are we still going with the darker header?'),
    text(omar, '2026-11-13T08:10:00Z', 'Yes, it tested better on phones.'),
    text(omar, '2026-11-13T08:15:00Z', 'New mockups are in the folder'),
  ],
  omar: [
    text(me, '2026-11-12T16:55:00Z', 'Left a few comments on your pull request.', {
      status: 'read',
    }),
    text(omar, '2026-11-12T17:02:00Z', 'Thanks for the review!'),
  ],
  priya: [text(priya, '2026-11-10T11:30:00Z', 'Can you send the invoice again?')],
  sam: LONG_THREAD.map(([who, day, time, body, file]) =>
    text(who === 'me' ? me : sam, `2026-11-${String(day).padStart(2, '0')}T${time}:00Z`, body, {
      parts: [
        { type: 'text', text: body },
        ...(file ? [{ type: 'file', name: file, url: '#', size: 180_000 } as const] : []),
      ],
    })
  ),
};

export const assistantMessages: ChatMessage[] = [
  {
    id: 'a1',
    role: 'user',
    createdAt: '2026-11-13T09:40:00Z',
    parts: [{ type: 'text', text: 'How do I make a Mantine button full width?' }],
  },
  {
    id: 'a2',
    role: 'assistant',
    author: { id: 'assistant', name: 'Assistant' },
    createdAt: '2026-11-13T09:40:05Z',
    parts: [
      {
        type: 'reasoning',
        text: 'The user asks about Button width. Button has a fullWidth prop; check the docs to be sure.',
        state: 'done',
      },
      {
        type: 'tool',
        name: 'search_docs',
        title: 'Search docs: "Button fullWidth"',
        state: 'done',
      },
      {
        type: 'text',
        text: 'Set the fullWidth prop:\n\n<Button fullWidth>Save</Button>\n\nThe button then takes 100% of its parent width.',
      },
    ],
  },
];
