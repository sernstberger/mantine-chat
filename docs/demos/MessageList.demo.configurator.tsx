import { MantineDemo } from '@mantinex/demo';
import { MessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE, me, threads } from './data';

const code = `
import { MessageList } from 'mantine-chat';
import { messages } from './data';

function Demo() {
  return <MessageList{{props}} h={320} messages={messages} currentUserId="me" />;
}
`;

function Wrapper(props: any) {
  return (
    <MessageList
      {...props}
      h={320}
      messages={threads.maya}
      currentUserId={me.id}
      timeZone={DEMO_TIME_ZONE}
    />
  );
}

export const messageListConfigurator: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  controls: [
    { type: 'boolean', prop: 'withTimeDividers', initialValue: false, libraryValue: false },
  ],
};
