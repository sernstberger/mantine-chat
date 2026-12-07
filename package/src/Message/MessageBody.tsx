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
import classes from './Message.module.css';
import { useMessageContext } from './Message.context';
import { formatTime } from '../utils/format';
import { MessagePart } from './MessagePart';

export interface MessageBodyProps
  extends BoxProps, CompoundStylesApiProps<MessageBodyFactory>, ElementProps<'div'> {}

export type MessageBodyFactory = Factory<{
  props: MessageBodyProps;
  ref: HTMLDivElement;
  stylesNames: 'body';
  compound: true;
}>;

/** The parts of the message in order, or its children */
export const MessageBody = factory<MessageBodyFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageBody',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { parts, status, createdAt } = ctx.message;

  return (
    <Box
      title={ctx.withTime ? undefined : formatTime(createdAt, ctx) || undefined}
      {...ctx.getStyles('body', { className, style, classNames, styles })}
      {...others}
    >
      {children ??
        parts.map((part, index) => {
          const custom = ctx.renderPart?.(part, index);
          return (
            <React.Fragment key={index}>
              {custom === undefined ? <MessagePart part={part} /> : custom}
            </React.Fragment>
          );
        })}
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
