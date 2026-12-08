import type { ChatMessage, ChatReaction, ChatUser } from 'mantine-chat';

export type Role = 'host' | 'moderator' | 'viewer';

/** Someone in the room: the role puts a badge after the name */
export interface Viewer extends ChatUser {
  role: Role;
  color: string;
}

/** Earlier messages before the page opened, and how many come in one page as the reader scrolls up */
export const HISTORY_SIZE = 6000;
export const PAGE_SIZE = 1500;

export const VIEWERS_WATCHING = 12483;

export const me: Viewer = { id: 'me', name: 'Jordan', role: 'viewer', color: 'blue' };

export const host: Viewer = { id: 'dana', name: 'Dana Whitfield', role: 'host', color: 'red' };

const moderators: Viewer[] = [
  { id: 'priya', name: 'Priya_mod', role: 'moderator', color: 'green' },
  { id: 'theo', name: 'TheoK', role: 'moderator', color: 'teal' },
];

const NAMES = [
  'solderqueen',
  'MarcusB',
  'gardengeek42',
  'LenaV',
  'ohm_my_god',
  'kiwi_circuits',
  'RubyT',
  'sam_builds',
  'PixelPete',
  'nina.codes',
  'BoltAndNut',
  'cassie_m',
  'drewtinkers',
  'HarperL',
  'voltage_vic',
  'Mo_Rahman',
  'tess_makes',
  'quietfern',
  'RaviS',
  'luna_leds',
];

const COLORS = ['grape', 'violet', 'indigo', 'cyan', 'orange', 'pink', 'lime', 'yellow'];

const viewers: Viewer[] = NAMES.map((name, index) => ({
  id: `v${index}`,
  name,
  role: 'viewer',
  color: COLORS[index % COLORS.length],
}));

const LINES = [
  'Hi from Denver!',
  'What gauge is that wire?',
  'This is my first build night 👋',
  'Does the panel charge on cloudy days?',
  'Love the soldering setup',
  'How long does the battery last?',
  'Can you show the wiring again?',
  'Greetings from Ohio',
  'That sensor is tiny',
  'Is the code on the website?',
  'My tomatoes need this',
  'What microcontroller is that?',
  'The audio is great tonight',
  'Would this work for indoor plants?',
  'LOL the cat walked by',
  'Capacitive or resistive sensor?',
  'Taking notes 📝',
  'How waterproof is the case?',
  'Can it send to my phone?',
  'Nice clean joints',
  '🔥🔥🔥',
  'Just joined, what did I miss?',
  'Where do you buy the panels?',
  'Thanks for doing these every month',
  'The 3D printed case looks great',
  'Could you zoom in a bit?',
  'Same here, building along at home',
  'What is the deep sleep current?',
  'Hello from Austin',
  '👏👏',
];

const HOST_LINES = [
  'Welcome in, everyone! Grab a coffee, we start wiring in a minute.',
  'Great question: the panel trickle-charges even on cloudy days.',
  'The parts list is in the pinned message.',
  'Deep sleep is about 20 microamps, so the battery lasts weeks.',
];

const MOD_LINES = [
  'Reminder: be kind, and keep questions on the build.',
  'The code is linked in the pinned message.',
];

const QUICK_REACTIONS = ['👍', '❤️', '😂', '🔥'];

/** Earlier messages, one a second or so, up to the moment the page opened */
const OPENED_AT = Date.now();
const HISTORY_GAP_MS = 1300;

function reactionsFor(index: number): ChatReaction[] | undefined {
  if (index % 11 !== 0) {
    return undefined;
  }

  const users = viewers.slice(0, 1 + (index % 7));
  return [{ emoji: QUICK_REACTIONS[index % QUICK_REACTIONS.length], users }];
}

function lineAt(index: number): { author: Viewer; text: string } {
  if (index % 97 === 0) {
    return { author: host, text: HOST_LINES[(index / 97) % HOST_LINES.length] };
  }

  if (index % 61 === 0) {
    return { author: moderators[index % 2], text: MOD_LINES[index % MOD_LINES.length] };
  }

  return {
    author: viewers[(index * 7) % viewers.length],
    text: LINES[(index * 13) % LINES.length],
  };
}

/** The earlier message at `index`, 0 being the oldest: the same every time */
function historyMessage(index: number): ChatMessage {
  const { author, text } = lineAt(index);

  return {
    id: `h${index}`,
    role: 'user',
    author,
    createdAt: new Date(OPENED_AT - (HISTORY_SIZE - index) * HISTORY_GAP_MS),
    parts: [{ type: 'text', text }],
    reactions: reactionsFor(index),
  };
}

/** The page of earlier messages that ends before `end`, oldest first */
export const historyPage = (end: number): ChatMessage[] =>
  Array.from({ length: Math.min(PAGE_SIZE, end) }, (_, offset) =>
    historyMessage(Math.max(0, end - PAGE_SIZE) + offset)
  );

/** The message the feed brings at its `count`th tick */
export function feedMessage(count: number): ChatMessage {
  const { author, text } = lineAt(count * 3 + 1);
  return {
    id: `f${count}`,
    role: 'user',
    author,
    createdAt: new Date(),
    parts: [{ type: 'text', text }],
  };
}

export const pinnedMessage: ChatMessage = {
  id: 'pinned',
  role: 'user',
  author: host,
  createdAt: new Date(OPENED_AT - HISTORY_SIZE * HISTORY_GAP_MS),
  parts: [
    {
      type: 'text',
      text: 'Parts list and code: northlight.example.com/build-night. Questions in chat, I read them at the end of each step.',
    },
  ],
};

export const roleOf = (author: ChatUser | undefined) => (author as Viewer | undefined)?.role;

export const colorOf = (author: ChatUser) => (author as Viewer).color;

/** The host and the moderators speak to everyone: screen readers hear only them in this busy room */
export const isStaff = ({ author }: ChatMessage) => roleOf(author) !== 'viewer';
