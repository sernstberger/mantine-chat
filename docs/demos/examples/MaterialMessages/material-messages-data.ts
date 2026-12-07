import type { ChatConversation, ChatDataPart, ChatMessage, ChatUser } from 'mantine-chat';
import { me } from '../../data';

export type MaterialMessage = ChatMessage;

/** Short answers the app offers after a question; a part of the message that asks */
export type SuggestionsPart = ChatDataPart<'suggestions', string[]>;

export interface MaterialConversation extends ChatConversation {
  /** The other people of a group; a conversation with one person has none */
  members?: ChatUser[];
}

const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };
const priya: ChatUser = { id: 'priya', name: 'Priya Nair' };
const sam: ChatUser = { id: 'sam', name: 'Sam Rivera' };
const lena: ChatUser = { id: 'lena', name: 'Lena Vogel' };
const jonas: ChatUser = { id: 'jonas', name: 'Jonas Berg' };

/** People a chat can be started with; a conversation with one person has the `id` of that person */
export const contacts: ChatUser[] = [maya, omar, priya, sam, lena, jonas];

export const HIKE = 'hike';

const suggestions = (...data: string[]): SuggestionsPart => ({ type: 'data-suggestions', data });

/** What the other person answers with, in turn; a question brings its smart replies */
export const ANSWERS: MaterialMessage['parts'][] = [
  [
    { type: 'text', text: 'Great! Does 6 work for you?' },
    suggestions('6 works', 'Can we do 6:30?', 'Too early for me'),
  ],
  [{ type: 'text', text: 'See you there.' }],
  [{ type: 'text', text: '👍' }],
];

/** The smart replies of a message, if it asks something */
export const suggestionsOf = (message?: MaterialMessage) =>
  message?.parts.find((part): part is SuggestionsPart => part.type === 'data-suggestions')?.data;

const MINUTE = 60_000;

/** The sample conversations, with times counted back from `now`, so the last ones are "Today" */
export function createSample(now: number) {
  let count = 0;
  const message = (
    author: ChatUser,
    minutesAgo: number,
    body: string,
    extra: Partial<MaterialMessage> = {}
  ): MaterialMessage => ({
    id: `m${++count}`,
    role: 'user',
    author,
    createdAt: new Date(now - minutesAgo * MINUTE),
    parts: [{ type: 'text', text: body }],
    ...extra,
  });

  const late = message(maya, 34, 'Running a few minutes late.');
  const trail = message(omar, 190, 'Trail idea for Saturday: the ridge loop, 7 miles.');

  const threads: Record<string, MaterialMessage[]> = {
    [maya.id]: [
      message(maya, 1500, 'Did you get the tickets?'),
      message(me, 1496, 'Got them! Two seats in row F.'),
      message(me, 1495, 'Doors open at 7.'),
      message(me, 1494, 'I can pick you up on the way.'),
      message(maya, 1490, 'You are the best.', { reactions: [{ emoji: '❤️', users: [me] }] }),
      late,
      message(maya, 33, 'The train is stuck outside the station.'),
      message(maya, 32, 'Save me a seat?'),
      message(me, 30, 'No rush. I will wait by the entrance.', {
        replyTo: { id: late.id, author: maya, text: 'Running a few minutes late.' },
        reactions: [{ emoji: '👍', users: [maya] }],
        status: 'read',
        readAt: new Date(now - 29 * MINUTE),
      }),
      {
        ...message(maya, 2, 'Do you want to get dinner before the show?'),
        parts: [
          { type: 'text', text: 'Do you want to get dinner before the show?' },
          suggestions('Yes, sounds great', 'Sure, where?', 'Not tonight'),
        ],
      },
    ],
    [HIKE]: [
      trail,
      message(priya, 186, 'I am in if we start early.'),
      message(priya, 185, 'Before the heat.'),
      message(me, 170, 'Same here. 7:30 at the trailhead?', {
        reactions: [{ emoji: '👍', users: [omar, priya] }],
      }),
      message(omar, 166, 'Perfect.'),
      message(omar, 165, 'I will bring coffee for everyone.'),
      message(priya, 43, 'Who has the map?', {
        replyTo: { id: trail.id, author: omar, text: 'Trail idea for Saturday: the ridge loop.' },
      }),
      message(omar, 41, 'Me. It is on my phone and on paper.'),
    ],
    [sam.id]: [
      message(me, 2890, 'Your package came to my door by mistake.'),
      message(sam, 2885, 'Oh no. I will come by after work.'),
      message(sam, 95, 'Running late, be there at 6.'),
      {
        ...message(sam, 94, 'Is that still OK?'),
        parts: [
          { type: 'text', text: 'Is that still OK?' },
          suggestions('Yes, that works', 'Can you come earlier?'),
        ],
      },
    ],
    [lena.id]: [
      message(lena, 4400, 'Thanks for the book!'),
      message(me, 4380, 'Glad you like it. Tell me how it ends.', { status: 'delivered' }),
    ],
    [jonas.id]: [message(jonas, 8700, 'Happy birthday! 🎂')],
  };

  const conversations: MaterialConversation[] = [
    { id: maya.id, title: maya.name },
    { id: HIKE, title: 'Saturday hike', participants: [omar, priya, me], members: [omar, priya] },
    { id: sam.id, title: sam.name },
    { id: lena.id, title: lena.name },
    { id: jonas.id, title: jonas.name },
  ];

  return { threads, conversations, unread: { [sam.id]: 2, [HIKE]: 2 } as Record<string, number> };
}
