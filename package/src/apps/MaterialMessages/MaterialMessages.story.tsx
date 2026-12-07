import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { MaterialMessages as App } from '../../../../docs/demos/examples/MaterialMessages/MaterialMessages';

export default {
  title: 'Apps/MaterialMessages',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'A Material-style messaging app: bubbles whose corners follow their place in a run, a long press that picks messages for the contextual action bar, and smart replies above the composer.',
      },
    },
  },
};

export function MaterialMessages() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
MaterialMessages.storyName = 'MaterialMessages';
