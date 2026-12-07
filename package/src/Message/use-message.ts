import type { GetStylesApi } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { useMessageListItem } from '../MessageList/MessageList.context';
import { isEmojiOnlyMessage } from '../utils/message';
import type { MessageContextValue } from './Message.context';
import { defaultLabels } from './Message.labels';
import type { MessageFactory, MessageProps } from './Message.types';
import { useEditing } from './MessageEditor';
import { useActionsMenu } from './use-actions-menu';
import { useMessageActions } from './use-message-actions';
import { useMessageFeedback } from './use-message-feedback';

type Defaults = 'variant' | 'quickReactions' | 'actionsDisplay' | 'isViewable';
type WithDefaults = MessageProps & Required<Pick<MessageProps, Defaults>>;
type ResolvedProps = WithDefaults & {
  own: boolean;
  withAuthor: boolean;
  withAvatar: boolean;
  mentioned: boolean;
};

/** Props with the defaults that depend on the message and on the `MessageList` it is in */
export function useResolvedProps(props: WithDefaults): ResolvedProps {
  const item = useMessageListItem();
  const own = props.own ?? item?.own ?? props.message.role === 'user';
  const named = props.message.role !== 'system' && !(own && props.variant === 'bubble');
  const withAuthor = props.withAuthor ?? (named && !props.continued);
  // At the bottom the avatar is on the last message of a run, wherever the author is
  const withAvatar =
    props.avatarPosition === 'bottom'
      ? (props.withAuthor ?? named) && Boolean(props.lastInGroup)
      : withAuthor;

  const currentUserId = props.currentUserId ?? item?.currentUserId;

  return {
    ...props,
    own,
    currentUserId,
    mentioned: Boolean(props.isMentioned?.(props.message, currentUserId)),
    withAuthor,
    withAvatar,
  };
}

// TODO: drop the optional type when `setKeyDown` is on `MessageListItemValue`
type ItemKeys = { setKeyDown?: (handler?: React.KeyboardEventHandler<HTMLDivElement>) => void };

/** In a `MessageList` the item has the focus, not the message: it gets `onKeyDown` of the message for the keys pressed on it */
function useItemKeys(onKeyDown: MessageProps['onKeyDown']) {
  const setKeyDown = (useMessageListItem() as ItemKeys | null)?.setKeyDown;

  useEffect(() => {
    setKeyDown?.(onKeyDown);
    return () => setKeyDown?.(undefined);
  }, [setKeyDown, onKeyDown]);
}

const CONTROLS = 'a, button, summary, input, textarea, select, audio, video';

/** `timeDisplay="click"`: the time is hidden as it is without `withTime`, until the body is pressed */
function useTimeDisplay({ timeDisplay, withTime }: ResolvedProps) {
  const [shown, setShown] = useState(false);
  const onClick = timeDisplay === 'click';
  const timeShown = onClick && shown && Boolean(withTime);

  return {
    timeShown,
    withTime: onClick ? timeShown : withTime,
    onBodyClick: (event: React.MouseEvent<HTMLElement>) => {
      if (onClick && !(event.target as Element).closest(CONTROLS)) {
        setShown(!shown);
      }
    },
  };
}

/** What the compound parts read from the context, and what the root needs for screen readers and a long press */
export function useMessageState(props: ResolvedProps, getStyles: GetStylesApi<MessageFactory>) {
  const labels = { ...defaultLabels, ...props.labels };
  const feedback = useMessageFeedback({ ...props, labels });
  useItemKeys(props.onKeyDown);
  const { article, who, region, ...spoken } = feedback;
  const editing = useEditing(feedback.focusItem);
  const actions = useMessageActions({ ...props, ...editing, ...spoken, labels });
  const { pressProps, outsideRef, ...menu } = useActionsMenu({ ...props, ...editing });
  const time = useTimeDisplay(props);
  const context: MessageContextValue = {
    ...props,
    ...time,
    ...editing,
    ...spoken,
    ...actions,
    ...menu,
    getStyles,
    labels,
  };

  return { context, article, who, region, pressProps, outsideRef, longPress: menu.longPress };
}

export function getMessageMods(ctx: MessageContextValue) {
  const { message, editing } = ctx;

  return {
    own: ctx.own,
    continued: ctx.continued,
    'last-in-group': ctx.lastInGroup,
    selected: ctx.selected,
    mentioned: ctx.mentioned,
    editing,
    role: message.role,
    status: message.status,
    deleted: message.deleted,
    'emoji-only': !message.deleted && !editing && isEmojiOnlyMessage(message),
    'time-position': ctx.timePosition,
    'time-display': ctx.timeDisplay,
    'time-shown': ctx.timeShown,
    'actions-position': ctx.actionsPosition,
    'avatar-position': ctx.avatarPosition,
    'reactions-position': ctx.reactionsPosition,
    'quote-position': ctx.quotePosition,
    'bubble-display': ctx.bubbleDisplay === 'always' ? 'always' : undefined,
  };
}

/** What goes to the root element: the props of the message itself and of the Styles API are taken out */
export function getRootProps(props: ResolvedProps) {
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    message,
    own,
    continued,
    lastInGroup,
    avatarPosition,
    timePosition,
    timeDisplay,
    editedPosition,
    actionsPosition,
    reactionsPosition,
    quotePosition,
    bubbleDisplay,
    bottomSection,
    withAvatar,
    mentioned,
    selected,
    isMentioned,
    getAuthorColor,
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
    onLongPress,
    withCopyButton,
    onMediaClick,
    isViewable,
    currentUserId,
    onReact,
    quickReactions,
    emojiData,
    color,
    autoContrast,
    radius,
    withTime,
    withStatus,
    withStatusIcons,
    locale,
    timeZone,
    labels,
    ...others
  } = props;

  return others;
}
