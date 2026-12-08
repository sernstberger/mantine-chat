import type { MantineColor, PersonaPresenceValue } from '@mantine/core';

/** A value that `new Date()` accepts */
export type ChatDate = Date | string | number;

/** A person or an assistant who takes part in a conversation */
export interface ChatUser {
  id: string;
  name: string;

  /** Image url for the avatar; initials are shown when it is missing */
  avatar?: string;

  /** Key of `theme.colors` or any valid CSS color of the name in `Message.Author` and of the bar of a quote of this user. A theme color without a shade is readable in both color schemes */
  color?: MantineColor;
}

/** Text of a message: shown as it is, or as markdown inside a `MarkdownAdapterProvider` */
export interface ChatTextPart {
  type: 'text';
  text: string;
}

/** A WebVTT text track of an audio or video file, for example its captions; a `<track>` of the player */
export interface ChatFileTrack {
  src: string;

  /** `'captions'`, `'subtitles'`, `'descriptions'`, `'chapters'` or `'metadata'` @default 'subtitles' */
  kind?: TextTrackKind;

  /** Language of the track, for example `'en'` */
  srcLang?: string;

  /** Name of the track in the menu of the player */
  label?: string;

  /** The track is on unless the user picks another */
  default?: boolean;
}

/** A file sent with a message, shown as a link, or as the picture or a player when `mediaType` is an image, audio or video */
export interface ChatFilePart {
  type: 'file';
  name: string;
  url: string;

  /** MIME type, for example `'application/pdf'`; `image/*`, `audio/*` and `video/*` show the picture or a player */
  mediaType?: string;

  /** Size in bytes */
  size?: number;

  /** Captions and other text tracks of an audio or video file */
  tracks?: ChatFileTrack[];
}

/** What an assistant thought before it answered, shown collapsed */
export interface ChatReasoningPart {
  type: 'reasoning';
  text: string;

  /** `'streaming'` while the reasoning is written: it stays open */
  state?: 'streaming' | 'done';

  /** Seconds the reasoning took: the label says "Thought for 12s" */
  duration?: number;
}

/** A tool an assistant called, shown as a step with its state */
export interface ChatToolPart {
  type: 'tool';

  /** Tool name, for example `'search_docs'` */
  name: string;

  /** Shown instead of `name`, for example "Searching the docs" */
  title?: string;
  state: 'running' | 'done' | 'error';

  /** What the tool was called with and what it returned: with either one the step opens to show them, as text or as JSON */
  input?: unknown;
  output?: unknown;
}

/** An emoji that people reacted to a message with */
export interface ChatReaction {
  emoji: string;

  /** Who reacted, in the order they did */
  users: ChatUser[];
}

/** The replies to a message that are kept in a thread, as the summary under the message shows them */
export interface ChatThread {
  /** Number of replies; the summary shows from 1 */
  count: number;

  /** When the last reply came */
  lastReplyAt?: ChatDate;

  /** Who replied last, shown as small avatars; pass the few you want to show */
  participants?: ChatUser[];

  /** Replies the current user has not read: how many, or `true` when the number is not known */
  unread?: number | boolean;
}

/** The message that another one answers: what the quote above the answer shows */
export interface ChatReply {
  /** `id` of the message that is answered */
  id: string;
  author?: ChatUser;

  /** Text of the message; the quote shows its first line, or more with `lineClamp` of `Message.Quote` */
  text: string;

  /** Url of a picture of the message, shown small before the text; say what it is in `text`, for example "Photo" */
  image?: string;
}

/**
 * A part of your own, for example quick replies, a rating or a card: `type` starts with `data-`
 * and `renderPart` of `Message` renders it; it shows nothing without. Name yours with
 * `ChatDataPart<'quick-replies', { options: string[] }>`
 */
export interface ChatDataPart<Name extends string = string, Data = unknown> {
  type: `data-${Name}`;
  data: Data;
}

/** One piece of a message; parts render in order */
export type ChatMessagePart =
  | ChatTextPart
  | ChatFilePart
  | ChatReasoningPart
  | ChatToolPart
  | ChatDataPart;

/** `'streaming'` while an answer is written, `'cancelled'` when the user stopped it, `'error'` when it was not delivered */
export type ChatMessageStatus =
  | 'sending'
  | 'streaming'
  | 'sent'
  | 'delivered'
  | 'read'
  | 'error'
  | 'cancelled';

/** A message in a conversation between people, or with an assistant; `Payload` types the data of your app in `payload` */
export interface ChatMessage<Payload = unknown> {
  id: string;

  /** `'user'` for what people write, `'assistant'` for answers, `'system'` for notices */
  role: 'user' | 'assistant' | 'system';

  /** Who wrote it */
  author?: ChatUser;
  createdAt: ChatDate;
  status?: ChatMessageStatus;

  /** When the message was read: the `read` status says "Read 3:30 PM" */
  readAt?: ChatDate;
  parts: ChatMessagePart[];

  /** The thread of replies to this message, shown as a summary under it */
  thread?: ChatThread;

  /** The text was changed after it was sent: "Edited" shows next to the time */
  edited?: boolean;

  /** The message was deleted: "Message deleted" shows in place of its parts, quote and reactions */
  deleted?: boolean;

  /** The message this one answers, shown as a quote above the body */
  replyTo?: ChatReply;

  /** Reactions under the message; your app adds and removes users in `onReact` of `useMessageList` */
  reactions?: ChatReaction[];

  /** Data of your app, for example `{ pinned: true }`; the components never read it */
  payload?: Payload;
}

/** One row of a conversation list; `Payload` is your own data for the row, read back in `renderConversation` and `renderMenu` */
export interface ChatConversation<Payload = unknown> {
  id: string;
  title: string;

  /** Image url; without it the row shows the first two `participants` of a group, or initials of the title */
  avatar?: string;

  /** Content before the title in place of the avatar, for example the icon of a channel */
  leftSection?: React.ReactNode;

  /** Content at the end of the row, after the title and the count, for example how many people are in a voice channel */
  rightSection?: React.ReactNode;

  /** Who is in the conversation; two or more make it a group */
  participants?: ChatUser[];

  /** One line of the last message: text, or any content, for example read ticks or a microphone icon before the words */
  preview?: React.ReactNode;

  /** Text the current user wrote and has not sent; shown instead of `preview`, after the word "Draft:" */
  draft?: string;
  lastMessageAt?: ChatDate;

  /** Messages the current user has not read: a number makes the row bold with the count, `true` makes it bold without one */
  unread?: number | boolean;

  /** Unread messages that mention the current user: the badge shows this count in place of `unread` */
  mentions?: number;
  muted?: boolean;

  /** The row cannot be opened: it stays in the list and in its arrow keys, for example a voice channel */
  disabled?: boolean;

  /** Presence badge on the avatar, for example `'available'`; any presence of Mantine's `Persona`. A group avatar shows none */
  presence?: PersonaPresenceValue;

  /** Your own data for the row; the list does not read it */
  payload?: Payload;
}

/** Conversations under one heading of a conversation list, the shape of a group in the `data` of Mantine's `Select` */
export interface ChatConversationGroup<Payload = unknown> {
  /** Key of the group in `collapsedGroups` of the list */
  id: string;

  /** Heading of the group, for example "Pinned" */
  group: React.ReactNode;
  items: ChatConversation<Payload>[];

  /** Makes the heading a button that hides the rows of the group and shows them again; the open conversation stays in view */
  collapsible?: boolean;
}
