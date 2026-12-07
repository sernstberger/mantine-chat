import { Group, NativeSelect, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { IconPlus } from '@tabler/icons-react';
import { Composer } from 'mantine-chat';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { Group, NativeSelect, Stack, Text } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { Composer } from 'mantine-chat';

function Demo() {
  const [model, setModel] = useState('Balanced');
  const [sent, setSent] = useState('Nothing sent yet.');

  return (
    <Stack>
      <Composer
        radius="lg"
        placeholder="How can I help?"
        withAttachments
        withAttachButton={false}
        withSendButton={false}
        onSend={({ text, files }) =>
          setSent(\`"\${text}" to \${model} with \${files.length} file(s).\`)
        }
        bottomSection={
          <Group justify="space-between" flex={1} wrap="nowrap">
            <Composer.Attach>
              <IconPlus size={18} />
            </Composer.Attach>
            <Group gap="xs" wrap="nowrap">
              <NativeSelect
                size="xs"
                variant="unstyled"
                aria-label="Model"
                data={['Fast', 'Balanced', 'Thorough']}
                value={model}
                onChange={(event) => setModel(event.currentTarget.value)}
              />
              <Composer.Send />
            </Group>
          </Group>
        }
      />
      <Text size="sm">{sent}</Text>
    </Stack>
  );
}
`;

function Demo() {
  const [model, setModel] = useState('Balanced');
  const [sent, setSent] = useState('Nothing sent yet.');

  return (
    <Stack>
      <Composer
        radius="lg"
        placeholder="How can I help?"
        withAttachments
        withAttachButton={false}
        withSendButton={false}
        onSend={({ text, files }) => setSent(`"${text}" to ${model} with ${files.length} file(s).`)}
        bottomSection={
          <Group justify="space-between" flex={1} wrap="nowrap">
            <Composer.Attach>
              <IconPlus size={18} />
            </Composer.Attach>
            <Group gap="xs" wrap="nowrap">
              <NativeSelect
                size="xs"
                variant="unstyled"
                aria-label="Model"
                data={['Fast', 'Balanced', 'Thorough']}
                value={model}
                onChange={(event) => setModel(event.currentTarget.value)}
              />
              <Composer.Send />
            </Group>
          </Group>
        }
      />
      <Text size="sm">{sent}</Text>
    </Stack>
  );
}

export const composerBottomRow: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
