import { useClickOutside, useLongPress, useMediaQuery } from '@mantine/hooks';
import React, { useImperativeHandle, useState } from 'react';
import type { MessageActionsDisplay } from './MessageAction';
import type { MessageProps } from './Message.types';

/** Opens and closes the actions of a message from code: the menu, or the bar that otherwise shows on hover */
export interface MessageActionsHandle {
  open: () => void;
  close: () => void;
  toggle: () => void;
}

interface Options extends Pick<
  MessageProps,
  'message' | 'actionsDisplay' | 'actionsRef' | 'onLongPress'
> {
  editing: boolean;
}

/**
 * How the actions show: a bar, or one menu that a long press and the context menu of the
 * message open. `'auto'` is the menu where nothing hovers; an assistant answer keeps its row.
 * Where nothing hovers a long press shows the bar as well, until a press outside the message;
 * `onLongPress` takes the long press for the app instead
 */
export function useActionsMenu(options: Options) {
  const { message, actionsDisplay, actionsRef, editing, onLongPress } = options;
  const [actionsOpened, setActionsOpened] = useState(false);
  const touch = useMediaQuery('(hover: none)');
  const answer = message.role === 'assistant';
  const auto: MessageActionsDisplay = touch && !answer ? 'menu' : 'bar';
  const display = actionsDisplay === 'auto' ? auto : actionsDisplay!;
  const touchBar = Boolean(touch) && display === 'bar' && !answer;
  const opens = display === 'menu' || touchBar;
  const longPress = !editing && !message.deleted && Boolean(onLongPress || opens);
  const open = () => (onLongPress ? onLongPress(message) : setActionsOpened(true));
  const press = useLongPress(open, {
    cancelOnMove: true,
    // No mouse events after the touch: the press they would make outside the menu closes it
    onFinish: (event) => event.preventDefault(),
  });
  const outsideRef = useClickOutside<HTMLDivElement>(() => touchBar && setActionsOpened(false));

  useImperativeHandle(
    actionsRef,
    () => ({
      open: () => setActionsOpened(true),
      close: () => setActionsOpened(false),
      toggle: () => setActionsOpened((opened) => !opened),
    }),
    []
  );

  // A long touch brings the context menu of the browser as well: there it is kept away, and `onLongPress` alone answers
  const onContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();

    if (opens && !(onLongPress && touch)) {
      setActionsOpened(true);
    }
  };
  const pressProps = { ...press, ...((opens || touch) && { onContextMenu }) };

  return {
    actionsDisplay: display,
    actionsOpened,
    setActionsOpened,
    longPress,
    outsideRef,
    pressProps: longPress ? pressProps : undefined,
  };
}
