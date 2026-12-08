import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { DocsTabs } from '../components/DocsTabs';
import { PageHeader } from '../components/PageHeader';
import { Shell } from '../components/Shell';
import { PACKAGE_DATA } from '../data';
import docgen from '../docgen.json';
import Docs from '../docs.mdx';
import { STYLES_API_DATA } from '../styles-api';

const COMPONENTS = ['ConversationList', 'MessageList', 'Message', 'Composer'];

// Parts that have props of their own; the others take only Mantine's shared props
const PARTS = [
  'MessageActions',
  'MessageAction',
  'MessageReplyAction',
  'MessageCopyAction',
  'MessageEditAction',
  'MessageDeleteAction',
  'MessageRegenerateAction',
  'MessageMoreAction',
  'MessageStatus',
  'MessageListTyping',
  'ComposerSend',
  'ComposerAttach',
  'MarkdownAdapterProvider',
];

interface HomePageProps {
  exampleSlugs: string[];
}

export function getStaticProps(): { props: HomePageProps } {
  const exampleSlugs = fs
    .readdirSync(path.join(process.cwd(), 'pages/demos'))
    .map((file) => path.parse(file).name);
  return { props: { exampleSlugs } };
}

export default function HomePage({ exampleSlugs }: HomePageProps) {
  return (
    <Shell>
      <PageHeader data={PACKAGE_DATA} />
      <DocsTabs
        docgen={docgen}
        componentsProps={[...COMPONENTS, ...PARTS]}
        componentsStyles={[...COMPONENTS, 'MessageListTyping']}
        stylesApiData={STYLES_API_DATA}
      >
        <Docs exampleSlugs={exampleSlugs} />
      </DocsTabs>
    </Shell>
  );
}
