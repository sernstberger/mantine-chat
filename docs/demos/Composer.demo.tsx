import { ActionIcon, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconPaperclip } from '@tabler/icons-react';
import { Composer } from 'mantine-chat';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { ActionIcon, Stack, Text } from '@mantine/core';
import { IconPaperclip } from '@tabler/icons-react';
import { Composer } from 'mantine-chat';

function Demo() {
  const [sent, setSent] = useState('');
  const [streaming, setStreaming] = useState(false);

  return (
    <Stack>
      <Composer
        streaming={streaming}
        onStop={() => setStreaming(false)}
        onSend={(text) => {
          setSent(text);
          setStreaming(true);
        }}
        leftSection={
          <ActionIcon variant="subtle" color="gray" radius="xl" size="lg" aria-label="Attach file">
            <IconPaperclip size={18} />
          </ActionIcon>
        }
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
        onSend={(text) => {
          setSent(text);
          setStreaming(true);
        }}
        leftSection={
          <ActionIcon variant="subtle" color="gray" radius="xl" size="lg" aria-label="Attach file">
            <IconPaperclip size={18} />
          </ActionIcon>
        }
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
