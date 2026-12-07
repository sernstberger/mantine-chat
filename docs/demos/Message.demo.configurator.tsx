import { MantineDemo } from '@mantinex/demo';
import { Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE, threads } from './data';

const [, , , , read] = threads.maya;

const code = `
import { Message } from 'mantine-chat';
import { message } from './data';

function Demo() {
  return <Message{{props}} message={message} />;
}
`;

function Wrapper(props: any) {
  return <Message {...props} message={read} timeZone={DEMO_TIME_ZONE} />;
}

export const messageConfigurator: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  controls: [
    {
      type: 'segmented',
      prop: 'variant',
      data: [
        { label: 'bubble', value: 'bubble' },
        { label: 'row', value: 'row' },
      ],
      initialValue: 'bubble',
      libraryValue: 'bubble',
    },
    { type: 'boolean', prop: 'own', initialValue: true, libraryValue: true },
    { type: 'color', prop: 'color', initialValue: 'blue', libraryValue: 'blue' },
    { type: 'size', prop: 'radius', initialValue: 'lg', libraryValue: 'lg' },
    { type: 'boolean', prop: 'withAuthor', initialValue: false, libraryValue: false },
    { type: 'boolean', prop: 'withStatusIcons', initialValue: false, libraryValue: false },
  ],
};
