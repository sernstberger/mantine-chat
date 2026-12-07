import { useLongPress } from '@mantine/hooks';
import type React from 'react';
import { useState } from 'react';

const ITEM = '[data-message-id]';

const itemOf = (target: EventTarget) => (target as HTMLElement).closest<HTMLElement>(ITEM);

interface Options {
  /** Called with the `id` of a message that is pressed while nothing is picked */
  onPress: (id: string, target: HTMLElement) => void;
}

/**
 * The selection mode of a phone messenger. A long press or the context menu picks a message, and
 * from then on a press picks or drops one; Space does the same for the message that has focus,
 * and Escape ends it. The handlers go on one element around the `MessageList`
 */
export function useSelection({ onPress }: Options) {
  const [selected, setSelected] = useState<string[]>([]);
  const selecting = selected.length > 0;

  const add = (id?: string) =>
    id && setSelected((current) => (current.includes(id) ? current : [...current, id]));
  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );

  const longPress = useLongPress((event) => add(itemOf(event.target)?.dataset.messageId), {
    events: ['touch'],
    cancelOnMove: true,
    // No mouse events after the touch: the click they would make drops the message again
    onFinish: (event) => event.preventDefault(),
  });

  const handlers = {
    ...longPress,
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
      } else if (id) {
        onPress(id, event.target as HTMLElement);
      }
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      const { messageId } = (event.target as HTMLElement).dataset;

      if (event.key === ' ' && messageId) {
        event.preventDefault();
        toggle(messageId);
      } else if (event.key === 'Escape' && selecting) {
        setSelected([]);
      }
    },
  };

  return { selected, setSelected, selecting, handlers };
}
