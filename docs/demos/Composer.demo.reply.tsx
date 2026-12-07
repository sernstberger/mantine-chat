import { Button, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatReply, Composer } from 'mantine-chat';
import React, { useState } from 'react';

const replyCode = `
import { useState } from 'react';
import { Button, Stack, Text } from '@mantine/core';
import { ChatReply, Composer } from 'mantine-chat';

const question: ChatReply = {
  id: '1',
  author: { id: 'maya', name: 'Maya Chen' },
  text: 'Did you get a chance to look at the launch plan?',
};

function Demo() {
  const [replyTo, setReplyTo] = useState<ChatReply | null>(question);
  const [sent, setSent] = useState('Nothing sent yet.');

  return (
    <Stack align="flex-start">
      <Button variant="default" onClick={() => setReplyTo(question)}>
        Reply to Maya
      </Button>
      <Composer
        w="100%"
        replyTo={replyTo}
        onReplyCancel={() => setReplyTo(null)}
        onSend={({ text, replyTo: answered }) => {
          setSent(answered ? \`"\${text}" in reply to \${answered.author?.name}\` : \`"\${text}"\`);
          setReplyTo(null);
        }}
      />
      <Text size="sm">{sent}</Text>
    </Stack>
  );
}
`;

const question: ChatReply = {
  id: '1',
  author: { id: 'maya', name: 'Maya Chen' },
  text: 'Did you get a chance to look at the launch plan?',
};

function ReplyDemo() {
  const [replyTo, setReplyTo] = useState<ChatReply | null>(null);
  const [sent, setSent] = useState('Nothing sent yet.');

  return (
    <Stack align="flex-start">
      <Button variant="default" onClick={() => setReplyTo(question)}>
        Reply to Maya
      </Button>
      <Composer
        w="100%"
        replyTo={replyTo}
        onReplyCancel={() => setReplyTo(null)}
        onSend={({ text, replyTo: answered }) => {
          setSent(answered ? `"${text}" in reply to ${answered.author?.name}` : `"${text}"`);
          setReplyTo(null);
        }}
      />
      <Text size="sm">{sent}</Text>
    </Stack>
  );
}

export const composerReply: MantineDemo = {
  type: 'code',
  component: ReplyDemo,
  code: replyCode,
};
