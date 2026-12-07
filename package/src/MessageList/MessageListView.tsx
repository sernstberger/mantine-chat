import { Box, Button, Center, GetStylesApi, Loader, ScrollArea } from '@mantine/core';
import { assignRef, useCallbackRef } from '@mantine/hooks';
import React, { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../types';
import { getMessageText } from '../utils/message';
import { useAnnouncer } from '../utils/use-announcer';
import type { MessageListFactory, MessageListLabels, MessageListProps } from './MessageList';
import { isOwnMessage } from './get-dividers';
import { Items } from './MessageListItems';
import { useMessageList, useScrollToMessage } from './use-message-list';
import { useMessageNavigation } from './use-message-navigation';

export interface MessageListViewProps extends Omit<MessageListProps, 'labels'> {
  getStyles: GetStylesApi<MessageListFactory>;
  labels: MessageListLabels;
  timeDividerGap: number;
  autoScroll: boolean;
  typingPosition: 'inside' | 'below';
}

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

/** Always there, so the words are announced once when they change */
function Typing(props: MessageListViewProps) {
  const { typing = [], typingPosition, labels, getStyles, unstyled } = props;
  const active = typing.length > 0;

  return (
    <Box role="status" mod={{ active, position: typingPosition }} {...getStyles('typing')}>
      {active && (
        <>
          <Loader
            type="dots"
            size="xs"
            color="gray"
            aria-hidden
            unstyled={unstyled}
            {...getStyles('typingDots')}
          />
          <span {...getStyles('typingLabel')}>{labels.typing(typing)}</span>
        </>
      )}
    </Box>
  );
}

type PartProps = Pick<MessageListViewProps, 'getStyles' | 'labels' | 'unstyled'>;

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

function Jump({ arrived, onClick, getStyles, labels, unstyled }: JumpProps) {
  return (
    <Button
      size="compact-sm"
      variant="default"
      radius="xl"
      leftSection={<ArrowDownIcon />}
      unstyled={unstyled}
      onClick={onClick}
      {...getStyles('jump')}
    >
      {arrived > 0 ? labels.newMessages(arrived) : labels.jumpToLatest}
    </Button>
  );
}

interface Arrival {
  messages: ChatMessage[];
  isOwn: (message: ChatMessage) => boolean;
  shouldAnnounce: MessageListProps['shouldAnnounce'];
  labels: MessageListLabels;

  /** The reader is on the messages and at the newest one: they read it there */
  reading: () => boolean;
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
    const from = messages.findIndex((message) => message.id === previous.current);
    const arrived = messages
      .slice(from + 1)
      .filter((message) => !isOwn(message) && message.status !== 'streaming')
      .filter((message) => shouldAnnounce?.(message) ?? true);
    previous.current = lastId;

    if (from !== -1 && arrived.length > 0 && !reading()) {
      const text = getMessageText(arrived[0]);
      announce(
        arrived.length === 1 && text
          ? labels.newMessage(arrived[0].author?.name, text)
          : labels.newMessages(arrived.length)
      );
    }
  }, [lastId]);
}

/** The scroll area, the feed and the jump button of `MessageList` */
export function MessageListView(props: MessageListViewProps) {
  const { messages, currentUserId, loadingOlder, onFollowChange, labels, getStyles, unstyled } =
    props;
  // Set while the reader is away from the newest message, with the newest one when they left
  const [away, setAway] = useState<{ lastId?: string } | null>(null);
  const last = messages.at(-1);
  const isOwn = (message: ChatMessage) => isOwnMessage(message, currentUserId);
  const below = props.typingPosition === 'below';
  const list = useMessageList({
    ...props,
    firstId: messages[0]?.id,
    lastId: last?.id,
    // A message that is not there any more was removed: only the newest one counts then
    ownSince: (id) => {
      const from = messages.findIndex((message) => message.id === id);
      return from === -1 ? !!last && isOwn(last) : messages.slice(from + 1).some(isOwn);
    },
    onFollowChange: (following) => {
      setAway(following ? null : { lastId: last?.id });
      onFollowChange?.(following);
    },
  });
  const { viewportRef, scrollToBottom } = list;
  const { highlighted, scrollToMessage } = useScrollToMessage(
    viewportRef,
    useCallbackRef(list.onScrollPositionChange)
  );
  assignRef(props.scrollToMessageRef, scrollToMessage);
  const navigation = useMessageNavigation(viewportRef);
  const { announce, region } = useAnnouncer();
  assignRef(props.announceRef, announce);
  useArrivalAnnouncement({
    messages,
    isOwn,
    shouldAnnounce: props.shouldAnnounce,
    labels,
    announce,
    reading: () => !away && viewportRef.current!.contains(document.activeElement),
  });
  const arrived =
    messages.length - 1 - messages.findIndex((message) => message.id === away?.lastId);

  return (
    <>
      <ScrollArea
        viewportRef={viewportRef}
        onScrollPositionChange={list.onScrollPositionChange}
        unstyled={unstyled}
        {...getStyles('scrollArea')}
      >
        {props.topSection && <div {...getStyles('topSection')}>{props.topSection}</div>}
        {messages.length === 0 ? (
          // No empty feed: a feed without an article is not valid
          props.emptySection && <div {...getStyles('emptySection')}>{props.emptySection}</div>
        ) : (
          <Box
            role="feed"
            aria-label={props['aria-label'] ?? labels.list}
            aria-busy={list.busy || undefined}
            onFocus={navigation.onFocus}
            onBlur={navigation.onBlur}
            onKeyDown={navigation.onKeyDown}
            onKeyDownCapture={navigation.onKeyDownCapture}
            {...getStyles('list')}
          >
            <Items {...props} highlighted={highlighted} announce={announce} />
          </Box>
        )}
        {!below && <Typing {...props} />}
        {region}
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
    </>
  );
}
