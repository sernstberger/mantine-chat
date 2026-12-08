import {
  Box,
  BoxProps,
  ButtonProps,
  createVarsResolver,
  ElementProps,
  Factory,
  genericFactory,
  ScrollAreaProps,
  StylesApiProps,
  useProps,
  useStyles,
} from '@mantine/core';
import React from 'react';
import type { ChatMessage, ChatUser } from '../types';
import classes from './MessageList.module.css';
import { DEFAULT_MESSAGE_LIST_LABELS as defaultLabels } from './MessageList.labels';
import { MessageListTyping } from './MessageListTyping';
import { MessageListView } from './MessageListView';
import type * as TypingTypes from './MessageListTyping';
import { useMessageList, type MessageListStore } from './use-message-list';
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
  | 'emptyState'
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

/** What `renderMessage` gets for each message: the message, and only booleans about its place, so that a message renders again only when it changes */
export interface MessageListItem<T extends ChatMessage = ChatMessage> {
  message: T;
  index: number;

  /** The current user wrote the message: by `currentUserId` of the store, or by `role: 'user'` without it */
  own: boolean;

  /** The message before has the same author and role, no divider sits between, and the message is not a reply, which starts a group */
  continued: boolean;

  /** The message ends a run: the next one is not `continued` */
  lastInGroup: boolean;

  /** The newest message of the list */
  last: boolean;

  /** The newest message the current user wrote, for example the only one that shows "Delivered" or "Read" */
  lastOwn: boolean;

  /** The message is in `selectedIds` of the store */
  selected: boolean;

  /** `isMentioned` of the store says the message mentions the current user */
  mentioned: boolean;

  /** A divider sits above the message: it is the first of its day, of a burst with `dividers="time"`, or the first unread one */
  afterDivider: boolean;
}

/** Which dividers sit between the messages: the date before each new day, also the time before each burst, or none */
export type MessageListDividers = 'date' | 'time' | 'none';

/** Which messages of other people screen readers hear when they arrive */
export type MessageListAnnounce<T extends ChatMessage = ChatMessage> =
  | 'all'
  | 'mentions'
  | 'none'
  | ((message: T) => boolean);

export interface MessageListProps<T extends ChatMessage = ChatMessage>
  extends BoxProps, StylesApiProps<MessageListFactory>, ElementProps<'div'> {
  /** Store of `useMessageList`: the messages and what reply, react, edit, delete and the other actions do. Without it the list shows `messages` with no actions */
  store?: MessageListStore<T>;

  /** Messages, oldest first, of a list without actions; ignored with `store`. For reply, react, edit and delete, use `useMessageList` */
  messages?: T[];

  // Method syntax keeps these bivariant, so MessageListProps<T> fits the factory's MessageListProps

  /**
   * Renders one message; `<Message message={message} />` by default, which gets its place in the
   * list from the list. Each message is memoized on its data and the booleans of its place, so keep
   * this function stable (`useCallback`, or defined outside the component)
   */
  renderMessage?(item: MessageListItem<T>): React.ReactNode;

  /** Content above the first message that scrolls with the messages, for example the start of a channel. A `Message` in it gets no actions unless it is passed `store` */
  topSection?: React.ReactNode;

  /** Content shown in place of the messages while there are none, for example a greeting with suggestions; a function gets whether older messages are loading */
  emptyState?: React.ReactNode | ((payload: { loadingOlder: boolean }) => React.ReactNode);

  /** `'date'` puts the date before each new day; `'time'` shows the day and the time, for example "Today 9:41 AM", and puts one more before each burst of messages; `'none'` has no dividers @default 'date' */
  dividers?: MessageListDividers;

  /** Milliseconds without a message after which `dividers="time"` starts a new burst @default 3600000 */
  timeDividerGap?: number;

  /** `id` of the first unread message: a "New messages" line sits above it */
  unreadFrom?: string;

  /** People who are typing now: "Maya is typing…" shows under the newest message */
  typing?: ChatUser[];

  /** Where `typing` shows: `'inside'` the scroll area, after the newest message, or `'below'` it, in a line of its own that is always there, next to a composer under the list. For anywhere else, leave `typing` out and render `MessageList.Typing` @default 'inside' */
  typingPosition?: MessageListTypingPosition;

  /** Which messages of other people screen readers hear when they arrive: `'mentions'` only those that `isMentioned` of the store marks, for example in a fast chat; a function decides for each @default 'all' */
  announce?: MessageListAnnounce<T>;

  /** Keep the newest message in view while the reader is at the bottom @default true */
  autoScroll?: boolean;

  /** Called when the list stops following the newest message (`false`) and when it follows again (`true`); `following` of the store holds the same */
  onFollowChange?: (following: boolean) => void;

  /** Renders only the messages in view, a few around them and the newest one, for long conversations. Find in page and the browse mode of screen readers reach only the rendered messages @default false */
  virtualize?: boolean;

  /** `overscan` and `estimateSize` of the virtualizer, with `virtualize` */
  virtualScrollConfig?: MessageListVirtualScrollConfig;

  /** Props passed down to the `ScrollArea` that holds the messages */
  scrollAreaProps?: Partial<ScrollAreaProps>;

  /** Props passed down to the `Button` that jumps to the newest message, for example `{ fullWidth: true, variant: 'filled' }` for a bar */
  jumpProps?: Partial<ButtonProps>;

  /** Locale for the dividers and the messages @default 'en' */
  locale?: string;

  /** IANA time zone that decides where days start, and of the messages; the runtime's by default */
  timeZone?: string;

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
  dividers: 'date',
  timeDividerGap: 60 * 60 * 1000,
  autoScroll: true,
  typingPosition: 'inside',
  announce: 'all',
  locale: 'en',
} satisfies Partial<MessageListProps>;

const varsResolver = createVarsResolver<MessageListFactory>(() => ({
  root: {
    '--message-list-typing-height': undefined,
    '--message-list-dimmed': undefined,
    '--message-list-accent': undefined,
  },
}));

/** A scrolling list of messages that stays at the newest one. Pass the store of `useMessageList` for actions, or `messages` for a list without them */
export const MessageList = genericFactory<MessageListFactory>((_props) => {
  const props = useProps('MessageList', defaultProps, _props as MessageListProps);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    ref,
    store: _store,
    messages: _messages,
    renderMessage,
    topSection,
    emptyState,
    announce,
    locale,
    timeZone,
    dividers,
    timeDividerGap,
    autoScroll,
    onFollowChange,
    unreadFrom,
    typing,
    typingPosition,
    jumpProps,
    scrollAreaProps,
    labels,
    virtualize,
    virtualScrollConfig,
    'aria-label': ariaLabel,
    mod,
    ...others
  } = props;
  const readOnly = useMessageList({ messages: props.messages ?? [] });
  const store = props.store ?? readOnly;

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
          empty: store.messages.length === 0,
          'typing-position': typingPosition,
          selecting: store.selectedIds.length > 0,
        },
        mod,
      ]}
      {...getStyles('root')}
      {...others}
    >
      <MessageListView
        {...props}
        store={store}
        getStyles={getStyles}
        labels={{ ...defaultLabels, ...labels }}
      />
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
  export type Item<T extends ChatMessage = ChatMessage> = MessageListItem<T>;
  export type Store<T extends ChatMessage = ChatMessage> = MessageListStore<T>;
  export type Dividers = MessageListDividers;
  export type TypingPosition = MessageListTypingPosition;
  export type VirtualScrollConfig = MessageListVirtualScrollConfig;

  export namespace Typing {
    export type Props = TypingTypes.MessageListTypingProps;
    export type Factory = TypingTypes.MessageListTypingFactory;
    export type StylesNames = TypingTypes.MessageListTypingStylesNames;
    export type Labels = TypingTypes.MessageListTypingLabels;
  }
}
