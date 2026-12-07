import {
  type MantineColorScheme,
  type MantineColorSchemeManager,
  MantineProvider,
  useMantineColorScheme,
} from '@mantine/core';
import { useCallbackRef } from '@mantine/hooks';
import React, { useEffect, useMemo, useRef } from 'react';
import { cssVariablesResolver, theme } from './theme';

/**
 * The theme of the example. An app passes `theme` to the one `MantineProvider` at its root; here
 * the docs have theirs around every page, so this one sits inside it and keeps its color scheme
 * in the outer one, which the docs and Storybook control
 */
export function ChatAssistantTheme({ children }: { children: React.ReactNode }) {
  const outer = useMantineColorScheme();
  const listener = useRef<((scheme: MantineColorScheme) => void) | null>(null);
  const get = useCallbackRef(() => outer.colorScheme);
  const set = useCallbackRef(outer.setColorScheme);
  const clear = useCallbackRef(outer.clearColorScheme);
  const manager = useMemo<MantineColorSchemeManager>(
    () => ({
      get,
      set,
      clear,
      subscribe: (onUpdate) => {
        listener.current = onUpdate;
      },
      unsubscribe: () => {
        listener.current = null;
      },
    }),
    [get, set, clear]
  );

  useEffect(() => listener.current?.(outer.colorScheme), [outer.colorScheme]);

  return (
    <MantineProvider
      theme={theme}
      cssVariablesResolver={cssVariablesResolver}
      colorSchemeManager={manager}
    >
      {children}
    </MantineProvider>
  );
}
