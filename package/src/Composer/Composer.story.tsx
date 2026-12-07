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

export function WithReply() {
  return (
    <div style={{ padding: 40, maxWidth: 480 }}>
      <Composer
        withAttachments
        defaultFiles={[new File(['plan'], 'launch-plan-v2.pdf', { type: 'application/pdf' })]}
        replyTo={{
          id: '1',
          author: { id: 'maya', name: 'Maya Alexandra Chen-Villanueva of the Design Systems Team' },
          text: 'Did you get a chance to look at the launch plan, the timeline and the list of owners?',
        }}
      />
    </div>
  );
}

export function SendInBottomRow() {
  return (
    <div style={{ padding: 40, maxWidth: 480 }}>
      <Composer
        radius="lg"
        withAttachments
        withAttachButton={false}
        withSendButton={false}
        bottomSection={
          <>
            <Composer.Attach />
            <Composer.Send style={{ marginInlineStart: 'auto' }} />
          </>
        }
      />
    </div>
  );
}

export function ButtonInPlaceOfSend() {
  const [value, setValue] = useState('');
  return (
    <div style={{ padding: 40, maxWidth: 480 }}>
      <Composer
        value={value}
        onChange={setValue}
        withSendButton={false}
        rightSection={
          value.trim() ? (
            <Composer.Send />
          ) : (
            <ActionIcon variant="subtle" color="gray" radius="xl" size="lg" aria-label="Record">
              ●
            </ActionIcon>
          )
        }
      />
    </div>
  );
}
