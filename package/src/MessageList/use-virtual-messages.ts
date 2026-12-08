import { useElementSize, useIsomorphicEffect } from '@mantine/hooks';
import { defaultRangeExtractor, Range, useVirtualizer } from '@tanstack/react-virtual';
import React, { useCallback, useRef, useState } from 'react';
import type { ChatMessage } from '../types';
import { findItem } from './use-message-list';

export interface MessageListVirtualScrollConfig {
  /** Messages rendered above and below the view @default 10 */
  overscan?: number;

  /** Height in px of the message at `index` before it is measured @default () => 72 */
  estimateSize?: (index: number) => number;
}

interface Options {
  enabled: boolean;
  messages: ChatMessage[];
  viewportRef: React.RefObject<HTMLDivElement | null>;
  config?: MessageListVirtualScrollConfig;
}

const estimateSize = () => 72;

/** Where `element` starts in the scrolled content of `viewport` */
const offsetIn = (viewport: HTMLElement, element: HTMLElement) =>
  element.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop;

/**
 * Renders the messages in view. The newest message stays rendered, so it is the tab stop, and so
 * does the one with focus or the one that `reveal` was called for, wherever the reader scrolls
 */
export function useVirtualMessages({ enabled, messages, viewportRef, config }: Options) {
  const sizerRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState<string>();
  const topSection = useElementSize<HTMLDivElement>();
  const topSectionRef: (node: HTMLDivElement | null) => void = topSection.ref;
  const [scrollMargin, setScrollMargin] = useState(0);
  const pending = useRef<{ id: string; then: (item: HTMLElement) => void }>(null);
  const pinnedIndex = messages.findIndex((message) => message.id === pinned);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  // A new key function rebuilds every measurement: only when the ids change, not on each streamed chunk
  const ids = messages.map((message) => message.id).join(' ');
  const getItemKey = useCallback((index: number) => messagesRef.current[index].id, [ids]);
  const rangeExtractor = useCallback(
    (range: Range) =>
      [...new Set([...defaultRangeExtractor(range), pinnedIndex, range.count - 1])]
        .filter((index) => index >= 0)
        .sort((a, b) => a - b),
    [pinnedIndex]
  );

  const virtualizer = useVirtualizer({
    enabled,
    count: messages.length,
    getScrollElement: () => viewportRef.current,
    getItemKey,
    estimateSize: config?.estimateSize ?? estimateSize,
    overscan: config?.overscan ?? 10,
    // Keeps the message in view where it was when older messages are added above it
    anchorTo: 'end',
    // Measures in the next frame: a render inside the observer's callback is a ResizeObserver loop error in WebKit
    useAnimationFrameWithResizeObserver: true,
    scrollMargin,
    rangeExtractor,
  });

  /** Calls `then` with the message once it is rendered: at once, or after the render that adds it */
  const reveal = useCallback(
    (id: string, then: (item: HTMLElement) => void) => {
      const item = findItem(viewportRef.current!, id);

      if (item) {
        then(item);
      } else if (enabled && messages.some((message) => message.id === id)) {
        pending.current = { id, then };
        setPinned(id);
      }
    },
    [viewportRef, enabled, messages]
  );

  useIsomorphicEffect(() => {
    setScrollMargin(sizerRef.current ? offsetIn(viewportRef.current!, sizerRef.current) : 0);
  }, [enabled, messages.length, topSection.height]);

  useIsomorphicEffect(() => {
    const request = pending.current;
    const item = request && findItem(viewportRef.current!, request.id);

    if (item) {
      pending.current = null;
      request.then(item);
    }
  });

  const onFocus = (event: React.FocusEvent<HTMLElement>) => {
    const item = event.target.closest<HTMLElement>('[data-message-id]');

    if (enabled && item) {
      setPinned(item.dataset.messageId);
    }
  };

  const scrollBy = enabled ? (delta: number) => virtualizer.scrollBy(delta) : undefined;

  return {
    enabled,
    virtualizer,
    sizerRef,
    topSectionRef,
    reveal,
    onFocus,
    scrollBy,
  };
}

export type VirtualMessages = ReturnType<typeof useVirtualMessages>;
