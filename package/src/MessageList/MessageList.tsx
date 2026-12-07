import {
  Box,
  BoxProps,
  Button,
  Center,
  Divider,
  ElementProps,
  Factory,
  genericFactory,
  Loader,
  ScrollArea,
  StylesApiProps,
  useProps,
  useStyles,
} from '@mantine/core';
import React, { memo, useState } from 'react';
import type { ChatMessage } from '../types';
import { dayNumber, formatDay, formatDayTime, toDate } from '../utils/format';
import classes from './MessageList.module.css';
import { useMessageList } from './use-message-list';

export type MessageListStylesNames =
  | 'root'
  | 'scrollArea'
  | 'list'
  | 'divider'
  | 'loader'
  | 'item'
  | 'jump';

export interface MessageListLabels {
  /** Accessible name of the log, unless `aria-label` is set */
  log: string;

  /** Accessible label of the loader shown while older messages load */
  loadingOlder: string;

  /** Button shown while the reader is away from the newest message */
  jumpToLatest: string;
}

export interface MessageListItemContext<T extends ChatMessage = ChatMessage> {
  index: number;
  previous?: T;
  next?: T;

  /** A divider sits above the message: it is the first of its day, or of a burst with `withTimeDividers` */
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
  log: 'Messages',
  loadingOlder: 'Loading older messages',
  jumpToLatest: 'Jump to latest',
};

interface ItemProps extends MessageListItemContext {
  message: ChatMessage;
  renderMessage: MessageListProps['renderMessage'];
}

const Item = memo(function Item({ message, renderMessage, ...context }: ItemProps) {
  return renderMessage(message, context);
});

function ArrowDownIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
      <path
        d="M12 5v14M5 12l7 7 7-7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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

  const [following, setFollowing] = useState(true);
  const last = messages[messages.length - 1];
  const { viewportRef, onScrollPositionChange, scrollToBottom, busy } = useMessageList({
    autoScroll,
    firstId: messages[0]?.id,
    lastId: last?.id,
    lastIsOwn:
      !!last &&
      (currentUserId === undefined ? last.role === 'user' : last.author?.id === currentUserId),
    onLoadOlder,
    hasOlder,
    loadingOlder,
    onFollowChange: (value) => {
      setFollowing(value);
      onFollowChange?.(value);
    },
  });
  const allLabels = { ...defaultLabels, ...labels };
  const dividers: boolean[] = [];
  let previousDay: number | undefined;
  let previousTime: number | undefined;

  for (const item of messages) {
    const time = toDate(item.createdAt).getTime();

    // A message whose createdAt is not a date stays with the messages above it
    if (Number.isNaN(time)) {
      dividers.push(false);
      continue;
    }

    const day = withDateDividers ? dayNumber(item.createdAt, timeZone) : undefined;
    const newBurst =
      withTimeDividers && (previousTime === undefined || time - previousTime > timeDividerGap);
    dividers.push(day !== previousDay || !!newBurst);
    previousDay = day;
    previousTime = time;
  }

  return (
    <Box ref={ref} {...getStyles('root')} {...others}>
      <ScrollArea
        viewportRef={viewportRef}
        // Focusable, so the keyboard can scroll the messages
        viewportProps={{ tabIndex: 0 }}
        onScrollPositionChange={onScrollPositionChange}
        unstyled={unstyled}
        {...getStyles('scrollArea')}
      >
        <Box
          role="log"
          aria-label={ariaLabel ?? allLabels.log}
          aria-busy={busy || last?.status === 'streaming' || undefined}
          {...getStyles('list')}
        >
          {loadingOlder && (
            <Center unstyled={unstyled} {...getStyles('loader')}>
              <Loader
                size="sm"
                unstyled={unstyled}
                role="progressbar"
                aria-label={allLabels.loadingOlder}
              />
            </Center>
          )}
          {messages.map((message, index) => (
            <React.Fragment key={message.id}>
              {dividers[index] && (
                <Divider
                  label={(withTimeDividers ? formatDayTime : formatDay)(message.createdAt, {
                    locale,
                    timeZone,
                  })}
                  labelPosition="center"
                  unstyled={unstyled}
                  {...getStyles('divider')}
                />
              )}
              <Box data-message-id={message.id} {...getStyles('item')}>
                <Item
                  message={message}
                  renderMessage={renderMessage}
                  index={index}
                  previous={messages[index - 1]}
                  next={messages[index + 1]}
                  afterDivider={dividers[index]}
                />
              </Box>
            </React.Fragment>
          ))}
        </Box>
      </ScrollArea>
      {!following && (
        <Button
          size="compact-sm"
          variant="default"
          radius="xl"
          leftSection={<ArrowDownIcon />}
          unstyled={unstyled}
          onClick={() => {
            scrollToBottom();
            // The button unmounts; focus goes to the messages instead of the page
            viewportRef.current!.focus({ preventScroll: true });
          }}
          {...getStyles('jump')}
        >
          {allLabels.jumpToLatest}
        </Button>
      )}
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
