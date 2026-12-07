import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { TeamChat as App } from '../../../../docs/demos/examples/TeamChat/TeamChat';

export default {
  title: 'Apps/TeamChat',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A workplace chat: channels in sections, a row layout with a hover toolbar, and threads in a side panel; two screens on phones.',
      },
    },
  },
};

export function TeamChat() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
TeamChat.storyName = 'TeamChat';
