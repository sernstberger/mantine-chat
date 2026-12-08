import { factory, Factory, Loader, useProps, VisuallyHidden } from '@mantine/core';
import React from 'react';
import type { ChatMessagePart } from '../types';
import { useMessageContext } from './Message.context';
import { MessageEditor } from './MessageEditor';
import { MessagePart } from './MessagePart';

export interface MessagePartsProps {
  /** Renders a part yourself, for example your own `data-*` parts; return `undefined` to keep the default. `renderPart` of `Message` by default */
  renderPart?: (part: ChatMessagePart, index: number) => React.ReactNode;
}

export type MessagePartsFactory = Factory<{
  props: MessagePartsProps;
  compound: true;
}>;

/** The parts of the message in order: what `Message.Body` holds by default. The editor while the text is edited, "Message deleted" for a deleted message, and a loader while an answer has no parts yet */
export const MessageParts = factory<MessagePartsFactory>((_props) => {
  const props = useProps('MessageParts', null, _props);
  const ctx = useMessageContext();
  const { parts, status, deleted } = ctx.message;
  const renderPart = props.renderPart ?? ctx.renderPart;

  if (deleted) {
    return <span {...ctx.getStyles('deleted')}>{ctx.labels.deleted}</span>;
  }

  if (ctx.editing) {
    return <MessageEditor />;
  }

  return (
    <>
      {parts.map((part, index) => {
        const custom = renderPart?.(part, index);

        return (
          <React.Fragment key={index}>
            {custom === undefined ? <MessagePart part={part} /> : custom}
          </React.Fragment>
        );
      })}
      {status === 'streaming' && parts.length === 0 && (
        <>
          <Loader
            type="dots"
            size="sm"
            unstyled={ctx.unstyled}
            {...ctx.getStyles('loader')}
            aria-hidden
          />
          <VisuallyHidden role="status">{ctx.labels.streaming}</VisuallyHidden>
        </>
      )}
    </>
  );
});

MessageParts.displayName = 'mantine-chat/MessageParts';
