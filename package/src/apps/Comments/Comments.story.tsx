import React from 'react';
// The example lives in the docs; .storybook/repo-vite.ts points its 'mantine-chat' imports here
import { Comments as App } from '../../../../docs/demos/examples/Comments/Comments';

export default {
  title: 'Apps/Comments',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'The discussion under a task in a project app: comments with @mentions, files, replies and reactions, and the changes to the task between them.',
      },
    },
  },
};

export function Comments() {
  return <App />;
}

/** Same as the title's last part, so Storybook shows the app as one sidebar item */
Comments.storyName = 'Comments';
