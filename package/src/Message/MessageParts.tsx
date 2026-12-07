import { Loader } from '@mantine/core';
import React from 'react';
import { useMessageContext } from './Message.context';
import { MessageEditor } from './MessageEditor';
import { MessagePart } from './MessagePart';

/** The parts of the message in order: what `Message.Body` holds by default. The editor while the text is edited, "Message deleted" for a deleted message, and a loader while an answer has no parts yet */
export function MessageParts() {
  const ctx = useMessageContext();
  const { parts, status, deleted } = ctx.message;

  if (deleted) {
    return <span {...ctx.getStyles('deleted')}>{ctx.labels.deleted}</span>;
  }

  if (ctx.editing) {
    return <MessageEditor />;
  }

  return (
    <>
      {parts.map((part, index) => {
        const custom = ctx.renderPart?.(part, index);

        return (
          <React.Fragment key={index}>
            {custom === undefined ? <MessagePart part={part} /> : custom}
          </React.Fragment>
        );
      })}
      {status === 'streaming' && parts.length === 0 && (
        <Loader
          type="dots"
          size="sm"
          unstyled={ctx.unstyled}
          {...ctx.getStyles('loader')}
          role="status"
          aria-label={ctx.labels.streaming}
        />
      )}
    </>
  );
}

MessageParts.displayName = 'mantine-chat/MessageParts';
