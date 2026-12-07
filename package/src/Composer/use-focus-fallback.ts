import { useIsomorphicEffect } from '@mantine/hooks';
import React, { useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** The first control of a section, or the section itself, which takes focus from code only */
export function focusTargetIn(section: HTMLElement | null) {
  return section?.querySelector<HTMLElement>(FOCUSABLE) ?? section;
}

/**
 * Keeps focus in the composer when the control that had it is taken out of the page, as a button
 * of a section that is swapped: `restore` runs when focus would be left on the body. The handlers
 * go on what holds the controls
 */
export function useFocusFallback(restore: () => void) {
  const last = useRef<Element | null>(null);

  useIsomorphicEffect(() => {
    if (last.current && !last.current.isConnected) {
      last.current = null;

      if (document.activeElement === document.body) {
        restore();
      }
    }
  });

  return {
    onFocus: (event: React.FocusEvent) => {
      last.current = event.target;
    },
    onBlur: (event: React.FocusEvent) => {
      // Focus went to another control; without one, the control may have been removed
      if (event.relatedTarget) {
        last.current = null;
      }
    },
  };
}
