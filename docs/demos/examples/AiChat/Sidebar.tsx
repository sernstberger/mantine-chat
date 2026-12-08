import {
  ActionIcon,
  AppShell,
  Button,
  Group,
  Menu,
  Modal,
  ScrollArea,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import {
  IconLayoutSidebarLeftCollapse,
  IconPencil,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react';
import { type ChatConversation, ConversationList } from 'mantine-chat';
import React, { useState } from 'react';
import classes from './AiChat.module.css';
import { TEXT } from './text';
import type { Chats } from './use-chats';

// Not `color="red"`: Mantine's red is below 4.5:1 on a menu
const DANGER = 'light-dark(var(--mantine-color-red-9), var(--mantine-color-red-4))';

interface SidebarProps {
  chats: Chats;

  /** Opens a chat, or a new one with `null` */
  onOpen: (id: string | null) => void;
  onClose: () => void;
  closeRef: React.Ref<HTMLButtonElement>;
}

interface Dialog {
  type: 'rename' | 'delete';
  chat: ChatConversation;
}

/** "New chat" and the history by day, with Rename and Delete in the menu of each row */
export function Sidebar({ chats, onOpen, onClose, closeRef }: SidebarProps) {
  // The chat stays while the dialog fades out; a press in that time does nothing
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [opened, setOpened] = useState(false);
  const show = (next: Dialog) => {
    setDialog(next);
    setOpened(true);
  };
  const close = () => setOpened(false);

  const rename = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = String(new FormData(event.currentTarget).get('title')).trim();

    if (title && opened) {
      chats.rename(dialog!.chat.id, title);
      close();
    }
  };

  return (
    <>
      <AppShell.Section>
        <Group justify="space-between" mb="sm" wrap="nowrap">
          <Text className={classes.brand}>{TEXT.assistant}</Text>
          <Tooltip label={TEXT.closeSidebar}>
            <ActionIcon
              ref={closeRef}
              variant="subtle"
              color="gray"
              size="lg"
              aria-label={TEXT.closeSidebar}
              onClick={onClose}
            >
              <IconLayoutSidebarLeftCollapse size={20} stroke={1.5} />
            </ActionIcon>
          </Tooltip>
        </Group>
        <Button
          variant="default"
          fullWidth
          justify="flex-start"
          leftSection={<IconPlus size={16} />}
          onClick={() => onOpen(null)}
        >
          {TEXT.newChat}
        </Button>
      </AppShell.Section>

      <AppShell.Section
        grow
        component={ScrollArea}
        mx="calc(var(--mantine-spacing-xs) * -1)"
        mt="sm"
      >
        <ConversationList
          conversations={TEXT.days.map((group, day) => ({
            id: String(day),
            group,
            items: chats.chats.filter((chat) => chat.day === day),
          }))}
          value={chats.active?.id ?? null}
          onChange={onOpen}
          labels={{ list: TEXT.chats, empty: TEXT.noChats, menu: TEXT.rowMenu }}
          renderMenu={({ conversation: chat }) => (
            <>
              <Menu.Item
                leftSection={<IconPencil size={16} />}
                onClick={() => show({ type: 'rename', chat })}
              >
                {TEXT.rename}
              </Menu.Item>
              <Menu.Item
                c={DANGER}
                leftSection={<IconTrash size={16} />}
                onClick={() => show({ type: 'delete', chat })}
              >
                {TEXT.delete}
              </Menu.Item>
            </>
          )}
        />
      </AppShell.Section>

      <Modal
        opened={opened && dialog?.type === 'rename'}
        onClose={close}
        closeButtonProps={{ 'aria-label': TEXT.close }}
        title={TEXT.renameTitle}
        centered
      >
        <form onSubmit={rename}>
          <TextInput
            name="title"
            label={TEXT.renameLabel}
            defaultValue={dialog?.chat.title}
            maxLength={80}
            required
            data-autofocus
          />
          <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={close}>
              {TEXT.cancel}
            </Button>
            <Button type="submit">{TEXT.save}</Button>
          </Group>
        </form>
      </Modal>

      <Modal
        opened={opened && dialog?.type === 'delete'}
        onClose={close}
        closeButtonProps={{ 'aria-label': TEXT.close }}
        title={TEXT.deleteTitle}
        centered
      >
        <Text size="sm">{dialog && TEXT.deleteDescription(dialog.chat.title)}</Text>
        <Group justify="flex-end" mt="md">
          <Button variant="default" data-autofocus onClick={close}>
            {TEXT.cancel}
          </Button>
          <Button
            color="red.9"
            onClick={() => {
              if (opened) {
                chats.remove(dialog!.chat.id);
                close();
              }
            }}
          >
            {TEXT.delete}
          </Button>
        </Group>
      </Modal>
    </>
  );
}
