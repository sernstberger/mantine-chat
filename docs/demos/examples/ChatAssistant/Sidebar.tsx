import {
  ActionIcon,
  AppShell,
  Avatar,
  Button,
  CopyButton,
  Group,
  Menu,
  Modal,
  NavLink,
  ScrollArea,
  Text,
  TextInput,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import {
  IconArchive,
  IconChefHat,
  IconCode,
  IconEdit,
  IconHelp,
  IconLayoutSidebarLeftCollapse,
  IconLogout,
  IconMap2,
  IconPencil,
  IconSearch,
  IconSettings,
  IconShare2,
  IconSparkles,
  IconTrash,
} from '@tabler/icons-react';
import { type ChatConversation, ConversationList, INITIALS_COLORS } from 'mantine-chat';
import React, { useState } from 'react';
import classes from './ChatAssistant.module.css';
import { ASSISTANTS, type CustomAssistant, TEXT } from './text';
import type { Chats } from './use-chats';

// Not `color="red"`: Mantine's red is below 4.5:1 on a menu
const DANGER = 'light-dark(var(--mantine-color-red-9), var(--mantine-color-red-3))';

const ASSISTANT_ICONS: Record<string, typeof IconCode> = {
  recipes: IconChefHat,
  tutor: IconCode,
  trips: IconMap2,
};

interface SidebarProps {
  chats: Chats;

  /** `id` of the custom assistant of the new chat */
  assistantId?: string;

  /** Opens a chat, or a new one with `null`, with a custom assistant if one is given */
  onOpen: (id: string | null, assistant?: CustomAssistant) => void;
  onClose: () => void;
  closeRef: React.Ref<HTMLButtonElement>;
}

interface Dialog {
  type: 'share' | 'rename' | 'delete';
  chat: ChatConversation;
}

/** New chat and search, the custom assistants, the history by day with a menu on each row, and the account */
export function Sidebar({ chats, assistantId, onOpen, onClose, closeRef }: SidebarProps) {
  // The chat stays while the dialog fades out; a press in that time does nothing
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [opened, setOpened] = useState(false);
  const show = (next: Dialog) => {
    setDialog(next);
    setOpened(true);
  };
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const close = () => setOpened(false);
  const words = searching ? query.trim().toLowerCase() : '';
  const shown = chats.chats.filter(
    (chat) => !chat.archived && !chat.temporary && chat.title.toLowerCase().includes(words)
  );
  const link = dialog ? `https://lumen.example/share/${dialog.chat.id}` : '';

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
        <Group justify="space-between" mb="xs" wrap="nowrap">
          <Group gap={6} wrap="nowrap" className={classes.brand}>
            <IconSparkles size={20} stroke={1.5} aria-hidden />
            <Text fw={600}>{TEXT.assistant}</Text>
          </Group>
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
        <Group gap={4} wrap="nowrap">
          <Button
            variant="subtle"
            color="gray"
            flex={1}
            justify="flex-start"
            className={classes.navButton}
            leftSection={<IconEdit size={18} stroke={1.5} />}
            onClick={() => onOpen(null)}
          >
            {TEXT.newChat}
          </Button>
          <Tooltip label={TEXT.searchChats}>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="lg"
              aria-label={TEXT.searchChats}
              aria-expanded={searching}
              onClick={() => setSearching((on) => !on)}
            >
              <IconSearch size={18} stroke={1.5} />
            </ActionIcon>
          </Tooltip>
        </Group>
        {searching && (
          <TextInput
            mt="xs"
            type="search"
            aria-label={TEXT.searchChats}
            placeholder={TEXT.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            autoFocus
          />
        )}
      </AppShell.Section>

      <AppShell.Section
        grow
        component={ScrollArea}
        mx="calc(var(--mantine-spacing-xs) * -1)"
        mt="sm"
      >
        <Text id="chat-assistant-assistants" className={classes.sectionLabel}>
          {TEXT.assistants}
        </Text>
        <ul className={classes.assistants} aria-labelledby="chat-assistant-assistants">
          {ASSISTANTS.map((assistant) => {
            const Icon = ASSISTANT_ICONS[assistant.id];
            return (
              <li key={assistant.id}>
                <NavLink
                  component="button"
                  type="button"
                  className={classes.assistantRow}
                  label={assistant.name}
                  active={assistant.id === assistantId}
                  aria-current={assistant.id === assistantId || undefined}
                  leftSection={<Icon size={18} stroke={1.5} />}
                  onClick={() => onOpen(null, assistant)}
                />
              </li>
            );
          })}
        </ul>
        <ConversationList
          conversations={TEXT.days.map((group, day) => ({
            id: String(day),
            group,
            items: shown.filter((chat) => chat.day === day),
          }))}
          value={chats.active?.id ?? null}
          onChange={onOpen}
          labels={{
            list: TEXT.chats,
            empty: words ? TEXT.noMatches : TEXT.noChats,
            menu: TEXT.rowMenu,
          }}
          renderMenu={({ conversation: chat }) => (
            <>
              <Menu.Item
                leftSection={<IconShare2 size={16} />}
                onClick={() => show({ type: 'share', chat })}
              >
                {TEXT.share}
              </Menu.Item>
              <Menu.Item
                leftSection={<IconPencil size={16} />}
                onClick={() => show({ type: 'rename', chat })}
              >
                {TEXT.rename}
              </Menu.Item>
              <Menu.Item
                leftSection={<IconArchive size={16} />}
                onClick={() => chats.archive(chat.id)}
              >
                {TEXT.archive}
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

      <AppShell.Section>
        <Menu withInitialFocusPlaceholder={false} position="top-start" width="target">
          <Menu.Target>
            <UnstyledButton className={classes.account}>
              <Avatar
                size={32}
                name={TEXT.userName}
                color="initials"
                allowedInitialsColors={INITIALS_COLORS}
              />
              <span>
                <Text size="sm" fw={500} lineClamp={1}>
                  {TEXT.userName}
                </Text>
                <Text size="xs" c="dimmed">
                  {TEXT.userPlan}
                </Text>
              </span>
            </UnstyledButton>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item leftSection={<IconSettings size={16} />}>{TEXT.settings}</Menu.Item>
            <Menu.Item leftSection={<IconHelp size={16} />}>{TEXT.help}</Menu.Item>
            <Menu.Divider />
            <Menu.Item leftSection={<IconLogout size={16} />}>{TEXT.logOut}</Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </AppShell.Section>

      <Modal
        opened={opened && dialog?.type === 'share'}
        onClose={close}
        closeButtonProps={{ 'aria-label': TEXT.close }}
        title={TEXT.shareTitle}
        centered
      >
        <TextInput label={TEXT.shareLabel} description={TEXT.shareNote} value={link} readOnly />
        <Group justify="flex-end" mt="md">
          <CopyButton value={link}>
            {({ copied, copy }) => (
              <Button data-autofocus onClick={copy}>
                {copied ? TEXT.copiedLink : TEXT.copyLink}
              </Button>
            )}
          </CopyButton>
        </Group>
      </Modal>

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
