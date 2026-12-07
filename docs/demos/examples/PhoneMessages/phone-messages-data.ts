import type { ChatConversation, ChatMessage, ChatUser } from 'mantine-chat';
import { me } from '../../data';

/** A message with the time it was read, which "Read 9:44 AM" under it shows */
export interface PhoneMessage extends ChatMessage {
  readAt?: Date;
}

export interface PhoneConversation extends ChatConversation {
  /** The other people of a group; a conversation with one person has none */
  members?: ChatUser[];
}

const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };
const priya: ChatUser = { id: 'priya', name: 'Priya Nair' };
const sam: ChatUser = { id: 'sam', name: 'Sam Rivera' };
const lena: ChatUser = { id: 'lena', name: 'Lena Vogel' };
const jonas: ChatUser = { id: 'jonas', name: 'Jonas Berg' };

/** People a new message can go to; a conversation with one person has the `id` of that person */
export const contacts: ChatUser[] = [maya, omar, priya, sam, lena, jonas];

export const TRIP = 'trip';
export const PINNED = [maya.id, TRIP];

/** What the other person answers with, in turn */
export const ANSWERS = ['Sounds good!', 'Ha, deal.', '👍', 'Let me check and get back to you.'];

const MINUTE = 60_000;

/** The sample conversations, with times counted back from `now`, so the last ones are "Today" */
export function createSample(now: number) {
  let count = 0;
  const message = (
    author: ChatUser,
    minutesAgo: number,
    body: string,
    extra: Partial<PhoneMessage> = {}
  ): PhoneMessage => ({
    id: `m${++count}`,
    role: 'user',
    author,
    createdAt: new Date(now - minutesAgo * MINUTE),
    parts: [{ type: 'text', text: body }],
    ...extra,
  });

  const dinner = message(maya, 62, 'Dinner at the noodle place on Friday?');
  const trail = message(omar, 190, 'Trail idea for Saturday: the ridge loop, 7 miles.');

  const threads: Record<string, PhoneMessage[]> = {
    [maya.id]: [
      message(maya, 1500, 'Did the keys turn up?'),
      message(me, 1496, 'Yes! They were in my coat the whole time.'),
      message(maya, 1495, '😂'),
      dinner,
      message(maya, 61, 'They have the spicy ones back on the menu.'),
      message(me, 58, 'Yes, I am in.', {
        reactions: [{ emoji: '❤️', users: [maya] }],
      }),
      message(me, 57, 'Is 7 too late?'),
      message(maya, 40, 'Seven works. I will book a table for two.', {
        reactions: [{ emoji: '👍', users: [me] }],
      }),
      message(me, 12, 'Friday it is.', {
        replyTo: { id: dinner.id, author: maya, text: 'Dinner at the noodle place on Friday?' },
      }),
      message(maya, 11, '🎉'),
      message(me, 1, 'I will bring the umbrella this time.', {
        status: 'read',
        readAt: new Date(now),
      }),
    ],
    [TRIP]: [
      trail,
      message(priya, 186, 'I am in if we start early.'),
      message(priya, 185, 'Before the heat.'),
      message(me, 170, 'Same here. 7:30 at the trailhead?', {
        reactions: [{ emoji: '👍', users: [omar, priya] }],
      }),
      message(omar, 166, 'Perfect.'),
      message(omar, 165, 'I will bring coffee for everyone.', {
        reactions: [{ emoji: '❤️', users: [priya, me] }],
      }),
      message(priya, 33, 'Who has the map?', {
        replyTo: { id: trail.id, author: omar, text: 'Trail idea for Saturday: the ridge loop.' },
      }),
      message(omar, 31, 'Me. It is on my phone and on paper.'),
    ],
    [sam.id]: [
      message(me, 2890, 'Your package came to my door by mistake.'),
      message(sam, 2885, 'Oh no. I will come by after work.'),
      message(sam, 95, 'Running late, be there at 6.'),
      message(sam, 94, 'Is that still OK?'),
    ],
    [lena.id]: [
      message(lena, 4400, 'Thanks for the book!'),
      message(me, 4380, 'Glad you like it. Tell me how it ends.', { status: 'delivered' }),
    ],
    [jonas.id]: [message(jonas, 8700, 'Happy birthday! 🎂')],
  };

  const conversations: PhoneConversation[] = [
    { id: maya.id, title: maya.name },
    { id: TRIP, title: 'Saturday hike', participants: [omar, priya, me], members: [omar, priya] },
    { id: sam.id, title: sam.name },
    { id: lena.id, title: lena.name },
    { id: jonas.id, title: jonas.name, muted: true },
  ];

  return { threads, conversations, unread: { [sam.id]: 2, [TRIP]: 2 } as Record<string, number> };
}
