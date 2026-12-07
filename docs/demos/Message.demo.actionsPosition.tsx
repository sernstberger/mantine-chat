import { MantineDemo } from '@mantinex/demo';
import React, { useState } from 'react';
import { Stack } from '@mantine/core';
import { IconThumbUp, IconThumbUpFilled } from '@tabler/icons-react';
import { ChatMessage, Message } from 'mantine-chat';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Stack } from '@mantine/core';
import { IconThumbUp, IconThumbUpFilled } from '@tabler/icons-react';
import { ChatMessage, Message } from 'mantine-chat';

const prompt: ChatMessage = {
  id: '1',
  role: 'user',
  createdAt: '2026-11-13T09:40:00Z',
  parts: [{ type: 'text', text: 'How long do refunds take?' }],
};

const answer: ChatMessage = {
  id: '2',
  role: 'assistant',
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Five to seven working days, to the card you paid with.' }],
};

function Demo() {
  const [liked, setLiked] = useState(true);

  return (
    <Stack>
      <Message
        message={prompt}
        actionsPosition="bottom"
        timeDisplay="never"
        onEdit={() => {}}
      >
        <Message.Body />
        <Message.Actions pinned>
          <Message.EditAction />
          <Message.CopyAction />
        </Message.Actions>
      </Message>

      <Message
        message={answer}
        variant="row"
        withAuthor={false}
        timeDisplay="never"
      >
        <Message.Body />
        <Message.Actions pinned>
          <Message.CopyAction />
          <Message.Action
            label="Good answer"
            aria-pressed={liked}
            onClick={() => setLiked(!liked)}
          >
            {liked ? <IconThumbUpFilled size={16} /> : <IconThumbUp size={16} />}
          </Message.Action>
        </Message.Actions>
      </Message>
    </Stack>
  );
}
`;

const prompt: ChatMessage = {
  id: '1',
  role: 'user',
  createdAt: '2026-11-13T09:40:00Z',
  parts: [{ type: 'text', text: 'How long do refunds take?' }],
};

const answer: ChatMessage = {
  id: '2',
  role: 'assistant',
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Five to seven working days, to the card you paid with.' }],
};

function Demo() {
  const [liked, setLiked] = useState(true);

  return (
    <Stack>
      <Message
        message={prompt}
        timeZone={DEMO_TIME_ZONE}
        actionsPosition="bottom"
        timeDisplay="never"
        onEdit={() => {}}
      >
        <Message.Body />
        <Message.Actions pinned>
          <Message.EditAction />
          <Message.CopyAction />
        </Message.Actions>
      </Message>

      <Message
        message={answer}
        timeZone={DEMO_TIME_ZONE}
        variant="row"
        withAuthor={false}
        timeDisplay="never"
      >
        <Message.Body />
        <Message.Actions pinned>
          <Message.CopyAction />
          <Message.Action label="Good answer" aria-pressed={liked} onClick={() => setLiked(!liked)}>
            {liked ? <IconThumbUpFilled size={16} /> : <IconThumbUp size={16} />}
          </Message.Action>
        </Message.Actions>
      </Message>
    </Stack>
  );
}

export const messageActionsPosition: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
