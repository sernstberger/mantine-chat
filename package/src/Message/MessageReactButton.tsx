import { ActionIcon, Popover } from '@mantine/core';
import { EmojiPickerPopover } from '@mantine/emoji';
import React, { useState } from 'react';
import { useMessageContext } from './Message.context';
import { PlusIcon, ReactIcon } from './Message.icons';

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
