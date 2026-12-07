import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { AiChat as App } from '../../../../docs/demos/examples/AiChat/AiChat';

export default {
  title: 'Apps/AiChat',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A writing assistant: a history of chats, a greeting with suggestions, answers that stream with reasoning and a tool step, versions of prompts and answers, and a panel for documents and code.',
      },
    },
  },
};

export function AiChat() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
AiChat.storyName = 'AiChat';
