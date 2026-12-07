import {
  ActionIcon,
  AppShell,
  Avatar,
  Burger,
  Group,
  ScrollArea,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconPaperclip, IconSearch } from '@tabler/icons-react';
import {
  ChatMessage,
  Composer,
  ConversationList,
  Message,
  MessageList,
  MessageListItemContext,
} from 'mantine-chat';
import React, { useCallback, useRef, useState } from 'react';
import { conversations, DEMO_TIME_ZONE, me, threads as initialThreads } from '../data';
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
  const [threads, setThreads] = useState(initialThreads);
  const [read, setRead] = useState([active]);
  const input = useRef<HTMLTextAreaElement>(null);
  // The row of each conversation follows its last message
  const list = conversations.map((item) => {
    const last = threads[item.id][threads[item.id].length - 1];
    const body = last.parts.find((part) => part.type === 'text')?.text;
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

  const send = useCallback(
    (text: string) =>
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
            parts: [{ type: 'text', text }],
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
              <TextInput
                placeholder="Search conversations"
                aria-label="Search conversations"
                leftSection={<IconSearch size={16} />}
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
              />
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

        <MessageList
          key={active}
          className={classes.messages}
          messages={threads[active]}
          renderMessage={renderMessage}
          currentUserId={me.id}
          timeZone={DEMO_TIME_ZONE}
        />

        <div className={classes.composer}>
          <Composer
            onSend={send}
            inputRef={input}
            leftSection={
              <ActionIcon
                variant="subtle"
                color="gray"
                radius="xl"
                size="lg"
                aria-label="Attach file"
              >
                <IconPaperclip size={18} />
              </ActionIcon>
            }
          />
        </div>
      </AppShell.Main>
    </AppShell>
  );
}
