import { MantineDemo } from '@mantinex/demo';
import { MessageList } from 'mantine-chat';
import React from 'react';
import { contacts, DEMO_TIME_ZONE, me, threads } from './data';

const code = `
import { MessageList } from 'mantine-chat';
import { maya, messages } from './data';

function Demo() {
  return <MessageList{{props}} h={320} messages={messages} currentUserId="me" typing={[maya]} />;
}
`;

const [maya] = contacts;

function Wrapper(props: any) {
  return (
    <MessageList
      {...props}
      h={320}
      messages={threads.maya}
      currentUserId={me.id}
      timeZone={DEMO_TIME_ZONE}
      typing={[maya]}
    />
  );
}

export const messageListConfigurator: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  controls: [
    { type: 'boolean', prop: 'withDateDividers', initialValue: true, libraryValue: true },
    { type: 'boolean', prop: 'withTimeDividers', initialValue: false, libraryValue: false },
    {
      type: 'number',
      prop: 'timeDividerGap',
      initialValue: 3600000,
      libraryValue: 3600000,
      min: 60000,
      max: 86400000,
      step: 60000,
    },
    {
      type: 'segmented',
      prop: 'typingPosition',
      data: [
        { label: 'inside', value: 'inside' },
        { label: 'below', value: 'below' },
      ],
      initialValue: 'inside',
      libraryValue: 'inside',
    },
  ],
};
