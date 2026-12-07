import { Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE, me, threads } from './data';
import { logoVideo, voiceMessage } from './media';

const mediaCode = `
import { Stack } from '@mantine/core';
import { Message } from 'mantine-chat';
import { messages } from './data';

// messages[0].parts: [{ type: 'file', name: 'voice-message.mp3', mediaType: 'audio/mpeg', url }]
// messages[1].parts: [{ type: 'file', name: 'logo-in-both-themes.mp4', mediaType: 'video/mp4', url }]
function Demo() {
  return (
    <Stack>
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}
    </Stack>
  );
}
`;

const mediaMessages: ChatMessage[] = [
  { ...threads.design[13], id: 'media-1', parts: [voiceMessage] },
  {
    ...threads.design[4],
    id: 'media-2',
    parts: [{ type: 'text', text: 'Here is the logo in both themes.' }, logoVideo],
  },
];

function MediaDemo() {
  return (
    <Stack>
      {mediaMessages.map((message) => (
        <Message
          key={message.id}
          message={message}
          own={message.author?.id === me.id}
          timeZone={DEMO_TIME_ZONE}
        />
      ))}
    </Stack>
  );
}

export const messageMedia: MantineDemo = {
  type: 'code',
  component: MediaDemo,
  code: mediaCode,
};
