import type { ChatDataPart, ChatMessage, ChatReply, ChatThread, ChatUser } from 'mantine-chat';

export type Role = 'moderator' | 'maker' | 'member';
export type Presence = 'available' | 'away' | 'busy' | 'offline';

/** Someone of the server: the role colors the name, the presence shows in the member list */
export interface Member extends ChatUser {
  role: Role;
  presence: Presence;

  /** What the member list shows under the name */
  activity?: string;
}

/** A link with a preview card under the text of a message */
export type EmbedPart = ChatDataPart<
  'embed',
  { url: string; site: string; title: string; description: string }
>;

export interface Server {
  id: string;
  name: string;
  initials: string;
}

export interface Channel {
  id: string;
  server: string;
  name: string;
  topic: string;

  /** Messages not read yet: the name is bold */
  unread?: number;

  /** Unread messages that mention you: the row shows the count */
  mentions?: number;

  /** Messages arrive here in bursts: only the ones that mention you are announced */
  busy?: boolean;
}

/** Listed in the sidebar only: this example has no voice */
export interface VoiceChannel {
  id: string;
  server: string;
  name: string;
  connected: number;
}

/** You moderate the server: you can delete the messages of others */
export const me: Member = { id: 'me', name: 'Robin', role: 'moderator', presence: 'available' };
export const MY_MENTION = '@Robin';

const juno: Member = { id: 'juno', name: 'Juno', role: 'moderator', presence: 'available' };
const alex: Member = {
  id: 'alex',
  name: 'Alex',
  role: 'maker',
  presence: 'available',
  activity: 'Drawing tiles',
};
const mika: Member = { id: 'mika', name: 'Mika', role: 'maker', presence: 'away' };
const kai: Member = {
  id: 'kai',
  name: 'Kai',
  role: 'member',
  presence: 'busy',
  activity: 'In a build',
};
const tess: Member = { id: 'tess', name: 'Tess', role: 'member', presence: 'available' };
const odin: Member = { id: 'odin', name: 'Odin', role: 'member', presence: 'offline' };
const pia: Member = { id: 'pia', name: 'Pia', role: 'maker', presence: 'offline' };

export const members: Member[] = [me, juno, alex, mika, kai, tess, odin, pia];

export const servers: Server[] = [
  { id: 'pixel', name: 'Pixel Garden', initials: 'PG' },
  { id: 'synth', name: 'Synth Shed', initials: 'SS' },
  { id: 'trail', name: 'Trail Club', initials: 'TC' },
];

export const initialChannels: Channel[] = [
  {
    id: 'general',
    server: 'pixel',
    name: 'general',
    topic: 'Say hi, share what you are making.',
  },
  {
    id: 'game-jam',
    server: 'pixel',
    name: 'game-jam',
    topic: 'The weekend jam: 48 hours, one theme.',
    unread: 6,
    mentions: 2,
    busy: true,
  },
  {
    id: 'showcase',
    server: 'pixel',
    name: 'showcase',
    topic: 'Finished things and proud moments.',
    unread: 2,
  },
  {
    id: 'help',
    server: 'pixel',
    name: 'help',
    topic: 'Stuck? Ask here.',
    unread: 1,
    mentions: 1,
  },
  { id: 'off-topic', server: 'pixel', name: 'off-topic', topic: 'Everything else.' },
  { id: 'patches', server: 'synth', name: 'patches', topic: 'Sounds worth keeping.' },
  { id: 'gear', server: 'synth', name: 'gear', topic: 'Knobs, cables and regrets.' },
  { id: 'trips', server: 'trail', name: 'trips', topic: 'Where we walk next.' },
];

export const voiceChannels: VoiceChannel[] = [
  { id: 'lounge', server: 'pixel', name: 'Lounge', connected: 3 },
  { id: 'co-working', server: 'pixel', name: 'Co-working', connected: 0 },
  { id: 'jam-room', server: 'synth', name: 'Jam room', connected: 1 },
  { id: 'campfire', server: 'trail', name: 'Campfire', connected: 0 },
];

let count = 0;
const say = (
  author: Member,
  time: string,
  body: string,
  extra: Partial<ChatMessage> = {}
): ChatMessage => ({
  id: `c${++count}`,
  role: 'user',
  author,
  createdAt: `2026-11-${time}:00Z`,
  parts: [{ type: 'text', text: body }],
  ...extra,
});

export const messageText = ({ parts }: ChatMessage) =>
  parts.find((part) => part.type === 'text')?.text ?? '';

/** What the line above an answer shows of the message it answers */
export const quoteOf = (message: ChatMessage): ChatReply => ({
  id: message.id,
  author: message.author,
  text: messageText(message),
});

export const mentionsMe = (message: ChatMessage) => messageText(message).includes(MY_MENTION);

const palette = say(
  alex,
  '13T09:02',
  'Morning! I redid the palette for the forest tiles. Sixteen colors, and it finally reads at night.'
);
const guide: EmbedPart = {
  type: 'data-embed',
  data: {
    url: 'https://example.com/guides/limited-palettes',
    site: 'Pixel Garden Guides',
    title: 'Limited palettes: how to pick sixteen colors',
    description:
      'Start from the light, not from the objects. A short guide with three palettes to try.',
  },
};
const lighting = say(
  mika,
  '13T09:20',
  'Question for the tile people: do you bake the lighting in, or tint at runtime?'
);

export const initialMessages: Record<string, ChatMessage[]> = {
  general: [
    say(
      juno,
      '12T18:40',
      'Reminder: the weekend jam starts Friday at 6 PM. Theme goes up in #game-jam.',
      {
        reactions: [{ emoji: '🎉', users: [alex, mika, tess, kai] }],
      }
    ),
    say(tess, '12T18:52', 'Is it fine to team up, or solo only?'),
    say(juno, '12T18:55', 'Teams of up to three.'),
    palette,
    say(
      alex,
      '13T09:03',
      'This is the guide I followed: https://example.com/guides/limited-palettes',
      {
        parts: [
          {
            type: 'text',
            text: 'This is the guide I followed: https://example.com/guides/limited-palettes',
          },
          guide,
        ],
      }
    ),
    say(alex, '13T09:04', 'The trick was to drop two of the greens.', { edited: true }),
    say(kai, '13T09:11', 'Night scenes were the weak spot before. Nice work.', {
      replyTo: quoteOf(palette),
      reactions: [
        { emoji: '🌲', users: [alex, me] },
        { emoji: '👍', users: [mika] },
      ],
    }),
    lighting,
    say(tess, '13T09:24', 'Tint at runtime. Baking doubles the tiles I have to keep in sync.'),
    say(juno, '13T09:31', '@Robin can you pin the palette guide in #help? People keep asking.'),
    say(me, '13T09:33', 'On it.'),
    say(me, '13T09:33', '@Alex mind if I link your tiles as the example?'),
    say(alex, '13T09:36', 'Go for it!', {
      reactions: [{ emoji: '🙌', users: [me, juno] }],
    }),
  ],
  'game-jam': [
    say(juno, '12T17:00', 'Jam week! Sign-ups are open until Friday noon.'),
    say(kai, '12T17:06', 'Signed up. Solo this time.'),
    say(pia, '12T17:10', 'Same. Last jam I spent a day on the menu alone.'),
    say(mika, '12T17:12', 'The menu was the best part, to be fair.', {
      reactions: [{ emoji: '😂', users: [pia, kai, alex] }],
    }),
    say(odin, '12T17:30', 'Can I join from another time zone? I would start six hours late.'),
    say(juno, '12T17:34', 'Yes. The clock is the same for everyone, the sleep is up to you.'),
    say(alex, '12T17:40', 'I will post a template for the submission page tonight.'),
    say(tess, '12T18:05', 'Thank you, Alex. The last one saved me an hour.'),
    say(
      juno,
      '13T08:00',
      'Theme for this jam: "Only one room". Submissions close Sunday at 6 PM.',
      {
        reactions: [{ emoji: '🔥', users: [alex, mika, kai, tess, pia] }],
      }
    ),
    say(mika, '13T08:04', 'One room. So a very big room, then.'),
    say(kai, '13T08:05', 'Looking for an artist. I bring code and snacks.'),
    say(tess, '13T08:09', '@Robin are engine templates allowed, or from scratch only?'),
    say(alex, '13T08:12', 'I can do art, Kai. Sending you a message.'),
    say(pia, '13T08:15', '@Robin where do we upload the build?'),
  ],
  showcase: [
    say(pia, '12T20:10', 'My jam entry from last month is finally on the store page.'),
    say(alex, '12T20:14', 'Congrats! The trailer is great.', {
      reactions: [{ emoji: '🎮', users: [pia, mika] }],
    }),
    say(mika, '13T07:50', 'New chiptune loop, 40 seconds. Feedback welcome.'),
    say(odin, '13T07:58', 'The bass line is stuck in my head now.'),
  ],
  help: [
    say(tess, '13T07:30', 'My sprites blur when I scale them up. What am I missing?'),
    say(kai, '13T07:33', 'Turn off filtering on the texture. Nearest neighbor, not linear.'),
    say(tess, '13T07:41', '@Robin that fixed it. Maybe worth a line in the pinned tips?'),
  ],
  'off-topic': [
    say(odin, '12T21:00', 'Anyone else rewatching old speedruns instead of working?'),
    say(kai, '12T21:04', 'No comment.', { reactions: [{ emoji: '😂', users: [odin, tess, me] }] }),
  ],
  patches: [say(mika, '11T19:00', 'Saved a pad that sounds like a fridge in a cathedral.')],
  gear: [say(odin, '10T12:00', 'Selling a small mixer, used twice.')],
  trips: [say(tess, '11T18:02', 'Saturday: the ridge trail, 14 km. Meet at the east lot at 8.')],
};

/** Replies kept in a thread, by the `id` of the message they hang on */
export const initialReplies: Record<string, ChatMessage[]> = {
  [lighting.id]: [
    say(alex, '13T09:21', 'Runtime tint, with a small lookup texture per biome.'),
    say(kai, '13T09:22', 'Baked. Old habits.'),
    say(mika, '13T09:26', 'Runtime it is, then. Thanks both.'),
  ],
};

/** Replies you have not read, by the `id` of the message their thread hangs on */
export const initialThreadUnread: Record<string, number> = { [lighting.id]: 1 };

/** What people answer after you send a message; in a real app this comes from the server */
export const answers: Record<string, { author: Member; text: string }[]> = {
  general: [
    { author: alex, text: 'Sounds good to me.' },
    { author: alex, text: '@Robin one more thing: can the guide go in the welcome message too?' },
  ],
  help: [{ author: tess, text: 'Thank you!' }],
};

/** Messages that arrive in the busy channel while it is open */
export const chatter: { author: Member; text: string }[] = [
  { author: mika, text: 'Does the room have to be indoors?' },
  { author: kai, text: 'A cave is a room. Fight me.' },
  { author: alex, text: 'A spaceship is one room if you squint.' },
  { author: tess, text: '@Robin is a two-screen game still one room?' },
  { author: pia, text: 'Team "Fridge Cathedral" is in.' },
  { author: juno, text: 'Love the energy. Rules are pinned.' },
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

export const roleOf = (message: ChatMessage) => (message.author as Member | undefined)?.role;
