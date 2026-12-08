import { Stack } from '@mantine/core';
import { Lightbox } from '@mantine/lightbox';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE, me, mediaSlides, threads } from './data';
import { logoImages, planPdf } from './media';

const code = `
// PdfSlide.tsx
import { useState } from 'react';
import { ActionIcon, Group, Text } from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import { ChatFilePart } from 'mantine-chat';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export function PdfSlide({ part }: { part: ChatFilePart }) {
  const { ref, width } = useElementSize();
  const [pages, setPages] = useState(0);
  const [zoom, setZoom] = useState(1);

  return (
    <Stack w="100%" h="100%" gap="xs">
      <Group gap="xs" wrap="nowrap">
        <Text flex={1} truncate>{part.name}</Text>
        <Text>{pages} pages</Text>
        <ActionIcon aria-label="Zoom out" onClick={() => setZoom(zoom / 1.5)}>-</ActionIcon>
        <ActionIcon aria-label="Zoom in" onClick={() => setZoom(zoom * 1.5)}>+</ActionIcon>
        <ActionIcon component="a" href={part.url} download={part.name} aria-label="Download">↓</ActionIcon>
      </Group>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }} tabIndex={0}>
        <div ref={ref}>
          <Document file={part.url} onLoadSuccess={({ numPages }) => setPages(numPages)}>
            {Array.from({ length: pages }, (_, index) => (
              <Page key={index} pageNumber={index + 1} width={width * zoom} />
            ))}
          </Document>
        </div>
      </div>
    </Stack>
  );
}

// Demo.tsx
import { lazy, Suspense } from 'react';
import { Stack } from '@mantine/core';
import { Lightbox, LightboxSlideData } from '@mantine/lightbox';
import { ChatFilePart, ChatMessage, Message, useMessageList } from 'mantine-chat';
import { messages } from './data';

// pdf.js needs the browser: load the slide there, never on the server
const PdfSlide = lazy(() => import('./PdfSlide').then((module) => ({ default: module.PdfSlide })));

const slide = (part: ChatFilePart): LightboxSlideData | undefined => {
  if (part.mediaType === 'application/pdf') {
    return {
      type: 'custom',
      render: ({ active }) => <Suspense>{active && <PdfSlide part={part} />}</Suspense>,
    };
  }

  return part.mediaType?.startsWith('image/') ? { src: part.url, alt: part.name } : undefined;
};

// messages[0].parts: an image and { type: 'file', name: 'launch-plan-v2.pdf', mediaType: 'application/pdf', url, size }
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

const messages: ChatMessage[] = [
  {
    ...threads.design[13],
    id: 'pdf-1',
    parts: [{ type: 'text', text: 'The plan, with the logo we picked.' }, logoImages[0], planPdf],
  },
];

function PdfDemo() {
  const chat = useMessageList({
    messages,
    onMediaClick: (_, part) => Lightbox.open(mediaSlides(messages, part)),
  });

  return (
    <Stack>
      <Lightbox.Provider withZoom withThumbnails />
      {messages.map((message) => (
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

export const messagePdf: MantineDemo = {
  type: 'code',
  component: PdfDemo,
  code,
};
