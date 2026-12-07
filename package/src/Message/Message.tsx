import {
  Avatar,
  AvatarProps,
  Box,
  BoxProps,
  CompoundStylesApiProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getRadius,
  Loader,
  MantineColor,
  MantineRadius,
  StylesApiProps,
  useProps,
  useStyles,
} from '@mantine/core';
import React from 'react';
import type { ChatMessage, ChatMessagePart, ChatMessageStatus } from '../types';
import { formatTime, toDate } from '../utils/format';
import classes from './Message.module.css';
import { MessageProvider, useMessageContext } from './Message.context';
import { MessagePart } from './MessagePart';

export type MessageStylesNames =
  | 'root'
  | 'avatar'
  | 'author'
  | 'body'
  | 'meta'
  | 'text'
  | 'file'
  | 'fileSize'
  | 'reasoning'
  | 'reasoningLabel'
  | 'reasoningText'
  | 'tool'
  | 'toolTitle'
  | 'toolState';

export type MessageVariant = 'bubble' | 'row';

export interface MessageLabels {
  /** Summary of a reasoning part */
  reasoning: string;

  /** Summary of a reasoning part while it is written */
  reasoningStreaming: string;

  /** States of a tool step */
  toolRunning: string;
  toolDone: string;
  toolError: string;

  /** Accessible label of the loader shown while an answer has no parts yet */
  streaming: string;

  /** Statuses shown after the time; `sent` and `streaming` show nothing */
  sending: string;
  read: string;
  error: string;
  cancelled: string;
}

const defaultLabels: MessageLabels = {
  reasoning: 'Reasoning',
  reasoningStreaming: 'Thinking',
  toolRunning: 'Running',
  toolDone: 'Done',
  toolError: 'Failed',
  streaming: 'Writing',
  sending: 'Sending',
  read: 'Read',
  error: 'Not sent',
  cancelled: 'Stopped',
};

export interface MessageAvatarProps
  extends
    Omit<AvatarProps, 'classNames' | 'styles' | 'vars' | 'variant'>,
    CompoundStylesApiProps<MessageAvatarFactory>,
    ElementProps<'div', 'color'> {}

export type MessageAvatarFactory = Factory<{
  props: MessageAvatarProps;
  ref: HTMLDivElement;
  stylesNames: 'avatar';
  compound: true;
}>;

/** Avatar of the author: the image, or initials of the name */
export const MessageAvatar = factory<MessageAvatarFactory>((_props) => {
  const { classNames, className, style, styles, vars, ...others } = useProps(
    'MessageAvatar',
    null,
    _props
  );
  const ctx = useMessageContext();
  const author = ctx.message.author;

  return (
    <Avatar
      src={author?.avatar}
      name={author?.name}
      alt={author?.name}
      size="var(--message-avatar-size)"
      unstyled={ctx.unstyled}
      {...ctx.getStyles('avatar', { className, style, classNames, styles })}
      {...others}
    />
  );
});

MessageAvatar.displayName = 'MessageAvatar';
MessageAvatar.classes = classes;

export interface MessageAuthorProps
  extends BoxProps, CompoundStylesApiProps<MessageAuthorFactory>, ElementProps<'div'> {}

export type MessageAuthorFactory = Factory<{
  props: MessageAuthorProps;
  ref: HTMLDivElement;
  stylesNames: 'author';
  compound: true;
}>;

/** Name of the author, or its children */
export const MessageAuthor = factory<MessageAuthorFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageAuthor',
    null,
    _props
  );
  const ctx = useMessageContext();

  return (
    <Box {...ctx.getStyles('author', { className, style, classNames, styles })} {...others}>
      {children ?? ctx.message.author?.name}
    </Box>
  );
});

MessageAuthor.displayName = 'MessageAuthor';
MessageAuthor.classes = classes;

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
  const { parts, status } = ctx.message;

  return (
    <Box {...ctx.getStyles('body', { className, style, classNames, styles })} {...others}>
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

export interface MessageMetaProps
  extends BoxProps, CompoundStylesApiProps<MessageMetaFactory>, ElementProps<'div'> {}

export type MessageMetaFactory = Factory<{
  props: MessageMetaProps;
  ref: HTMLDivElement;
  stylesNames: 'meta';
  compound: true;
}>;

const STATUS_LABELS: Partial<Record<ChatMessageStatus, keyof MessageLabels>> = {
  sending: 'sending',
  read: 'read',
  error: 'error',
  cancelled: 'cancelled',
};

/** Time of the message and its status in words, or its children */
export const MessageMeta = factory<MessageMetaFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageMeta',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { createdAt, status } = ctx.message;
  const statusLabel = status && STATUS_LABELS[status];
  const time = formatTime(createdAt, ctx);

  return (
    <Box {...ctx.getStyles('meta', { className, style, classNames, styles })} {...others}>
      {children ?? (
        <>
          {time && <time dateTime={toDate(createdAt).toISOString()}>{time}</time>}
          {statusLabel && <span data-status={status}>{ctx.labels[statusLabel]}</span>}
        </>
      )}
    </Box>
  );
});

MessageMeta.displayName = 'MessageMeta';
MessageMeta.classes = classes;

export interface MessageProps
  extends BoxProps, StylesApiProps<MessageFactory>, ElementProps<'div'> {
  /** The message to show */
  message: ChatMessage;

  /** `'bubble'` puts own messages on the right in a filled bubble, `'row'` shows every message as a full-width row @default 'bubble' */
  variant?: MessageVariant;

  /** The current user wrote the message; `message.role === 'user'` by default */
  own?: boolean;

  /** Follows a message by the same author: no avatar or author by default, and the body lines up with the message above */
  continued?: boolean;

  /** Renders a part yourself, for example text as markdown; return `undefined` to keep the default */
  renderPart?: (part: ChatMessagePart, index: number) => React.ReactNode;

  /** Key of `theme.colors` or any valid CSS color of own bubbles @default theme.primaryColor */
  color?: MantineColor;

  /** Adjusts the text color of own bubbles based on their background */
  autoContrast?: boolean;

  /** Key of `theme.radius` or any valid CSS value to set the `border-radius` of bubbles @default 'lg' */
  radius?: MantineRadius;

  /** Locale for the time @default 'en' */
  locale?: string;

  /** IANA time zone for the time; the runtime's by default */
  timeZone?: string;

  /** Text, for translation */
  labels?: Partial<MessageLabels>;

  /** `Message.Avatar`, `Message.Author`, `Message.Body` and `Message.Meta` in your own order; all four by default (no avatar or author on own bubbles and `continued` messages) */
  children?: React.ReactNode;
}

export type MessageCssVariables = {
  root: '--message-radius' | '--message-own-bg' | '--message-own-color';
};

export type MessageFactory = Factory<{
  props: MessageProps;
  ref: HTMLDivElement;
  stylesNames: MessageStylesNames;
  vars: MessageCssVariables;
  variant: MessageVariant;
  staticComponents: {
    Avatar: typeof MessageAvatar;
    Author: typeof MessageAuthor;
    Body: typeof MessageBody;
    Meta: typeof MessageMeta;
  };
}>;

const defaultProps = {
  variant: 'bubble',
  locale: 'en',
} satisfies Partial<MessageProps>;

const varsResolver = createVarsResolver<MessageFactory>(
  (theme, { radius, color, autoContrast }) => {
    const colors = theme.variantColorResolver({
      color: color || theme.primaryColor,
      theme,
      variant: 'filled',
      autoContrast,
    });

    return {
      root: {
        '--message-radius': radius === undefined ? undefined : getRadius(radius),
        '--message-own-bg': color ? colors.background : undefined,
        '--message-own-color': color || autoContrast !== undefined ? colors.color : undefined,
      },
    };
  }
);

/** One message: an avatar, the author, the parts of the body and the time */
export const Message = factory<MessageFactory>((_props) => {
  const props = useProps('Message', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    ref,
    message,
    variant,
    own = message.role === 'user',
    continued,
    renderPart,
    color,
    autoContrast,
    radius,
    locale,
    timeZone,
    labels,
    children,
    mod,
    ...others
  } = props;

  const getStyles = useStyles<MessageFactory>({
    name: 'Message',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    attributes,
    varsResolver,
  });
  const withAuthor = !continued && !(own && variant === 'bubble');

  return (
    <MessageProvider
      value={{
        getStyles,
        unstyled,
        message,
        renderPart,
        labels: { ...defaultLabels, ...labels },
        locale,
        timeZone,
      }}
    >
      <Box
        ref={ref}
        variant={variant}
        mod={[{ own, continued, role: message.role, status: message.status }, mod]}
        {...getStyles('root')}
        {...others}
      >
        {children ?? (
          <>
            {withAuthor && <MessageAvatar />}
            {withAuthor && <MessageAuthor />}
            <MessageBody />
            <MessageMeta />
          </>
        )}
      </Box>
    </MessageProvider>
  );
});

Message.displayName = 'Message';
Message.classes = classes;
Message.varsResolver = varsResolver;
Message.Avatar = MessageAvatar;
Message.Author = MessageAuthor;
Message.Body = MessageBody;
Message.Meta = MessageMeta;

export namespace Message {
  export type Props = MessageProps;
  export type StylesNames = MessageStylesNames;
  export type Factory = MessageFactory;
  export type CssVariables = MessageCssVariables;
  export type Labels = MessageLabels;
  export type Variant = MessageVariant;

  export namespace Avatar {
    export type Props = MessageAvatarProps;
    export type Factory = MessageAvatarFactory;
  }

  export namespace Author {
    export type Props = MessageAuthorProps;
    export type Factory = MessageAuthorFactory;
  }

  export namespace Body {
    export type Props = MessageBodyProps;
    export type Factory = MessageBodyFactory;
  }

  export namespace Meta {
    export type Props = MessageMetaProps;
    export type Factory = MessageMetaFactory;
  }
}
