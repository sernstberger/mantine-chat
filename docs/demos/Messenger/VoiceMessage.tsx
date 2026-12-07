import { Audio } from '@gfazioli/mantine-audio';
import type { ChatFilePart } from 'mantine-chat';
import React from 'react';

/** An audio file as a voice message: Play, the waveform and the time, with `@gfazioli/mantine-audio` */
export function VoiceMessage({ part }: { part: ChatFilePart }) {
  return (
    <Audio
      src={part.url}
      controls={false}
      variant="minimal"
      size="sm"
      w={280}
      maw="100%"
      styles={{ timeDisplay: { whiteSpace: 'nowrap' } }}
      role="group"
      aria-label={`Voice message: ${part.name}`}
    >
      <Audio.Controls>
        <Audio.PlayButton />
        <Audio.Waveform height={32} />
        <Audio.TimeDisplay />
      </Audio.Controls>
    </Audio>
  );
}
