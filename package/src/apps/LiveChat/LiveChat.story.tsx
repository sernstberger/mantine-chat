import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import {
  LiveChat as App,
  type LiveChatProps,
} from '../../../../docs/demos/examples/LiveChat/LiveChat';

export default {
  title: 'Apps/LiveChat',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'The chat beside a live stream: thousands of earlier messages loaded in pages and virtualized, a simulated feed with a pause, a pinned message and slow mode.',
      },
    },
  },
};

export function LiveChat(args: LiveChatProps) {
  return <App {...args} />;
}

/** The e2e tests pause the room or speed it up through these */
LiveChat.args = { feedInterval: 700, defaultPaused: false, slowModeSeconds: 10 };

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
LiveChat.storyName = 'LiveChat';
