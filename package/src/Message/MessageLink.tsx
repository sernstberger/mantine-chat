import { Anchor } from '@mantine/core';
import React from 'react';
import { useMessageContext } from './Message.context';

/** A link in the text of a message: opens in a new tab and is always underlined */
export function MessageLink({ href, children }: React.ComponentPropsWithoutRef<'a'>) {
  const { getStyles, unstyled } = useMessageContext();

  return (
    <Anchor
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      inherit
      underline="always"
      unstyled={unstyled}
      {...getStyles('link')}
    >
      {children}
    </Anchor>
  );
}
