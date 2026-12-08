import type {
  BoxProps,
  ElementProps,
  Factory,
  MantineColor,
  MantineRadius,
  MenuProps,
  ModalProps,
  StylesApiProps,
} from '@mantine/core';
import type { EmojiPickerData } from '@mantine/emoji';
import type React from 'react';
import type { ChatFilePart, ChatMessage, ChatMessagePart, ChatUser } from '../types';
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

/** Who a message is deleted for */
export type MessageDeleteScope = 'me' | 'everyone';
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

export interface MessageProps
  extends BoxProps, StylesApiProps<MessageFactory>, ElementProps<'div'> {
  /** The message to show */
  message: ChatMessage;

  /** `'bubble'` puts own messages on the right in a filled bubble, `'row'` shows every message as a full-width row @default 'bubble' */
  variant?: MessageVariant;

  /** The current user wrote the message; in a `MessageList` with `currentUserId` it comes from the list, and is `message.role === 'user'` otherwise. With `variant="row"` it only sets `data-own` and the default of `canEdit` and `canDelete` */
  own?: boolean;

  /** Shows the avatar and the author; `false` hides them, for example on assistant answers. Not on own bubbles and `continued` messages by default */
  withAuthor?: boolean;

  /** The last message of a run by the same author: sets `data-last-in-group`, for example to draw a bubble tail, and shows the avatar with `avatarPosition="bottom"` */
  lastInGroup?: boolean;

  /** `'top'` shows the avatar with the author, on the first message of a run; `'bottom'` shows it beside the body of the message with `lastInGroup`, and the author stays on the first, as in group chats on phones @default 'top' */
  avatarPosition?: MessageAvatarPosition;

  /** `'always'` shows the time; `'hover'` keeps its place and shows it while the message is hovered or has focus; `'click'` shows it after a press on the body and while the keyboard is in the message, and hides it on the next press; `'never'` hides it, and it is the `title` of the body, while a status still shows. Screen readers hear the time either way @default 'always' */
  timeDisplay?: MessageTimeDisplay;

  /** Where the action bar is: `'side'` is beside the body, `'bottom'` is a row under it, `'floating'` is a toolbar over the top corner at the end. By default `'bottom'` under an assistant answer and `'side'` elsewhere. `'floating'`, and `'bottom'` except under an assistant answer, move the bar only: ignored for the menu of `actionsDisplay="menu"` */
  actionsPosition?: MessageActionsPosition;

  /** Keeps the fill of the bubble on a deleted message and on one of only emoji, which are plain by default; does nothing for `variant="row"` @default false */
  keepBubble?: boolean;

  /** Content under the parts of the message, as wide as the message: for example quick replies */
  bottomSection?: React.ReactNode;

  /** The message is picked in a multi-select mode of your app: sets `data-selected`, and screen readers hear "Selected" */
  selected?: boolean;

  /** Follows a message by the same author: no avatar or author by default, and the body lines up with the message above */
  continued?: boolean;

  /** Whether the message mentions the current user, by your own rule: gets the message and `currentUserId`. Such a message has `data-mentioned`, a tint with an edge, and screen readers hear "Mentions you" */
  isMentioned?: (message: ChatMessage, currentUserId: string | undefined) => boolean;

  /** Color of an author, by your own rule: a key of `theme.colors` or any valid CSS color for the name in `Message.Author` and for the bar and the name of a quote of that author. A theme color without a shade is readable in both color schemes */
  getAuthorColor?: (author: ChatUser) => MantineColor | undefined;

  /** Renders a part yourself, for example your own `data-*` parts; return `undefined` to keep the default */
  renderPart?: (part: ChatMessagePart, index: number) => React.ReactNode;

  /** `'default'` shows a tool step in a box with its state in words; `'plain'` shows it as a line with the icon of its state, and the words stay for screen readers @default 'default' */
  toolVariant?: MessageToolVariant;

  /** Called with the message when the user presses Retry, which shows after the status of a message with `status: 'error'`, and in the alert under an assistant answer that failed */
  onRetry?: (message: ChatMessage) => void;

  /** Called with the message when the user presses Regenerate in the action bar of an assistant answer; pass it for the last answer only. Does nothing for other roles, and while the answer is streaming or failed */
  onRegenerate?: (message: ChatMessage) => void;

  /** Renders the words of a text part between its links, for example to mark @mentions; not used for markdown */
  renderText?: (text: string) => React.ReactNode;

  /** Called with the `id` of the quoted message when the quote of a reply is pressed, for example to scroll to it with `scrollToMessageRef` of `MessageList` */
  onQuoteClick?: (messageId: string) => void;

  /** Called with the message when its thread summary is pressed; open the thread there */
  onThreadOpen?: (message: ChatMessage) => void;

  /** Called with the message when the user presses Reply in the action bar; set `replyTo` of `Composer` here */
  onReply?: (message: ChatMessage) => void;

  /** Called with the message and its new text when the user saves an edit; adds Edit to the menu of the messages `canEdit` allows. Set the text and `edited` on the message here */
  onEdit?: (message: ChatMessage, text: string) => void;

  /** Called with the message and the scope when the user deletes it; adds Delete to the menu of the messages `canDelete` allows. Set `deleted` on the message or remove it here */
  onDelete?: (message: ChatMessage, scope: MessageDeleteScope) => void;

  /** Asks in a dialog before `onDelete` is called; Shift held while Delete is pressed skips it. Ignored if `onDeleteRequest` is set @default true */
  withDeleteConfirm?: boolean;

  /** Who a message can be deleted for: with more than one scope the dialog has a button for each, for example `['me', 'everyone']`. Used with `onDelete`, ignored if `onDeleteRequest` is set @default ['everyone'] */
  deleteScopes?: (message: ChatMessage) => MessageDeleteScope[];

  /** Called with the message instead of opening the dialog when the user presses Delete: show your own confirmation or an undo toast, and delete the message yourself */
  onDeleteRequest?: (message: ChatMessage) => void;

  /** Props passed down to the `Modal` that asks before deleting; ignored if `onDeleteRequest` is set or `withDeleteConfirm={false}` */
  deleteModalProps?: Partial<ModalProps>;

  /** Whether Edit shows for a message, for example for a moderator; own messages by default. Used only with `onEdit` */
  canEdit?: (message: ChatMessage) => boolean;

  /** Whether Delete shows for a message, for example for an admin; own messages by default. Used only with `onDelete` or `onDeleteRequest` */
  canDelete?: (message: ChatMessage) => boolean;

  /** Content of the "More actions" menu, for example `Message.Action` and the built-in actions; messages it returns nothing for have no menu. `Message.EditAction` and `Message.DeleteAction` by default */
  renderMenu?: (message: ChatMessage) => React.ReactNode;

  /** Props passed down to the `Menu` of "More actions" */
  menuProps?: Partial<MenuProps>;

  /** How the actions show: `'bar'` is the action bar, which where nothing hovers shows on a long press and while the message has focus; `'menu'` folds them into one "More actions" menu that a long press and the context menu of the message open as well; `'auto'` is the menu on touch screens, except under an assistant answer, and the bar elsewhere @default 'auto' */
  actionsDisplay?: MessageActionsDisplay;

  /** Called with the message on a long press, instead of opening the actions: for example to pick the message in a multi-select mode */
  onLongPress?: (message: ChatMessage) => void;

  /** Controlled state of the actions: the menu is open, or the bar is kept in view */
  actionsOpened?: boolean;

  /** Uncontrolled state of the actions at first @default false */
  defaultActionsOpened?: boolean;

  /** Called when the actions open and close: on a long press, the context menu, a press outside, and when the menu closes */
  onActionsOpenedChange?: (opened: boolean) => void;

  /** Shows Copy in the action bar of a message with text @default true */
  withCopyButton?: boolean;

  /** Called with the file part and the message when a file that `isViewable` allows is opened, for example to show it in `Lightbox` of `@mantine/lightbox`. Makes an image a button, adds a button to a video, and makes a PDF file a button with a download link next to it; without it an image and a file are links that open in a new tab */
  onMediaClick?: (part: ChatFilePart, message: ChatMessage) => void;

  /** Whether `onMediaClick` can show the file; a file it cannot show stays a link Used only with `onMediaClick` @default images, videos and PDF files */
  isViewable?: (part: ChatFilePart) => boolean;

  /** `id` of the current user: their reactions are marked and read as "You"; `currentUserId` of the `MessageList` by default */
  currentUserId?: string;

  /** Called with the message and an emoji when the user presses a reaction or picks one; your app adds the user to the reaction or removes them. Adds the button that opens the quick reactions */
  onReact?: (message: ChatMessage, emoji: string) => void;

  /** Ends the reactions of a message with a button that adds one, with `onReact` @default false */
  withAddReactionButton?: boolean;

  /** Emoji shown when the react button is pressed; used with `onReact`, of the message or of a `Message.ReactionPicker` in it @default ['👍', '❤️', '😂', '😮', '😢', '🙏'] */
  quickReactions?: string[];

  /** Data for the emoji picker of `@mantine/emoji`, opened from the quick reactions: `emojiMartAdapter(data)` or `emojibaseAdapter(data)`. Without it only the quick reactions show; used with `onReact`, of the message or of a `Message.ReactionPicker` in it */
  emojiData?: EmojiPickerData;

  /** Key of `theme.colors` or any valid CSS color of own bubbles; does nothing for `variant="row"` @default theme.primaryColor */
  color?: MantineColor;

  /** Adjusts the text color of own bubbles based on their background; does nothing for `variant="row"` */
  autoContrast?: boolean;

  /** Key of `theme.radius` or any valid CSS value to set the `border-radius` of bubbles; does nothing for `variant="row"` @default 'lg' */
  radius?: MantineRadius;

  /** Shows the delivery status: sending, sent, delivered and read. `false` hides it, for example on every message but your last one; a send that failed and an answer that was stopped always show @default true */
  withStatus?: boolean;

  /** Shows the status as an icon named by its word instead of the word: a clock, one tick, two ticks, two bold ticks, an alert @default false */
  withStatusIcons?: boolean;

  /** Locale for the time @default 'en' */
  locale?: string;

  /** IANA time zone for the time; the runtime's by default */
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
    | '--message-mark';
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
