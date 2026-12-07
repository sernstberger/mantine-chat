import React, { useState } from 'react';

const ITEM = '[data-message-id]';

const itemOf = (target: EventTarget) => (target as HTMLElement).closest<HTMLElement>(ITEM);

/**
 * The selection mode of a phone messenger. A long press (`onLongPress` of `Message` calls `add`)
 * or the context menu picks a message, and from then on a press picks or drops one; Escape ends
 * it. The handlers go on one element around the `MessageList`, which gets `selected` and
 * `setSelected` as `selectedIds` and `onSelectionChange`: Space on the message that has focus is
 * the list's own
 */
export function useSelection() {
  const [selected, setSelected] = useState<string[]>([]);
  const selecting = selected.length > 0;

  const add = (id?: string) =>
    id && setSelected((current) => (current.includes(id) ? current : [...current, id]));
  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );

  const handlers = {
    onContextMenu: (event: React.MouseEvent) => {
      const id = itemOf(event.target)?.dataset.messageId;

      if (id) {
        event.preventDefault();
        add(id);
      }
    },
    onClick: (event: React.MouseEvent) => {
      const id = itemOf(event.target)?.dataset.messageId;

      if (id && selecting) {
        toggle(id);
      }
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === 'Escape' && selecting) {
        setSelected([]);
      }
    },
  };

  return { selected, setSelected, selecting, add, handlers };
}
