import { ActionIcon, Popover } from '@mantine/core';
import { EmojiPickerPopover } from '@mantine/emoji';
import React, { useState } from 'react';
import { useMessageContext } from './Message.context';

function icon(path: string) {
  return function Icon() {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
        <path
          d={path}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };
}

const ReactIcon = icon(
  'M12 21a9 9 0 1 1 8.5-12M8.5 14.5a4 4 0 0 0 7 0M9 9.5v.01M15 9.5v.01M19 3v6M16 6h6'
);
const PlusIcon = icon('M12 5v14M5 12h14');

/** The button that opens the quick reactions, with the emoji picker behind "More emoji" */
export function MessageReactButton() {
  const { getStyles, unstyled, labels, message, onReact, quickReactions, emojiData } =
    useMessageContext();
  const [opened, setOpened] = useState(false);

  const pick = (emoji: string) => {
    setOpened(false);
    onReact!(message, emoji);
  };

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="top"
      shadow="md"
      radius="xl"
      trapFocus
      unstyled={unstyled}
    >
      <Popover.Target>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          radius="xl"
          unstyled={unstyled}
          aria-label={labels.react}
          onClick={() => setOpened(!opened)}
          {...getStyles('react')}
        >
          <ReactIcon />
        </ActionIcon>
      </Popover.Target>
      <Popover.Dropdown {...getStyles('quickReactions')}>
        {quickReactions.map((emoji) => (
          <ActionIcon
            key={emoji}
            variant="subtle"
            color="gray"
            size="lg"
            radius="xl"
            unstyled={unstyled}
            onClick={() => pick(emoji)}
            {...getStyles('quickReaction')}
          >
            {emoji}
          </ActionIcon>
        ))}
        {emojiData && (
          <EmojiPickerPopover
            data={emojiData}
            onEmojiSelect={({ emoji }) => pick(emoji)}
            // Inside the quick reactions, so a press in the picker does not close them as a press outside
            popoverProps={{ withinPortal: false }}
          >
            <ActionIcon
              variant="subtle"
              color="gray"
              size="lg"
              radius="xl"
              unstyled={unstyled}
              aria-label={labels.moreEmoji}
              {...getStyles('quickReaction')}
            >
              <PlusIcon />
            </ActionIcon>
          </EmojiPickerPopover>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}
