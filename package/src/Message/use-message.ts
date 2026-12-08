import type { GetStylesApi } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { isOwnMessage } from '../MessageList/get-dividers';
import { useMessageListItem } from '../MessageList/MessageList.context';
import { DEFAULT_QUICK_REACTIONS, type MessageListBehavior } from '../MessageList/use-message-list';
import { isEmojiOnlyMessage } from '../utils/message';
import type { MessageContextValue } from './Message.context';
import { DEFAULT_MESSAGE_LABELS } from './Message.labels';
import type { MessageFactory, MessageProps } from './Message.types';
import { useEditing } from './MessageEditor';
import { useActionsMenu, useActionsSettings } from './use-actions-menu';
import { useMessageActions } from './use-message-actions';
import { useMessageFeedback } from './use-message-feedback';

type Defaults = 'variant' | 'timeDisplay' | 'avatarPosition';
export type WithDefaults = MessageProps & Required<Pick<MessageProps, Defaults>>;
export type ResolvedProps = Omit<WithDefaults, 'store' | 'renderPart' | 'locale'> &
  MessageListBehavior & {
    renderPart?: MessageContextValue['renderPart'];
    locale: string;
    own: boolean;
    withAuthor: boolean;
    withAvatar: boolean;
    mentioned: boolean;
    last: boolean;
  };

/** A message without a store, and a `system` message: no actions */
const READ_ONLY: MessageListBehavior = {
  quickReactions: DEFAULT_QUICK_REACTIONS,
  withDeleteConfirm: true,
  withCopyButton: true,
  canRegenerate: () => false,
  canOpenMedia: () => false,
  getQuoteClick: () => undefined,
};

/** Props with the defaults that depend on the message, its store and the `MessageList` it is in */
export function useResolvedProps(props: WithDefaults): ResolvedProps {
  const { store, renderPart, ...rest } = props;
  const item = useMessageListItem();
  const behavior = store?.behavior ?? item?.behavior ?? READ_ONLY;
  const { currentUserId } = behavior;
  const own = props.own ?? isOwnMessage(props.message, currentUserId);
  const continued = props.continued ?? item?.continued;
  const lastInGroup = props.lastInGroup ?? item?.lastInGroup;
  const named = props.message.role !== 'system' && !(own && props.variant === 'bubble');
  const withAuthor = props.withAuthor ?? (named && !continued);
  // At the bottom the avatar is on the last message of a run, wherever the author is
  const withAvatar =
    props.avatarPosition === 'bottom'
      ? (props.withAuthor ?? named) && Boolean(lastInGroup)
      : withAuthor;
  const mentioned =
    props.mentioned ?? Boolean(behavior.isMentioned?.(props.message, currentUserId));

  return {
    ...rest,
    ...(props.message.role === 'system'
      ? { ...READ_ONLY, withCopyButton: false, currentUserId }
      : behavior),
    renderPart: renderPart as ResolvedProps['renderPart'],
    own,
    continued,
    lastInGroup,
    selected: props.selected ?? item?.selected,
    locale: props.locale ?? item?.locale ?? 'en',
    timeZone: props.timeZone ?? item?.timeZone,
    last: item?.last ?? true,
    mentioned,
    withAuthor,
    withAvatar,
  };
}

/** In a `MessageList` the item has the focus, not the message: it gets `onKeyDown` of the message for the keys pressed on it */
function useItemKeys(onKeyDown: MessageProps['onKeyDown']) {
  const setKeyDown = useMessageListItem()?.setKeyDown;

  useEffect(() => {
    setKeyDown?.(onKeyDown as React.KeyboardEventHandler<HTMLElement> | undefined);
    return () => setKeyDown?.(undefined);
  }, [setKeyDown, onKeyDown]);
}

const CONTROLS = 'a, button, summary, input, textarea, select, audio, video';

/** Whether the time is in view: `timeDisplay="click"` hides it as `"never"` does, until the body is pressed */
function useTimeDisplay({ timeDisplay }: ResolvedProps) {
  const [shown, setShown] = useState(false);
  const onClick = timeDisplay === 'click';
  const timeShown = onClick && shown;

  return {
    timeShown,
    withTime: onClick ? shown : timeDisplay !== 'never',
    onBodyClick: (event: React.MouseEvent<HTMLElement>) => {
      if (onClick && !(event.target as Element).closest(CONTROLS)) {
        setShown(!shown);
      }
    },
  };
}

/** What the compound parts read from the context, and what the root needs for screen readers and a long press */
export function useMessageState(props: ResolvedProps, getStyles: GetStylesApi<MessageFactory>) {
  const labels = { ...DEFAULT_MESSAGE_LABELS, ...props.labels };
  const feedback = useMessageFeedback({ ...props, labels });
  useItemKeys(props.onKeyDown);
  const { article, who, region, ...spoken } = feedback;
  const editing = useEditing(feedback.focusItem);
  const actions = useMessageActions({ ...props, ...editing, ...spoken, labels });
  const settings = useActionsSettings();
  const { pressProps, outsideRef, ...menu } = useActionsMenu({
    ...settings.settings,
    message: props.message,
    editing: editing.editing,
    onLongPress: props.onLongPress,
    actionsChange: settings.actionsChange,
  });
  const time = useTimeDisplay(props);
  const position = settings.settings.position;
  const context: MessageContextValue = {
    ...props,
    ...time,
    ...editing,
    ...spoken,
    ...actions,
    ...menu,
    setActionsSettings: settings.setSettings,
    actionsChange: settings.actionsChange,
    // Under an assistant answer the bar is a row below it
    actionsPosition: position ?? (props.message.role === 'assistant' ? 'bottom' : 'side'),
    getStyles,
    labels,
  };

  return {
    context,
    article,
    who,
    region,
    pressProps,
    outsideRef,
    longPress: menu.longPress,
    display: settings.settings.display ?? 'auto',
  };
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
    'time-display': ctx.timeDisplay,
    'time-shown': ctx.timeShown,
    'actions-position': ctx.actionsPosition,
    'avatar-position': ctx.avatarPosition,
    'keep-bubble': ctx.keepBubble,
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
    selected,
    mentioned,
    avatarPosition,
    timeDisplay,
    keepBubble,
    bottomSection,
    withAvatar,
    renderPart,
    color,
    autoContrast,
    radius,
    withStatus,
    locale,
    timeZone,
    labels,
    last,
    currentUserId,
    isMentioned,
    onReply,
    onReact,
    quickReactions,
    emojiData,
    onEdit,
    canEdit,
    onDelete,
    canDelete,
    deleteScopes,
    withDeleteConfirm,
    onRetry,
    onRegenerate,
    canRegenerate,
    onThreadOpen,
    getQuoteClick,
    onMediaClick,
    canOpenMedia,
    renderMenu,
    withCopyButton,
    onLongPress,
    ...others
  } = props;

  return others;
}
