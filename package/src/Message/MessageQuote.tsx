import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  UnstyledButton,
  useMantineTheme,
  useProps,
  VisuallyHidden,
} from '@mantine/core';
import React, { use } from 'react';
import { readableText } from '../utils/colors';
import { classes } from './Message.classes';
import { MessageBodyContext, useMessageContext } from './Message.context';

export interface MessageQuoteProps
  extends BoxProps, CompoundStylesApiProps<MessageQuoteFactory>, ElementProps<'div'> {
  /** Number of lines of the quoted text that show; the first line only by default @default 1 */
  lineClamp?: number;
}

export type MessageQuoteStylesNames = 'quote' | 'quoteAuthor' | 'quoteText' | 'quoteImage';

export type MessageQuoteFactory = Factory<{
  props: MessageQuoteProps;
  ref: HTMLDivElement;
  stylesNames: MessageQuoteStylesNames;
  compound: true;
}>;

/** The message that this one answers: its author and first line, or more lines with `lineClamp`. A button that scrolls to the quoted message, or calls `onQuoteClick` of the store, and `data-own` when the current user wrote the quoted message */
export const MessageQuote = factory<MessageQuoteFactory>((_props) => {
  const { classNames, className, style, styles, vars, lineClamp, ...others } = useProps(
    'MessageQuote',
    { lineClamp: 1 },
    _props
  );
  const ctx = useMessageContext();
  const inBody = use(MessageBodyContext);
  const theme = useMantineTheme();
  const { message, getStyles, unstyled, labels, ids } = ctx;
  const { replyTo } = message;

  if (!replyTo || message.deleted) {
    return null;
  }

  const text = replyTo.text.trim();
  const clamped = lineClamp > 1;
  const own = replyTo.author !== undefined && replyTo.author.id === ctx.currentUserId;
  const color = replyTo.author?.color;
  const onQuoteClick = ctx.getQuoteClick(replyTo.id);
  const partStyles = { classNames, styles };
  const root = {
    id: ids.quote,
    'data-own': own || undefined,
    'data-in-body': inBody || undefined,
    'data-line-clamp': clamped ? lineClamp : undefined,
    ...(onQuoteClick && {
      component: UnstyledButton,
      unstyled,
      onClick: () => onQuoteClick(message),
    }),
  };

  return (
    <Box
      {...root}
      {...getStyles('quote', {
        className,
        style: [
          clamped ? { '--message-quote-line-clamp': lineClamp } : undefined,
          { '--message-quote-color': readableText(color, theme) },
          style,
        ],
        ...partStyles,
      })}
      {...others}
    >
      <VisuallyHidden>{labels.inReplyTo}</VisuallyHidden>
      {replyTo.image && <img src={replyTo.image} alt="" {...getStyles('quoteImage', partStyles)} />}
      {replyTo.author && (
        <span {...getStyles('quoteAuthor', partStyles)}>{replyTo.author.name}</span>
      )}
      <bdi {...getStyles('quoteText', partStyles)}>{clamped ? text : text.split('\n')[0]}</bdi>
    </Box>
  );
});

MessageQuote.displayName = 'mantine-chat/MessageQuote';
MessageQuote.classes = classes;
