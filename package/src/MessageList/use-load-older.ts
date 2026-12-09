import { useIsomorphicEffect } from '@mantine/hooks';
import { useCallback, useRef } from 'react';

export interface UseLoadOlderOptions {
  viewportRef: React.RefObject<HTMLDivElement | null>;

  /** `id` of the oldest message */
  firstId?: string;
  onLoadOlder?: () => void;
  hasOlder?: boolean;
  loadingOlder?: boolean;
}

const LOAD_OLDER_THRESHOLD_PX = 120;

/**
 * Asks for older messages while the top of the viewport is in view, once per oldest message.
 * Returns the check to run after a scroll or a resize; `unprompted` means not from a scroll, for
 * example while the messages do not fill the view
 */
export function useLoadOlder(options: UseLoadOlderOptions) {
  const { viewportRef, firstId, hasOlder = false, loadingOlder = false } = options;
  const requestedForFirstId = useRef<string | undefined>(undefined);
  // Never reset, so a load that fails without adding messages is not asked again until the reader scrolls
  const askedUnpromptedForFirstId = useRef<string | undefined>(undefined);
  const positioned = useRef(false);
  const latest = useRef(options);
  latest.current = options;

  const maybeLoadOlder = useCallback(
    (unprompted: boolean) => {
      const { onLoadOlder, hasOlder: more, loadingOlder: loading, firstId: first } = latest.current;
      const nearTop = viewportRef.current!.scrollTop <= LOAD_OLDER_THRESHOLD_PX;

      // Away from the top, a load that added nothing may be asked again on the way back
      if (!nearTop) {
        requestedForFirstId.current = undefined;
      }

      const alreadyAsked =
        requestedForFirstId.current === first ||
        (unprompted && askedUnpromptedForFirstId.current === first);

      if (onLoadOlder && more && !loading && positioned.current && !alreadyAsked && nearTop) {
        requestedForFirstId.current = first;
        askedUnpromptedForFirstId.current = first;
        onLoadOlder();
      }
    },
    [viewportRef]
  );

  useIsomorphicEffect(() => {
    if (!loadingOlder) {
      requestedForFirstId.current = undefined;
    }
  }, [loadingOlder]);

  useIsomorphicEffect(() => {
    if (firstId !== undefined) {
      positioned.current = true;
    }

    maybeLoadOlder(true);
  }, [hasOlder, loadingOlder, firstId, maybeLoadOlder]);

  return maybeLoadOlder;
}
