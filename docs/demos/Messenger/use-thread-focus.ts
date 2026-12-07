import { useEffect, useRef } from 'react';

/**
 * Focus of a thread panel: to its text box when a thread opens, and back to what opened it when
 * it closes. Not `useFocusReturn`: Safari does not focus a button that is clicked, so there is
 * nothing to return to. The way back is then the thread summary of the message, or the message
 */
export function useThreadFocus(parentId: string | undefined) {
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (parentId === undefined) {
      return undefined;
    }

    const message = () =>
      document.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(parentId)}"]`);
    const active = document.activeElement as HTMLElement | null;
    const trigger = message()?.contains(active) ? active : null;
    input.current?.focus();

    return () => {
      const summary = message()?.querySelector<HTMLElement>('.mantine-Message-thread');
      (trigger?.isConnected ? trigger : (summary ?? message()))?.focus();
    };
  }, [parentId]);

  return input;
}
