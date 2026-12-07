import type { PersonaPresenceValue } from '@mantine/core';
import type { ChatMessage, ChatReply, ChatThread, ChatUser } from 'mantine-chat';
import { planPdf } from '../../media';

/** A message of the team chat: one that is pinned shows a note above it */
export interface TeamMessage extends ChatMessage {
  pinned?: boolean;
}

export interface Workspace {
  id: string;
  name: string;
  initials: string;
}

/** A channel or a direct message: one row of the sidebar */
export interface Channel {
  id: string;
  workspace: string;
  name: string;

  /** Topic of a channel, shown in its header */
  topic?: string;
  members?: number;

  /** The other person of a direct message */
  person?: ChatUser;
  presence?: PersonaPresenceValue;

  /** Color of the avatar of a direct message, dark enough for white initials */
  color?: string;
  starred?: boolean;

  /** Messages not read yet: the row is bold */
  unread?: number;

  /** Unread messages that mention you: the row shows the count */
  mentions?: number;

  /** Messages arrive here all the time: only the ones that mention you are announced */
  busy?: boolean;
}

/** You are an admin of the workspace: you can delete the messages of others */
export const me: ChatUser = { id: 'me', name: 'Alex Morgan' };
export const MY_MENTION = '@Alex';

const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };
const priya: ChatUser = { id: 'priya', name: 'Priya Nair' };
const sam: ChatUser = { id: 'sam', name: 'Sam Rivera' };
const lena: ChatUser = { id: 'lena', name: 'Lena Vogel' };
const jonas: ChatUser = { id: 'jonas', name: 'Jonas Berg' };

export const workspaces: Workspace[] = [
  { id: 'juniper', name: 'Juniper Labs', initials: 'JL' },
  { id: 'trail', name: 'Trail Club', initials: 'TC' },
];

export const initialChannels: Channel[] = [
  {
    id: 'launch',
    workspace: 'juniper',
    name: 'launch',
    topic: 'Version 2 goes out on November 20. Plan, checklist and blockers.',
    members: 12,
    starred: true,
  },
  {
    id: 'general',
    workspace: 'juniper',
    name: 'general',
    topic: 'Company-wide news and small talk.',
    members: 148,
    unread: 5,
    mentions: 2,
    busy: true,
  },
  {
    id: 'design',
    workspace: 'juniper',
    name: 'design',
    topic: 'Mockups, reviews and the design system.',
    members: 9,
    unread: 2,
  },
  {
    id: 'random',
    workspace: 'juniper',
    name: 'random',
    topic: 'Anything that fits nowhere else.',
    members: 131,
  },
  {
    id: 'maya',
    workspace: 'juniper',
    name: maya.name,
    person: maya,
    presence: 'available',
    color: 'teal.9',
    unread: 1,
    mentions: 1,
  },
  {
    id: 'omar',
    workspace: 'juniper',
    name: omar.name,
    person: omar,
    presence: 'away',
    color: 'grape.9',
  },
  {
    id: 'priya',
    workspace: 'juniper',
    name: priya.name,
    person: priya,
    presence: 'offline',
    color: 'pink.9',
  },
  {
    id: 'trips',
    workspace: 'trail',
    name: 'trips',
    topic: 'Where we walk next.',
    members: 23,
  },
  {
    id: 'gear',
    workspace: 'trail',
    name: 'gear',
    topic: 'Boots, packs and what to leave at home.',
    members: 17,
  },
];

let count = 0;
const say = (
  author: ChatUser,
  time: string,
  body: string,
  extra: Partial<TeamMessage> = {}
): TeamMessage => ({
  id: `t${++count}`,
  role: 'user',
  author,
  createdAt: `2026-11-${time}:00Z`,
  parts: [{ type: 'text', text: body }],
  ...extra,
});

const blockers = say(
  maya,
  '13T09:02',
  'Morning all. Three things block the launch: the pricing page, the migration guide and the status banner. Who takes what?',
  { pinned: true }
);
const checklist = say(omar, '13T09:31', 'The launch checklist is ready for a first read.', {
  parts: [{ type: 'text', text: 'The launch checklist is ready for a first read.' }, planPdf],
  reactions: [
    { emoji: '🙌', users: [maya, priya] },
    { emoji: '👀', users: [me] },
  ],
});
const banner = say(
  lena,
  '13T10:12',
  'Status banner: do we show it to everyone, or only to people on version 1?'
);

export const initialMessages: Record<string, TeamMessage[]> = {
  launch: [
    blockers,
    say(priya, '13T09:05', 'Pricing page is mine. Copy is done, the table needs one more pass.', {
      edited: true,
    }),
    say(priya, '13T09:06', 'Preview: https://example.com/pricing-preview'),
    say(jonas, '13T09:10', 'I take the migration guide. @Alex can you review it tomorrow?', {
      reactions: [{ emoji: '👍', users: [me] }],
    }),
    say(me, '13T09:14', 'Yes, send it over when the draft is up.'),
    say(me, '13T09:14', '@Lena the banner is yours, right?'),
    checklist,
    say(omar, '13T09:32', 'Two items are still open, both on the pricing page.'),
    say(sam, '13T09:48', 'QA starts Monday. I padded the plan by two days, just in case.', {
      reactions: [{ emoji: '🙏', users: [maya, omar, lena] }],
    }),
    banner,
    say(maya, '13T10:20', 'Thanks, everyone. Standup moves to 9:30 until launch day.'),
  ],
  general: [
    say(sam, '13T08:30', 'Good morning! The kitchen on the second floor is open again.'),
    say(lena, '13T08:41', 'Finally. The coffee machine too?'),
    say(sam, '13T08:42', 'The coffee machine too.', {
      reactions: [{ emoji: '☕', users: [lena, omar, priya, jonas] }],
    }),
    say(omar, '13T09:20', 'All-hands is at 3 PM today. @Alex you have five minutes on the launch.'),
    say(priya, '13T09:22', 'Slides go in the shared folder by noon, please.'),
    say(jonas, '13T09:55', '@Alex one more: can the demo run on the staging server?'),
  ],
  design: [
    say(lena, '13T08:02', 'Does the new header feel too dark to anyone?'),
    say(jonas, '13T08:05', 'A bit, on my laptop. Fine on my phone.'),
    say(me, '13T08:10', 'What if we lighten it one step and keep the dark footer?'),
    say(lena, '13T09:40', 'I tried that. Both versions are in the folder.'),
    say(priya, '13T09:44', 'The lighter one reads better next to the logo.'),
  ],
  random: [
    say(jonas, '12T16:30', 'Anyone up for a walk around the lake on Friday?'),
    say(sam, '12T16:34', 'In. If it does not rain.'),
    say(maya, '12T16:40', 'It always rains on Friday.', {
      reactions: [{ emoji: '😂', users: [jonas, sam, me] }],
    }),
  ],
  maya: [
    say(maya, '13T09:50', 'Got a minute after standup?'),
    say(me, '13T09:52', 'Sure. Your desk or mine?'),
    say(maya, '13T10:22', '@Alex mine. Bring the checklist.'),
  ],
  omar: [
    say(me, '12T17:00', 'Left a few comments on the checklist.'),
    say(omar, '12T17:06', 'Thanks for the review!'),
  ],
  priya: [say(priya, '12T11:30', 'The pricing table is in the folder when you have time.')],
  trips: [
    say(sam, '11T18:02', 'Saturday: the ridge trail, 14 km. Meet at the east lot at 8.'),
    say(jonas, '11T18:20', 'I bring the stove.'),
  ],
  gear: [say(jonas, '10T12:00', 'Selling a 40 liter pack, used twice.')],
};

/** Replies kept in a thread, by the `id` of the message they hang on */
export const initialReplies: Record<string, TeamMessage[]> = {
  [blockers.id]: [
    say(priya, '13T09:04', 'Pricing page for me.'),
    say(jonas, '13T09:09', 'Migration guide.'),
    say(lena, '13T09:12', 'Banner, then.'),
  ],
  [banner.id]: [
    say(omar, '13T10:14', 'Only version 1. Everyone else has nothing to do.'),
    say(sam, '13T10:16', 'Agreed. And it needs a close button.'),
    say(lena, '13T10:18', '@Alex does the API tell us the version, or do we need a new field?'),
  ],
};

/** Replies you have not read, by the `id` of the message their thread hangs on */
export const initialThreadUnread: Record<string, number> = { [banner.id]: 2 };

/** What people answer after you send a message; in a real app this comes from the server */
export const answers: Record<string, { author: ChatUser; text: string }[]> = {
  launch: [
    { author: maya, text: 'Sounds good.' },
    { author: omar, text: '@Alex noted. I will add it to the checklist.' },
  ],
  design: [{ author: lena, text: 'Good point. I will try it this afternoon.' }],
  maya: [{ author: maya, text: 'See you in five.' }],
};

/** Messages that arrive in the busy channel while it is open */
export const chatter: { author: ChatUser; text: string }[] = [
  { author: lena, text: 'Is the 3 PM room the big one?' },
  { author: sam, text: 'Yes, the big one. Bring a chair.' },
  { author: omar, text: '@Alex you are first on the agenda.' },
  { author: priya, text: 'Slides are in. Thanks, all.' },
];

/** What the summary under a message shows of its thread */
export function threadSummary(replies: ChatMessage[], unread = 0): ChatThread {
  const repliers = new Map(replies.map(({ author }) => [author!.id, author!]));
  return {
    count: replies.length,
    lastReplyAt: replies.at(-1)?.createdAt,
    participants: [...repliers.values()].slice(-3),
    unread: unread || undefined,
  };
}

export const messageText = ({ parts }: ChatMessage) =>
  parts.find((part) => part.type === 'text')?.text ?? '';

/** What the quote above a shared message shows of the original */
export const quoteOf = (message: ChatMessage): ChatReply => ({
  id: message.id,
  author: message.author,
  text: messageText(message),
});

export const mentionsMe = (message: ChatMessage) => messageText(message).includes(MY_MENTION);

/** `# launch` for a channel, the name of the person for a direct message */
export const channelLabel = ({ person, name }: Channel) => (person ? name : `#${name}`);
