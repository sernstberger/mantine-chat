import { MantineDemo } from '@mantinex/demo';
import { Button, Group, Stack, Text } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Button, Group, Stack, Text } from '@mantine/core';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';

const own = (id: string, text: string): ChatMessage => ({
  id,
  role: 'user',
  author: { id: 'me', name: 'You' },
  createdAt: '2026-11-12T16:24:00Z',
  parts: [{ type: 'text', text }],
});
const first = own('1', 'Delete me for you, or for everyone.');
const second = own('2', 'Delete me at once, then undo.');

function Demo() {
  const [scoped, setScoped] = useState(first);
  const [undoable, setUndoable] = useState(second);
  const [last, setLast] = useState('Delete is in the menu of each message.');

  const scopedChat = useMessageList({
    messages: [scoped],
    deleteScopes: () => ['me', 'everyone'],
    onDelete: (_, scope) => {
      setScoped({ ...scoped, deleted: true });
      setLast(scope === 'me' ? 'Deleted for you' : 'Deleted for everyone');
    },
  });
  // No dialog: delete at once and offer Undo
  const undoChat = useMessageList({
    messages: [undoable],
    withDeleteConfirm: false,
    onDelete: () => setUndoable({ ...undoable, deleted: true }),
  });

  return (
    <Stack pt="md">
      <Message message={scoped} store={scopedChat}>
        <Message.Body />
        <Message.Actions>
          <Message.MoreAction>
            <Message.DeleteAction confirmProps={{ radius: 'lg', overlayProps: { blur: 2 } }} />
          </Message.MoreAction>
        </Message.Actions>
        <Message.Meta />
      </Message>
      <Message message={undoable} store={undoChat} />
      <Group gap="xs" mih={28}>
        <Text size="sm">{undoable.deleted ? 'Message deleted.' : last}</Text>
        {undoable.deleted && (
          <Button size="compact-sm" variant="subtle" onClick={() => setUndoable(second)}>
            Undo
          </Button>
        )}
      </Group>
    </Stack>
  );
}
`;

const own = (id: string, text: string): ChatMessage => ({
  id,
  role: 'user',
  author: { id: 'me', name: 'You' },
  createdAt: '2026-11-12T16:24:00Z',
  parts: [{ type: 'text', text }],
});
const first = own('1', 'Delete me for you, or for everyone.');
const second = own('2', 'Delete me at once, then undo.');

function Demo() {
  const [scoped, setScoped] = useState(first);
  const [undoable, setUndoable] = useState(second);
  const [last, setLast] = useState('Delete is in the menu of each message.');

  const scopedChat = useMessageList({
    messages: [scoped],
    deleteScopes: () => ['me', 'everyone'],
    onDelete: (_, scope) => {
      setScoped({ ...scoped, deleted: true });
      setLast(scope === 'me' ? 'Deleted for you' : 'Deleted for everyone');
    },
  });
  // No dialog: delete at once and offer Undo
  const undoChat = useMessageList({
    messages: [undoable],
    withDeleteConfirm: false,
    onDelete: () => setUndoable({ ...undoable, deleted: true }),
  });

  return (
    <Stack pt="md">
      <Message message={scoped} store={scopedChat} timeZone={DEMO_TIME_ZONE}>
        <Message.Body />
        <Message.Actions>
          <Message.MoreAction>
            <Message.DeleteAction confirmProps={{ radius: 'lg', overlayProps: { blur: 2 } }} />
          </Message.MoreAction>
        </Message.Actions>
        <Message.Meta />
      </Message>
      <Message message={undoable} store={undoChat} timeZone={DEMO_TIME_ZONE} />
      <Group gap="xs" mih={28}>
        <Text size="sm">{undoable.deleted ? 'Message deleted.' : last}</Text>
        {undoable.deleted && (
          <Button size="compact-sm" variant="subtle" onClick={() => setUndoable(second)}>
            Undo
          </Button>
        )}
      </Group>
    </Stack>
  );
}

export const messageDeleteConfirm: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
