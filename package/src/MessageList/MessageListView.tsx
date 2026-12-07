import { Box, Button, Center, Divider, GetStylesApi, Loader, ScrollArea } from '@mantine/core';
import { assignRef, useCallbackRef } from '@mantine/hooks';
import React, { memo, useState } from 'react';
import type { ChatMessage } from '../types';
import { formatDay, formatDayTime } from '../utils/format';
import { getDividers } from './get-dividers';
import type {
  MessageListFactory,
  MessageListItemContext,
  MessageListLabels,
  MessageListProps,
} from './MessageList';
import { useMessageList, useScrollToMessage } from './use-message-list';

interface MessageListViewProps extends Omit<MessageListProps, 'labels'> {
  getStyles: GetStylesApi<MessageListFactory>;
  labels: MessageListLabels;
  timeDividerGap: number;
  autoScroll: boolean;
}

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

function Items(props: MessageListViewProps & { highlighted: string | null }) {
  const { messages, renderMessage, unreadFrom, withTimeDividers, getStyles, unstyled } = props;
  const dividers = getDividers(messages, props);
  const formatDivider = withTimeDividers ? formatDayTime : formatDay;

  return messages.map((message, index) => {
    const unread = message.id === unreadFrom;

    return (
      <React.Fragment key={message.id}>
        {dividers[index] && (
          <Divider
            label={formatDivider(message.createdAt, props)}
            labelPosition="center"
            unstyled={unstyled}
            {...getStyles('divider')}
          />
        )}
        {unread && (
          <Divider
            label={props.labels.unreadLine}
            labelPosition="center"
            color="var(--mantine-primary-color-filled)"
            aria-label={props.labels.unreadLine}
            unstyled={unstyled}
            {...getStyles('unread')}
          />
        )}
        <Box
          data-message-id={message.id}
          tabIndex={-1}
          mod={{ highlighted: message.id === props.highlighted }}
          {...getStyles('item')}
        >
          <Item
            message={message}
            renderMessage={renderMessage}
            index={index}
            previous={messages[index - 1]}
            next={messages[index + 1]}
            afterDivider={dividers[index] || unread}
          />
        </Box>
      </React.Fragment>
    );
  });
}

/** Outside the log and always there, so the words are announced once when they change and not with each new message */
function Typing({ typing = [], labels, getStyles, unstyled }: MessageListViewProps) {
  const active = typing.length > 0;

  return (
    <Box role="status" mod={{ active }} {...getStyles('typing')}>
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
          {labels.typing(typing)}
        </>
      )}
    </Box>
  );
}

/** The scroll area, the log and the jump button of `MessageList` */
export function MessageListView(props: MessageListViewProps) {
  const { messages, currentUserId, loadingOlder, onFollowChange, labels, getStyles, unstyled } =
    props;
  // Set while the reader is away from the newest message, with the newest one when they left
  const [away, setAway] = useState<{ lastId?: string } | null>(null);
  const last = messages.at(-1);
  const list = useMessageList({
    ...props,
    firstId: messages[0]?.id,
    lastId: last?.id,
    lastIsOwn:
      !!last &&
      (currentUserId === undefined ? last.role === 'user' : last.author?.id === currentUserId),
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
  const arrived =
    messages.length - 1 - messages.findIndex((message) => message.id === away?.lastId);

  return (
    <>
      <ScrollArea
        viewportRef={viewportRef}
        // Focusable, so the keyboard can scroll the messages
        viewportProps={{ tabIndex: 0 }}
        onScrollPositionChange={list.onScrollPositionChange}
        unstyled={unstyled}
        {...getStyles('scrollArea')}
      >
        <Box
          role="log"
          aria-label={props['aria-label'] ?? labels.log}
          aria-busy={list.busy || last?.status === 'streaming' || undefined}
          {...getStyles('list')}
        >
          {loadingOlder && (
            <Center unstyled={unstyled} {...getStyles('loader')}>
              <Loader
                size="sm"
                unstyled={unstyled}
                role="progressbar"
                aria-label={labels.loadingOlder}
              />
            </Center>
          )}
          <Items {...props} highlighted={highlighted} />
        </Box>
        <Typing {...props} />
      </ScrollArea>
      {away && (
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
          {arrived > 0 ? labels.newMessages(arrived) : labels.jumpToLatest}
        </Button>
      )}
    </>
  );
}
