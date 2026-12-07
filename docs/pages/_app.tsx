import '@mantine/core/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/emoji/styles.css';
import '@mantine/lightbox/styles.css';
import '@gfazioli/mantine-audio/styles.css';
import '@mantine/code-highlight/styles.css';
import '@mantinex/mantine-logo/styles.css';
import '@mantinex/mantine-header/styles.css';
import '@mantinex/demo/styles.css';
import 'mantine-chat/styles.css';
import { CodeHighlightAdapterProvider } from '@mantine/code-highlight';
import { MantineProvider } from '@mantine/core';
import { AppProps } from 'next/app';
import Head from 'next/head';
import React from 'react';
import favicon from '../assets/favicon.svg';
import { shikiAdapter } from '../shiki-adapter';
import { theme } from '../theme';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <MantineProvider theme={theme}>
      <Head>
        <title>mantine-chat</title>
        <meta name="viewport" content="minimum-scale=1, initial-scale=1, width=device-width" />
        <link rel="shortcut icon" href={favicon.src} />
      </Head>
      <CodeHighlightAdapterProvider adapter={shikiAdapter}>
        <Component {...pageProps} />
      </CodeHighlightAdapterProvider>
    </MantineProvider>
  );
}
