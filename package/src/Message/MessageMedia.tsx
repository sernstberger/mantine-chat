import { Anchor, Box, UnstyledButton } from '@mantine/core';
import { IconTooltip } from '../utils/IconTooltip';
import React, { useRef } from 'react';
import type { ChatFilePart } from '../types';
import type { ChatMediaKind } from '../utils/media';
import { useMessageContext } from './Message.context';

type MediaProps = { part: ChatFilePart };

// Safari does not focus a button on click, and a viewer returns focus to the focused element
const tracks = (part: ChatFilePart) =>
  part.tracks?.map((track) => <track key={track.src} {...track} />);

const focusPressed = (event: React.MouseEvent<HTMLElement>) => event.currentTarget.focus();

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
        focusPressed(event);
        onMediaClick(part, message);
      }}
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
  const { getStyles, unstyled, labels, message, onMediaClick } = useMessageContext();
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
      {onMediaClick && (
        <IconTooltip label={labels.openVideo(part.name)} unstyled={unstyled}>
          <UnstyledButton
            unstyled={unstyled}
            aria-label={labels.openVideo(part.name)}
            onClick={(event) => {
              focusPressed(event);
              player.current!.pause();
              onMediaClick(part, message);
            }}
            {...getStyles('videoOpen')}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="M15 4h5v5M9 20H4v-5M20 4l-6 6M4 20l6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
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
