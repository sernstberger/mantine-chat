import type { ChatConversation, ChatFilePart, ChatMessage, ChatUser } from 'mantine-chat';
import { me } from '../../data';
import { planPdf, voiceMessage } from '../../media';

export type PrivateMessage = ChatMessage;

export interface PrivateConversation extends ChatConversation {
  /** The other people of a group; a chat with one person has none */
  members?: ChatUser[];

  /** The person is in the app right now */
  online?: boolean;

  /** When the person was last in the app today, as the header shows it */
  lastSeen?: string;
}

const nora: ChatUser = { id: 'nora', name: 'Nora Lindqvist' };
const theo: ChatUser = { id: 'theo', name: 'Theo Okafor' };
const ines: ChatUser = { id: 'ines', name: 'Ines Marchetti' };
const marek: ChatUser = { id: 'marek', name: 'Marek Novak' };

export const BOOK_CLUB = 'book-club';

/** What the other person answers with, in turn */
export const ANSWERS = ['Perfect 👌', 'Ha! Deal.', 'Give me five minutes.', 'On it.'];

/** A drawing of a market stall, as a data url: the example loads nothing from the network */
const stall = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">
<rect width="640" height="420" fill="#ffe8cc"/>
<rect y="300" width="640" height="120" fill="#d9a066"/>
<path d="M40 120h560l-30-70H70z" fill="#e03131"/>
<path d="M110 50h70l10 70h-90zM250 50h70l10 70h-90zM390 50h70l10 70h-90z" fill="#fff5f5"/>
<rect x="60" y="120" width="12" height="190" fill="#7a4a21"/>
<rect x="568" y="120" width="12" height="190" fill="#7a4a21"/>
<rect x="90" y="230" width="460" height="90" rx="8" fill="#9c6b3c"/>
<g fill="#f76707"><circle cx="140" cy="222" r="26"/><circle cx="190" cy="226" r="26"/><circle cx="165" cy="190" r="26"/></g>
<g fill="#e03131"><circle cx="290" cy="224" r="24"/><circle cx="336" cy="226" r="24"/><circle cx="313" cy="192" r="24"/></g>
<g fill="#74b816"><circle cx="440" cy="224" r="25"/><circle cx="488" cy="226" r="25"/><circle cx="464" cy="191" r="25"/></g>
</svg>`;

export const marketPhoto: ChatFilePart = {
  type: 'file',
  name: 'market-stall.svg',
  mediaType: 'image/svg+xml',
  url: `data:image/svg+xml,${encodeURIComponent(stall)}`,
};

/** What a recording turns into: the example records nothing and sends this clip */
export const recordedClip: ChatFilePart = { ...voiceMessage, name: 'voice-message.mp3' };

const MINUTE = 60_000;

/** The sample chats, with times counted back from `now`, so the last ones are "Today" */
export function createSample(now: number) {
  let count = 0;
  const message = (
    author: ChatUser,
    minutesAgo: number,
    body: string,
    extra: Partial<PrivateMessage> = {}
  ): PrivateMessage => ({
    id: `m${++count}`,
    role: 'user',
    author,
    createdAt: new Date(now - minutesAgo * MINUTE),
    status: author === me ? 'read' : undefined,
    parts: body ? [{ type: 'text', text: body }] : [],
    ...extra,
  });

  const photo = message(nora, 28, '', {
    parts: [marketPhoto, { type: 'text', text: 'Look what the market had this morning' }],
  });
  const question = 'Which book do we pick for March?';
  const pick = message(nora, 5, question);

  const threads: Record<string, PrivateMessage[]> = {
    [nora.id]: [
      {
        id: 'notice',
        role: 'system',
        createdAt: new Date(now - 1300 * MINUTE),
        parts: [{ type: 'text', text: 'Only the two of you can read the messages in this chat.' }],
      },
      message(nora, 1290, 'Did you get home OK?'),
      message(me, 1284, 'Yes, just in. The train was late again.'),
      message(me, 1283, 'Thanks for dinner!', { reactions: [{ emoji: '❤️', users: [nora] }] }),
      photo,
      message(me, 25, 'Those look amazing. Can you get some for me?', {
        replyTo: {
          id: photo.id,
          author: nora,
          text: 'Look what the market had this morning',
          image: marketPhoto.url,
        },
      }),
      message(nora, 22, '', { parts: [recordedClip] }),
      message(nora, 21, 'Too much to type 😄'),
      message(me, 12, 'A box of the oranges then. I owe you!', {
        reactions: [{ emoji: '👍', users: [nora] }],
      }),
      message(me, 6, 'Here is the list for Saturday.', {
        status: 'delivered',
        parts: [
          { ...planPdf, name: 'saturday-list.pdf' },
          { type: 'text', text: 'Here is the list for Saturday.' },
        ],
      }),
      message(me, 5, 'Can you look at it before then?', { status: 'sent' }),
    ],
    [theo.id]: [
      message(me, 190, 'The projector is booked for Thursday.'),
      message(theo, 44, 'Great. Are we still on for 6?'),
      message(theo, 43, 'I can bring the cables.'),
    ],
    [BOOK_CLUB]: [
      message(ines, 320, 'Finished the last chapter on the train.'),
      message(theo, 300, 'No spoilers please, I am two chapters behind.'),
      message(me, 290, 'Same here. Thursday is safe?', { status: 'read' }),
      pick,
      message(ines, 4, 'Something short this time.', {
        replyTo: { id: pick.id, author: nora, text: question },
      }),
      message(theo, 3, 'Seconded.'),
    ],
    [ines.id]: [
      message(ines, 1500, 'Can you water the plants on Friday?'),
      message(me, 1490, 'Sure. See you at 8.', { status: 'delivered' }),
    ],
    [marek.id]: [
      message(marek, 4300, 'Anytime!', { deleted: true }),
      message(me, 4290, 'Thanks again for the lift!'),
    ],
  };

  const conversations: PrivateConversation[] = [
    { id: nora.id, title: nora.name, online: true },
    { id: theo.id, title: theo.name, lastSeen: '9:12 AM' },
    {
      id: BOOK_CLUB,
      title: 'Book club',
      participants: [nora, ines, theo, me],
      members: [nora, ines, theo],
      muted: true,
    },
    { id: ines.id, title: ines.name, lastSeen: '7:40 AM' },
    { id: marek.id, title: marek.name, lastSeen: '8:03 AM' },
  ];

  return {
    threads,
    conversations,
    unread: { [theo.id]: 2, [BOOK_CLUB]: 3 } as Record<string, number>,
  };
}
