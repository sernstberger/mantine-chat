import React, { useCallback, useEffect, useRef } from 'react';

const ITEM = '[data-message-id]';
const CONTROLS =
  'a[href], button, input, select, textarea, summary, audio[controls], video[controls], [contenteditable], [tabindex]';

const getItems = (viewport: HTMLElement) =>
  Array.from(viewport.querySelectorAll<HTMLElement>(ITEM));

/** Anything that can take focus inside a message, whatever the app renders there: buttons, links, players, text boxes */
const getControls = (item: HTMLElement) =>
  Array.from(item.querySelectorAll<HTMLElement>(CONTROLS)).filter(
    (control) => !control.matches(':disabled')
  );

/** The control is in a dialog that the message renders in place: Escape closes that dialog */
function inDialogOf(item: HTMLElement, control: HTMLElement) {
  const dialog = control.closest('[aria-modal="true"]');
  return !!dialog && item.contains(dialog);
}

/** Focuses the first of `controls` that takes focus: a hidden one does not */
function focusFirst(controls: HTMLElement[]) {
  return controls.some((control) => {
    control.focus();
    return document.activeElement === control;
  });
}

/** The message a page away from `from`, and at least the next one */
function pageFrom(items: HTMLElement[], from: number, direction: 1 | -1, page: number) {
  const start = items[from].offsetTop;
  let index = from;

  while (items[index + direction]) {
    index += direction;

    if (Math.abs(items[index].offsetTop - start) >= page) {
      break;
    }
  }

  return index;
}

const MOVES: Record<string, (items: HTMLElement[], from: number, page: number) => number> = {
  ArrowUp: (_items, from) => from - 1,
  ArrowDown: (_items, from) => from + 1,
  Home: () => 0,
  End: (items) => items.length - 1,
  PageUp: (items, from, page) => pageFrom(items, from, -1, page),
  PageDown: (items, from, page) => pageFrom(items, from, 1, page),
};

/** Picks or drops the message with the `id`; `false` when the list has no selection to change */
type Toggle = (id: string) => boolean;

/** Keys on a message: arrows, Home, End and the page keys move to another one; Enter and F2 go to its first control; Space picks it */
function onItemKey(
  event: React.KeyboardEvent,
  viewport: HTMLElement,
  item: HTMLElement,
  toggle: Toggle
) {
  const move = MOVES[event.key];

  if (event.key === ' ') {
    if (toggle(item.dataset.messageId!)) {
      event.preventDefault();
    }
  } else if (move) {
    const items = getItems(viewport);
    event.preventDefault();
    items[move(items, items.indexOf(item), viewport.clientHeight)]?.focus();
  } else if (event.key === 'Enter' || event.key === 'F2') {
    if (focusFirst(getControls(item))) {
      event.preventDefault();
    }
  }
}

/** Keys on a control of a message: Tab and Shift+Tab go around its controls */
function onControlKey(event: React.KeyboardEvent, item: HTMLElement, control: HTMLElement) {
  if (event.key === 'Tab') {
    const controls = getControls(item);
    const from = controls.indexOf(control);
    const order = [...controls.slice(from + 1), ...controls.slice(0, from)];
    event.preventDefault();
    focusFirst(event.shiftKey ? order.reverse() : order);
  }
}

interface Active {
  id?: string;
  index: number;
  owns: boolean;
}

/** Marks the tab stop and takes the controls out of the tab order; gives the stop focus when the page has it and the list had it */
function syncTabStop(viewport: HTMLElement, { id, index, owns }: Active) {
  const items = getItems(viewport);
  const stop =
    items.find((item) => item.dataset.messageId === id) ??
    items[Math.min(index, items.length - 1)] ??
    items.at(-1);

  items.forEach((item) => {
    item.setAttribute('tabindex', item === stop ? '0' : '-1');
    getControls(item).forEach((control) => {
      control.setAttribute('tabindex', '-1');

      // Escape on a control goes back to its message: a Modal or Drawer around the list stays open for it
      if (!inDialogOf(item, control)) {
        control.setAttribute('data-mantine-stop-propagation', 'true');
      }
    });
  });

  if (owns && document.activeElement === document.body) {
    stop?.focus();
  }
}

const itemOf = (viewport: HTMLElement, target: HTMLElement) =>
  viewport.contains(target) ? target.closest<HTMLElement>(ITEM) : null;

/** The message of the control that Escape was pressed on */
function escapedFrom(viewport: HTMLElement, event: React.KeyboardEvent) {
  const target = event.target as HTMLElement;
  const item = itemOf(viewport, target);
  return event.key === 'Escape' && item !== target ? item : null;
}

/**
 * Keyboard model of a message list, with Toolbar's way of keeping one tab stop: the tab stop is
 * the message that had focus last, the newest one at first, and the controls inside messages
 * are out of the tab order. The tab stop stays the newest message when the reader leaves the list
 * from it. A control that goes away while it has focus gives focus to its message,
 * or to the nearest one when the message is gone too. Space on a message calls `toggle`
 */
export function useMessageNavigation(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  toggle: Toggle
) {
  const active = useRef<Active>({ index: -1, owns: false });
  const sync = useCallback(() => syncTabStop(viewportRef.current!, active.current), [viewportRef]);

  useEffect(() => {
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(viewportRef.current!, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [sync, viewportRef]);

  const onFocus = (event: React.FocusEvent<HTMLElement>) => {
    const viewport = viewportRef.current!;
    const item = itemOf(viewport, event.target);
    active.current.owns = true;

    if (item) {
      active.current.id = item.dataset.messageId;
      active.current.index = getItems(viewport).indexOf(item);
      sync();
    }
  };

  const onBlur = (event: React.FocusEvent<HTMLElement>) => {
    const viewport = viewportRef.current!;
    const newest = getItems(viewport).at(-1)!.dataset.messageId;
    active.current.owns = false;

    // The reader leaves from the newest message: the tab stop goes on to the ones that arrive
    if (!viewport.contains(event.relatedTarget) && newest === active.current.id) {
      active.current = { index: -1, owns: false };
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const viewport = viewportRef.current!;
    const target = event.target as HTMLElement;
    const item = itemOf(viewport, target);

    // Escape went back to the message in the capture phase: what is around the list does not get it
    if (escapedFrom(viewport, event)) {
      event.stopPropagation();
    }

    if (item === target) {
      onItemKey(event, viewport, item, toggle);
    } else if (item) {
      onControlKey(event, item, target);
    }
  };

  // While the key goes down to the control: a control may keep Escape to itself, as the target of a Tooltip does
  const onKeyDownCapture = (event: React.KeyboardEvent<HTMLElement>) => {
    const item = escapedFrom(viewportRef.current!, event);

    if (item) {
      item.focus();
      // The key is used: a native dialog around the list stays open
      event.preventDefault();
    }
  };

  const focusLast = () => getItems(viewportRef.current!).at(-1)?.focus({ preventScroll: true });

  return { handlers: { onFocus, onBlur, onKeyDown, onKeyDownCapture }, focusLast };
}
