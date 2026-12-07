import { Box, createVarsResolver, factory, getRadius, useProps, useStyles } from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import React from 'react';
import { readableFilled } from '../utils/colors';
import { isViewableFile } from '../utils/media';
import { classes } from './Message.classes';
import { MessageProvider } from './Message.context';
import type * as Types from './Message.types';
import type { MessageFactory, MessageProps } from './Message.types';
import { MessageAction } from './MessageAction';
import { MessageActions } from './MessageActions';
import * as BuiltIn from './MessageBuiltInActions';
import { MessageAnswerError } from './MessageAnswerError';
import { MessageAuthor } from './MessageAuthor';
import { MessageAvatar } from './MessageAvatar';
import { MessageBody } from './MessageBody';
import { MessageDefaultParts } from './MessageDefaultParts';
import { MessageDeleteConfirm } from './MessageDeleteConfirm';
import { MessageEdited } from './MessageEdited';
import { MessageLink } from './MessageLink';
import { MessageMeta } from './MessageMeta';
import { MessageParts } from './MessageParts';
import { MessageQuote } from './MessageQuote';
import { MessageStatus } from './MessageStatus';
import { MessageTime } from './MessageTime';
import {
  DEFAULT_QUICK_REACTIONS,
  MessageReactAction,
  MessageReactionPicker,
} from './MessageReactionPicker';
import { MessageReactions } from './MessageReactions';
import { MessageThread } from './MessageThread';
import { getMessageMods, getRootProps, useMessageState, useResolvedProps } from './use-message';

export type * from './Message.types';

const defaultProps = {
  quickReactions: DEFAULT_QUICK_REACTIONS,
  variant: 'bubble',
  avatarPosition: 'top',
  timeDisplay: 'always',
  actionsDisplay: 'auto',
  keepBubble: false,
  toolVariant: 'default',
  withCopyButton: true,
  withDeleteConfirm: true,
  withAddReactionButton: false,
  withStatus: true,
  withStatusIcons: false,
  locale: 'en',
  isViewable: isViewableFile,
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
        '--message-gutter-size': undefined,
      },
    };
  }
);

/** One message: an avatar, the author, the parts of the body and the time */
export const Message = factory<MessageFactory>((_props) => {
  const props = useResolvedProps(useProps('Message', defaultProps, _props));
  const { classNames, className, style, styles, unstyled, vars, attributes } = props;
  const { ref, variant, withAuthor, children, mod, ...others } = getRootProps(props);
  const { bottomSection } = props;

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
  const state = useMessageState(props, getStyles);
  const { context, article, who, region, pressProps } = state;
  const rootRef = useMergedRef(ref, state.outsideRef);

  return (
    <MessageProvider value={context}>
      <Box
        ref={rootRef}
        variant={variant}
        mod={[
          getMessageMods(context),
          { 'actions-display': props.actionsDisplay, 'long-press': state.longPress },
          mod,
        ]}
        {...article}
        {...getStyles('root')}
        {...pressProps}
        {...others}
      >
        {who}
        {children ?? <MessageDefaultParts />}
        {bottomSection !== undefined && bottomSection !== null && (
          <div {...getStyles('bottomSection')}>{bottomSection}</div>
        )}
        <MessageAnswerError />
        <MessageDeleteConfirm />
        {region}
      </Box>
    </MessageProvider>
  );
});

Message.displayName = 'mantine-chat/Message';
Message.classes = classes;
Message.varsResolver = varsResolver;
Message.Avatar = MessageAvatar;
Message.Author = MessageAuthor;
Message.Body = MessageBody;
Message.Meta = MessageMeta;
Message.Time = MessageTime;
Message.Edited = MessageEdited;
Message.Status = MessageStatus;
Message.Parts = MessageParts;
Message.Reactions = MessageReactions;
Message.ReactionPicker = MessageReactionPicker;
Message.Quote = MessageQuote;
Message.Link = MessageLink;
Message.Actions = MessageActions;
Message.Action = MessageAction;
Message.ReplyAction = BuiltIn.MessageReplyAction;
Message.ReactAction = MessageReactAction;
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
  export type ToolVariant = Types.MessageToolVariant;
  export type DeleteScope = Types.MessageDeleteScope;
  export type ActionsDisplay = Types.MessageActionsDisplay;
  export type TimeDisplay = Types.MessageTimeDisplay;
  export type ActionsPosition = Types.MessageActionsPosition;
  export type AvatarPosition = Types.MessageAvatarPosition;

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

  export namespace Edited {
    export type Props = Types.MessageEditedProps;
    export type Factory = Types.MessageEditedFactory;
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

  export namespace ReactionPicker {
    export type Props = Types.MessageReactionPickerProps;
  }

  export namespace Reactions {
    export type Props = Types.MessageReactionsProps;
    export type Factory = Types.MessageReactionsFactory;
  }
}
