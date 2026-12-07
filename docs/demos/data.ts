import type { LightboxSlideData } from '@mantine/lightbox';
import type {
  ChatConversation,
  ChatFilePart,
  ChatMessage,
  ChatReaction,
  ChatThread,
  ChatUser,
} from 'mantine-chat';
import { LONG_THREAD } from './long-thread';
import { logoImages, logoVideo, mockupImages, planPdf, timelineImage, voiceMessage } from './media';
import { pdfSlide } from './PdfSlide/PdfSlide';

/** Fixed, so the server and the browser render the same times */
export const DEMO_TIME_ZONE = 'UTC';

export const me: ChatUser = { id: 'me', name: 'You' };
const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };
const priya: ChatUser = { id: 'priya', name: 'Priya Nair' };
const sam: ChatUser = { id: 'sam', name: 'Sam Rivera' };
const lena: ChatUser = { id: 'lena', name: 'Lena Vogel' };
const jonas: ChatUser = { id: 'jonas', name: 'Jonas Berg' };

/** People a new conversation can be started with; a one-to-one conversation has the `id` of its person */
export const contacts: ChatUser[] = [maya, omar, priya, sam, lena, jonas];

export const conversations: ChatConversation[] = [
  {
    id: 'maya',
    title: maya.name,
    preview: 'Perfect, see you at 10',
    lastMessageAt: '2026-11-13T09:48:00Z',
    presence: 'available',
  },
  {
    id: 'sam',
    title: sam.name,
    preview: 'Anytime. See you in Golden!',
    lastMessageAt: '2026-11-13T09:21:00Z',
    presence: 'away',
  },
  {
    id: 'design',
    title: 'Design team',
    participants: [omar, priya, lena, jonas, me],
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
    preview: 'You: Sure, here it is.',
    lastMessageAt: '2026-11-10T11:42:00Z',
    muted: true,
  },
];

/** Adds the user to the reaction with this emoji, or removes them: what `onReact` of `Message` does in an app */
export function toggleReaction(
  reactions: ChatReaction[] = [],
  emoji: string,
  user: ChatUser
): ChatReaction[] {
  const existing = reactions.find((reaction) => reaction.emoji === emoji);

  if (!existing) {
    return [...reactions, { emoji, users: [user] }];
  }

  const mine = existing.users.some((item) => item.id === user.id);
  const users = mine
    ? existing.users.filter((item) => item.id !== user.id)
    : [...existing.users, user];
  return reactions.map((reaction) => (reaction === existing ? { emoji, users } : reaction));
}

/** The change an edit makes: one text part with the new text, the files as they were, and the "Edited" note */
export const editText = ({ parts }: ChatMessage, text: string): Partial<ChatMessage> => ({
  parts: [{ type: 'text', text }, ...parts.filter((part) => part.type !== 'text')],
  edited: true,
});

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

const poll = text(
  lena,
  '2026-11-12T14:02:00Z',
  'Quick poll: does the new header feel too dark to anyone?'
);
const question = text(priya, '2026-11-13T08:02:00Z', 'Are we still going with the darker header?');

/** What a quote shows of the message that is answered */
export const replyTo = ({ id, author, parts }: ChatMessage) => ({
  id,
  author,
  text: parts.find((part) => part.type === 'text')?.text ?? '',
});

/** Replies kept in a thread, by the `id` of the message they hang on */
export const threadReplies: Record<string, ChatMessage[]> = {
  [poll.id]: [
    text(jonas, '2026-11-12T14:06:00Z', 'Dark is fine, but the logo gets lost on it.'),
    text(priya, '2026-11-12T14:11:00Z', 'Same here. Could the logo go white?'),
    text(lena, '2026-11-12T14:15:00Z', 'Trying that now.'),
  ],
};

/** What `Message` shows under a message with a thread: the count, the last two repliers and the time of the last reply */
export function threadSummary(replies: ChatMessage[]): ChatThread {
  const repliers = new Map(replies.map(({ author }) => [author!.id, author!]));
  return {
    count: replies.length,
    lastReplyAt: replies.at(-1)?.createdAt,
    participants: [...repliers.values()].slice(-2),
  };
}

const slide = (part: ChatFilePart): LightboxSlideData | undefined => {
  const { url, name, mediaType = '', tracks } = part;

  if (mediaType.startsWith('image/')) {
    return { src: url, alt: name };
  }

  if (mediaType.startsWith('video/')) {
    return { type: 'video', src: url, label: name, tracks };
  }

  return mediaType === 'application/pdf' ? pdfSlide(part) : undefined;
};

/** Every image, video and PDF file of the messages in order, as `Lightbox.open` of `@mantine/lightbox` takes them; the viewer starts at `opened` */
export function mediaSlides(messages: ChatMessage[], opened: ChatFilePart) {
  const parts = messages
    .flatMap((message) => message.parts)
    .filter((part) => part.type === 'file')
    .filter((part) => slide(part));
  return {
    slides: parts.map((part) => slide(part)!),
    startIndex: Math.max(parts.indexOf(opened), 0),
  };
}

export const threads: Record<string, ChatMessage[]> = {
  maya: [
    text(maya, '2026-11-12T16:20:00Z', 'Did you get a chance to look at the launch plan?'),
    text(me, '2026-11-12T16:24:00Z', 'Reading it now. The timeline looks tight but doable.'),
    text(
      maya,
      '2026-11-12T16:25:00Z',
      'Agreed. I padded QA by two days just in case. The checklist is at https://example.com/launch/checklist?team=design&quarter=q4&view=timeline-with-owners-and-dependencies.'
    ),
    text(maya, '2026-11-13T09:40:00Z', 'Morning! Here is the updated plan.', {
      parts: [{ type: 'text', text: 'Morning! Here is the updated plan.' }, timelineImage, planPdf],
    }),
    text(me, '2026-11-13T09:44:00Z', 'Looks great. Want to walk through it at 10?', {
      status: 'read',
    }),
    text(maya, '2026-11-13T09:47:00Z', '', { parts: [voiceMessage] }),
    text(maya, '2026-11-13T09:48:00Z', 'Perfect, see you at 10', {
      reactions: [{ emoji: '👍', users: [me] }],
    }),
  ],
  design: [
    poll,
    text(jonas, '2026-11-12T14:05:00Z', 'A bit, on my laptop. Fine on my phone.'),
    text(priya, '2026-11-12T14:06:00Z', 'Same here.'),
    text(priya, '2026-11-12T14:06:30Z', 'The logo gets lost in the corner.'),
    text(me, '2026-11-12T14:10:00Z', 'What if we lighten it one step and keep the dark footer?'),
    text(lena, '2026-11-12T14:12:00Z', 'I can try that this afternoon.'),
    text(omar, '2026-11-12T14:15:00Z', 'Before you do: the usability test finished an hour ago.'),
    text(
      omar,
      '2026-11-12T14:16:00Z',
      'Seven of eight people found the menu faster with the dark header, and nobody mentioned the logo. I would not lighten it without testing again.'
    ),
    text(jonas, '2026-11-12T14:18:00Z', 'Good to know. Then I take back my vote.'),
    text(lena, '2026-11-12T14:19:00Z', 'OK, the header stays. I will only fix the logo contrast.', {
      reactions: [
        { emoji: '👍', users: [omar, jonas, me] },
        { emoji: '🎉', users: [priya] },
      ],
    }),
    text(me, '2026-11-12T14:20:00Z', 'Works for me.', { status: 'read' }),
    question,
    text(omar, '2026-11-13T08:10:00Z', 'Yes, it tested better on phones.', {
      replyTo: replyTo(question),
    }),
    text(lena, '2026-11-13T08:12:00Z', 'Logo fix is done, by the way.', {
      parts: [{ type: 'text', text: 'Logo fix is done, by the way.' }, ...logoImages],
    }),
    text(lena, '2026-11-13T08:12:30Z', 'It now passes contrast in both themes.', {
      parts: [
        { type: 'text', text: 'It now passes contrast in both themes.' },
        logoVideo,
        { type: 'file', name: 'logo-contrast-report.pdf', url: '#', size: 96_000 },
      ],
    }),
    text(jonas, '2026-11-13T08:14:00Z', '🎉 👏'),
    text(omar, '2026-11-13T08:15:00Z', 'New mockups are in the folder', {
      replyTo: replyTo(poll),
      parts: [{ type: 'text', text: 'New mockups are in the folder' }, ...mockupImages],
    }),
  ],
  omar: [
    text(me, '2026-11-12T16:55:00Z', 'Left a few comments on your pull request.', {
      status: 'read',
    }),
    text(omar, '2026-11-12T17:02:00Z', 'Thanks for the review!'),
  ],
  priya: [
    text(priya, '2026-11-10T11:30:00Z', 'Can you send the invoice again?'),
    text(me, '2026-11-10T11:42:00Z', 'Sure, here it is.', {
      status: 'error',
      parts: [
        { type: 'text', text: 'Sure, here it is.' },
        { type: 'file', name: 'invoice-1042.pdf', url: '#', size: 64_000 },
      ],
    }),
  ],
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
