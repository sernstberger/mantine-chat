import { MantineDemo } from '@mantinex/demo';
import { Composer } from 'mantine-chat';
import React from 'react';

const code = `
import { Composer } from 'mantine-chat';

function Demo() {
  return <Composer{{props}} onSend={({ text }) => send(text)} />;
}
`;

function Wrapper(props: any) {
  return <Composer {...props} />;
}

export const composerConfigurator: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  controls: [
    { type: 'string', prop: 'placeholder', initialValue: 'Message', libraryValue: 'Message' },
    {
      type: 'segmented',
      prop: 'variant',
      data: [
        { value: 'default', label: 'Default' },
        { value: 'filled', label: 'Filled' },
      ],
      initialValue: 'default',
      libraryValue: 'default',
    },
    { type: 'color', prop: 'color', initialValue: 'blue', libraryValue: 'blue' },
    { type: 'size', prop: 'radius', initialValue: 'xl', libraryValue: 'xl' },
    { type: 'boolean', prop: 'withAttachments', initialValue: false, libraryValue: false },
    { type: 'boolean', prop: 'disabled', initialValue: false, libraryValue: false },
    { type: 'boolean', prop: 'streaming', initialValue: false, libraryValue: false },
  ],
};
