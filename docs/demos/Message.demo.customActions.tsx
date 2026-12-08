import { MantineDemo } from '@mantinex/demo';
import { Stack, Text } from '@mantine/core';
import { IconArrowForwardUp, IconBookmark, IconPin } from '@tabler/icons-react';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Stack, Text } from '@mantine/core';
import { IconArrowForwardUp, IconBookmark, IconPin } from '@tabler/icons-react';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:40:00Z',
  parts: [{ type: 'text', text: 'Morning! Here is the updated plan.' }],
};

function Demo() {
  const [last, setLast] = useState('You are a moderator here: hover the message.');

  const chat = useMessageList({
    messages: [message],
    onReply: () => setLast('Reply'),
    onDelete: () => setLast('Deleted'),
    // A moderator deletes the messages of others
    canDelete: () => true,
    renderMenu: () => (
      <>
        <Message.Action label="Pin" onClick={() => setLast('Pinned')}>
          <IconPin size={16} />
        </Message.Action>
        <Message.CopyAction />
        <Message.DeleteAction />
      </>
    ),
  });

  return (
    <Stack pt="md">
      <Message message={message} own={false} store={chat}>
        <Message.Avatar />
        <Message.Author />
        <Message.Body />
        <Message.Actions>
          <Message.Action label="Save" onClick={() => setLast('Saved')}>
            <IconBookmark size={16} />
          </Message.Action>
          <Message.Action label="Forward" onClick={() => setLast('Forwarded')}>
            <IconArrowForwardUp size={16} />
          </Message.Action>
          <Message.ReplyAction />
          <Message.MoreAction />
        </Message.Actions>
        <Message.Meta />
      </Message>
      <Text size="sm">{last}</Text>
    </Stack>
  );
}
`;

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:40:00Z',
  parts: [{ type: 'text', text: 'Morning! Here is the updated plan.' }],
};

function Demo() {
  const [last, setLast] = useState('You are a moderator here: hover the message.');

  const chat = useMessageList({
    messages: [message],
    onReply: () => setLast('Reply'),
    onDelete: () => setLast('Deleted'),
    // A moderator deletes the messages of others
    canDelete: () => true,
    renderMenu: () => (
      <>
        <Message.Action label="Pin" onClick={() => setLast('Pinned')}>
          <IconPin size={16} />
        </Message.Action>
        <Message.CopyAction />
        <Message.DeleteAction />
      </>
    ),
  });

  return (
    <Stack pt="md">
      <Message timeZone={DEMO_TIME_ZONE} message={message} own={false} store={chat}>
        <Message.Avatar />
        <Message.Author />
        <Message.Body />
        <Message.Actions>
          <Message.Action label="Save" onClick={() => setLast('Saved')}>
            <IconBookmark size={16} />
          </Message.Action>
          <Message.Action label="Forward" onClick={() => setLast('Forwarded')}>
            <IconArrowForwardUp size={16} />
          </Message.Action>
          <Message.ReplyAction />
          <Message.MoreAction />
        </Message.Actions>
        <Message.Meta />
      </Message>
      <Text size="sm">{last}</Text>
    </Stack>
  );
}

export const messageCustomActions: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
