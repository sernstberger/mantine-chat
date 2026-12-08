import { useInterval } from '@mantine/hooks';
import { useState } from 'react';

/** After each message the sender waits `seconds` before the next one; `left` counts down to 0 */
export function useSlowMode(seconds: number) {
  const [left, setLeft] = useState(0);
  const countdown = useInterval(() => {
    if (left <= 1) {
      countdown.stop();
    }

    setLeft(left - 1);
  }, 1000);

  return {
    left,
    waiting: left > 0,
    start: () => {
      setLeft(seconds);
      countdown.start();
    },
  };
}
