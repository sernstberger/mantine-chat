import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getRadius,
  MantineColor,
  MantineRadius,
  StylesApiProps,
  useProps,
  useStyles,
} from '@mantine/core';
import React from 'react';
import type { ChatMessage, ChatMessagePart } from '../types';
import classes from './Message.module.css';
import { MessageProvider } from './Message.context';
import { defaultLabels, type MessageLabels } from './Message.labels';
import {
  MessageAnswerActions,
  type MessageAnswerActionsFactory,
  type MessageAnswerActionsProps,
} from './MessageAnswerActions';
import { MessageAuthor, type MessageAuthorFactory, type MessageAuthorProps } from './MessageAuthor';
import { MessageAvatar, type MessageAvatarFactory, type MessageAvatarProps } from './MessageAvatar';
import { MessageBody, type MessageBodyFactory, type MessageBodyProps } from './MessageBody';
import { MessageMeta, type MessageMetaFactory, type MessageMetaProps } from './MessageMeta';

export type MessageStylesNames =
  | 'root'
  | 'avatar'
  | 'author'
  | 'body'
  | 'meta'
  | 'retry'
  | 'answerActions'
  | 'answerAction'
  | 'answerError'
  | 'text'
  | 'link'
  | 'markdown'
  | 'code'
  | 'codeBlock'
  | 'file'
  | 'fileSize'
  | 'imageLink'
  | 'image'
  | 'reasoning'
  | 'reasoningLabel'
  | 'reasoningText'
  | 'tool'
  | 'toolTitle'
  | 'toolState';

export type MessageVariant = 'bubble' | 'row';
export type {
  MessageLabels,
  MessageAvatarProps,
  MessageAvatarFactory,
  MessageAuthorProps,
  MessageAuthorFactory,
  MessageBodyProps,
  MessageBodyFactory,
  MessageMetaProps,
  MessageMetaFactory,
  MessageAnswerActionsProps,
  MessageAnswerActionsFactory,
};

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

  /** Renders a part yourself; return `undefined` to keep the default */
  renderPart?: (part: ChatMessagePart, index: number) => React.ReactNode;

  /** Called with the message when the user presses Retry, which shows after the status of a message with `status: 'error'`, and in the alert under an assistant answer that failed */
  onRetry?: (message: ChatMessage) => void;

  /** Called with the message when the user presses Regenerate, which shows under an assistant answer; pass it for the last answer only */
  onRegenerate?: (message: ChatMessage) => void;

  /** Shows a Copy button under an assistant answer that has text @default true */
  withCopyButton?: boolean;

  /** Key of `theme.colors` or any valid CSS color of own bubbles @default theme.primaryColor */
  color?: MantineColor;

  /** Adjusts the text color of own bubbles based on their background */
  autoContrast?: boolean;

  /** Key of `theme.radius` or any valid CSS value to set the `border-radius` of bubbles @default 'lg' */
  radius?: MantineRadius;

  /** Shows the time under the message. Without it the time is the `title` of the body and is still read by screen readers, and only a status shows: "Read 9:44 AM" @default true */
  withTime?: boolean;

  /** Locale for the time @default 'en' */
  locale?: string;

  /** IANA time zone for the time; the runtime's by default */
  timeZone?: string;

  /** Text, for translation */
  labels?: Partial<MessageLabels>;

  /** `Message.Avatar`, `Message.Author`, `Message.Body`, `Message.Meta` and `Message.AnswerActions` in your own order; all five by default (no avatar or author on own bubbles and `continued` messages) */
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
    AnswerActions: typeof MessageAnswerActions;
  };
}>;

const defaultProps = {
  variant: 'bubble',
  withTime: true,
  withCopyButton: true,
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

function DefaultParts({ withAuthor }: { withAuthor: boolean }) {
  return (
    <>
      {withAuthor && <MessageAvatar />}
      {withAuthor && <MessageAuthor />}
      <MessageBody />
      <MessageMeta />
      <MessageAnswerActions />
    </>
  );
}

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
    onRetry,
    onRegenerate,
    withCopyButton,
    color,
    autoContrast,
    radius,
    withTime,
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
        onRetry,
        onRegenerate,
        withCopyButton,
        labels: { ...defaultLabels, ...labels },
        withTime,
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
        {children ?? <DefaultParts withAuthor={withAuthor} />}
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
Message.AnswerActions = MessageAnswerActions;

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

  export namespace AnswerActions {
    export type Props = MessageAnswerActionsProps;
    export type Factory = MessageAnswerActionsFactory;
  }
}
