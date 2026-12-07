import { Box, Divider } from '@mantine/core';
import { useId } from '@mantine/hooks';
import React, { memo, useMemo, useRef, useState } from 'react';
import type { ChatMessage } from '../types';
import { formatDay, formatDayTime } from '../utils/format';
import { getDividers } from './get-dividers';
import type { MessageListItemContext, MessageListProps } from './MessageList';
import { MessageListItemProvider } from './MessageList.context';
import type { MessageListViewProps } from './MessageListView';

interface RenderedProps extends MessageListItemContext {
  message: ChatMessage;
  renderMessage: MessageListProps['renderMessage'];
}

const Rendered = memo(function Rendered({ message, renderMessage, ...context }: RenderedProps) {
  return renderMessage(message, context);
});

interface ItemProps extends RenderedProps, Pick<MessageListViewProps, 'getStyles'> {
  /** `id` of the dividers above the message, which are read before it */
  dividerIds: string;
  highlighted: boolean;
  setSize: number;
  announce: (text: string) => void;
}

/** One message of the feed: an article named by the dividers above it and the message in it, which takes focus as a whole */
function Item(props: ItemProps) {
  const { dividerIds, highlighted, setSize, announce, getStyles, ...rendered } = props;
  const [labelledBy, setLabelledBy] = useState<string>();
  const ref = useRef<HTMLDivElement>(null);
  const value = useMemo(
    () => ({ setLabelledBy, announce, focus: () => ref.current!.focus() }),
    [announce]
  );

  return (
    <MessageListItemProvider value={value}>
      <Box
        ref={ref}
        role="article"
        aria-labelledby={`${dividerIds}${labelledBy ?? ''}`.trim() || undefined}
        aria-posinset={rendered.index + 1}
        aria-setsize={setSize}
        data-message-id={rendered.message.id}
        tabIndex={-1}
        mod={{ highlighted }}
        {...getStyles('item', { focusable: true })}
      >
        <Rendered {...rendered} />
      </Box>
    </MessageListItemProvider>
  );
}

interface ItemsProps extends MessageListViewProps {
  highlighted: string | null;
  announce: (text: string) => void;
}

/** The messages of `MessageList` with the dividers between them */
export function Items(props: ItemsProps) {
  const { messages, unreadFrom, withTimeDividers, getStyles, unstyled } = props;
  const dividers = getDividers(messages, props);
  const formatDivider = withTimeDividers ? formatDayTime : formatDay;
  const listId = useId();

  return messages.map((message, index) => {
    const unread = message.id === unreadFrom;
    const dividerId = `${listId}-divider-${index}`;
    const unreadId = `${listId}-unread`;

    return (
      <React.Fragment key={message.id}>
        {dividers[index] && (
          <Divider
            label={formatDivider(message.createdAt, props)}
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
          index={index}
          previous={messages[index - 1]}
          next={messages[index + 1]}
          afterDivider={dividers[index] || unread}
          dividerIds={`${dividers[index] ? `${dividerId} ` : ''}${unread ? `${unreadId} ` : ''}`}
          highlighted={message.id === props.highlighted}
          // The feed pattern: the size is not known while older messages can still load
          setSize={props.hasOlder ? -1 : messages.length}
          announce={props.announce}
          getStyles={getStyles}
        />
      </React.Fragment>
    );
  });
}
