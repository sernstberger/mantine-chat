import { useClickOutside, useLongPress, useMediaQuery, useUncontrolled } from '@mantine/hooks';
import type React from 'react';
import { useMessageListItem } from '../MessageList/MessageList.context';
import type { MessageProps } from './Message.types';

interface Options extends Pick<
  MessageProps,
  | 'message'
  | 'actionsDisplay'
  | 'actionsOpened'
  | 'defaultActionsOpened'
  | 'onActionsOpenedChange'
  | 'onLongPress'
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
  const { message, actionsDisplay, editing, onLongPress } = options;
  const [actionsOpened, setActionsOpened] = useUncontrolled({
    value: options.actionsOpened,
    defaultValue: options.defaultActionsOpened,
    finalValue: false,
    onChange: options.onActionsOpenedChange,
  });
  const listTouch = useMessageListItem()?.touch;
  const inList = listTouch !== undefined;
  // In a list the list reads the query once; 'not all' never matches, so this never updates
  const ownTouch = useMediaQuery(inList ? 'not all' : '(hover: none)', inList ? false : undefined);
  const touch = inList ? listTouch : ownTouch;
  const answer = message.role === 'assistant';
  const auto = touch && !answer ? 'menu' : 'bar';
  const display = actionsDisplay === 'bar' || actionsDisplay === 'menu' ? actionsDisplay : auto;
  const touchBar = Boolean(touch) && display === 'bar' && !answer;
  const opens = display === 'menu' || touchBar;
  const longPress = !editing && !message.deleted && Boolean(onLongPress || opens);
  const open = () => (onLongPress ? onLongPress(message) : setActionsOpened(true));
  const press = useLongPress(open, {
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

  // A long touch brings the context menu of the browser as well: there it is kept away, and `onLongPress` alone answers
  const onContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();

    if (opens && !(onLongPress && touch)) {
      setActionsOpened(true);
    }
  };
  const pressProps = { ...press, ...((opens || touch) && { onContextMenu }) };

  return {
    actionsDisplay: display as 'bar' | 'menu',
    actionsOpened,
    setActionsOpened,
    longPress,
    outsideRef,
    pressProps: longPress ? pressProps : undefined,
  };
}
