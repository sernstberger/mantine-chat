import { useIsomorphicEffect, useReducedMotion } from '@mantine/hooks';
import { Component, createElement, useCallback, useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../types';
import { useLoadOlder } from './use-load-older';

export interface ListScrollOptions {
  viewportRef: React.RefObject<HTMLDivElement | null>;

  /** Keep the newest message in view */
  autoScroll: boolean;

  /** `id` of the oldest message */
  firstId?: string;

  /** `id` of the newest message */
  lastId?: string;

  /** The messages: the list reads its height again when they change */
  messages: ChatMessage[];

  /** The current user wrote one of the messages after the one with `id` */
  ownSince: (id?: string) => boolean;
  onLoadOlder?: () => void;
  hasOlder?: boolean;
  loadingOlder?: boolean;

  /** Called when the list stops following the newest message (`false`) and starts again (`true`) */
  onFollowChange?: (following: boolean) => void;

  /** Scrolls through the virtualizer, which renders only some messages and keeps them in place itself */
  scrollBy?: (delta: number) => void;
}

interface Anchor {
  id: string;
  top: number;

  /** `offsetTop` of the message: in its row with virtualization */
  offset: number;
}

interface Snapshot {
  first?: string;
  last?: string;
  height: number;
}

const AT_BOTTOM_THRESHOLD_PX = 80;

export function findItem(viewport: HTMLElement, id: string) {
  return Array.from(viewport.querySelectorAll<HTMLElement>('[data-message-id]')).find(
    (element) => element.dataset.messageId === id
  );
}

const topIn = (viewport: HTMLElement, element: HTMLElement) =>
  element.getBoundingClientRect().top - viewport.getBoundingClientRect().top;

/** The first message that reaches into the viewport, and how far from its top it sits */
function firstItemInView(viewport: HTMLElement): Anchor | null {
  const viewportTop = viewport.getBoundingClientRect().top;
  const found = Array.from(viewport.querySelectorAll<HTMLElement>('[data-message-id]')).find(
    (element) => element.getBoundingClientRect().bottom > viewportTop
  );
  return found
    ? { id: found.dataset.messageId!, top: topIn(viewport, found), offset: found.offsetTop }
    : null;
}

/** Puts the message that was in view back where it was, after older messages were added above it */
function keepInView(
  viewport: HTMLElement,
  anchor: Anchor | null,
  heightBefore: number,
  scrollBy: ListScrollOptions['scrollBy']
) {
  const element = anchor && findItem(viewport, anchor.id);

  // The virtualizer keeps the row of the message in place; a divider that went away above the message moves it in its row
  if (scrollBy) {
    if (element) {
      scrollBy(element.offsetTop - anchor.offset);
    }

    return;
  }

  viewport.scrollTop += element
    ? topIn(viewport, element) - anchor.top
    : viewport.scrollHeight - heightBefore;
}

interface SnapshotProps {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  firstId?: string;
  anchor: React.RefObject<Anchor | null>;
}

/**
 * Reads the message in view before a commit that changes the oldest message, while the DOM is
 * still the old one: `anchor` is that message once the commit is done
 */
class PrependSnapshot extends Component<SnapshotProps> {
  // No hook runs between the render and the DOM changes: getSnapshotBeforeUpdate is React's way
  getSnapshotBeforeUpdate(previous: SnapshotProps) {
    const { firstId, viewportRef } = this.props;
    const firstChanged = previous.firstId !== undefined && previous.firstId !== firstId;
    return firstChanged ? firstItemInView(viewportRef.current!) : null;
  }

  componentDidUpdate(_props: SnapshotProps, _state: unknown, snapshot: Anchor | null) {
    this.props.anchor.current = snapshot;
  }

  render() {
    return null;
  }
}

/**
 * Tracks the first and last `id` during render: `prependingOlder` is true in the commit that adds
 * older messages, so the live log is already aria-busy in it. `snapshot` renders the part that
 * reads `anchor`, the message that was in view before that commit
 */
function usePrepend(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  first?: string,
  last?: string
) {
  const anchor = useRef<Anchor | null>(null);
  const [ids, setIds] = useState({ first, last });
  const [prependingOlder, setPrependingOlder] = useState(false);

  if (ids.first !== first || ids.last !== last) {
    setIds({ first, last });
    setPrependingOlder(ids.first !== undefined && first !== ids.first && last === ids.last);
  }

  useEffect(() => {
    if (prependingOlder) {
      setPrependingOlder(false);
    }
  }, [prependingOlder]);

  return {
    anchor,
    prependingOlder,
    snapshot: createElement(PrependSnapshot, { viewportRef, firstId: first, anchor }),
  };
}

/** Calls `onResize` when the viewport or its content changes size, without a render */
function useViewportResize(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  onResize: (viewport: HTMLDivElement) => void
) {
  const latest = useRef(onResize);
  latest.current = onResize;

  // Not useResizeObserver: it keeps the size in state, which would render the whole list to scroll
  useEffect(() => {
    const viewport = viewportRef.current!;
    const observer = new ResizeObserver(() => latest.current(viewport));
    observer.observe(viewport);
    observer.observe(viewport.firstElementChild!);
    return () => observer.disconnect();
  }, [viewportRef]);
}

/** What changed between two renders of the list */
function changeSince(messages: ChatMessage[], before: Snapshot, firstId?: string, lastId?: string) {
  const kept = (id?: string) => id !== undefined && messages.some((message) => message.id === id);
  // Older messages came or the oldest went, also as new ones arrive: the old first or last message is still there
  const continued = kept(before.first) || kept(before.last);

  return {
    same: firstId === before.first && lastId === before.last,
    prepended: before.first !== undefined && firstId !== before.first && continued,
    fresh: firstId !== before.first && !continued,
    newLast: lastId !== before.last,
  };
}

/** Whether the list follows the newest message, and the scroll that makes it follow again */
function useFollowing(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  onFollowChange: ListScrollOptions['onFollowChange']
) {
  const atBottom = useRef(true);
  const reduceMotion = useReducedMotion();
  const latest = useRef({ onFollowChange, reduceMotion });
  latest.current = { onFollowChange, reduceMotion };

  const setFollowing = useCallback((following: boolean) => {
    if (atBottom.current !== following) {
      atBottom.current = following;
      latest.current.onFollowChange?.(following);
    }
  }, []);

  const scrollToBottom = useCallback(
    (instant = false) => {
      const viewport = viewportRef.current!;
      setFollowing(true);
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior: instant || latest.current.reduceMotion ? 'auto' : 'smooth',
      });
    },
    [viewportRef, setFollowing]
  );

  return { atBottom, setFollowing, scrollToBottom };
}

const HIGHLIGHT_MS = 1500;

/** Scrolls to a message by `id` once `reveal` has it rendered, moves focus to it and returns the `id` while it flashes */
export function useScrollToMessage(
  onScrolled: () => void,
  reveal: (id: string, then: (item: HTMLElement) => void) => void
) {
  const reduceMotion = useReducedMotion();
  const [highlighted, setHighlighted] = useState<string | null>(null);

  useEffect(() => {
    if (highlighted !== null) {
      const timeout = setTimeout(() => setHighlighted(null), HIGHLIGHT_MS);
      return () => clearTimeout(timeout);
    }

    return undefined;
  }, [highlighted]);

  const scrollToMessage = useCallback(
    (messageId: string) =>
      reveal(messageId, (item) => {
        item.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
        item.focus({ preventScroll: true });
        // An instant scroll is over before the render below, which would take it for the list's own
        onScrolled();
        setHighlighted(messageId);
      }),
    [reveal, reduceMotion, onScrolled]
  );

  return { highlighted, scrollToMessage };
}

/**
 * Viewport behaviour of a message list. Opens at the newest message; follows new messages, and the
 * newest one as it grows, while the reader is at the bottom or when they wrote one of them; keeps
 * the view steady when older messages are prepended; asks for older messages while the top is in view. Only
 * the reader moving up ends following, by any distance: growing content, a resize or the list's own
 * scrolls never do.
 */
export function useListScroll(options: ListScrollOptions) {
  const { viewportRef, autoScroll, firstId, lastId, ownSince, loadingOlder = false } = options;
  const lastScrollTop = useRef(0);
  const previous = useRef<Snapshot>({ height: 0 });
  const { atBottom, setFollowing, scrollToBottom } = useFollowing(
    viewportRef,
    options.onFollowChange
  );
  const { anchor, prependingOlder, snapshot } = usePrepend(viewportRef, firstId, lastId);

  const follow = () => {
    const viewport = viewportRef.current!;
    const before = previous.current;
    const { same, prepended, fresh, newLast } = changeSince(
      options.messages,
      before,
      firstId,
      lastId
    );
    previous.current = { first: firstId, last: lastId, height: viewport.scrollHeight };

    if (same) {
      if (autoScroll && atBottom.current && viewport.scrollHeight > before.height) {
        viewport.scrollTop = viewport.scrollHeight;
      }

      return;
    }

    if (prepended) {
      keepInView(viewport, anchor.current, before.height, options.scrollBy);
    }

    if (autoScroll && newLast && (fresh || atBottom.current || ownSince(before.last))) {
      scrollToBottom(fresh);
    }
  };

  useIsomorphicEffect(() => {
    follow();
    // The list's own moves are not the reader's
    lastScrollTop.current = viewportRef.current!.scrollTop;
  }, [firstId, lastId, options.messages]);

  // After the effect above, so the list is at the newest message before it asks for older ones
  const maybeLoadOlder = useLoadOlder(options);

  useViewportResize(viewportRef, (viewport) => {
    if (autoScroll && atBottom.current) {
      viewport.scrollTop = viewport.scrollHeight;
    }

    lastScrollTop.current = viewport.scrollTop;
    previous.current.height = viewport.scrollHeight;
    maybeLoadOlder(true);
  });

  const onScrollPositionChange = () => {
    const viewport = viewportRef.current!;
    const { scrollTop } = viewport;
    const movedUp = scrollTop < lastScrollTop.current;
    lastScrollTop.current = scrollTop;

    const fromBottom = viewport.scrollHeight - scrollTop - viewport.clientHeight;

    // Content that grows or a viewport that shrinks also leaves the bottom, without the reader
    // moving: those keep following, and the list scrolls back down. Content that shrinks moves
    // the view up to the new bottom, which is not the reader either
    if (movedUp && fromBottom > 1) {
      setFollowing(false);
    } else if (fromBottom <= AT_BOTTOM_THRESHOLD_PX) {
      setFollowing(true);
    }

    maybeLoadOlder(false);
  };

  return {
    onScrollPositionChange,
    scrollToBottom,
    busy: loadingOlder || prependingOlder,
    snapshot,
  };
}
