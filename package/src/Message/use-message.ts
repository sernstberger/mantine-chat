import type { GetStylesApi } from '@mantine/core';
import type React from 'react';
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
type ResolvedProps = WithDefaults & { own: boolean; withAuthor: boolean; withAvatar: boolean };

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

  return {
    ...props,
    own,
    currentUserId: props.currentUserId ?? item?.currentUserId,
    withAuthor,
    withAvatar,
  };
}

/** What the compound parts read from the context, and what the root needs for screen readers and a long press */
export function useMessageState(props: ResolvedProps, getStyles: GetStylesApi<MessageFactory>) {
  const labels = { ...defaultLabels, ...props.labels };
  const feedback = useMessageFeedback({ ...props, labels });
  const { article, who, region, ...spoken } = feedback;
  const editing = useEditing(feedback.focusItem);
  const actions = useMessageActions({ ...props, ...editing, ...spoken, labels });
  const { pressProps, ...menu } = useActionsMenu({ ...props, ...editing });
  // Escape on a control of a message in a list goes back to the message and ends there, so a dialog around the chat stays open
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    props.onKeyDown?.(event);

    if (event.key === 'Escape' && feedback.focusItem) {
      event.stopPropagation();
    }
  };
  const context: MessageContextValue = {
    ...props,
    ...editing,
    ...spoken,
    ...actions,
    ...menu,
    getStyles,
    labels,
  };

  return { context, article, who, region, pressProps, onKeyDown };
}

export function getMessageMods(ctx: MessageContextValue) {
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
    'time-position': ctx.timePosition,
    'actions-position': ctx.actionsPosition,
    'avatar-position': ctx.avatarPosition,
    'reactions-position': ctx.reactionsPosition,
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
    editedPosition,
    actionsPosition,
    reactionsPosition,
    bottomSection,
    withAvatar,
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
