import { factory, Factory, Loader, useProps, VisuallyHidden } from '@mantine/core';
import React from 'react';
import { PartsContext, useMessageContext } from './Message.context';
import type { MessageToolVariant } from './Message.types';
import { MessageEditor } from './MessageEditor';
import { MessagePart } from './MessagePart';

export interface MessagePartsProps {
  /** Renders the words of a text part between its links, for example to mark @mentions; not used for markdown */
  renderText?: (text: string) => React.ReactNode;

  /** `'default'` shows a tool step in a box with its state in words; `'plain'` shows it as a line with the icon of its state, and the words stay for screen readers @default 'default' */
  toolVariant?: MessageToolVariant;
}

export type MessagePartsFactory = Factory<{
  props: MessagePartsProps;
  compound: true;
}>;

/** The parts of the message in order: what `Message.Body` holds by default. The editor while the text is edited, "Message deleted" for a deleted message, and a loader while an answer has no parts or text yet */
export const MessageParts = factory<MessagePartsFactory>((_props) => {
  const props = useProps('MessageParts', null, _props);
  const ctx = useMessageContext();
  const { parts, status, deleted } = ctx.message;
  const { renderPart, message } = ctx;

  if (deleted) {
    return <span {...ctx.getStyles('deleted')}>{ctx.labels.deleted}</span>;
  }

  if (ctx.editing) {
    return <MessageEditor />;
  }

  return (
    <PartsContext value={props}>
      {parts.map((part, index) => {
        const custom = renderPart?.({ part, index, message });

        return (
          <React.Fragment key={index}>
            {custom === undefined ? <MessagePart part={part} /> : custom}
          </React.Fragment>
        );
      })}
      {status === 'streaming' && parts.every((part) => part.type === 'text' && !part.text) && (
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
    </PartsContext>
  );
});

MessageParts.displayName = 'mantine-chat/MessageParts';
