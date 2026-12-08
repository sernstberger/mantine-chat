import type {
  BoxProps,
  ElementProps,
  Factory,
  MantineColor,
  MantineRadius,
  StylesApiProps,
} from '@mantine/core';
import type React from 'react';
import type { MessageDeleteScope, MessageListStore } from '../MessageList/use-message-list';
import type { ChatMessage, ChatMessagePart } from '../types';
import type { MessageLabels } from './Message.labels';
import type {
  MessageAction,
  MessageActionFactory,
  MessageActionProps,
  MessageActionsDisplay,
  MessageActionStylesNames,
} from './MessageAction';
import type { MessageActions, MessageActionsFactory, MessageActionsProps } from './MessageActions';
import type * as BuiltIn from './MessageBuiltInActions';
import type {
  MessageBuiltInActionFactory,
  MessageBuiltInActionProps,
  MessageDeleteActionProps,
  MessageMoreActionProps,
  MessageRegenerateActionProps,
} from './MessageBuiltInActions';
import type { MessageReactAction } from './MessageReactAction';
import type {
  MessageReactActionFactory,
  MessageReactActionProps,
  MessageReactionPicker,
  MessageReactionPickerFactory,
  MessageReactionPickerProps,
  MessageReactionPickerStylesNames,
} from './MessageReactionPicker';
import type { MessageAuthor, MessageAuthorFactory, MessageAuthorProps } from './MessageAuthor';
import type { MessageAvatar, MessageAvatarFactory, MessageAvatarProps } from './MessageAvatar';
import type { MessageBody, MessageBodyFactory, MessageBodyProps } from './MessageBody';
import type { MessageEdited, MessageEditedFactory, MessageEditedProps } from './MessageEdited';
import type { MessageLink, MessageLinkFactory, MessageLinkProps } from './MessageLink';
import type { MessageMeta, MessageMetaFactory, MessageMetaProps } from './MessageMeta';
import type { MessageParts, MessagePartsFactory, MessagePartsProps } from './MessageParts';
import type {
  MessageStatus,
  MessageStatusFactory,
  MessageStatusIcons,
  MessageStatusProps,
  MessageStatusStylesNames,
} from './MessageStatus';
import type { MessageTime, MessageTimeFactory, MessageTimeProps } from './MessageTime';
import type {
  MessageQuote,
  MessageQuoteFactory,
  MessageQuoteProps,
  MessageQuoteStylesNames,
} from './MessageQuote';
import type {
  MessageReactions,
  MessageReactionsFactory,
  MessageReactionsProps,
  MessageReactionsStylesNames,
} from './MessageReactions';
import type {
  MessageThread,
  MessageThreadFactory,
  MessageThreadProps,
  MessageThreadStylesNames,
} from './MessageThread';

export type MessageStylesNames =
  | 'root'
  | 'avatar'
  | 'author'
  | 'body'
  | 'meta'
  | 'time'
  | 'status'
  | 'state'
  | 'statusIcon'
  | 'retry'
  | 'answerError'
  | 'deleted'
  | 'loader'
  | 'edited'
  | 'bottomSection'
  | 'actions'
  | 'action'
  | 'actionItem'
  | 'editor'
  | 'editorInput'
  | 'editorButtons'
  | 'deleteButtons'
  | 'quote'
  | 'quoteAuthor'
  | 'quoteText'
  | 'quoteImage'
  | 'thread'
  | 'threadAvatars'
  | 'threadCount'
  | 'threadTime'
  | 'threadUnread'
  | 'reactions'
  | 'reaction'
  | 'reactionCount'
  | 'reactionAdd'
  | 'react'
  | 'quickReactions'
  | 'quickReaction'
  | 'text'
  | 'link'
  | 'markdown'
  | 'code'
  | 'codeBlock'
  | 'file'
  | 'fileSize'
  | 'fileWrapper'
  | 'fileDownload'
  | 'imageLink'
  | 'image'
  | 'audio'
  | 'videoWrapper'
  | 'video'
  | 'videoOpen'
  | 'reasoning'
  | 'reasoningLabel'
  | 'reasoningText'
  | 'tool'
  | 'toolTitle'
  | 'toolState'
  | 'toolDetails'
  | 'toolResult'
  | 'toolResultLabel';

export type MessageVariant = 'bubble' | 'row';

/** When the time of a message shows */
export type MessageTimeDisplay = 'always' | 'hover' | 'click' | 'never';

/** Where the action bar is */
export type MessageActionsPosition = 'side' | 'bottom' | 'floating';

/** Where the avatar is */
export type MessageAvatarPosition = 'top' | 'bottom';

/** How a tool step looks: in a box with its state in words, or as a plain line */
export type MessageToolVariant = 'default' | 'plain';

export type { MessageDeleteScope };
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
  MessageTimeProps,
  MessageTimeFactory,
  MessagePartsProps,
  MessagePartsFactory,
  MessageEditedProps,
  MessageEditedFactory,
  MessageStatusProps,
  MessageStatusFactory,
  MessageStatusIcons,
  MessageStatusStylesNames,
  MessageReactionsProps,
  MessageReactionsFactory,
  MessageReactionsStylesNames,
  MessageQuoteProps,
  MessageQuoteFactory,
  MessageQuoteStylesNames,
  MessageActionsProps,
  MessageActionsFactory,
  MessageActionProps,
  MessageActionFactory,
  MessageActionStylesNames,
  MessageLinkProps,
  MessageLinkFactory,
  MessageBuiltInActionProps,
  MessageBuiltInActionFactory,
  MessageDeleteActionProps,
  MessageMoreActionProps,
  MessageRegenerateActionProps,
  MessageReactActionProps,
  MessageReactActionFactory,
  MessageReactionPickerProps,
  MessageReactionPickerFactory,
  MessageReactionPickerStylesNames,
  MessageActionsDisplay,
  MessageThreadProps,
  MessageThreadFactory,
  MessageThreadStylesNames,
};

export interface MessageProps<T extends ChatMessage = ChatMessage>
  extends BoxProps, StylesApiProps<MessageFactory>, ElementProps<'div'> {
  /** The message to show */
  message: T;

  /** Store of `useMessageList`, for a message outside a `MessageList`: the same actions as in the list, and `own` by its `currentUserId`. A message in a list gets the store of the list; anywhere else, without it, the message has no actions */
  store?: MessageListStore<T>;

  /** The current user wrote the message: by `currentUserId` of the store, and `message.role === 'user'` without one. With `variant="row"` it only sets `data-own` and the default of `canEdit` and `canDelete` */
  own?: boolean;

  /** Follows a message by the same author: no avatar or author by default, and the body lines up with the message above. In a `MessageList` it comes from the list */
  continued?: boolean;

  /** The last message of a run by the same author: sets `data-last-in-group`, for example to draw a bubble tail, and shows the avatar with `avatarPosition="bottom"`. In a `MessageList` it comes from the list */
  lastInGroup?: boolean;

  /** The message is picked: sets `data-selected`, and screen readers hear "Selected". In a `MessageList` it comes from the selection of the store */
  selected?: boolean;

  /** The message mentions the current user: `data-mentioned`, a tint with an edge, and screen readers hear "Mentions you". `isMentioned` of the store by default */
  mentioned?: boolean;

  /** `'bubble'` puts own messages on the right in a filled bubble, `'row'` shows every message as a full-width row @default 'bubble' */
  variant?: MessageVariant;

  /** Key of `theme.colors` or any valid CSS color: the fill of own bubbles, and the accent of both variants @default theme.primaryColor */
  color?: MantineColor;

  /** Adjusts the text color of own bubbles based on their background; only with `variant="bubble"` */
  autoContrast?: boolean;

  /** Key of `theme.radius` or any valid CSS value: the corners of bubbles, and of the highlight of a row @default 'lg' */
  radius?: MantineRadius;

  /** Keeps the fill of the bubble on a deleted message and on one of only emoji, which are plain by default; only with `variant="bubble"` @default false */
  keepBubble?: boolean;

  /** Shows the avatar and the author; `false` hides them, for example on assistant answers. Not on own bubbles and `continued` messages by default */
  withAuthor?: boolean;

  /** `'top'` shows the avatar with the author, on the first message of a run; `'bottom'` shows it beside the body of the message with `lastInGroup`, and the author stays on the first, as in group chats on phones @default 'top' */
  avatarPosition?: MessageAvatarPosition;

  /** `'always'` shows the time; `'hover'` keeps its place and shows it while the message is hovered or has focus; `'click'` shows it after a press on the body and while the keyboard is in the message; `'never'` hides it, and it is the `title` of the body, while a status still shows. Screen readers hear the time either way @default 'always' */
  timeDisplay?: MessageTimeDisplay;

  /** Shows the delivery status: sending, sent, delivered and read. `false` hides it, for example on every message but your last one; a send that failed and an answer that was stopped always show @default true */
  withStatus?: boolean;

  /** Renders a part yourself, for example your own `data-*` parts; return `undefined` to keep the default. Keep it stable */
  renderPart?: (payload: { part: ChatMessagePart; index: number; message: T }) => React.ReactNode;

  /** Content under the parts of the message, as wide as the message: for example quick replies */
  bottomSection?: React.ReactNode;

  /** Locale for the time; the one of the `MessageList` around @default 'en' */
  locale?: string;

  /** IANA time zone for the time; the one of the `MessageList` around, or the runtime's */
  timeZone?: string;

  /** Text, for translation */
  labels?: Partial<MessageLabels>;

  /** `Message.Avatar`, `Message.Author`, `Message.Quote`, `Message.Body`, `Message.Actions`, `Message.Reactions`, `Message.Thread` and `Message.Meta` in your own order: the order decides where each part is. All of them by default (no avatar or author on own bubbles and `continued` messages, and only the body for a `system` message). `Message.Body` holds `Message.Parts`, and `Message.Meta` holds `Message.Time`, `Message.Edited` and `Message.Status` */
  children?: React.ReactNode;
}

export type MessageCssVariables = {
  root:
    | '--message-radius'
    | '--message-own-bg'
    | '--message-own-color'
    | '--message-avatar-size'
    | '--message-bubble-max'
    | '--message-bubble-room'
    | '--message-actions-space'
    | '--message-gutter-size'
    | '--message-dimmed'
    | '--message-error'
    | '--message-accent'
    | '--message-mark'
    | '--message-emoji-size';
};

export type MessageFactory = Factory<{
  props: MessageProps;
  ref: HTMLDivElement;
  stylesNames: MessageStylesNames;
  vars: MessageCssVariables;
  variant: MessageVariant;
  signature: <T extends ChatMessage = ChatMessage>(
    props: MessageProps<T> & { ref?: React.Ref<HTMLDivElement> }
  ) => React.JSX.Element;
  staticComponents: {
    Avatar: typeof MessageAvatar;
    Author: typeof MessageAuthor;
    Body: typeof MessageBody;
    Meta: typeof MessageMeta;
    Time: typeof MessageTime;
    Edited: typeof MessageEdited;
    Status: typeof MessageStatus;
    Parts: typeof MessageParts;
    Reactions: typeof MessageReactions;
    ReactionPicker: typeof MessageReactionPicker;
    Quote: typeof MessageQuote;
    Link: typeof MessageLink;
    Actions: typeof MessageActions;
    Action: typeof MessageAction;
    ReplyAction: typeof BuiltIn.MessageReplyAction;
    ReactAction: typeof MessageReactAction;
    CopyAction: typeof BuiltIn.MessageCopyAction;
    EditAction: typeof BuiltIn.MessageEditAction;
    DeleteAction: typeof BuiltIn.MessageDeleteAction;
    RegenerateAction: typeof BuiltIn.MessageRegenerateAction;
    MoreAction: typeof BuiltIn.MessageMoreAction;
    Thread: typeof MessageThread;
  };
}>;
