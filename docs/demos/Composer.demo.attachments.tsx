import { Stack, Text } from '@mantine/core';
import { IMAGE_MIME_TYPE, PDF_MIME_TYPE } from '@mantine/dropzone';
import { MantineDemo } from '@mantinex/demo';
import { Composer } from 'mantine-chat';
import React, { useState } from 'react';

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
