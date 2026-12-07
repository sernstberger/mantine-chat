import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { SupportWidget as App } from '../../../../docs/demos/examples/SupportWidget/SupportWidget';

export default {
  title: 'Apps/SupportWidget',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A support widget on a product page: a launcher opens a small panel with a home view and a conversation that goes from a bot to a person.',
      },
    },
  },
};

export function SupportWidget() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
SupportWidget.storyName = 'SupportWidget';
