import { Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { Message } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE, threads } from './data';

const [, own, , withFile] = threads.maya;

const variantsCode = `
import { Stack } from '@mantine/core';
import { Message } from 'mantine-chat';
import { messages } from './data';

function Demo() {
  return (
    <Stack>
      <Message message={messages[0]} own={false} />
      <Message message={messages[1]} own />
      <Message message={messages[0]} own={false} variant="row" />
      <Message message={messages[1]} own variant="row" />
    </Stack>
  );
}
`;

function VariantsDemo() {
  return (
    <Stack>
      <Message message={withFile} own={false} timeZone={DEMO_TIME_ZONE} />
      <Message message={own} own timeZone={DEMO_TIME_ZONE} />
      <Message message={withFile} own={false} variant="row" timeZone={DEMO_TIME_ZONE} />
      <Message message={own} own variant="row" timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

export const messageVariants: MantineDemo = {
  type: 'code',
  component: VariantsDemo,
  code: variantsCode,
};
