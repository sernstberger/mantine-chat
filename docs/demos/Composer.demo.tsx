import { Button, Stack, Text } from '@mantine/core';
import { IMAGE_MIME_TYPE, PDF_MIME_TYPE } from '@mantine/dropzone';
import { MantineDemo } from '@mantinex/demo';
import { ChatReply, Composer } from 'mantine-chat';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { Stack, Text } from '@mantine/core';
import { Composer } from 'mantine-chat';

function Demo() {
  const [sent, setSent] = useState('');
  const [streaming, setStreaming] = useState(false);

  return (
    <Stack>
      <Composer
        streaming={streaming}
        onStop={() => setStreaming(false)}
        onSend={({ text }) => {
          setSent(text);
          setStreaming(true);
        }}
      />
      <Text size="sm">
        {streaming ? \`Answering "\${sent}". Press Stop.\` : 'Press Enter to send.'}
      </Text>
    </Stack>
  );
}
`;

function Demo() {
  const [sent, setSent] = useState('');
  const [streaming, setStreaming] = useState(false);

  return (
    <Stack>
      <Composer
        streaming={streaming}
        onStop={() => setStreaming(false)}
        onSend={({ text }) => {
          setSent(text);
          setStreaming(true);
        }}
      />
      <Text size="sm">
        {streaming ? `Answering "${sent}". Press Stop.` : 'Press Enter to send.'}
      </Text>
    </Stack>
  );
}

export const composer: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

const attachmentsCode = `
import { useState } from 'react';
import { Stack, Text } from '@mantine/core';
import { IMAGE_MIME_TYPE, PDF_MIME_TYPE } from '@mantine/dropzone';
import { Composer } from 'mantine-chat';

function Demo() {
  const [sent, setSent] = useState('Nothing sent yet.');

  return (
    <Stack>
      <Composer
        withAttachments
        accept={[...IMAGE_MIME_TYPE, ...PDF_MIME_TYPE]}
        maxSize={5 * 1024 ** 2}
        maxFiles={3}
        onSend={({ text, files }) =>
          setSent(\`Sent "\${text}" with \${files.length} file(s).\`)
        }
      />
      <Text size="sm">{sent}</Text>
    </Stack>
  );
}
`;

function AttachmentsDemo() {
  const [sent, setSent] = useState('Nothing sent yet.');

  return (
    <Stack>
      <Composer
        withAttachments
        accept={[...IMAGE_MIME_TYPE, ...PDF_MIME_TYPE]}
        maxSize={5 * 1024 ** 2}
        maxFiles={3}
        onSend={({ text, files }) => setSent(`Sent "${text}" with ${files.length} file(s).`)}
      />
      <Text size="sm">{sent}</Text>
    </Stack>
  );
}

export const composerAttachments: MantineDemo = {
  type: 'code',
  component: AttachmentsDemo,
  code: attachmentsCode,
};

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
        onCancelReply={() => setReplyTo(null)}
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
        onCancelReply={() => setReplyTo(null)}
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
