import { Box, createVarsResolver, factory, getRadius, useProps, useStyles } from '@mantine/core';
import React from 'react';
import { readableFilled } from '../utils/colors';
import { isEmojiOnlyMessage } from '../utils/message';
import { classes } from './Message.classes';
import { type MessageContextValue, MessageProvider } from './Message.context';
import { defaultLabels } from './Message.labels';
import type * as Types from './Message.types';
import type { MessageFactory, MessageProps } from './Message.types';
import { MessageAction } from './MessageAction';
import { MessageActions } from './MessageActions';
import * as BuiltIn from './MessageBuiltInActions';
import { MessageAnswerError } from './MessageAnswerError';
import { MessageAuthor } from './MessageAuthor';
import { MessageAvatar } from './MessageAvatar';
import { MessageBody } from './MessageBody';
import { MessageDeleteConfirm } from './MessageDeleteConfirm';
import { useEditing } from './MessageEditor';
import { MessageMeta } from './MessageMeta';
import { MessageParts } from './MessageParts';
import { MessageQuote } from './MessageQuote';
import { MessageStatus } from './MessageStatus';
import { MessageTime } from './MessageTime';
import { MessageReactions } from './MessageReactions';
import { MessageThread } from './MessageThread';
import { useActionsMenu } from './use-actions-menu';
import { useMessageListItem } from '../MessageList/MessageList.context';
import { useMessageActions } from './use-message-actions';
import { useMessageFeedback } from './use-message-feedback';

export type * from './Message.types';

const defaultProps = {
  quickReactions: ['👍', '❤️', '😂', '😮', '😢', '🙏'],
  variant: 'bubble',
  withTime: true,
  withCopyButton: true,
  withDeleteConfirm: true,
  actionsDisplay: 'auto',
  locale: 'en',
} satisfies Partial<MessageProps>;

const varsResolver = createVarsResolver<MessageFactory>(
  (theme, { radius, color, autoContrast }) => {
    const colors = theme.variantColorResolver({
      color: readableFilled(color || theme.primaryColor, theme),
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

function getMessageMods(ctx: MessageContextValue) {
  const { message, editing } = ctx;

  return {
    own: ctx.own,
    continued: ctx.continued,
    'last-in-group': ctx.lastInGroup,
    selected: ctx.selected,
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

/** Props with the defaults that depend on the message and on the `MessageList` it is in */
function useResolvedProps<Props extends MessageProps>(props: Props) {
  const item = useMessageListItem();
  const own = props.own ?? item?.own ?? props.message.role === 'user';
  const shown = !props.continued && !(own && props.variant === 'bubble');

  return {
    ...props,
    own,
    currentUserId: props.currentUserId ?? item?.currentUserId,
    withAuthor: props.withAuthor ?? shown,
  };
}

/** One message: an avatar, the author, the parts of the body and the time */
export const Message = factory<MessageFactory>((_props) => {
  const props = useResolvedProps(useProps('Message', defaultProps, _props));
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
    own,
    continued,
    withAuthor,
    lastInGroup,
    selected,
    renderText,
    withAddReactionButton,
    renderPart,
    onRetry,
    onRegenerate,
    onQuoteClick,
    onOpenThread,
    onReply,
    onEdit,
    onDelete,
    onDeleteRequest,
    withDeleteConfirm,
    deleteScopes,
    deleteModalProps,
    canEdit,
    canDelete,
    renderMenu,
    actionsDisplay,
    actionsRef,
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
    withStatusIcons,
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
  const allLabels = { ...defaultLabels, ...labels };
  const feedback = useMessageFeedback({ ...props, labels: allLabels });
  const { article, who, region, ...spoken } = feedback;
  const editing = useEditing(feedback.focusItem);
  const actions = useMessageActions({ ...props, ...editing, ...spoken, labels: allLabels });
  const { pressProps, ...menu } = useActionsMenu({ ...props, ...editing });
  const context = {
    ...props,
    ...editing,
    ...spoken,
    ...actions,
    ...menu,
    getStyles,
    labels: allLabels,
  };

  return (
    <MessageProvider value={context}>
      <Box
        ref={ref}
        variant={variant}
        mod={[getMessageMods(context), { 'actions-display': actionsDisplay }, mod]}
        {...article}
        {...getStyles('root')}
        {...pressProps}
        {...others}
      >
        {who}
        {children ?? <DefaultParts withAuthor={withAuthor} />}
        <MessageAnswerError />
        <MessageDeleteConfirm />
        {region}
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
Message.Time = MessageTime;
Message.Status = MessageStatus;
Message.Parts = MessageParts;
Message.Reactions = MessageReactions;
Message.Quote = MessageQuote;
Message.Actions = MessageActions;
Message.Action = MessageAction;
Message.ReplyAction = BuiltIn.MessageReplyAction;
Message.ReactAction = BuiltIn.MessageReactAction;
Message.CopyAction = BuiltIn.MessageCopyAction;
Message.EditAction = BuiltIn.MessageEditAction;
Message.DeleteAction = BuiltIn.MessageDeleteAction;
Message.RegenerateAction = BuiltIn.MessageRegenerateAction;
Message.MoreAction = BuiltIn.MessageMoreAction;
Message.Thread = MessageThread;

export namespace Message {
  export type Props = Types.MessageProps;
  export type StylesNames = Types.MessageStylesNames;
  export type Factory = Types.MessageFactory;
  export type CssVariables = Types.MessageCssVariables;
  export type Labels = Types.MessageLabels;
  export type Variant = Types.MessageVariant;
  export type DeleteScope = Types.MessageDeleteScope;
  export type ActionsDisplay = Types.MessageActionsDisplay;
  export type ActionsHandle = Types.MessageActionsHandle;

  export namespace Actions {
    export type Props = Types.MessageActionsProps;
    export type Factory = Types.MessageActionsFactory;
  }

  export namespace Action {
    export type Props = Types.MessageActionProps;
    export type Factory = Types.MessageActionFactory;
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

  export namespace Time {
    export type Props = Types.MessageTimeProps;
    export type Factory = Types.MessageTimeFactory;
  }

  export namespace Status {
    export type Props = Types.MessageStatusProps;
    export type Factory = Types.MessageStatusFactory;
    export type Icons = Types.MessageStatusIcons;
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
