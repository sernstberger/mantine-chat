import { Box, createVarsResolver, factory, getRadius, useProps, useStyles } from '@mantine/core';
import React from 'react';
import { isEmojiOnlyMessage } from '../utils/message';
import { classes } from './Message.classes';
import { type MessageContextValue, MessageProvider } from './Message.context';
import { defaultLabels } from './Message.labels';
import type * as Types from './Message.types';
import type { MessageFactory, MessageProps } from './Message.types';
import { MessageActions } from './MessageActions';
import { MessageAnswerError } from './MessageAnswerError';
import { MessageAuthor } from './MessageAuthor';
import { MessageAvatar } from './MessageAvatar';
import { MessageBody } from './MessageBody';
import { useEditing } from './MessageEditor';
import { MessageMeta } from './MessageMeta';
import { MessageQuote } from './MessageQuote';
import { MessageReactions } from './MessageReactions';
import { MessageThread } from './MessageThread';

export type * from './Message.types';

const defaultProps = {
  quickReactions: ['👍', '❤️', '😂', '😮', '😢', '🙏'],
  variant: 'bubble',
  withTime: true,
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
        '--message-actions-space': undefined,
      },
    };
  }
);

function getMessageMods({ message, own, continued, editing }: MessageContextValue) {
  return {
    own,
    continued,
    editing,
    role: message.role,
    status: message.status,
    deleted: message.deleted,
    'emoji-only': !message.deleted && !editing && isEmojiOnlyMessage(message),
  };
}

function DefaultParts({ withAuthor }: { withAuthor: boolean }) {
  return (
    <>
      {withAuthor && <MessageAvatar />}
      {withAuthor && <MessageAuthor />}
      <MessageQuote />
      <MessageBody />
      <MessageActions />
      <MessageReactions />
      <MessageThread />
      <MessageMeta />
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
    onQuoteClick,
    onOpenThread,
    onReply,
    onEdit,
    onDelete,
    withCopyButton,
    onMediaClick,
    currentUserId,
    onReact,
    quickReactions,
    emojiData,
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
  const editing = useEditing();
  const context = { ...props, ...editing, own, getStyles, labels: { ...defaultLabels, ...labels } };

  return (
    <MessageProvider value={context}>
      <Box
        ref={ref}
        variant={variant}
        mod={[getMessageMods(context), mod]}
        {...getStyles('root')}
        {...others}
      >
        {children ?? <DefaultParts withAuthor={!continued && !(own && variant === 'bubble')} />}
        <MessageAnswerError />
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
Message.Reactions = MessageReactions;
Message.Quote = MessageQuote;
Message.Actions = MessageActions;
Message.Thread = MessageThread;

export namespace Message {
  export type Props = Types.MessageProps;
  export type StylesNames = Types.MessageStylesNames;
  export type Factory = Types.MessageFactory;
  export type CssVariables = Types.MessageCssVariables;
  export type Labels = Types.MessageLabels;
  export type Variant = Types.MessageVariant;

  export namespace Actions {
    export type Props = Types.MessageActionsProps;
    export type Factory = Types.MessageActionsFactory;
  }

  export namespace Avatar {
    export type Props = Types.MessageAvatarProps;
    export type Factory = Types.MessageAvatarFactory;
  }

  export namespace Author {
    export type Props = Types.MessageAuthorProps;
    export type Factory = Types.MessageAuthorFactory;
  }

  export namespace Body {
    export type Props = Types.MessageBodyProps;
    export type Factory = Types.MessageBodyFactory;
  }

  export namespace Meta {
    export type Props = Types.MessageMetaProps;
    export type Factory = Types.MessageMetaFactory;
  }

  export namespace Quote {
    export type Props = Types.MessageQuoteProps;
    export type Factory = Types.MessageQuoteFactory;
  }

  export namespace Thread {
    export type Props = Types.MessageThreadProps;
    export type Factory = Types.MessageThreadFactory;
  }

  export namespace Reactions {
    export type Props = Types.MessageReactionsProps;
    export type Factory = Types.MessageReactionsFactory;
  }
}
