import { MantineDemo } from '@mantinex/demo';
import { createReactMarkdownAdapter, MarkdownAdapterProvider, Message } from 'mantine-chat';
import React from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { seedMessages } from './Assistant/answers';
import { DEMO_TIME_ZONE } from './data';

const [, answer] = seedMessages;

const markdownAdapter = createReactMarkdownAdapter(Markdown, { remarkPlugins: [remarkGfm] });

const markdownCode = `
import '@mantine/code-highlight/styles.css';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { createReactMarkdownAdapter, MarkdownAdapterProvider, Message } from 'mantine-chat';
import { message } from './data';

// Create the adapter once, outside of components
const markdown = createReactMarkdownAdapter(Markdown, { remarkPlugins: [remarkGfm] });

function Demo() {
  return (
    <MarkdownAdapterProvider adapter={markdown}>
      <Message message={message} variant="row" />
    </MarkdownAdapterProvider>
  );
}
`;

function MarkdownDemo() {
  return (
    <MarkdownAdapterProvider adapter={markdownAdapter}>
      <Message message={answer} variant="row" timeZone={DEMO_TIME_ZONE} />
    </MarkdownAdapterProvider>
  );
}

export const messageMarkdown: MantineDemo = {
  type: 'code',
  component: MarkdownDemo,
  code: markdownCode,
};
