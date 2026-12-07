import { useIsomorphicEffect, useReducedMotion } from '@mantine/hooks';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseMessageListOptions {
  /** Keep the newest message in view */
  autoScroll: boolean;

  /** `id` of the oldest message */
  firstId?: string;

  /** `id` of the newest message */
  lastId?: string;

  /** The newest message was written by the current user */
  lastIsOwn: boolean;
  onLoadOlder?: () => void;
  hasOlder?: boolean;
  loadingOlder?: boolean;

  /** Called when the list stops following the newest message (`false`) and starts again (`true`) */
  onFollowChange?: (following: boolean) => void;
}

const AT_BOTTOM_THRESHOLD_PX = 80;
const LOAD_OLDER_THRESHOLD_PX = 120;
function findItem(viewport: HTMLElement, id: string) {
  return Array.from(viewport.querySelectorAll<HTMLElement>('[data-message-id]')).find(
    (element) => element.dataset.messageId === id
  );
}

const topIn = (viewport: HTMLElement, element: HTMLElement) =>
  element.getBoundingClientRect().top - viewport.getBoundingClientRect().top;

/** The first message that reaches into the viewport, and how far from its top it sits */
function firstItemInView(viewport: HTMLElement) {
  const viewportTop = viewport.getBoundingClientRect().top;
  const found = Array.from(viewport.querySelectorAll<HTMLElement>('[data-message-id]')).find(
    (element) => element.getBoundingClientRect().bottom > viewportTop
  );
  return found ? { id: found.dataset.messageId!, top: topIn(viewport, found) } : null;
}

/**
 * Viewport behaviour of a message list. Opens at the newest message; follows new messages, and the
 * newest one as it grows, while the reader is at the bottom or when they wrote them; keeps the view
 * steady when older messages are prepended; asks for older messages while the top is in view. Only
 * the reader moving up ends following, by any distance: growing content, a resize or the list's own
 * scrolls never do.
 */
export function useMessageList({
  autoScroll,
  firstId,
  lastId,
  lastIsOwn,
  onLoadOlder,
  hasOlder = false,
  loadingOlder = false,
  onFollowChange,
}: UseMessageListOptions) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const lastScrollTop = useRef(0);
  const previous = useRef<{ first?: string; last?: string; height: number }>({ height: 0 });
  const reduceMotion = useReducedMotion();
  const loadOlderRequestedForFirstId = useRef<string | undefined>(undefined);
  // Never reset, so a load that fails without adding messages is not asked again until the reader scrolls
  const loadOlderAskedUnpromptedForFirstId = useRef<string | undefined>(undefined);
  const positioned = useRef(false);
  const options = useRef({ onLoadOlder, hasOlder, loadingOlder, firstId, onFollowChange });
  options.current = { onLoadOlder, hasOlder, loadingOlder, firstId, onFollowChange };

  const setFollowing = useCallback((following: boolean) => {
    if (atBottom.current !== following) {
      atBottom.current = following;
      options.current.onFollowChange?.(following);
    }
  }, []);

  /** `unprompted`: not from a scroll, for example while the messages do not fill the view */
  const maybeLoadOlder = useCallback((unprompted: boolean) => {
    const {
      onLoadOlder: load,
      hasOlder: more,
      loadingOlder: loading,
      firstId: first,
    } = options.current;

    if (
      load &&
      more &&
      !loading &&
      positioned.current &&
      loadOlderRequestedForFirstId.current !== first &&
      !(unprompted && loadOlderAskedUnpromptedForFirstId.current === first) &&
      viewportRef.current!.scrollTop <= LOAD_OLDER_THRESHOLD_PX
    ) {
      loadOlderRequestedForFirstId.current = first;
      loadOlderAskedUnpromptedForFirstId.current = first;
      load();
    }
  }, []);
  const prependAnchor = useRef<{ id: string; top: number } | null>(null);

  // Set during render, so the live log is already aria-busy in the commit that prepends older messages
  const [ids, setIds] = useState({ first: firstId, last: lastId });
  const [prependingOlder, setPrependingOlder] = useState(false);

  if (ids.first !== firstId || ids.last !== lastId) {
    const firstChanged = ids.first !== undefined && firstId !== ids.first;
    setIds({ first: firstId, last: lastId });
    setPrependingOlder(firstChanged && lastId === ids.last);
    // Read before the commit that adds the older messages, so the message in view stays where it is
    prependAnchor.current = firstChanged ? firstItemInView(viewportRef.current!) : null;
  }

  useEffect(() => {
    if (prependingOlder) {
      setPrependingOlder(false);
    }
  }, [prependingOlder]);

  useIsomorphicEffect(() => {
    if (!loadingOlder) {
      loadOlderRequestedForFirstId.current = undefined;
    }
  }, [loadingOlder]);

  const follow = () => {
    const viewport = viewportRef.current!;
    const before = previous.current;
    previous.current = { first: firstId, last: lastId, height: viewport.scrollHeight };

    if (firstId === before.first && lastId === before.last) {
      if (autoScroll && atBottom.current && viewport.scrollHeight > before.height) {
        viewport.scrollTop = viewport.scrollHeight;
      }

      return;
    }

    // The old first message is still there when a new message arrives together with the older ones
    const prepended =
      before.first !== undefined &&
      firstId !== before.first &&
      (lastId === before.last || !!findItem(viewport, before.first));

    if (prepended) {
      const anchor = prependAnchor.current;
      const element = anchor && findItem(viewport, anchor.id);
      viewport.scrollTop += element
        ? topIn(viewport, element) - anchor.top
        : viewport.scrollHeight - before.height;

      if (lastId === before.last) {
        return;
      }
    }

    if (!autoScroll) {
      return;
    }

    const fresh = firstId !== before.first && !prepended;

    if (fresh || atBottom.current || lastIsOwn) {
      setFollowing(true);
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior: fresh || reduceMotion ? 'auto' : 'smooth',
      });
    }
  };

  useIsomorphicEffect(() => {
    follow();
    // The list's own moves are not the reader's
    lastScrollTop.current = viewportRef.current!.scrollTop;
  });

  useIsomorphicEffect(() => {
    if (firstId !== undefined) {
      positioned.current = true;
    }

    maybeLoadOlder(true);
  }, [hasOlder, loadingOlder, firstId, maybeLoadOlder]);

  // Not useResizeObserver: it keeps the size in state, which would render the whole list to scroll
  const autoScrollRef = useRef(autoScroll);
  autoScrollRef.current = autoScroll;
  useEffect(() => {
    const viewport = viewportRef.current!;
    const observer = new ResizeObserver(() => {
      if (autoScrollRef.current && atBottom.current) {
        viewport.scrollTop = viewport.scrollHeight;
      }

      lastScrollTop.current = viewport.scrollTop;
      previous.current.height = viewport.scrollHeight;
      maybeLoadOlder(true);
    });
    const scrollAreaContent = viewport.firstElementChild!;
    observer.observe(viewport);
    observer.observe(scrollAreaContent);

    return () => {
      observer.disconnect();
    };
  }, [maybeLoadOlder]);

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

  const reduceMotionRef = useRef(reduceMotion);
  reduceMotionRef.current = reduceMotion;
  const scrollToBottom = useCallback(() => {
    const viewport = viewportRef.current!;
    setFollowing(true);
    viewport.scrollTo({
      top: viewport.scrollHeight,
      behavior: reduceMotionRef.current ? 'auto' : 'smooth',
    });
  }, [setFollowing]);

  return {
    viewportRef,
    onScrollPositionChange,
    scrollToBottom,
    busy: loadingOlder || prependingOlder,
  };
}
