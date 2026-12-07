import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  Loader,
  useProps,
} from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { formatTime } from '../utils/format';
import { MessageEditor } from './MessageEditor';
import { MessagePart } from './MessagePart';

export interface MessageBodyProps
  extends BoxProps, CompoundStylesApiProps<MessageBodyFactory>, ElementProps<'div'> {}

export type MessageBodyFactory = Factory<{
  props: MessageBodyProps;
  ref: HTMLDivElement;
  stylesNames: 'body';
  compound: true;
}>;

/** The parts of the message in order, or its children; the editor while the text is edited, and "Message deleted" for a deleted message */
export const MessageBody = factory<MessageBodyFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageBody',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { parts, status, createdAt } = ctx.message;

  const content = () => {
    if (ctx.message.deleted) {
      return <span {...ctx.getStyles('deleted')}>{ctx.labels.deleted}</span>;
    }

    if (ctx.editing) {
      return <MessageEditor />;
    }

    return parts.map((part, index) => {
      const custom = ctx.renderPart?.(part, index);
      return (
        <React.Fragment key={index}>
          {custom === undefined ? <MessagePart part={part} /> : custom}
        </React.Fragment>
      );
    });
  };

  return (
    <Box
      id={ctx.ids.body}
      title={ctx.withTime ? undefined : formatTime(createdAt, ctx) || undefined}
      {...ctx.getStyles('body', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? content()}
      {children === undefined && status === 'streaming' && parts.length === 0 && (
        <Loader
          type="dots"
          size="sm"
          unstyled={ctx.unstyled}
          role="status"
          aria-label={ctx.labels.streaming}
        />
      )}
    </Box>
  );
});

MessageBody.displayName = 'MessageBody';
MessageBody.classes = classes;
