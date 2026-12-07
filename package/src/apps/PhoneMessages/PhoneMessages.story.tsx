import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { PhoneMessages as App } from '../../../../docs/demos/examples/PhoneMessages/PhoneMessages';

export default {
  title: 'Apps/Phone messages',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A phone messaging app: bubbles with tails, tapbacks on the corner, Delivered and Read under the last message, and Undo Send for two minutes.',
      },
    },
  },
};

export function PhoneMessages() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
PhoneMessages.storyName = 'Phone messages';
