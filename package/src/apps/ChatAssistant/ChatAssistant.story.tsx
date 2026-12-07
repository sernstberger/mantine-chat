import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { ChatAssistant as App } from '../../../../docs/demos/examples/ChatAssistant/ChatAssistant';

export default {
  title: 'Apps/ChatAssistant',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'An AI chat: a sidebar of assistants and chats, a model switcher, answers that stream with a dot at the end, sources with citations, read aloud, try again with another model, versions, and a prompt box with tools, dictation and voice.',
      },
    },
  },
};

export function ChatAssistant() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
ChatAssistant.storyName = 'ChatAssistant';
