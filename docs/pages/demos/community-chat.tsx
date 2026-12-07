import { type MantineColorScheme, useMantineColorScheme } from '@mantine/core';
import React, { useEffect, useRef } from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { CommunityChat } from '../../demos/examples/CommunityChat/CommunityChat';

const SEEN_KEY = 'mantine-chat-community-chat-seen';

/**
 * The example is designed dark first: the first visit opens it in the dark scheme, and the switch
 * in the top bar works as on every page. Leaving gives the docs back the scheme they had, unless
 * the reader picked one here
 */
function useDarkOnFirstVisit() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const latest = useRef(colorScheme);
  latest.current = colorScheme;

  useEffect(() => {
    if (window.localStorage.getItem(SEEN_KEY)) {
      return undefined;
    }

    window.localStorage.setItem(SEEN_KEY, 'true');
    const before: MantineColorScheme = latest.current;
    setColorScheme('dark');

    return () => {
      if (latest.current === 'dark') {
        setColorScheme(before);
      }
    };
  }, []);
}

export default function CommunityChatPage() {
  useDarkOnFirstVisit();
  return <CommunityChat headerSection={<DemoHeaderSection />} />;
}
