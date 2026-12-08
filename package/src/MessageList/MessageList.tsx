import {
  Box,
  BoxProps,
  ButtonProps,
  createVarsResolver,
  ElementProps,
  Factory,
  genericFactory,
  StylesApiProps,
  useProps,
  useStyles,
} from '@mantine/core';
import React from 'react';
import type { MessageProps } from '../Message/Message.types';
import type { ChatMessage, ChatUser } from '../types';
import classes from './MessageList.module.css';
import { defaultTypingLabel, MessageListTyping } from './MessageListTyping';
import { MessageListView } from './MessageListView';
import type * as TypingTypes from './MessageListTyping';
import type { MessageListVirtualScrollConfig } from './use-virtual-messages';

export type {
  MessageListTypingProps,
  MessageListTypingLabels,
  MessageListTypingFactory,
  MessageListTypingStylesNames,
} from './MessageListTyping';
export type { MessageListVirtualScrollConfig } from './use-virtual-messages';

export type MessageListStylesNames =
  | 'root'
  | 'scrollArea'
  | 'list'
  | 'topSection'
  | 'emptySection'
  | 'divider'
  | 'unread'
  | 'typing'
  | 'typingDots'
  | 'typingLabel'
  | 'loader'
  | 'item'
  | 'virtualRow'
  | 'jump';

/** Where the `typing` line of `MessageList` shows */
export type MessageListTypingPosition = 'inside' | 'below';

export interface MessageListLabels extends TypingTypes.MessageListTypingLabels {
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
}

export interface MessageListItemContext<T extends ChatMessage = ChatMessage> {
  index: number;
  previous?: T;
  next?: T;

  /** A divider sits above the message: it is the first of its day, of a burst with `withTimeDividers`, or the first unread one */
  afterDivider: boolean;

  /** The current user wrote the message: by `currentUserId`, or by `role: 'user'` without it; for `own` of `Message` */
  own: boolean;

  /** The message before has the same author and role, no divider sits between, and the message is not a reply, which starts a group; for `continued` of `Message` */
  continued: boolean;

  /** The message ends a run: the next one is not `continued`; for `lastInGroup` of `Message` */
  lastInGroup: boolean;

  /** The newest message the current user wrote, for example the only one that shows "Delivered" or "Read" */
  lastOwn: boolean;

  /** The message is in `selectedIds`; for `selected` of `Message` */
  selected: boolean;
}

export interface MessageListProps<T extends ChatMessage = ChatMessage>
  extends BoxProps, StylesApiProps<MessageListFactory>, ElementProps<'div'> {
  /** Messages, oldest first */
  messages: T[];

  // Method syntax keeps these bivariant, so MessageListProps<T> fits the factory's MessageListProps

  /**
   * Renders one message; a `Message` with `own` and `continued` from the context by default. Each
   * message is memoized on its own data and neighbors, so keep this function stable
   * (`useCallback`, or defined outside the component) and only the messages that changed render again
   */
  renderMessage?(message: T, context: MessageListItemContext<T>): React.ReactNode;

  /** Props passed down to each `Message` when `renderMessage` is not set; keep the object stable (`useMemo`) for the same reason */
  messageProps?: Omit<MessageProps, 'message'>;

  /** `id` of the current user: their messages are `own`, and the list always scrolls to the ones they send. Without it, messages with `role: 'user'` count */
  currentUserId?: string;

  /** Content above the first message that scrolls with the messages, for example the first message of a thread or the start of a channel */
  topSection?: React.ReactNode;

  /** Content shown in place of the messages while `messages` is empty, for example a greeting with suggestions */
  emptySection?: React.ReactNode;

  /** Decides whether a message of someone else is said by screen readers when it arrives; all are by default. Return `false` in a fast chat, or for all but the messages that mention the reader */
  shouldAnnounce?(message: T): boolean;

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

  /** Where `typing` shows: `'inside'` the scroll area, after the newest message, or `'below'` it, in a line of its own that is always there, next to a composer under the list. For anywhere else, leave `typing` out and render `MessageList.Typing` @default 'inside' */
  typingPosition?: MessageListTypingPosition;

  /** `id`s of the messages that are picked in a multi-select mode of your app: each is `selected`, and the root has `data-selecting` while any is */
  selectedIds?: string[];

  /** Called with the next `selectedIds` when Space is pressed on the message that has focus; without it Space picks nothing */
  onSelectionChange?: (selectedIds: string[]) => void;

  /** Props passed down to the `Button` that jumps to the newest message, for example `{ fullWidth: true, variant: 'filled' }` for a bar */
  jumpProps?: Partial<ButtonProps>;

  /** Gets a function that scrolls to the message with an `id`, flashes it and moves focus to it; it does nothing for a message that is not in `messages` */
  scrollToMessageRef?: React.Ref<(messageId: string) => void>;

  /** Gets a function that says a text to screen readers in the polite live region of the list, for example "Message unsent" */
  announceRef?: React.Ref<(text: string) => void>;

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

  /** Renders only the messages in view, a few around them and the newest one, for long conversations @default false */
  virtualize?: boolean;

  /** `overscan` and `estimateSize` of the virtualizer, with `virtualize` */
  virtualScrollConfig?: MessageListVirtualScrollConfig;

  /** Text, for translation */
  labels?: Partial<MessageListLabels>;
}

export type MessageListCssVariables = {
  root: '--message-list-typing-height' | '--message-list-dimmed' | '--message-list-accent';
};

export type MessageListFactory = Factory<{
  props: MessageListProps;
  ref: HTMLDivElement;
  stylesNames: MessageListStylesNames;
  vars: MessageListCssVariables;
  signature: <T extends ChatMessage = ChatMessage>(
    props: MessageListProps<T> & { ref?: React.Ref<HTMLDivElement> }
  ) => React.JSX.Element;
  staticComponents: {
    Typing: typeof MessageListTyping;
  };
}>;

const defaultProps = {
  withDateDividers: true,
  timeDividerGap: 60 * 60 * 1000,
  autoScroll: true,
  locale: 'en',
  typingPosition: 'inside',
} satisfies Partial<MessageListProps>;

const defaultLabels: MessageListLabels = {
  list: 'Messages',
  loadingOlder: 'Loading older messages',
  jumpToLatest: 'Jump to latest',
  newMessage: (author, text) => (author ? `${author}: ${text}` : text),
  newMessages: (count) => `${count} new ${count === 1 ? 'message' : 'messages'}`,
  unreadLine: 'New messages',
  typing: defaultTypingLabel,
};

const varsResolver = createVarsResolver<MessageListFactory>(() => ({
  root: {
    '--message-list-typing-height': undefined,
    '--message-list-dimmed': undefined,
    '--message-list-accent': undefined,
  },
}));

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
    messageProps,
    currentUserId,
    topSection,
    emptySection,
    shouldAnnounce,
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
    typingPosition,
    selectedIds,
    onSelectionChange,
    jumpProps,
    scrollToMessageRef,
    announceRef,
    labels,
    virtualize,
    virtualScrollConfig,
    'aria-label': ariaLabel,
    mod,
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
    varsResolver,
    attributes,
  });

  return (
    <Box
      ref={ref}
      mod={[
        {
          empty: messages.length === 0,
          'typing-position': typingPosition,
          selecting: !!selectedIds?.length,
        },
        mod,
      ]}
      {...getStyles('root')}
      {...others}
    >
      <MessageListView {...props} getStyles={getStyles} labels={{ ...defaultLabels, ...labels }} />
    </Box>
  );
});

MessageList.displayName = 'mantine-chat/MessageList';
MessageList.classes = classes;
MessageList.varsResolver = varsResolver;
MessageList.Typing = MessageListTyping;

export namespace MessageList {
  export type Props = MessageListProps;
  export type StylesNames = MessageListStylesNames;
  export type CssVariables = MessageListCssVariables;
  export type Factory = MessageListFactory;
  export type Labels = MessageListLabels;
  export type ItemContext<T extends ChatMessage = ChatMessage> = MessageListItemContext<T>;
  export type TypingPosition = MessageListTypingPosition;
  export type VirtualScrollConfig = MessageListVirtualScrollConfig;

  export namespace Typing {
    export type Props = TypingTypes.MessageListTypingProps;
    export type Factory = TypingTypes.MessageListTypingFactory;
    export type StylesNames = TypingTypes.MessageListTypingStylesNames;
    export type Labels = TypingTypes.MessageListTypingLabels;
  }
}
