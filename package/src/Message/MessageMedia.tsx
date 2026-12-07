import { Anchor, UnstyledButton } from '@mantine/core';
import React from 'react';
import type { ChatFilePart } from '../types';
import type { ChatMediaKind } from '../utils/media';
import { useMessageContext } from './Message.context';

type MediaProps = { part: ChatFilePart };

function ImagePart({ part }: MediaProps) {
  const { getStyles, unstyled, labels, message, onMediaClick } = useMessageContext();
  const image = <img src={part.url} alt={part.name} {...getStyles('image')} />;

  if (!onMediaClick) {
    return (
      <Anchor href={part.url} target="_blank" unstyled={unstyled} {...getStyles('imageLink')}>
        {image}
      </Anchor>
    );
  }

  return (
    <UnstyledButton
      unstyled={unstyled}
      aria-label={labels.openImage(part.name)}
      onClick={(event) => {
        // Safari does not focus a button on click, and a viewer returns focus to the focused element
        event.currentTarget.focus();
        onMediaClick(part, message);
      }}
      {...getStyles('imageLink')}
    >
      {image}
    </UnstyledButton>
  );
}

/** Default rendering of a file part that `mediaKind` knows */
export const MEDIA_PARTS: Record<ChatMediaKind, React.ComponentType<MediaProps>> = {
  image: ImagePart,
};
