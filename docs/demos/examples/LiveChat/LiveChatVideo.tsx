import { AspectRatio, Avatar, Badge, Box, Button, Group, Stack, Text, Title } from '@mantine/core';
import { IconEye, IconPlayerPlayFilled } from '@tabler/icons-react';
import React from 'react';
import { host, VIEWERS_WATCHING } from './live-chat.data';
import { text } from './live-chat.text';
import classes from './LiveChat.module.css';

/** Where the stream would play, with what is on now under it */
export function LiveChatVideo() {
  return (
    <Stack className={classes.stage} gap="sm">
      <AspectRatio ratio={16 / 9}>
        <Box component="section" className={classes.video} aria-label={text.videoLabel}>
          <Group className={classes.videoBadges} gap="xs">
            <Badge color="red.8" radius="sm" leftSection={<span className={classes.liveDot} />}>
              {text.live}
            </Badge>
            <Badge
              color="dark.9"
              radius="sm"
              leftSection={<IconEye size={14} aria-hidden />}
              className={classes.viewers}
            >
              {text.viewers(VIEWERS_WATCHING)}
            </Badge>
          </Group>
          <Stack align="center" gap="xs">
            <IconPlayerPlayFilled size={56} aria-hidden />
            <Text size="sm">{text.videoPlaceholder}</Text>
          </Stack>
        </Box>
      </AspectRatio>

      <Title order={2} className={classes.eventTitle} lineClamp={2}>
        {text.eventTitle}
      </Title>
      <Group justify="space-between" wrap="nowrap" visibleFrom="sm">
        <Group gap="sm" wrap="nowrap">
          <Avatar name={host.name} color="initials" alt="" />
          <div>
            <Text fw={600} size="sm">
              {text.channel}
            </Text>
            <Text c="dimmed" size="xs">
              {host.name} · {text.startedAgo}
            </Text>
          </div>
        </Group>
        <Button size="xs" radius="xl">
          {text.follow}
        </Button>
      </Group>
      <Text size="sm" c="dimmed" visibleFrom="md" maw={720}>
        {text.eventDescription}
      </Text>
    </Stack>
  );
}
