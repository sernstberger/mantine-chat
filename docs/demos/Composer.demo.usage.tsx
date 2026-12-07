import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { Composer } from 'mantine-chat';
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
