import { ActionIcon, Stack, Text, Tooltip } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconMicrophone } from '@tabler/icons-react';
import { Composer } from 'mantine-chat';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { ActionIcon, Stack, Text, Tooltip } from '@mantine/core';
import { IconMicrophone } from '@tabler/icons-react';
import { Composer } from 'mantine-chat';

function Demo() {
  const [status, setStatus] = useState('Type to see Send.');

  return (
    <Stack>
      <Composer
        withSendButton={false}
        onSend={(payload) => setStatus(\`Sent "\${payload.text}".\`)}
        rightSection={({ canSend }) =>
          canSend ? (
            <Composer.Send />
          ) : (
            <Tooltip label="Record a voice message">
              <ActionIcon
                size="lg"
                radius="xl"
                variant="subtle"
                color="gray"
                aria-label="Record a voice message"
                onClick={() => setStatus('Recording is your app’s job.')}
              >
                <IconMicrophone size={18} />
              </ActionIcon>
            </Tooltip>
          )
        }
      />
      <Text size="sm">{status}</Text>
    </Stack>
  );
}
`;

function Demo() {
  const [status, setStatus] = useState('Type to see Send.');

  return (
    <Stack>
      <Composer
        withSendButton={false}
        onSend={(payload) => setStatus(`Sent "${payload.text}".`)}
        rightSection={({ canSend }) =>
          canSend ? (
            <Composer.Send />
          ) : (
            <Tooltip label="Record a voice message">
              <ActionIcon
                size="lg"
                radius="xl"
                variant="subtle"
                color="gray"
                aria-label="Record a voice message"
                onClick={() => setStatus('Recording is your app’s job.')}
              >
                <IconMicrophone size={18} />
              </ActionIcon>
            </Tooltip>
          )
        }
      />
      <Text size="sm">{status}</Text>
    </Stack>
  );
}

export const composerVoice: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
