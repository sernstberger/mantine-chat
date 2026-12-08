import { Box, Divider } from '@mantine/core';
import { useId } from '@mantine/hooks';
import React, { memo, useMemo, useRef, useState } from 'react';
import { Message } from '../Message/Message';
import type { ChatMessage } from '../types';
import { formatDay, formatDayTime, toDate } from '../utils/format';
import { getDividers, isContinued, isOwnMessage } from './get-dividers';
import type { MessageListItemContext, MessageListProps } from './MessageList';
import { MessageListItemProvider } from './MessageList.context';
import type { MessageListViewProps } from './MessageListView';
import type { VirtualMessages } from './use-virtual-messages';

interface RenderedProps
  extends MessageListItemContext, Pick<MessageListProps, 'renderMessage' | 'messageProps'> {
  message: ChatMessage;
  currentUserId?: string;
  locale?: string;
  timeZone?: string;
  withTime: boolean;
}

const Rendered = memo(function Rendered(props: RenderedProps) {
  const { message, renderMessage, messageProps, currentUserId, locale, timeZone, withTime } = props;
  const { index, previous, next, afterDivider, own, continued, lastInGroup, lastOwn } = props;
  const { selected } = props;
  const context = {
    index,
    previous,
    next,
    afterDivider,
    own,
    continued,
    lastInGroup,
    lastOwn,
    selected,
  };

  return renderMessage ? (
    renderMessage(message, context)
  ) : (
    <Message
      message={message}
      own={own}
      continued={continued}
      lastInGroup={lastInGroup}
      selected={selected}
      currentUserId={currentUserId}
      locale={locale}
      timeZone={timeZone}
      // Time lines above the bursts tell the time: the messages do not repeat it
      {...(!withTime && { timeDisplay: 'never' as const })}
      {...messageProps}
    />
  );
});

interface ItemProps extends RenderedProps {
  /** `getStyles('item')`, the same object while the styles do not change, so the item stays memoized */
  itemStyles: ReturnType<MessageListViewProps['getStyles']>;

  /** `id` of the dividers above the message, which are read before it */
  dividerIds: string;
  highlighted: boolean;
  setSize: number;
  announce: (text: string) => void;
  touch: boolean;
}

/** One message of the feed: an article named by the dividers above it and the message in it, which takes focus as a whole */
const Item = memo(function Item(props: ItemProps) {
  const { dividerIds, highlighted, setSize, announce, touch, itemStyles, ...rendered } = props;
  const [labelledBy, setLabelledBy] = useState<string>();
  const ref = useRef<HTMLDivElement>(null);
  const keyDown = useRef<React.KeyboardEventHandler<HTMLElement>>(undefined);
  const { currentUserId, own } = rendered;
  const value = useMemo(
    () => ({
      setLabelledBy,
      setKeyDown: (handler?: React.KeyboardEventHandler<HTMLElement>) => {
        keyDown.current = handler;
      },
      announce,
      focus: () => ref.current!.focus(),
      currentUserId,
      own,
      touch,
    }),
    [announce, currentUserId, own, touch]
  );

  return (
    <MessageListItemProvider value={value}>
      <Box
        ref={ref}
        role="article"
        aria-labelledby={`${dividerIds}${labelledBy ?? ''}`.trim() || undefined}
        aria-posinset={rendered.index + 1}
        aria-setsize={setSize}
        aria-busy={rendered.message.status === 'streaming' || undefined}
        data-message-id={rendered.message.id}
        tabIndex={-1}
        mod={{ highlighted }}
        onKeyDown={(event) => event.target === event.currentTarget && keyDown.current?.(event)}
        {...itemStyles}
      >
        <Rendered {...rendered} />
      </Box>
    </MessageListItemProvider>
  );
});

interface ItemsProps extends MessageListViewProps {
  highlighted: string | null;
  touch: boolean;
  announce: (text: string) => void;
  virtual: VirtualMessages;
}

/** The messages of `MessageList` with the dividers between them */
export function Items(props: ItemsProps) {
  const { messages, unreadFrom, getStyles, unstyled } = props;
  const { withDateDividers, withTimeDividers, timeDividerGap, locale, timeZone } = props;
  const [days] = useState(() => new Map<string, number>());
  const selected = useMemo(() => new Set(props.selectedIds), [props.selectedIds]);
  const timesKey = messages.map((message) => toDate(message.createdAt).getTime()).join(' ');
  const { dividers, dividerLabels } = useMemo(() => {
    const times = timesKey.split(' ').map(Number);
    const options = { withDateDividers, withTimeDividers, timeDividerGap, timeZone };
    const on = getDividers(times, options, days);
    const format = withTimeDividers ? formatDayTime : formatDay;
    return {
      dividers: on,
      dividerLabels: times.map(
        (time, index) => on[index] && format(time, { locale: locale ?? 'en', timeZone })
      ),
    };
  }, [timesKey, withDateDividers, withTimeDividers, timeDividerGap, timeZone, locale, days]);
  const listId = useId();
  const itemStylesKey = JSON.stringify(getStyles('item', { focusable: true }));
  const itemStyles = useMemo(() => JSON.parse(itemStylesKey), [itemStylesKey]);
  const afterDividers = messages.map(
    (message, index) => dividers[index] || message.id === unreadFrom
  );
  const lastOwn = messages
    .map((message) => isOwnMessage(message, props.currentUserId))
    .lastIndexOf(true);

  const renderRow = (index: number) => {
    const message = messages[index];
    const unread = message.id === unreadFrom;
    const dividerId = `${listId}-divider-${index}`;
    const unreadId = `${listId}-unread`;
    const afterDivider = afterDividers[index];
    const next = messages[index + 1];

    return (
      <>
        {dividers[index] && (
          <Divider
            label={dividerLabels[index]}
            labelPosition="center"
            // A feed holds only articles: the words are read with the message below instead
            aria-hidden
            id={dividerId}
            unstyled={unstyled}
            {...getStyles('divider')}
          />
        )}
        {unread && (
          <Divider
            label={props.labels.unreadLine}
            labelPosition="center"
            color="var(--mantine-primary-color-filled)"
            aria-hidden
            id={unreadId}
            unstyled={unstyled}
            {...getStyles('unread')}
          />
        )}
        <Item
          message={message}
          renderMessage={props.renderMessage}
          messageProps={props.messageProps}
          currentUserId={props.currentUserId}
          locale={props.locale}
          timeZone={props.timeZone}
          withTime={!withTimeDividers}
          index={index}
          previous={messages[index - 1]}
          next={next}
          afterDivider={afterDivider}
          own={isOwnMessage(message, props.currentUserId)}
          continued={isContinued(message, messages[index - 1], afterDivider)}
          lastInGroup={!next || !isContinued(next, message, afterDividers[index + 1])}
          lastOwn={index === lastOwn}
          selected={selected.has(message.id)}
          dividerIds={`${dividers[index] ? `${dividerId} ` : ''}${unread ? `${unreadId} ` : ''}`}
          highlighted={message.id === props.highlighted}
          // The feed pattern: the size is not known while older messages can still load
          setSize={props.hasOlder ? -1 : messages.length}
          announce={props.announce}
          touch={props.touch}
          itemStyles={itemStyles}
        />
      </>
    );
  };

  if (!props.virtual.enabled) {
    return messages.map((message, index) => (
      <React.Fragment key={message.id}>{renderRow(index)}</React.Fragment>
    ));
  }

  const { virtualizer, sizerRef } = props.virtual;

  return (
    <div ref={sizerRef} style={{ position: 'relative', height: virtualizer.getTotalSize() }}>
      {virtualizer.getVirtualItems().map((row) => (
        <div
          key={row.key}
          ref={virtualizer.measureElement}
          data-index={row.index}
          {...getStyles('virtualRow', {
            style: { transform: `translateY(${row.start - virtualizer.options.scrollMargin}px)` },
          })}
        >
          {renderRow(row.index)}
        </div>
      ))}
    </div>
  );
}
