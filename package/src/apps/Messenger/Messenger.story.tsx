import React from 'react';
// The demo lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { Messenger as App } from '../../../../docs/demos/Messenger/Messenger';

export default {
  title: 'Apps/Messenger',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'People chat in a Mantine AppShell: ConversationList in the navbar, the thread and Composer in the main area; two screens on phones.',
      },
    },
  },
};

export function Messenger() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
Messenger.storyName = 'Messenger';
