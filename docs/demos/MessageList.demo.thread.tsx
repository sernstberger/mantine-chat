import { Checkbox, Divider, Paper, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import {
  ChatMessage,
  ChatUser,
  Composer,
  Message,
  MessageList,
  MessageListItem,
  useMessageList,
} from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { Checkbox, Divider, Paper, Stack, Text } from '@mantine/core';
import {
  ChatMessage,
  ChatUser,
  Composer,
  Message,
  MessageList,
  MessageListItem,
  useMessageList,
} from 'mantine-chat';

const me: ChatUser = { id: 'me', name: 'You' };
const lena: ChatUser = { id: 'lena', name: 'Lena Vogel' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };

const message = (id: string, author: ChatUser, minute: number, text: string): ChatMessage => ({
  id,
  role: 'user',
  author,
  createdAt: new Date(Date.UTC(2026, 10, 13, 9, minute)),
  parts: [{ type: 'text', text }],
});

const parent = message('poll', lena, 0, 'Quick poll: does the new header need the logo in white?');
const firstReplies = [
  message('r1', omar, 4, 'White reads better on the photo.'),
  message('r2', lena, 6, 'Trying that now.'),
];

// Stable, so only the replies that change render again
const renderReply = ({ message }: MessageListItem) => (
  <Message message={message} timeDisplay="never" />
);

function ThreadPanel() {
  const [replies, setReplies] = useState(firstReplies);
  const [alsoSend, setAlsoSend] = useState(false);
  const [sent, setSent] = useState('');
  const thread = useMessageList({ messages: replies, currentUserId: me.id });

  return (
    <Paper withBorder component="aside" aria-label="Thread" maw={420} mx="auto">
      <MessageList
        h={300}
        store={thread}
        renderMessage={renderReply}
        labels={{ list: 'Replies' }}
        topSection={
          <>
            {/* No store: the first message has no actions here */}
            <Message message={parent} own={false} />
            <Divider
              mt="sm"
              labelPosition="left"
              label={replies.length === 1 ? '1 reply' : \`\${replies.length} replies\`}
            />
          </>
        }
      />
      <Stack p="sm" gap="xs">
        <Composer
          labels={{ input: 'Reply in thread' }}
          onSend={({ text }) => {
            setReplies((current) => [...current, message(\`r\${current.length + 1}\`, me, 10, text)]);
            setSent(alsoSend ? 'Also sent to #design.' : '');
            setAlsoSend(false);
          }}
          bottomSection={
            <Checkbox
              size="xs"
              label="Also send to #design"
              checked={alsoSend}
              onChange={(event) => setAlsoSend(event.currentTarget.checked)}
            />
          }
        />
        <Text size="xs" role="status">{sent}</Text>
      </Stack>
    </Paper>
  );
}
`;

const me: ChatUser = { id: 'me', name: 'You' };
const lena: ChatUser = { id: 'lena', name: 'Lena Vogel' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };

const message = (id: string, author: ChatUser, minute: number, text: string): ChatMessage => ({
  id,
  role: 'user',
  author,
  createdAt: new Date(Date.UTC(2026, 10, 13, 9, minute)),
  parts: [{ type: 'text', text }],
});

const parent = message('poll', lena, 0, 'Quick poll: does the new header need the logo in white?');
const firstReplies = [
  message('r1', omar, 4, 'White reads better on the photo.'),
  message('r2', lena, 6, 'Trying that now.'),
];

const renderReply = ({ message }: MessageListItem) => (
  <Message message={message} timeDisplay="never" />
);

function ThreadPanel() {
  const [replies, setReplies] = useState(firstReplies);
  const [alsoSend, setAlsoSend] = useState(false);
  const [sent, setSent] = useState('');
  const thread = useMessageList({ messages: replies, currentUserId: me.id });

  return (
    <Paper withBorder component="aside" aria-label="Thread" maw={420} mx="auto">
      <MessageList
        h={300}
        store={thread}
        renderMessage={renderReply}
        timeZone={DEMO_TIME_ZONE}
        labels={{ list: 'Replies' }}
        topSection={
          <>
            <Message message={parent} own={false} timeZone={DEMO_TIME_ZONE} />
            <Divider
              mt="sm"
              labelPosition="left"
              label={replies.length === 1 ? '1 reply' : `${replies.length} replies`}
            />
          </>
        }
      />
      <Stack p="sm" gap="xs">
        <Composer
          labels={{ input: 'Reply in thread' }}
          onSend={({ text }) => {
            setReplies((current) => [...current, message(`r${current.length + 1}`, me, 10, text)]);
            setSent(alsoSend ? 'Also sent to #design.' : '');
            setAlsoSend(false);
          }}
          bottomSection={
            <Checkbox
              size="xs"
              label="Also send to #design"
              checked={alsoSend}
              onChange={(event) => setAlsoSend(event.currentTarget.checked)}
            />
          }
        />
        <Text size="xs" role="status">
          {sent}
        </Text>
      </Stack>
    </Paper>
  );
}

export const messageListThread: MantineDemo = {
  type: 'code',
  component: ThreadPanel,
  code,
};
