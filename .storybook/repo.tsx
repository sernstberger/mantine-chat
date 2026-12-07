import '@mantine/dropzone/styles.css';
import '@mantine/emoji/styles.css';
import '@mantine/code-highlight/styles.css';
import '@mantine/lightbox/styles.css';
import '@gfazioli/mantine-audio/styles.css';
import React from 'react';
import type { Decorator } from '@storybook/react-vite';
import { CodeHighlightAdapterProvider } from '@mantine/code-highlight';
import { createTheme } from '@mantine/core';
// The docs and Storybook highlight code the same way
import { shikiAdapter } from '../docs/shiki-adapter';

/**
 * This repo's part of the shared preview (templates/storybook/preview.tsx in mantine-lib-harness):
 * the theme, decorators that run before the shared one (as Mantine's CodeHighlight and Modals
 * decorators do), and side-effect imports such as self-hosted fonts.
 */
export const repoTheme = createTheme({});

export const repoDecorators: Decorator[] = [
  (renderStory) => (
    <CodeHighlightAdapterProvider adapter={shikiAdapter}>
      {renderStory()}
    </CodeHighlightAdapterProvider>
  ),
];
