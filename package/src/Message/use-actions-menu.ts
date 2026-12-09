import { useProps } from '@mantine/core';
import { useClickOutside, useLongPress, useMediaQuery } from '@mantine/hooks';
import React, { useRef, useState } from 'react';
import { useMessageListItem } from '../MessageList/MessageList.context';
import type { ChatMessage } from '../types';
import type { MessageActionsSettings } from './Message.context';

/**
 * `display`, `position` and `opened` of `Message.Actions`, which the root needs for the long press
 * and its data attributes: the theme defaults of `MessageActions`, and the props of the part once
 * it sets them
 */
export function useActionsSettings() {
  const theme = useProps<MessageActionsSettings>('MessageActions', {}, {});
  const [own, setSettings] = useState<MessageActionsSettings | null>(null);
  const actionsChange = useRef<((opened: boolean) => void) | undefined>(undefined);
  return { settings: { ...theme, ...own }, setSettings, actionsChange };
}

interface Options extends MessageActionsSettings {
  message: ChatMessage;
  editing: boolean;
  onLongPress?: (message: ChatMessage) => void;
  actionsChange: React.RefObject<((opened: boolean) => void) | undefined>;
}

/**
 * How the actions show: a bar, or one menu that a long press and the context menu of the
 * message open. `'auto'` is the menu where nothing hovers; an assistant answer keeps its row.
 * Where nothing hovers a long press shows the bar as well, until a press outside the message;
 * with `withSelection` of the store the long press picks the message instead
 */
export function useActionsMenu(options: Options) {
  const { message, display: actionsDisplay = 'auto', editing, onLongPress } = options;
  const [uncontrolled, setUncontrolled] = useState(Boolean(options.defaultOpened));
  const defaulted = useRef(options.defaultOpened);

  // `defaultOpened` of `Message.Actions` comes after the first render: it opens, and nothing has changed
  if (options.defaultOpened && !defaulted.current) {
    defaulted.current = true;
    setUncontrolled(true);
  }

  const actionsOpened = options.opened ?? uncontrolled;
  const setActionsOpened = (opened: boolean) => {
    setUncontrolled(opened);
    options.actionsChange.current?.(opened);
  };
  const listTouch = useMessageListItem()?.touch;
  const inList = listTouch !== undefined;
  // In a list the list reads the query once; 'not all' never matches, so this never updates
  const ownTouch = useMediaQuery(inList ? 'not all' : '(hover: none)', inList ? false : undefined);
  const touch = inList ? listTouch : ownTouch;
  const answer = message.role === 'assistant';
  const auto = touch && !answer ? 'menu' : 'bar';
  const display = actionsDisplay === 'bar' || actionsDisplay === 'menu' ? actionsDisplay : auto;
  const touchBar = Boolean(touch) && display === 'bar' && !answer;
  const opens = message.role !== 'system' && (display === 'menu' || touchBar);
  const longPress = !editing && !message.deleted && Boolean(onLongPress || opens);
  // A link or an image keeps the menu of the browser: open in a new tab, copy, save
  const onNative = useRef(false);
  const open = () =>
    onNative.current ? undefined : onLongPress ? onLongPress(message) : setActionsOpened(true);
  const longPressHandlers = useLongPress(open, {
    cancelOnMove: true,
    // No mouse events after the touch: the press they would make outside the menu closes it
    onFinish: (event) => event.preventDefault(),
  });
  const outsideRef = useClickOutside<HTMLDivElement>(
    () => setActionsOpened(false),
    null,
    undefined,
    touchBar && actionsOpened
  );

  const startOn = (event: React.SyntheticEvent) => {
    onNative.current = Boolean((event.target as Element).closest('a[href], img'));
  };
  const press = {
    ...longPressHandlers,
    onMouseDown: (event: React.MouseEvent) => {
      startOn(event);
      longPressHandlers.onMouseDown!(event);
    },
    onTouchStart: (event: React.TouchEvent) => {
      startOn(event);
      longPressHandlers.onTouchStart!(event);
    },
  };

  // A long touch brings the context menu of the browser as well: it is kept away. With a selection the context menu picks the message
  const onContextMenu = (event: React.MouseEvent) => {
    if ((event.target as Element).closest('a[href], img')) {
      return;
    }

    event.preventDefault();

    if (onLongPress) {
      onLongPress(message);
    } else if (opens) {
      setActionsOpened(true);
    }
  };
  const pressProps = { ...press, ...((opens || touch || onLongPress) && { onContextMenu }) };

  return {
    actionsDisplay: display as 'bar' | 'menu',
    actionsOpened,
    setActionsOpened,
    longPress,
    outsideRef,
    pressProps: longPress ? pressProps : undefined,
  };
}
