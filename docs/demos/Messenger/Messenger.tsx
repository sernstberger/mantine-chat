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

const renderMessage = (message: ChatMessage, { previous }: MessageListItemContext) => (
  <Message message={message} own={message.author?.id === me.id} timeZone={DEMO_TIME_ZONE}>
    {message.author?.id !== me.id && previous?.author?.id !== message.author?.id && (
      <>
        <Message.Avatar />
        <Message.Author />
      </>
    )}
    <Message.Body />
    <Message.Meta />
  </Message>
);

export function Messenger({ headerSection }: MessengerProps) {
  const [opened, { toggle, close }] = useDisclosure();
  const [active, setActive] = useState('maya');
  const [query, setQuery] = useState('');
  const [threads, setThreads] = useState(initialThreads);
  const input = useRef<HTMLTextAreaElement>(null);
  const conversation = conversations.find((item) => item.id === active)!;
  const shown = conversations.filter((item) =>
    item.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  const select = (id: string) => {
    setActive(id);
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
          <Text component="h2" size="sm" fw={600}>
            {conversation.title}
          </Text>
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
