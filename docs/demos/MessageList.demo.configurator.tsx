import { MantineDemo } from '@mantinex/demo';
import { MessageList, useMessageList } from 'mantine-chat';
import React from 'react';
import { contacts, DEMO_TIME_ZONE, me, threads } from './data';

const code = `
import { MessageList, useMessageList } from 'mantine-chat';
import { maya, messages } from './data';

function Demo() {
  const chat = useMessageList({ messages, currentUserId: 'me' });
  return <MessageList{{props}} h={320} store={chat} typing={[maya]} />;
}
`;

const [maya] = contacts;

function Wrapper(props: any) {
  const chat = useMessageList({ messages: threads.maya, currentUserId: me.id });

  return <MessageList {...props} h={320} store={chat} timeZone={DEMO_TIME_ZONE} typing={[maya]} />;
}

export const messageListConfigurator: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  controls: [
    {
      type: 'segmented',
      prop: 'dividers',
      data: [
        { label: 'date', value: 'date' },
        { label: 'time', value: 'time' },
        { label: 'none', value: 'none' },
      ],
      initialValue: 'date',
      libraryValue: 'date',
    },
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
