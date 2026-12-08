import { useMutationObserverTarget } from '@mantine/hooks';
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

/** Every message of the list by index, also those that virtualization does not render */
export interface MessageRows {
  count: number;
  indexOf: (item: HTMLElement) => number;

  /** Where the message at `index` starts in the list */
  top: (index: number) => number;
  focus: (index: number) => void;
}

/** The rendered messages, which are all of them without virtualization */
function renderedRows(viewport: HTMLElement): MessageRows {
  const items = getItems(viewport);
  return {
    count: items.length,
    indexOf: (item) => items.indexOf(item),
    top: (index) => items[index].offsetTop,
    focus: (index) => items[index].focus(),
  };
}

/** The message a page away from `from`, and at least the next one */
function pageFrom(rows: MessageRows, from: number, direction: 1 | -1, page: number) {
  const start = rows.top(from);
  let index = from;

  while (index + direction >= 0 && index + direction < rows.count) {
    index += direction;

    if (Math.abs(rows.top(index) - start) >= page) {
      break;
    }
  }

  return index;
}

const MOVES: Record<string, (rows: MessageRows, from: number, page: number) => number> = {
  ArrowUp: (_rows, from) => from - 1,
  ArrowDown: (_rows, from) => from + 1,
  Home: () => 0,
  End: (rows) => rows.count - 1,
  PageUp: (rows, from, page) => pageFrom(rows, from, -1, page),
  PageDown: (rows, from, page) => pageFrom(rows, from, 1, page),
};

/** Picks or drops the message with the `id`; `false` when the list has no selection to change */
type Toggle = (id: string) => boolean;

/** Keys on a message: arrows, Home, End and the page keys move to another one; Enter and F2 go to its first control; Space picks it */
function onItemKey(
  event: React.KeyboardEvent,
  viewport: HTMLElement,
  item: HTMLElement,
  toggle: Toggle,
  rows: MessageRows
) {
  const move = MOVES[event.key];

  if (event.key === ' ') {
    if (toggle(item.dataset.messageId!)) {
      event.preventDefault();
    }
  } else if (move) {
    const to = move(rows, rows.indexOf(item), viewport.clientHeight);
    event.preventDefault();

    if (to >= 0 && to < rows.count) {
      rows.focus(to);
    }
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

/** Takes the controls of a message out of the tab order */
function syncControls(item: HTMLElement) {
  getControls(item).forEach((control) => {
    control.setAttribute('tabindex', '-1');

    // Escape on a control goes back to its message: a Modal or Drawer around the list stays open for it
    if (!inDialogOf(item, control)) {
      control.setAttribute('data-mantine-stop-propagation', 'true');
    }
  });
}

/** Gives the tab stop focus when the page has it and the list had it: a control went away with it */
function refocus(stop: HTMLElement | null, { owns }: Active) {
  if (owns && document.activeElement === document.body) {
    stop?.focus();
  }
}

/** The message that should be the tab stop: the active one, or the one in its place once it is gone */
function findStop(viewport: HTMLElement, active: Active) {
  const items = getItems(viewport);
  return (
    items.find((item) => item.dataset.messageId === active.id) ??
    items[Math.min(active.index, items.length - 1)] ??
    items.at(-1) ??
    null
  );
}

const itemOf = (viewport: HTMLElement, target: Node) =>
  viewport.contains(target) ? (target as Element).closest<HTMLElement>(ITEM) : null;

/** The messages inside a node that came into the list */
const itemsIn = (node: Node) =>
  node instanceof HTMLElement
    ? [...(node.matches(ITEM) ? [node] : []), ...node.querySelectorAll<HTMLElement>(ITEM)]
    : [];

interface Changes {
  /** The messages whose controls to sync: those whose content changed and those that came */
  items: Set<HTMLElement>;

  /** Messages came or went: the tab stop may move */
  moved: boolean;
}

/** Adds what `records` changed: a record inside a message changed that message, any other one moved the messages */
function collect(viewport: HTMLElement, records: MutationRecord[], changes: Changes) {
  records.forEach((record) => {
    const item = itemOf(viewport, record.target);

    if (item) {
      changes.items.add(item);
    } else {
      changes.moved = true;
      record.addedNodes.forEach((node) =>
        itemsIn(node).forEach((added) => changes.items.add(added))
      );
    }
  });
}

/**
 * Keeps the tab stop and the controls in step with what the app renders: the controls of the
 * messages that change or come, and the tab stop of the old and the new message only; once a frame
 */
function useTabStopSync(viewportRef: React.RefObject<HTMLDivElement | null>, active: Active) {
  const stop = useRef<HTMLElement | null>(null);
  const frame = useRef(0);
  const changes = useRef<Changes>({ items: new Set(), moved: false });

  const moveStop = useCallback(
    (to: HTMLElement | null) => {
      if (stop.current !== to) {
        stop.current?.setAttribute('tabindex', '-1');
      }

      to?.setAttribute('tabindex', '0');
      stop.current = to;
      refocus(to, active);
    },
    [active]
  );

  const flush = () => {
    const { items, moved } = changes.current;
    frame.current = 0;
    changes.current = { items: new Set(), moved: false };
    items.forEach(syncControls);

    if (moved) {
      moveStop(findStop(viewportRef.current!, active));
    } else {
      refocus(stop.current, active);
    }
  };

  useMutationObserverTarget(
    (records) => {
      collect(viewportRef.current!, records, changes.current);
      frame.current ||= requestAnimationFrame(flush);
    },
    { childList: true, subtree: true },
    () => viewportRef.current!
  );

  useEffect(() => {
    const viewport = viewportRef.current!;
    getItems(viewport).forEach(syncControls);
    moveStop(findStop(viewport, active));
    return () => cancelAnimationFrame(frame.current);
  }, [viewportRef, active, moveStop]);

  return moveStop;
}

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
  toggle: Toggle,
  getRows: (viewport: HTMLElement) => MessageRows = renderedRows
) {
  const active = useRef<Active>({ index: -1, owns: false }).current;
  const moveStop = useTabStopSync(viewportRef, active);

  const onFocus = (event: React.FocusEvent<HTMLElement>) => {
    const viewport = viewportRef.current!;
    const item = itemOf(viewport, event.target);
    active.owns = true;

    if (item) {
      active.id = item.dataset.messageId;
      active.index = getItems(viewport).indexOf(item);
      moveStop(item);
    }
  };

  const onBlur = (event: React.FocusEvent<HTMLElement>) => {
    const viewport = viewportRef.current!;
    active.owns = false;

    // The reader leaves from the newest message: the tab stop goes on to the ones that arrive
    if (
      !viewport.contains(event.relatedTarget) &&
      getItems(viewport).at(-1)!.dataset.messageId === active.id
    ) {
      Object.assign(active, { id: undefined, index: -1 });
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
      onItemKey(event, viewport, item, toggle, getRows(viewport));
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
