import React from 'react';
// The demo lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { Assistant as App } from '../../../../docs/demos/Assistant/Assistant';

export default {
  title: 'Apps/Assistant',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'An AI chat with simulated streaming: reasoning, a tool step, the answer word by word, and a Stop button.',
      },
    },
  },
};

export function Assistant() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
Assistant.storyName = 'Assistant';
