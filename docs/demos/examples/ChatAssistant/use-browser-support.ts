import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** Whether the browser has a feature: `false` on the server and until the page is live, so both render the same */
export function useBrowserSupport(check: () => boolean) {
  return useSyncExternalStore(subscribe, check, () => false);
}
