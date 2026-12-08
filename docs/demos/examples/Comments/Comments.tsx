import {
  AppShell,
  Badge,
  Breadcrumbs,
  Container,
  Grid,
  Group,
  Stack,
  Text,
  Title,
  Typography,
} from '@mantine/core';
import { IconLayoutKanban } from '@tabler/icons-react';
import React from 'react';
import { personOf, statusOf } from './comments-data';
import { TEXT } from './comments-text';
import classes from './Comments.module.css';
import { CommentComposer } from './CommentComposer';
import { TaskActivity } from './TaskActivity';
import { TaskDetails } from './TaskDetails';
import { useComments } from './use-comments';

interface CommentsProps {
  /** Controls at the end of the top bar, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

/** A task page with the discussion under it: comments, changes to the task and a comment box */
export function Comments({ headerSection }: CommentsProps) {
  const chat = useComments();
  const { task } = chat;
  const status = statusOf(task.status);
  const comments = chat.messages.filter((message) => message.role !== 'system').length;

  return (
    <AppShell className={classes.root} header={{ height: 56 }} padding={0}>
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="xs" wrap="nowrap">
            <IconLayoutKanban size={22} aria-hidden />
            <Text fw={700}>{TEXT.app}</Text>
          </Group>
          {headerSection}
        </Group>
      </AppShell.Header>

      <AppShell.Main className={classes.main}>
        <Container size="lg" py="xl">
          <Grid gap="xl">
            <Grid.Col span={{ base: 12, md: 8 }}>
              <Stack gap="lg">
                <Stack gap="xs">
                  <Breadcrumbs aria-label={TEXT.breadcrumbs}>
                    <Text size="sm" c="dimmed">
                      {task.project}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {task.key}
                    </Text>
                  </Breadcrumbs>
                  <Title id="task-title" order={1} size="h2">
                    {task.title}
                  </Title>
                  <Group gap="sm">
                    <Badge color={status.color} variant="light">
                      {status.label}
                    </Badge>
                    <Text size="sm" c="dimmed">
                      {TEXT.openedBy(personOf(task.reporter).name, task.openedAt)}
                    </Text>
                  </Group>
                </Stack>

                <Typography>
                  {task.description.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </Typography>

                <Stack gap="sm" component="section" aria-labelledby="activity-title">
                  <Group justify="space-between" className={classes.activityHeader}>
                    <Title id="activity-title" order={2} size="h4">
                      {TEXT.activity}
                    </Title>
                    <Text size="sm" c="dimmed">
                      {TEXT.commentCount(comments)}
                    </Text>
                  </Group>
                  <TaskActivity
                    key={`activity-${task.id}`}
                    messages={chat.messages}
                    actions={chat.actions}
                  />
                  <CommentComposer
                    key={`composer-${task.id}`}
                    replyTo={chat.replyTo}
                    onReplyCancel={chat.cancelReply}
                    onSend={chat.send}
                  />
                </Stack>
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 4 }}>
              <TaskDetails
                task={task}
                tasks={chat.tasks}
                onStatusChange={chat.setStatus}
                onAssigneeChange={chat.setAssignee}
                onOpen={chat.open}
              />
            </Grid.Col>
          </Grid>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
