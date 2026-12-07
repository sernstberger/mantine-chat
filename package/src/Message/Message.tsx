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
import type { EmojiPickerData } from '@mantine/emoji';
import React from 'react';
import type { ChatFilePart, ChatMessage, ChatMessagePart } from '../types';
import { isEmojiOnlyMessage } from '../utils/message';
import classes from './Message.module.css';
import { MessageThread, type MessageThreadFactory, type MessageThreadProps } from './MessageThread';
import { type MessageContextValue, MessageProvider } from './Message.context';
import { defaultLabels, type MessageLabels } from './Message.labels';
import {
  MessageActions,
  type MessageActionsFactory,
  type MessageActionsProps,
} from './MessageActions';
import { MessageAnswerError } from './MessageAnswerError';
import { MessageAuthor, type MessageAuthorFactory, type MessageAuthorProps } from './MessageAuthor';
import { MessageAvatar, type MessageAvatarFactory, type MessageAvatarProps } from './MessageAvatar';
import { useEditing } from './MessageEditor';
import { MessageBody, type MessageBodyFactory, type MessageBodyProps } from './MessageBody';
import { MessageMeta, type MessageMetaFactory, type MessageMetaProps } from './MessageMeta';
import { MessageQuote, type MessageQuoteFactory, type MessageQuoteProps } from './MessageQuote';
import {
  MessageReactions,
  type MessageReactionsFactory,
  type MessageReactionsProps,
} from './MessageReactions';

export type MessageStylesNames =
  | 'root'
  | 'avatar'
  | 'author'
  | 'body'
  | 'meta'
  | 'retry'
  | 'answerError'
  | 'deleted'
  | 'actions'
  | 'action'
  | 'editor'
  | 'editorInput'
  | 'editorButtons'
  | 'quote'
  | 'quoteAuthor'
  | 'quoteText'
  | 'thread'
  | 'threadAvatars'
  | 'threadCount'
  | 'threadTime'
  | 'reactions'
  | 'reaction'
  | 'reactionCount'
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
  MessageReactionsProps,
  MessageReactionsFactory,
  MessageQuoteProps,
  MessageQuoteFactory,
  MessageActionsProps,
  MessageActionsFactory,
  MessageThreadProps,
  MessageThreadFactory,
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

  /** Called with the message when the user presses Regenerate in the action bar of an assistant answer; pass it for the last answer only */
  onRegenerate?: (message: ChatMessage) => void;

  /** Called with the `id` of the quoted message when the quote of a reply is pressed, for example to scroll to it with `scrollToMessageRef` of `MessageList` */
  onQuoteClick?: (messageId: string) => void;

  /** Called with the message when its thread summary is pressed; open the thread there */
  onOpenThread?: (message: ChatMessage) => void;

  /** Called with the message when the user presses Reply in the action bar; set `replyTo` of `Composer` here */
  onReply?: (message: ChatMessage) => void;

  /** Called with the message and its new text when the user saves an edit; adds Edit to the menu of own messages. Set the text and `edited` on the message here */
  onEdit?: (message: ChatMessage, text: string) => void;

  /** Called with the message when the user presses Delete in the menu of own messages; set `deleted` on the message or remove it here */
  onDelete?: (message: ChatMessage) => void;

  /** Shows Copy in the action bar of a message with text */
  withCopyButton?: boolean;

  /** Called with the file part and the message when an image, or the button on a video, is pressed, for example to open it in `Lightbox` of `@mantine/lightbox`. Makes an image a button, and adds the button to a video; without it an image is a link that opens in a new tab */
  onMediaClick?: (part: ChatFilePart, message: ChatMessage) => void;

  /** `id` of the current user: their reactions are marked and read as "You" */
  currentUserId?: string;

  /** Called with the message and an emoji when the user presses a reaction or picks one; your app adds the user to the reaction or removes them. Adds the button that opens the quick reactions */
  onReact?: (message: ChatMessage, emoji: string) => void;

  /** Emoji shown when the react button is pressed @default ['👍', '❤️', '😂', '😮', '😢', '🙏'] */
  quickReactions?: string[];

  /** Data for the emoji picker of `@mantine/emoji`, opened from the quick reactions: `emojiMartAdapter(data)` or `emojibaseAdapter(data)`. Without it only the quick reactions show */
  emojiData?: EmojiPickerData;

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

  /** `Message.Avatar`, `Message.Author`, `Message.Quote`, `Message.Body`, `Message.Reactions`, `Message.Thread`, `Message.Actions` and `Message.Meta` in your own order; all of them by default (no avatar or author on own bubbles and `continued` messages) */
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
    Reactions: typeof MessageReactions;
    Quote: typeof MessageQuote;
    Actions: typeof MessageActions;
    Thread: typeof MessageThread;
  };
}>;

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
  export type Props = MessageProps;
  export type StylesNames = MessageStylesNames;
  export type Factory = MessageFactory;
  export type CssVariables = MessageCssVariables;
  export type Labels = MessageLabels;
  export type Variant = MessageVariant;

  export namespace Actions {
    export type Props = MessageActionsProps;
    export type Factory = MessageActionsFactory;
  }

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

  export namespace Quote {
    export type Props = MessageQuoteProps;
    export type Factory = MessageQuoteFactory;
  }

  export namespace Thread {
    export type Props = MessageThreadProps;
    export type Factory = MessageThreadFactory;
  }

  export namespace Reactions {
    export type Props = MessageReactionsProps;
    export type Factory = MessageReactionsFactory;
  }
}
