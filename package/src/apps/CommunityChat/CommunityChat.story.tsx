import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { CommunityChat as App } from '../../../../docs/demos/examples/CommunityChat/CommunityChat';

export default {
  title: 'Apps/CommunityChat',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A community chat: a rail of servers, channels by category, a dense row layout with mentions, reactions and embeds, and a member list by role; two screens on phones.',
      },
    },
  },
};

export function CommunityChat() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
CommunityChat.storyName = 'CommunityChat';
