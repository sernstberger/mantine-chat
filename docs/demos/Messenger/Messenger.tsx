import {
  ActionIcon,
  AppShell,
  Avatar,
  Burger,
  Button,
  Group,
  Modal,
  MultiSelect,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconEdit, IconSearch } from '@tabler/icons-react';
import {
  ChatConversation,
  ChatMessage,
  Composer,
  ComposerSendPayload,
  ConversationList,
  Message,
  MessageList,
  MessageListItemContext,
} from 'mantine-chat';
import React, { useCallback, useRef, useState } from 'react';
import {
  contacts,
  conversations as initialConversations,
  DEMO_TIME_ZONE,
  me,
  threads as initialThreads,
} from '../data';
import classes from './Messenger.module.css';

interface MessengerProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

const renderMessage = (message: ChatMessage, { previous, newDay }: MessageListItemContext) => (
  <Message
    message={message}
    own={message.author?.id === me.id}
    continued={!newDay && previous?.author?.id === message.author?.id}
    timeZone={DEMO_TIME_ZONE}
  />
);

export function Messenger({ headerSection }: MessengerProps) {
  const [opened, { toggle, close }] = useDisclosure();
  const [active, setActive] = useState('maya');
  const [query, setQuery] = useState('');
  const [conversations, setConversations] = useState(initialConversations);
  const [threads, setThreads] = useState(initialThreads);
  const [creating, creatingHandlers] = useDisclosure();
  const [picked, setPicked] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const created = useRef(false);
  const [read, setRead] = useState([active]);
  const input = useRef<HTMLTextAreaElement>(null);
  // The row of each conversation follows its last message
  const list = conversations.map((item) => {
    const last = threads[item.id].at(-1);

    if (!last) {
      return { ...item, preview: 'No messages yet' };
    }

    const body =
      last.parts.find((part) => part.type === 'text')?.text ??
      last.parts.find((part) => part.type === 'file')?.name;
    const sender =
      last.author?.id === me.id
        ? 'You: '
        : item.participants
          ? `${last.author?.name.split(' ')[0]}: `
          : '';
    return {
      ...item,
      preview: `${sender}${body}`,
      lastMessageAt: last.createdAt,
      unreadCount: read.includes(item.id) ? 0 : item.unreadCount,
    };
  });
  const conversation = list.find((item) => item.id === active)!;
  const people = conversation.participants?.map((person) => person.name).join(', ');
  const shown = list.filter((item) =>
    item.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  const select = (id: string) => {
    setActive(id);
    setRead((current) => [...current, id]);
    close();
    input.current?.focus();
  };

  const openNew = () => {
    setPicked([]);
    setGroupName('');
    creatingHandlers.open();
  };

  const create = (event: React.FormEvent) => {
    event.preventDefault();
    const people = contacts.filter((person) => picked.includes(person.id));
    const [first] = people;
    const group = people.length > 1;
    const existing = group ? undefined : conversations.find((item) => item.id === first.id);
    const conversation: ChatConversation =
      existing ??
      (group
        ? {
            id: `group-${conversations.length}`,
            title: groupName.trim() || people.map((person) => person.name.split(' ')[0]).join(', '),
            participants: [...people, me],
          }
        : { id: first.id, title: first.name });

    if (!existing) {
      setConversations((current) => [conversation, ...current]);
      setThreads((current) => ({ ...current, [conversation.id]: [] }));
    }

    setQuery('');
    setActive(conversation.id);
    setRead((current) => [...current, conversation.id]);
    close();
    created.current = true;
    creatingHandlers.close();
  };

  const send = useCallback(
    ({ text, files }: ComposerSendPayload) =>
      setThreads((current) => ({
        ...current,
        [active]: [
          ...current[active],
          {
            id: `new-${current[active].length}`,
            role: 'user',
            author: me,
            createdAt: new Date(),
            status: 'sent',
            // A real app uploads each file and uses the url the server returns
            parts: [
              ...(text ? [{ type: 'text', text } as const] : []),
              ...files.map(
                (file) =>
                  ({
                    type: 'file',
                    name: file.name,
                    size: file.size,
                    mediaType: file.type,
                    url: URL.createObjectURL(file),
                  }) as const
              ),
            ],
          },
        ],
      })),
    [active]
  );

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 320, breakpoint: 'sm', collapsed: { mobile: !opened } }}
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
              aria-label="Toggle conversations"
            />
            <Title order={1} size="h4">
              Messenger
            </Title>
          </Group>
          {headerSection}
        </Group>
      </AppShell.Header>

      <AppShell.Navbar>
        <AppShell.Section grow component={ScrollArea}>
          <ConversationList
            conversations={shown}
            value={active}
            onChange={select}
            timeZone={DEMO_TIME_ZONE}
            labels={{ empty: 'No conversations match' }}
            searchSection={
              <Group gap="xs" wrap="nowrap">
                <TextInput
                  flex={1}
                  placeholder="Search conversations"
                  aria-label="Search conversations"
                  leftSection={<IconSearch size={16} />}
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
                <Tooltip label="New conversation">
                  <ActionIcon
                    variant="default"
                    size="input-sm"
                    aria-label="New conversation"
                    onClick={openNew}
                  >
                    <IconEdit size={18} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            }
          />
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>
        <Group px="md" h={56} gap="sm" className={classes.contact}>
          <Avatar name={conversation.title} size="sm" alt="" />
          <div>
            <Text component="h2" size="sm" fw={600}>
              {conversation.title}
            </Text>
            {people && (
              <Text size="xs" c="dimmed">
                {people}
              </Text>
            )}
          </div>
        </Group>

        {threads[active].length > 0 ? (
          <MessageList
            key={active}
            className={classes.messages}
            messages={threads[active]}
            renderMessage={renderMessage}
            currentUserId={me.id}
            timeZone={DEMO_TIME_ZONE}
          />
        ) : (
          <Stack className={classes.messages} align="center" justify="center" gap={4} p="md">
            <Avatar name={conversation.title} size="lg" alt="" />
            <Text fw={600}>No messages yet</Text>
            <Text size="sm" c="dimmed" ta="center">
              Write the first message to {conversation.title}.
            </Text>
          </Stack>
        )}

        <div className={classes.composer}>
          <Composer
            onSend={send}
            inputRef={input}
            withAttachments
            maxSize={10 * 1024 ** 2}
            maxFiles={5}
          />
        </div>
      </AppShell.Main>

      <Modal
        opened={creating}
        onClose={creatingHandlers.close}
        title="New conversation"
        onExitTransitionEnd={() => {
          if (created.current) {
            created.current = false;
            input.current?.focus();
          }
        }}
      >
        <form onSubmit={create}>
          <Stack>
            <MultiSelect
              data-autofocus
              label="People"
              placeholder={picked.length > 0 ? undefined : 'Pick one or more people'}
              data={contacts.map((person) => ({ value: person.id, label: person.name }))}
              value={picked}
              onChange={setPicked}
              searchable
              nothingFoundMessage="Nobody found"
            />
            {picked.length > 1 && (
              <TextInput
                label="Group name"
                description="Optional"
                value={groupName}
                onChange={(event) => setGroupName(event.currentTarget.value)}
              />
            )}
            <Group justify="flex-end">
              <Button variant="default" onClick={creatingHandlers.close}>
                Cancel
              </Button>
              <Button type="submit" disabled={picked.length === 0}>
                Start conversation
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </AppShell>
  );
}
