import { Anchor, Box, UnstyledButton } from '@mantine/core';
import { IconTooltip } from '../utils/IconTooltip';
import React, { useRef, useState } from 'react';
import type { ChatFilePart } from '../types';
import type { ChatMediaKind } from '../utils/media';
import { useMessageContext } from './Message.context';
import { ExpandIcon } from './Message.icons';

type MediaProps = { part: ChatFilePart };

const tracks = (part: ChatFilePart) =>
  part.tracks?.map((track) => <track key={track.src} {...track} />);

/** Opens the file in the viewer of the app; `undefined` when `onMediaClick` cannot show it */
export function useMediaOpen(part: ChatFilePart) {
  const { message, onMediaClick, canOpenMedia } = useMessageContext();

  if (!onMediaClick || !canOpenMedia(part)) {
    return undefined;
  }

  return (event: React.MouseEvent<HTMLElement>) => {
    // Safari does not focus a button on click, and a viewer returns focus to the focused element
    event.currentTarget.focus();
    onMediaClick(message, part);
  };
}

function ImagePart({ part }: MediaProps) {
  const { getStyles, unstyled, labels } = useMessageContext();
  const open = useMediaOpen(part);
  const [unsized, setUnsized] = useState(false);
  const image = (
    <img
      src={part.url}
      alt={part.name}
      data-vector={unsized || undefined}
      onLoad={(event) => setUnsized(event.currentTarget.getClientRects()[0]?.width === 0)}
      {...getStyles('image')}
    />
  );

  if (!open) {
    // A tab cannot open a data: address: the browser shows a blank page
    return part.url.startsWith('data:') ? (
      <Box {...getStyles('imageLink')}>{image}</Box>
    ) : (
      <Anchor
        href={part.url}
        target="_blank"
        rel="noopener noreferrer"
        unstyled={unstyled}
        {...getStyles('imageLink')}
      >
        {image}
      </Anchor>
    );
  }

  return (
    <UnstyledButton
      unstyled={unstyled}
      aria-label={labels.openImage(part.name)}
      onClick={open}
      {...getStyles('imageLink')}
    >
      {image}
    </UnstyledButton>
  );
}

function AudioPart({ part }: MediaProps) {
  const { getStyles, labels } = useMessageContext();

  return (
    // oxlint-disable-next-line jsx-a11y/media-has-caption -- captions come from part.tracks; the rule only sees a literal <track>
    <audio
      controls
      preload="metadata"
      src={part.url}
      aria-label={labels.audio(part.name)}
      {...getStyles('audio')}
    >
      {tracks(part)}
    </audio>
  );
}

function VideoPart({ part }: MediaProps) {
  const { getStyles, unstyled, labels } = useMessageContext();
  const open = useMediaOpen(part);
  const player = useRef<HTMLVideoElement>(null);

  return (
    <Box {...getStyles('videoWrapper')}>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- captions come from part.tracks; the rule only sees a literal <track> */}
      <video
        ref={player}
        controls
        playsInline
        preload="metadata"
        src={part.url}
        aria-label={labels.video(part.name)}
        {...getStyles('video')}
      >
        {tracks(part)}
      </video>
      {open && (
        <IconTooltip label={labels.openVideo(part.name)} unstyled={unstyled}>
          <UnstyledButton
            unstyled={unstyled}
            aria-label={labels.openVideo(part.name)}
            onClick={(event) => {
              player.current!.pause();
              open(event);
            }}
            {...getStyles('videoOpen')}
          >
            <ExpandIcon />
          </UnstyledButton>
        </IconTooltip>
      )}
    </Box>
  );
}

/** Default rendering of a file part that `mediaKind` knows */
export const MEDIA_PARTS: Record<ChatMediaKind, React.ComponentType<MediaProps>> = {
  image: ImagePart,
  audio: AudioPart,
  video: VideoPart,
};
