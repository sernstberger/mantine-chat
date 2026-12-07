import { VisuallyHidden } from '@mantine/core';
import React, { useCallback, useState } from 'react';

/** A polite live region and the function that says a text in it; the same text twice is said twice */
export function useAnnouncer() {
  const [said, setSaid] = useState({ text: '', count: 0 });
  const announce = useCallback(
    (text: string) => setSaid(({ count }) => ({ text, count: count + 1 })),
    []
  );
  const region = (
    <VisuallyHidden role="status" data-announcer>
      <span key={said.count}>{said.text}</span>
    </VisuallyHidden>
  );

  return { announce, region };
}
