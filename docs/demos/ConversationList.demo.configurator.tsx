import { MantineDemo } from '@mantinex/demo';
import { ConversationList } from 'mantine-chat';
import React from 'react';
import { conversations, DEMO_TIME_ZONE } from './data';

const code = `
import { ConversationList } from 'mantine-chat';
import { conversations } from './data';

function Demo() {
  return <ConversationList{{props}} conversations={conversations} defaultValue="maya" />;
}
`;

function Wrapper(props: any) {
  return (
    <ConversationList
      {...props}
      conversations={conversations}
      defaultValue="maya"
      timeZone={DEMO_TIME_ZONE}
    />
  );
}

export const conversationListConfigurator: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  maxWidth: 360,
  centered: true,
  controls: [
    { type: 'boolean', prop: 'withAvatar', initialValue: true, libraryValue: true },
    { type: 'boolean', prop: 'withPreview', initialValue: true, libraryValue: true },
    { type: 'color', prop: 'color', initialValue: 'blue', libraryValue: 'blue' },
    { type: 'size', prop: 'radius', initialValue: 'md', libraryValue: 'md' },
  ],
};
