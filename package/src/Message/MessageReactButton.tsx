import { ActionIcon, Menu, Popover } from '@mantine/core';
import { EmojiPickerPopover } from '@mantine/emoji';
import React, { useState } from 'react';
import { IconTooltip } from '../utils/IconTooltip';

import { useMessageContext } from './Message.context';
import { PlusIcon, ReactIcon } from './Message.icons';

/** The button that opens the quick reactions, with the emoji picker behind "More emoji" */
export function MessageReactButton({
  stylesName = 'react',
}: {
  stylesName?: 'react' | 'reactionAdd';
}) {
  const { getStyles, unstyled, labels, react, quickReactions, emojiData } = useMessageContext();
  const [opened, setOpened] = useState(false);

  const pick = (emoji: string) => {
    setOpened(false);
    react(emoji);
  };

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="top"
      shadow="md"
      radius="xl"
      trapFocus
      returnFocus
      unstyled={unstyled}
    >
      <IconTooltip label={labels.react} unstyled={unstyled}>
        <Popover.Target>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="md"
            radius="xl"
            unstyled={unstyled}
            aria-label={labels.react}
            onClick={() => setOpened(!opened)}
            {...getStyles(stylesName)}
          >
            <ReactIcon />
          </ActionIcon>
        </Popover.Target>
      </IconTooltip>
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

/** The quick reactions as a row of items at the top of a menu */
export function MessageQuickReactions() {
  const { getStyles, labels, react, quickReactions } = useMessageContext();

  return (
    <div role="group" aria-label={labels.react} {...getStyles('quickReactions')}>
      {quickReactions.map((emoji) => (
        <Menu.Item key={emoji} onClick={() => react(emoji)} {...getStyles('quickReaction')}>
          {emoji}
        </Menu.Item>
      ))}
    </div>
  );
}
