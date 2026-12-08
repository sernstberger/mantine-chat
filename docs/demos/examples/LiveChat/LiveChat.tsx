import { AppShell, Group, Title } from '@mantine/core';
import React from 'react';
import { text } from './live-chat.text';
import classes from './LiveChat.module.css';
import { LiveChatRoom } from './LiveChatRoom';
import { LiveChatVideo } from './LiveChatVideo';

export interface LiveChatProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;

  /** Milliseconds between two messages of the simulated room @default 700 */
  feedInterval?: number;

  /** The room starts paused, so it can be read @default false */
  defaultPaused?: boolean;

  /** Seconds a viewer waits between two messages @default 10 */
  slowModeSeconds?: number;
}

/** The chat beside a live stream: a video, a busy room in slow mode and a pinned message */
export function LiveChat(props: LiveChatProps) {
  const { headerSection, feedInterval = 700, defaultPaused = false, slowModeSeconds = 10 } = props;

  return (
    <AppShell header={{ height: 56 }} padding={0} className={classes.shell}>
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Title order={1} size="h4">
            {text.demoTitle}
          </Title>
          {headerSection}
        </Group>
      </AppShell.Header>

      <AppShell.Main className={classes.main}>
        <LiveChatVideo />
        <LiveChatRoom
          feedInterval={feedInterval}
          defaultPaused={defaultPaused}
          slowModeSeconds={slowModeSeconds}
        />
      </AppShell.Main>
    </AppShell>
  );
}
