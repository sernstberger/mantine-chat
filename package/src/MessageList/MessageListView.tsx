import { Box, Button, Center, GetStylesApi, Loader, ScrollArea } from '@mantine/core';
import { useCallbackRef, useMediaQuery, useMergedRef } from '@mantine/hooks';
import React, { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../types';
import { getMessageText } from '../utils/message';
import { createIcon } from '../utils/create-icon';
import { useAnnouncer } from '../utils/use-announcer';
import type {
  MessageListAnnounce,
  MessageListDividers,
  MessageListFactory,
  MessageListLabels,
  MessageListProps,
  MessageListTypingPosition,
} from './MessageList';
import { isOwnMessage, isOwnSince } from './get-dividers';
import { MessageListAnnounceProvider } from './MessageList.context';
import { Items } from './MessageListItems';
import { TypingContent } from './MessageListTyping';
import { useListScroll, useScrollToMessage } from './use-list-scroll';
import {
  toggleSelected,
  type MessageListBehavior,
  type MessageListStore,
} from './use-message-list';
import { MessageRows, useMessageNavigation } from './use-message-navigation';
import { useVirtualMessages, VirtualMessages } from './use-virtual-messages';

export interface MessageListViewProps extends Omit<MessageListProps, 'labels' | 'store'> {
  store: MessageListStore;
  getStyles: GetStylesApi<MessageListFactory>;
  labels: MessageListLabels;
  dividers: MessageListDividers;
  timeDividerGap: number;
  autoScroll: boolean;
  typingPosition: MessageListTypingPosition;
  announce: MessageListAnnounce;
  locale: string;
}

const ArrowDownIcon = createIcon('M12 5v14M5 12l7 7 7-7', { size: 14 });

/** Always there, so the words are announced once when they change */
function Typing(props: MessageListViewProps) {
  const { typing = [], typingPosition, labels, getStyles, unstyled } = props;

  return (
    <Box
      role="status"
      mod={{ active: typing.length > 0, position: typingPosition }}
      {...getStyles('typing')}
    >
      <TypingContent
        typing={typing}
        label={labels.typing}
        unstyled={unstyled}
        dotsProps={getStyles('typingDots')}
        labelProps={getStyles('typingLabel')}
      />
    </Box>
  );
}

type PartProps = Pick<MessageListViewProps, 'getStyles' | 'labels' | 'unstyled' | 'jumpProps'>;

/** Outside the feed, which holds only messages */
function OlderLoader({ getStyles, labels, unstyled }: PartProps) {
  return (
    <Center unstyled={unstyled} {...getStyles('loader')}>
      <Loader size="sm" unstyled={unstyled} role="progressbar" aria-label={labels.loadingOlder} />
    </Center>
  );
}

interface JumpProps extends PartProps {
  /** How many messages arrived since the reader left the newest one */
  arrived: number;
  onClick: () => void;
}

function Jump({ arrived, onClick, getStyles, labels, unstyled, jumpProps }: JumpProps) {
  return (
    <Button
      size="compact-sm"
      variant="default"
      radius="xl"
      leftSection={<ArrowDownIcon />}
      unstyled={unstyled}
      mod={{ new: arrived > 0 }}
      {...jumpProps}
      onClick={onClick}
      {...getStyles('jump', { className: jumpProps?.className, style: jumpProps?.style })}
    >
      {arrived > 0 ? labels.newMessages(arrived) : labels.jumpToLatest}
    </Button>
  );
}

/** Whether `announce` lets screen readers hear a message of someone else that arrives */
function heard(rule: MessageListAnnounce, message: ChatMessage, behavior: MessageListBehavior) {
  if (typeof rule === 'function') {
    return rule(message);
  }

  if (rule === 'mentions') {
    return Boolean(behavior.isMentioned?.(message, behavior.currentUserId));
  }

  return rule === 'all';
}

interface Arrival {
  messages: ChatMessage[];
  isOwn: (message: ChatMessage) => boolean;
  shouldAnnounce: (message: ChatMessage) => boolean;
  labels: MessageListLabels;

  /** Focus is on the message with `id`, the newest one before the new ones arrived: the reader reads them there */
  reading: (id: string | undefined) => boolean;
  announce: (text: string) => void;
}

/** Says the messages of other people that arrive after the newest one, unless the reader is on them */
function useArrivalAnnouncement(arrival: Arrival) {
  const lastId = arrival.messages.at(-1)?.id;
  const previous = useRef(lastId);
  const latest = useRef(arrival);
  latest.current = arrival;

  useEffect(() => {
    const { messages, isOwn, shouldAnnounce, labels, reading, announce } = latest.current;
    const seen = previous.current;
    const from = messages.findIndex((message) => message.id === seen);
    const arrived = messages
      .slice(from + 1)
      .filter((message) => !isOwn(message) && message.status !== 'streaming')
      .filter(shouldAnnounce);
    previous.current = lastId;
    // A conversation that was empty gets its first message; one that fills with many is history that loaded
    const first = seen === undefined && messages.length === 1;

    if ((from !== -1 || first) && arrived.length > 0 && !reading(seen)) {
      const text = getMessageText(arrived[0]);
      announce(
        arrived.length === 1 && text
          ? labels.newMessage(arrived[0].author?.name, text)
          : labels.newMessages(arrived.length)
      );
    }
  }, [lastId]);
}

/** The messages by index, when virtualization renders only some of them */
function virtualRows(
  messages: ChatMessage[],
  virtual: VirtualMessages,
  onScrolled: () => void
): MessageRows {
  const ids = messages.map((message) => message.id);
  return {
    count: ids.length,
    indexOf: (item) => ids.indexOf(item.dataset.messageId!),
    top: (index) => virtual.virtualizer.measurementsCache[index].start,
    focus: (index) =>
      virtual.reveal(ids[index], (item) => {
        item.focus({ preventScroll: true });
        // Also once the messages around it are measured
        virtual.virtualizer.scrollToIndex(index);
        // After a render, which would take the scroll for the list's own
        onScrolled();
      }),
  };
}

/** The scroll area, the feed and the jump button of `MessageList` */
export function MessageListView(props: MessageListViewProps) {
  const { store, onFollowChange, labels, getStyles, unstyled } = props;
  const { messages, currentUserId } = store;
  const { onLoadOlder, hasOlder, loadingOlder } = store.options;
  // Set while the reader is away from the newest message, with the messages there when they left
  const [away, setAway] = useState<Set<string> | null>(null);
  const last = messages.at(-1);
  const isOwn = (message: ChatMessage) => isOwnMessage(message, currentUserId);
  const below = props.typingPosition === 'below';
  const viewportRef = useRef<HTMLDivElement>(null);
  const { scrollAreaProps } = props;
  const mergedViewportRef = useMergedRef(viewportRef, scrollAreaProps?.viewportRef);
  // Before the scroll code of the list, so the virtualizer has the view in place when it runs
  const virtual = useVirtualMessages({
    enabled: !!props.virtualize,
    messages,
    viewportRef,
    config: props.virtualScrollConfig,
  });
  const list = useListScroll({
    autoScroll: props.autoScroll,
    onLoadOlder,
    hasOlder,
    loadingOlder,
    viewportRef,
    scrollBy: virtual.scrollBy,
    messages,
    firstId: messages[0]?.id,
    lastId: last?.id,
    ownSince: (id) => isOwnSince(messages, currentUserId, id),
    onFollowChange: (following) => {
      setAway(following ? null : new Set(messages.map((message) => message.id)));
      store.setFollowing(following);
      onFollowChange?.(following);
    },
  });
  const { scrollToBottom } = list;
  const onScrolled = useCallbackRef(list.onScrollPositionChange);
  const { highlighted, scrollToMessage } = useScrollToMessage(onScrolled, virtual.reveal);
  const navigation = useMessageNavigation(
    viewportRef,
    (id) => toggleSelected(store, id),
    virtual.enabled ? () => virtualRows(messages, virtual, onScrolled) : undefined
  );
  const { announce, region } = useAnnouncer();
  const touch = useMediaQuery('(hover: none)');
  const handle = useRef({ scrollToMessage, scrollToBottom, announce });
  handle.current = { scrollToMessage, scrollToBottom, announce };
  const { register } = store;

  useEffect(
    () =>
      register({
        scrollToMessage: (id) => handle.current.scrollToMessage(id),
        scrollToBottom: () => handle.current.scrollToBottom(),
        announce: (text) => handle.current.announce(text),
      }),
    [register]
  );

  useArrivalAnnouncement({
    messages,
    isOwn,
    shouldAnnounce: (message) => heard(props.announce, message, store.behavior),
    labels,
    announce,
    reading: (id) =>
      !away &&
      viewportRef.current!.contains(document.activeElement) &&
      document.activeElement!.closest<HTMLElement>('[data-message-id]')?.dataset.messageId === id,
  });
  // The messages after the newest one the reader saw; one deleted since is not new
  const arrived = messages.length - 1 - messages.findLastIndex((message) => away?.has(message.id));

  return (
    <MessageListAnnounceProvider value={announce}>
      <ScrollArea
        unstyled={unstyled}
        {...scrollAreaProps}
        viewportRef={mergedViewportRef}
        onScrollPositionChange={(position) => {
          list.onScrollPositionChange();
          scrollAreaProps?.onScrollPositionChange?.(position);
        }}
        {...getStyles('scrollArea', {
          className: scrollAreaProps?.className,
          style: scrollAreaProps?.style,
        })}
      >
        {props.topSection && (
          <div ref={virtual.topSectionRef} {...getStyles('topSection')}>
            {props.topSection}
          </div>
        )}
        {messages.length === 0 ? (
          // No empty feed: a feed without an article is not valid
          props.emptyState && (
            <div {...getStyles('emptyState')}>
              {typeof props.emptyState === 'function'
                ? props.emptyState({ loadingOlder: Boolean(loadingOlder) })
                : props.emptyState}
            </div>
          )
        ) : (
          <Box
            role="feed"
            aria-label={props['aria-label'] ?? labels.list}
            aria-busy={list.busy || undefined}
            {...navigation.handlers}
            onKeyDown={(event) => {
              navigation.handlers.onKeyDown(event);

              if (event.key === 'Escape' && store.selectedIds.length > 0) {
                store.setSelectedIds([]);
              }
            }}
            onFocus={(event) => {
              navigation.handlers.onFocus(event);
              virtual.onFocus(event);
            }}
            {...getStyles('list')}
          >
            <Items
              {...props}
              highlighted={highlighted}
              say={announce}
              touch={touch}
              virtual={virtual}
            />
          </Box>
        )}
        {!below && <Typing {...props} />}
        {region}
        {list.snapshot}
      </ScrollArea>
      {below && <Typing {...props} />}
      {loadingOlder && <OlderLoader {...props} />}
      {away && (
        <Jump
          {...props}
          arrived={arrived}
          onClick={() => {
            scrollToBottom();
            // The button unmounts; focus goes to the newest message instead of the page
            navigation.focusLast();
          }}
        />
      )}
    </MessageListAnnounceProvider>
  );
}
