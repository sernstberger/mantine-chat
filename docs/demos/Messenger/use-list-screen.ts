import { useMantineTheme } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useEffect, useRef, useState } from 'react';

/**
 * On a phone the list and the thread are two screens, as in iOS Messages. The list shows while
 * the address has no hash; opening a thread adds `#thread` as a history entry, so the browser's
 * Back button returns to the list as the back arrow does. `listHidden` is when AppShell has slid
 * the list off screen, to make it `inert`
 */
export function useListScreen() {
  const [listOpen, setListOpen] = useState(true);
  const wentToThread = useRef(false);
  const theme = useMantineTheme();
  const wide = useMediaQuery(`(min-width: ${theme.breakpoints.sm})`, true);

  useEffect(() => {
    const sync = () => setListOpen(window.location.hash === '');
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const showThread = () => {
    if (window.location.hash === '') {
      wentToThread.current = true;
      window.location.hash = 'thread';
      // Before the hashchange event, so what opens can take focus at once
      setListOpen(false);
    }
  };

  const showList = () => {
    if (wentToThread.current) {
      window.history.back();
    } else {
      window.location.hash = '';
    }
  };

  return { listOpen, listHidden: !wide && !listOpen, showThread, showList };
}
