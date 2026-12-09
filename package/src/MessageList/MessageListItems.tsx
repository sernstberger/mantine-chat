import { Box, Divider } from '@mantine/core';
import { useId } from '@mantine/hooks';
import React, { memo, useMemo, useRef, useState } from 'react';
import { Message } from '../Message/Message';
import type { ChatMessage } from '../types';
import { formatDay, formatDayTime, toDate } from '../utils/format';
import { getDividers, isContinued, isOwnMessage } from './get-dividers';
import type { MessageListItem } from './MessageList';
import { MessageListItemProvider } from './MessageList.context';
import type { MessageListViewProps } from './MessageListView';
import {
  toggleSelected,
  type MessageListBehavior,
  type MessageListStore,
} from './use-message-list';
import type { VirtualMessages } from './use-virtual-messages';

interface RenderedProps extends MessageListItem, Pick<MessageListViewProps, 'renderMessage'> {
  /** Time lines above the bursts tell the time: the messages do not repeat it */
  withTime: boolean;
}

const Rendered = memo(function Rendered({ renderMessage, withTime: _, ...item }: RenderedProps) {
  return renderMessage!(item);
});

/** The message gets its place from the list: it does not render again when only its index changes, as when older messages load */
const DefaultMessage = memo(function DefaultMessage(props: {
  message: ChatMessage;
  withTime: boolean;
}) {
  return (
    <Message message={props.message} {...(!props.withTime && { timeDisplay: 'never' as const })} />
  );
});

interface ItemProps extends RenderedProps {
  behavior: MessageListBehavior;
  store: MessageListStore;
  locale?: string;
  timeZone?: string;

  /** `getStyles('item')`, the same object while the styles do not change, so the item stays memoized */
  itemStyles: ReturnType<MessageListViewProps['getStyles']>;

  /** `id` of the dividers above the message, which are read before it */
  dividerIds: string;
  highlighted: boolean;
  setSize: number;

  /** A press picks or drops the message: some message is picked, with `withSelection` */
  selecting: boolean;
  announce: (text: string) => void;
  touch: boolean;

  /** The message it quotes is in the list: its quote scrolls there */
  quoteFound: boolean;
}

/** One message of the feed: an article named by the dividers above it and the message in it, which takes focus as a whole */
const Item = memo(function Item(props: ItemProps) {
  const { dividerIds, highlighted, setSize, announce, touch, itemStyles, quoteFound, ...rest } =
    props;
  const { behavior, store, locale, timeZone, selecting, ...rendered } = rest;
  const [labelledBy, setLabelledBy] = useState<string>();
  const ref = useRef<HTMLDivElement>(null);
  const keyDown = useRef<React.KeyboardEventHandler<HTMLElement>>(undefined);
  const { continued, lastInGroup, selected, last } = rendered;
  const value = useMemo(
    () => ({
      setLabelledBy,
      setKeyDown: (handler?: React.KeyboardEventHandler<HTMLElement>) => {
        keyDown.current = handler;
      },
      announce,
      focus: () => ref.current!.focus(),
      behavior,
      continued,
      lastInGroup,
      selected,
      last,
      locale,
      timeZone,
      touch,
      quoteFound,
    }),
    [
      announce,
      behavior,
      continued,
      lastInGroup,
      selected,
      last,
      locale,
      timeZone,
      touch,
      quoteFound,
    ]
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
        onClick={selecting ? () => toggleSelected(store, rendered.message.id) : undefined}
        {...itemStyles}
      >
        {rendered.renderMessage ? (
          <Rendered {...rendered} />
        ) : (
          <DefaultMessage message={rendered.message} withTime={rendered.withTime} />
        )}
      </Box>
    </MessageListItemProvider>
  );
});

interface ItemsProps extends MessageListViewProps {
  highlighted: string | null;
  touch: boolean;

  /** Says a text in the polite live region of the list */
  say: (text: string) => void;
  virtual: VirtualMessages;
}

/** The messages of `MessageList` with the dividers between them */
export function Items(props: ItemsProps) {
  const { store, unreadFrom, getStyles, unstyled, timeDividerGap, locale, timeZone } = props;
  const { messages, behavior, currentUserId } = store;
  const withDateDividers = props.dividers !== 'none';
  const withTimeDividers = props.dividers === 'time';
  const [days] = useState(() => new Map<string, number>());
  const selected = useMemo(() => new Set(store.selectedIds), [store.selectedIds]);
  const selecting = Boolean(store.options.withSelection) && selected.size > 0;
  const timesKey = messages.map((message) => toDate(message.createdAt).getTime()).join(' ');
  const { dividers, dividerLabels } = useMemo(() => {
    const times = timesKey.split(' ').map(Number);
    const options = { withDateDividers, withTimeDividers, timeDividerGap, timeZone };
    const on = getDividers(times, options, days);
    const format = withTimeDividers ? formatDayTime : formatDay;
    return {
      dividers: on,
      dividerLabels: times.map((time, index) => on[index] && format(time, { locale, timeZone })),
    };
  }, [timesKey, withDateDividers, withTimeDividers, timeDividerGap, timeZone, locale, days]);
  const listId = useId();
  const itemStylesKey = JSON.stringify(getStyles('item', { focusable: true }));
  const itemStyles = useMemo(() => JSON.parse(itemStylesKey), [itemStylesKey]);
  const afterDividers = messages.map(
    (message, index) => dividers[index] || message.id === unreadFrom
  );
  const lastOwn = messages.map((message) => isOwnMessage(message, currentUserId)).lastIndexOf(true);
  const ids = useMemo(() => new Set(messages.map((message) => message.id)), [messages]);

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
          behavior={behavior}
          store={store}
          locale={locale}
          timeZone={timeZone}
          withTime={!withTimeDividers}
          index={index}
          afterDivider={afterDivider}
          own={isOwnMessage(message, currentUserId)}
          continued={isContinued(message, messages[index - 1], afterDivider)}
          lastInGroup={!next || !isContinued(next, message, afterDividers[index + 1])}
          last={!next}
          lastOwn={index === lastOwn}
          selected={selected.has(message.id)}
          mentioned={Boolean(behavior.isMentioned?.(message, currentUserId))}
          selecting={selecting}
          dividerIds={`${dividers[index] ? `${dividerId} ` : ''}${unread ? `${unreadId} ` : ''}`}
          highlighted={message.id === props.highlighted}
          // The feed pattern: the size is not known while older messages can still load
          setSize={store.options.hasOlder ? -1 : messages.length}
          announce={props.say}
          touch={props.touch}
          itemStyles={itemStyles}
          quoteFound={!!message.replyTo && ids.has(message.replyTo.id)}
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
