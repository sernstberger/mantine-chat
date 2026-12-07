import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  UnstyledButton,
  useProps,
  VisuallyHidden,
} from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';

export interface MessageQuoteProps
  extends BoxProps, CompoundStylesApiProps<MessageQuoteFactory>, ElementProps<'div'> {}

export type MessageQuoteFactory = Factory<{
  props: MessageQuoteProps;
  ref: HTMLDivElement;
  stylesNames: 'quote';
  compound: true;
}>;

/** The message that this one answers: its author and first line. A button when `onQuoteClick` is set */
export const MessageQuote = factory<MessageQuoteFactory>((_props) => {
  const { classNames, className, style, styles, vars, ...others } = useProps(
    'MessageQuote',
    null,
    _props
  );
  const { message, getStyles, unstyled, labels, onQuoteClick, ids } = useMessageContext();
  const { replyTo } = message;

  if (!replyTo || message.deleted) {
    return null;
  }

  const [firstLine] = replyTo.text.trim().split('\n');
  const root = {
    id: ids.quote,
    ...(onQuoteClick && {
      component: UnstyledButton,
      unstyled,
      onClick: () => onQuoteClick(replyTo.id),
    }),
  };

  return (
    <Box {...root} {...getStyles('quote', { className, style, classNames, styles })} {...others}>
      <VisuallyHidden>{labels.inReplyTo}</VisuallyHidden>
      {replyTo.image && <img src={replyTo.image} alt="" {...getStyles('quoteImage')} />}
      {replyTo.author && <span {...getStyles('quoteAuthor')}>{replyTo.author.name}</span>}
      <bdi {...getStyles('quoteText')}>{firstLine}</bdi>
    </Box>
  );
});

MessageQuote.displayName = 'mantine-chat/MessageQuote';
MessageQuote.classes = classes;
