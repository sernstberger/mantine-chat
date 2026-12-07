import { ActionIcon, Avatar, Button, Group, ScrollArea, Stack, Text, Title, Tooltip } from '@mantine/core';
import { IconSend2, IconX } from '@tabler/icons-react';
import { ConversationList } from 'mantine-chat';
import React from 'react';
import { team } from './support-widget.data';
import { TEXT } from './support-widget.text';
import classes from './SupportWidget.module.css';
import type { SupportChat } from './use-support-chat';

interface SupportHomeProps {
  chat: SupportChat;
  onOpen: (id: string) => void;
  onStart: () => void;
  onClose: () => void;
}

/** The first view of the widget: a greeting, the team, the recent conversations and a way to start one */
export function SupportHome({ chat, onOpen, onStart, onClose }: SupportHomeProps) {
  return (
    <>
      <Stack className={classes.header} data-home gap="md">
        <Group justify="space-between" wrap="nowrap">
          <Text fw={700}>{TEXT.company}</Text>
          <Tooltip label={TEXT.closeChat}>
            <ActionIcon
              className={classes.headerButton}
              size="lg"
              aria-label={TEXT.closeChat}
              onClick={onClose}
            >
              <IconX size={20} />
            </ActionIcon>
          </Tooltip>
        </Group>
        <div>
          <Title order={2} size="h3">
            {TEXT.greeting}
          </Title>
          <Text size="lg">{TEXT.greetingText}</Text>
        </div>
        <Group gap="sm" wrap="nowrap">
          <Avatar.Group role="img" aria-label={TEXT.team}>
            {team.map((person) => (
              <Avatar key={person.id} name={person.name} color="initials" size="md" alt="" />
            ))}
          </Avatar.Group>
          <Text size="sm">{TEXT.replyTime}</Text>
        </Group>
      </Stack>

      <ScrollArea className={classes.home}>
        <Stack gap="md" p="md">
          <Button
            fullWidth
            size="md"
            justify="space-between"
            rightSection={<IconSend2 size={18} />}
            onClick={onStart}
            data-autofocus
          >
            {TEXT.sendUsAMessage}
          </Button>
          <div>
            <Text component="h3" size="sm" fw={600} px="xs" pb={4}>
              {TEXT.recent}
            </Text>
            <ConversationList
              conversations={chat.rows.map((item) => ({
                ...item,
                leftSection: (
                  <Avatar name={chat.handler(item.id).name} color="initials" alt="" />
                ),
              }))}
              onChange={onOpen}
              aria-label={TEXT.recent}
            />
          </div>
        </Stack>
      </ScrollArea>
    </>
  );
}
