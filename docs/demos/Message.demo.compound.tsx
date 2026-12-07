import { MantineDemo } from '@mantinex/demo';
import { Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE, threads } from './data';

const [, , , withFile] = threads.maya;

const compoundCode = `
import { Message } from 'mantine-chat';
import { message } from './data';

function Demo() {
  return (
    <Message message={message} variant="row">
      <Message.Avatar radius="sm" />
      <Message.Author />
      <Message.Meta />
      <Message.Body />
    </Message>
  );
}
`;

function CompoundDemo() {
  return (
    <Message message={withFile} variant="row" timeZone={DEMO_TIME_ZONE}>
      <Message.Avatar radius="sm" />
      <Message.Author />
      <Message.Meta />
      <Message.Body />
    </Message>
  );
}

export const messageCompound: MantineDemo = {
  type: 'code',
  component: CompoundDemo,
  code: compoundCode,
};
