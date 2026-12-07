import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { PrivateMessages as App } from '../../../../docs/demos/examples/PrivateMessages/PrivateMessages';

export default {
  title: 'Apps/PrivateMessages',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A private messenger: the time and the ticks inside each bubble, quotes in the bubble, voice messages, and Delete for me or for everyone.',
      },
    },
  },
};

export function PrivateMessages() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
PrivateMessages.storyName = 'PrivateMessages';
