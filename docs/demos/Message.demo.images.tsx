import { Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React from 'react';
import { Lightbox } from '@mantine/lightbox';
import { DEMO_TIME_ZONE, me, mediaSlides, threads } from './data';
import { logoImages, mockupImages } from './media';

const imagesCode = `
import { Stack } from '@mantine/core';
import { Lightbox, LightboxSlideData } from '@mantine/lightbox';
import { ChatFilePart, ChatMessage, Message, useMessageList } from 'mantine-chat';
import { messages } from './data';

const slide = ({ url, name, mediaType = '', tracks }: ChatFilePart): LightboxSlideData | undefined =>
  mediaType.startsWith('image/')
    ? { src: url, alt: name }
    : mediaType.startsWith('video/')
      ? { type: 'video', src: url, label: name, tracks }
      : undefined;

// Every image and video of the conversation in order; the viewer starts at the one that was pressed
function mediaSlides(messages: ChatMessage[], opened: ChatFilePart) {
  const parts = messages
    .flatMap((message) => message.parts)
    .filter((part) => part.type === 'file')
    .filter((part) => slide(part));
  return {
    slides: parts.map((part) => slide(part)!),
    startIndex: Math.max(parts.indexOf(opened), 0),
  };
}

function Demo() {
  const chat = useMessageList({
    messages,
    onMediaClick: (_, part) => Lightbox.open(mediaSlides(messages, part)),
  });

  return (
    <Stack>
      <Lightbox.Provider withZoom withThumbnails />
      {messages.map((message) => (
        <Message key={message.id} message={message} store={chat} />
      ))}
    </Stack>
  );
}
`;

const imageMessages: ChatMessage[] = [
  {
    ...threads.design[13],
    id: 'images-1',
    parts: [{ type: 'text', text: 'The logo on both headers.' }, ...logoImages],
  },
  {
    ...threads.design[4],
    id: 'images-2',
    parts: [{ type: 'text', text: 'And the page I tried it on.' }, mockupImages[0]],
  },
];

function ImagesDemo() {
  const chat = useMessageList({
    messages: imageMessages,
    onMediaClick: (_, part) => Lightbox.open(mediaSlides(imageMessages, part)),
  });

  return (
    <Stack>
      <Lightbox.Provider withZoom withThumbnails />
      {imageMessages.map((message) => (
        <Message
          key={message.id}
          message={message}
          own={message.author?.id === me.id}
          timeZone={DEMO_TIME_ZONE}
          store={chat}
        />
      ))}
    </Stack>
  );
}

export const messageImages: MantineDemo = {
  type: 'code',
  component: ImagesDemo,
  code: imagesCode,
};
