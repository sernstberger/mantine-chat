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
const FOLLOW_SCROLL_MS = 600;
const KEYS_UP = ['ArrowUp', 'PageUp', 'Home'];
const KEYS_DOWN = ['ArrowDown', 'PageDown', 'End', ' '];

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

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
 * steady when older messages are prepended; asks for older messages while the top is in view. The
 * reader's own wheel, keys, touch or scrollbar drag end following at once, even while new messages
 * arrive faster than its scrolls settle.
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
  const ignoreScrollPositionUntil = useRef(0);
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
    const prepending = ids.first !== undefined && firstId !== ids.first && lastId === ids.last;
    setIds({ first: firstId, last: lastId });
    setPrependingOlder(prepending);
    // Read before the commit that adds the older messages, so the message in view stays where it is
    prependAnchor.current = prepending ? firstItemInView(viewportRef.current!) : null;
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

  useIsomorphicEffect(() => {
    const viewport = viewportRef.current!;
    const before = previous.current;
    previous.current = { first: firstId, last: lastId, height: viewport.scrollHeight };

    if (firstId === before.first && lastId === before.last) {
      if (autoScroll && atBottom.current && viewport.scrollHeight > before.height) {
        viewport.scrollTop = viewport.scrollHeight;
      }

      return;
    }

    const prepended =
      before.first !== undefined && firstId !== before.first && lastId === before.last;

    if (prepended) {
      const anchor = prependAnchor.current;
      const element = anchor && findItem(viewport, anchor.id);
      viewport.scrollTop += element
        ? topIn(viewport, element) - anchor.top
        : viewport.scrollHeight - before.height;
      return;
    }

    if (!autoScroll) {
      return;
    }

    const fresh = firstId !== before.first;

    if (fresh || atBottom.current || lastIsOwn) {
      setFollowing(true);
      ignoreScrollPositionUntil.current = Date.now() + FOLLOW_SCROLL_MS;
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior: fresh || reduceMotion ? 'auto' : 'smooth',
      });
    }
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

      previous.current.height = viewport.scrollHeight;
      maybeLoadOlder(true);
    });
    const scrollAreaContent = viewport.firstElementChild!;
    observer.observe(viewport);
    observer.observe(scrollAreaContent);

    // The list ignores scroll positions while its own follow scrolls settle; the reader's intent
    // ends that at once, and an upward intent stops following before the next message can arrive
    const stopIgnoring = () => {
      ignoreScrollPositionUntil.current = 0;
    };
    const leave = () => {
      stopIgnoring();
      setFollowing(false);
    };
    const onWheel = (event: WheelEvent) => (event.deltaY < 0 ? leave() : stopIgnoring());
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditable(event.target)) {
        return;
      }

      if (KEYS_UP.includes(event.key)) {
        leave();
      } else if (KEYS_DOWN.includes(event.key)) {
        stopIgnoring();
      }
    };
    let touchY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0].clientY;
    };
    // A finger moving down scrolls the content up
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0].clientY;
      if (y > touchY) {
        leave();
      } else {
        stopIgnoring();
      }
      touchY = y;
    };
    // The ScrollArea's scrollbars sit beside the viewport
    const scrollArea = viewport.parentElement!;
    const onPointerDown = (event: PointerEvent) => {
      if (!viewport.contains(event.target as Node)) {
        stopIgnoring();
      }
    };
    viewport.addEventListener('wheel', onWheel, { passive: true });
    viewport.addEventListener('keydown', onKeyDown);
    viewport.addEventListener('touchstart', onTouchStart, { passive: true });
    viewport.addEventListener('touchmove', onTouchMove, { passive: true });
    scrollArea.addEventListener('pointerdown', onPointerDown);

    return () => {
      viewport.removeEventListener('wheel', onWheel);
      viewport.removeEventListener('keydown', onKeyDown);
      viewport.removeEventListener('touchstart', onTouchStart);
      viewport.removeEventListener('touchmove', onTouchMove);
      scrollArea.removeEventListener('pointerdown', onPointerDown);
      observer.disconnect();
    };
  }, [maybeLoadOlder, setFollowing]);

  const onScrollPositionChange = () => {
    const viewport = viewportRef.current!;

    if (Date.now() >= ignoreScrollPositionUntil.current) {
      setFollowing(
        viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= AT_BOTTOM_THRESHOLD_PX
      );
    }

    maybeLoadOlder(false);
  };

  const reduceMotionRef = useRef(reduceMotion);
  reduceMotionRef.current = reduceMotion;
  const scrollToBottom = useCallback(() => {
    const viewport = viewportRef.current!;
    setFollowing(true);
    ignoreScrollPositionUntil.current = Date.now() + FOLLOW_SCROLL_MS;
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
