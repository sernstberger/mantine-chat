import { ActionIcon } from '@mantine/core';
import React, { useState } from 'react';
import { Composer } from './Composer';

export default { title: 'Composer' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 480 }}>
      <Composer />
    </div>
  );
}

export function Controlled() {
  const [value, setValue] = useState('A draft');
  return (
    <div style={{ padding: 40, maxWidth: 480 }}>
      <Composer value={value} onChange={setValue} />
    </div>
  );
}

export function Streaming() {
  const [streaming, setStreaming] = useState(true);
  return (
    <div style={{ padding: 40, maxWidth: 480 }}>
      <Composer
        streaming={streaming}
        onStop={() => setStreaming(false)}
        onSend={() => setStreaming(true)}
      />
    </div>
  );
}

export function WithSections() {
  return (
    <div style={{ padding: 40, maxWidth: 480 }}>
      <Composer
        leftSection={
          <ActionIcon variant="subtle" color="gray" radius="xl" size="lg" aria-label="Attach file">
            +
          </ActionIcon>
        }
      />
    </div>
  );
}

export function Disabled() {
  return (
    <div style={{ padding: 40, maxWidth: 480 }}>
      <Composer disabled defaultValue="Not now" />
    </div>
  );
}

export function WithAttachments() {
  const [sent, setSent] = useState('Nothing sent yet');
  return (
    <div style={{ padding: 40, maxWidth: 480 }}>
      <Composer
        withAttachments
        accept={['image/*', 'application/pdf']}
        maxSize={1024 ** 2}
        maxFiles={3}
        onSend={({ text, files }) =>
          setSent(`${text} [${files.map((file) => file.name).join(', ')}]`)
        }
      />
      <p>{sent}</p>
    </div>
  );
}
