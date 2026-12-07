import { ActionIcon, Avatar, Group, Menu, Popover, Text, Tooltip } from '@mantine/core';
import {
  IconArrowLeft,
  IconCopy,
  IconCornerUpLeft,
  IconDotsVertical,
  IconListCheck,
  IconMoodPlus,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { readableInitials } from 'mantine-chat';
import React, { useState } from 'react';
import classes from './MaterialMessages.module.css';
import type { MaterialConversation } from './material-messages-data';
import { text } from './material-messages-text';

interface ConversationBarProps {
  conversation: MaterialConversation;
  onBack: () => void;
}

/** The top app bar of a conversation: who it is with, and the way back to the list on a phone */
export function ConversationBar({ conversation, onBack }: ConversationBarProps) {
  const people = conversation.members ?? [{ id: conversation.id, name: conversation.title }];

  return (
    <div className={classes.bar}>
      <ActionIcon
        variant="subtle"
        color="gray"
        size="xl"
        hiddenFrom="sm"
        aria-label={text.back}
        onClick={onBack}
        className={classes.barButton}
      >
        <IconArrowLeft size={24} />
      </ActionIcon>
      <Avatar.Group aria-hidden>
        {people.map((person) => (
          <Avatar key={person.id} name={person.name} color="initials" vars={readableInitials} />
        ))}
      </Avatar.Group>
      <div className={classes.barTitle}>
        <Text component="h2" size="lg" truncate>
          {conversation.title}
        </Text>
        {conversation.members && (
          <Text size="xs" c="dimmed">
            {text.people(conversation.members.length + 1)}
          </Text>
        )}
      </div>
    </div>
  );
}

interface BarActionProps extends React.ComponentProps<typeof ActionIcon<'button'>> {
  label: string;
}

/** An icon button of a bar, named by its tooltip; a menu or a popover it opens adds its own props */
function BarAction({ label, ...others }: BarActionProps) {
  return (
    <Tooltip label={label}>
      <ActionIcon
        variant="subtle"
        color="gray"
        size="xl"
        aria-label={label}
        className={classes.barButton}
        {...others}
      />
    </Tooltip>
  );
}

interface SelectionBarProps {
  count: number;
  reactions: string[];
  onClose: () => void;
  onReact: (emoji: string) => void;
  onCopy: () => void;
  onDelete: () => void;
  onReply: () => void;
  onSelectAll: () => void;
}

/** The contextual action bar: it takes the place of the top app bar while messages are picked */
export function SelectionBar(props: SelectionBarProps) {
  const { count } = props;
  const [reacting, setReacting] = useState(false);

  return (
    <div className={classes.bar} data-selecting role="toolbar" aria-label={text.selection}>
      <BarAction label={text.closeSelection} onClick={props.onClose}>
        <IconX size={24} />
      </BarAction>
      <Text component="h2" size="lg" className={classes.barTitle} aria-live="polite">
        {text.selected(count)}
      </Text>
      {count === 1 && (
        <Popover opened={reacting} onChange={setReacting} trapFocus returnFocus position="bottom">
          <Popover.Target>
            <BarAction label={text.react} onClick={() => setReacting((opened) => !opened)}>
              <IconMoodPlus size={24} />
            </BarAction>
          </Popover.Target>
          <Popover.Dropdown p={4}>
            <Group gap={0} wrap="nowrap">
              {props.reactions.map((emoji) => (
                <ActionIcon
                  key={emoji}
                  variant="subtle"
                  color="gray"
                  size="xl"
                  fz="xl"
                  aria-label={text.reactWith(emoji)}
                  onClick={() => props.onReact(emoji)}
                >
                  {emoji}
                </ActionIcon>
              ))}
            </Group>
          </Popover.Dropdown>
        </Popover>
      )}
      <BarAction label={text.copy} onClick={props.onCopy}>
        <IconCopy size={24} />
      </BarAction>
      <BarAction label={text.delete} onClick={props.onDelete}>
        <IconTrash size={24} />
      </BarAction>
      <Menu position="bottom-end">
        <Menu.Target>
          <BarAction label={text.more}>
            <IconDotsVertical size={24} />
          </BarAction>
        </Menu.Target>
        <Menu.Dropdown>
          {count === 1 && (
            <Menu.Item leftSection={<IconCornerUpLeft size={18} />} onClick={props.onReply}>
              {text.reply}
            </Menu.Item>
          )}
          <Menu.Item leftSection={<IconListCheck size={18} />} onClick={props.onSelectAll}>
            {text.selectAll}
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </div>
  );
}
