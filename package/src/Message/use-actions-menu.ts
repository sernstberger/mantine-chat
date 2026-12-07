import { useLongPress, useMediaQuery } from '@mantine/hooks';
import React, { useImperativeHandle, useState } from 'react';
import type { MessageActionsDisplay } from './MessageAction';
import type { MessageProps } from './Message.types';

/** Opens and closes the actions of a message from code: the menu, or the bar that otherwise shows on hover */
export interface MessageActionsHandle {
  open: () => void;
  close: () => void;
  toggle: () => void;
}

interface Options extends Pick<MessageProps, 'message' | 'actionsDisplay' | 'actionsRef'> {
  editing: boolean;
}

/**
 * How the actions show: a bar, or one menu that a long press and the context menu of the
 * message open. `'auto'` is the menu where nothing hovers; an assistant answer keeps its row
 */
export function useActionsMenu({ message, actionsDisplay, actionsRef, editing }: Options) {
  const [actionsOpened, setActionsOpened] = useState(false);
  const touch = useMediaQuery('(hover: none)');
  const auto: MessageActionsDisplay = touch && message.role !== 'assistant' ? 'menu' : 'bar';
  const display = actionsDisplay === 'auto' ? auto : actionsDisplay!;
  const pressable = display === 'menu' && !editing && !message.deleted;
  const longPress = useLongPress(() => setActionsOpened(true), {
    cancelOnMove: true,
    // No mouse events after the touch: the press they would make outside the menu closes it
    onFinish: (event) => event.preventDefault(),
  });

  useImperativeHandle(
    actionsRef,
    () => ({
      open: () => setActionsOpened(true),
      close: () => setActionsOpened(false),
      toggle: () => setActionsOpened((opened) => !opened),
    }),
    []
  );

  const pressProps = {
    ...longPress,
    onContextMenu: (event: React.MouseEvent) => {
      event.preventDefault();
      setActionsOpened(true);
    },
  };

  return {
    actionsDisplay: display,
    actionsOpened,
    setActionsOpened,
    pressProps: pressable ? pressProps : undefined,
  };
}
