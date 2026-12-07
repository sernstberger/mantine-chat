import {
  Box,
  BoxProps,
  ElementProps,
  Factory,
  genericFactory,
  StylesApiProps,
  useProps,
  useStyles,
} from '@mantine/core';
import React from 'react';
import type { ChatMessage, ChatUser } from '../types';
import classes from './MessageList.module.css';
import { MessageListView } from './MessageListView';

export type MessageListStylesNames =
  | 'root'
  | 'scrollArea'
  | 'list'
  | 'divider'
  | 'unread'
  | 'typing'
  | 'typingDots'
  | 'loader'
  | 'item'
  | 'jump';

export interface MessageListLabels {
  /** Accessible name of the feed of messages, unless `aria-label` is set */
  list: string;

  /** Accessible label of the loader shown while older messages load */
  loadingOlder: string;

  /** Button shown while the reader is away from the newest message */
  jumpToLatest: string;

  /** Said by screen readers when a message of someone else arrives; `author` is their name */
  newMessage: (author: string | undefined, text: string) => string;

  /** The same button once messages arrived since the reader left the newest one, for example "3 new messages"; also said when several messages arrive at once */
  newMessages: (count: number) => string;

  /** Line above the first unread message, see `unreadFrom` */
  unreadLine: string;

  /** Who is typing, see `typing`: for example "Maya is typing…" */
  typing: (users: ChatUser[]) => string;
}

export interface MessageListItemContext<T extends ChatMessage = ChatMessage> {
  index: number;
  previous?: T;
  next?: T;

  /** A divider sits above the message: it is the first of its day, of a burst with `withTimeDividers`, or the first unread one */
  afterDivider: boolean;
}

export interface MessageListProps<T extends ChatMessage = ChatMessage>
  extends BoxProps, StylesApiProps<MessageListFactory>, ElementProps<'div'> {
  /** Messages, oldest first */
  messages: T[];

  // Method syntax keeps these bivariant, so MessageListProps<T> fits the factory's MessageListProps

  /**
   * Renders one message. Each message is memoized on its own data and neighbors, so keep this
   * function stable (`useCallback`, or defined outside the component) and only the messages that
   * changed render again
   */
  renderMessage(message: T, context: MessageListItemContext<T>): React.ReactNode;

  /** `id` of the current user; the list always scrolls to the messages they send. Without it, messages with `role: 'user'` count */
  currentUserId?: string;

  /** Locale for date dividers @default 'en' */
  locale?: string;

  /** IANA time zone that decides where days start; the runtime's by default */
  timeZone?: string;

  /** Divider with the date before each new day @default true */
  withDateDividers?: boolean;

  /** Dividers show the day and the time, for example "Today 9:41 AM", and one more sits before each burst of messages: the first message and each one that comes more than `timeDividerGap` after the one before @default false */
  withTimeDividers?: boolean;

  /** Milliseconds without a message after which `withTimeDividers` starts a new burst @default 3600000 */
  timeDividerGap?: number;

  /** `id` of the first unread message: a "New messages" line sits above it */
  unreadFrom?: string;

  /** People who are typing now: "Maya is typing…" shows under the newest message */
  typing?: ChatUser[];

  /** Gets a function that scrolls to the message with an `id`, flashes it and moves focus to it; it does nothing for a message that is not in `messages` */
  scrollToMessageRef?: React.Ref<(messageId: string) => void>;

  /** Keep the newest message in view while the reader is at the bottom @default true */
  autoScroll?: boolean;

  /**
   * Called when the top of the list is in view while `hasOlder` and not `loadingOlder`: as the
   * reader scrolls near the top, and without a scroll while the messages do not fill the view
   */
  onLoadOlder?: () => void;

  /** More messages exist before the first one */
  hasOlder?: boolean;

  /** Older messages are loading; shows a loader at the top */
  loadingOlder?: boolean;

  /** Called when the list stops following the newest message (`false`) and when it follows again (`true`) */
  onFollowChange?: (following: boolean) => void;

  /** Text, for translation */
  labels?: Partial<MessageListLabels>;
}

export type MessageListFactory = Factory<{
  props: MessageListProps;
  ref: HTMLDivElement;
  stylesNames: MessageListStylesNames;
  signature: <T extends ChatMessage = ChatMessage>(
    props: MessageListProps<T> & { ref?: React.Ref<HTMLDivElement> }
  ) => React.JSX.Element;
}>;

const defaultProps = {
  withDateDividers: true,
  timeDividerGap: 60 * 60 * 1000,
  autoScroll: true,
  locale: 'en',
} satisfies Partial<MessageListProps>;

const defaultLabels: MessageListLabels = {
  list: 'Messages',
  loadingOlder: 'Loading older messages',
  jumpToLatest: 'Jump to latest',
  newMessage: (author, text) => (author ? `${author}: ${text}` : text),
  newMessages: (count) => `${count} new ${count === 1 ? 'message' : 'messages'}`,
  unreadLine: 'New messages',
  typing: (users) => {
    const [first, second] = users.map((user) => user.name.split(' ')[0]);
    return users.length === 1
      ? `${first} is typing…`
      : users.length === 2
        ? `${first} and ${second} are typing…`
        : 'Several people are typing…';
  },
};

/** A scrolling list of messages that stays at the newest one; `<MessageList<T>>` types `renderMessage` with your message type */
export const MessageList = genericFactory<MessageListFactory>((_props) => {
  const props = useProps('MessageList', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    ref,
    messages,
    renderMessage,
    currentUserId,
    locale,
    timeZone,
    withDateDividers,
    withTimeDividers,
    timeDividerGap,
    autoScroll,
    onLoadOlder,
    hasOlder,
    loadingOlder,
    onFollowChange,
    unreadFrom,
    typing,
    scrollToMessageRef,
    labels,
    'aria-label': ariaLabel,
    ...others
  } = props;

  const getStyles = useStyles<MessageListFactory>({
    name: 'MessageList',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    attributes,
  });

  return (
    <Box ref={ref} {...getStyles('root')} {...others}>
      <MessageListView {...props} getStyles={getStyles} labels={{ ...defaultLabels, ...labels }} />
    </Box>
  );
});

MessageList.displayName = 'MessageList';
MessageList.classes = classes;

export namespace MessageList {
  export type Props = MessageListProps;
  export type StylesNames = MessageListStylesNames;
  export type Factory = MessageListFactory;
  export type Labels = MessageListLabels;
}
