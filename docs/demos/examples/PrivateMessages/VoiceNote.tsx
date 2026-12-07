import { Audio } from '@gfazioli/mantine-audio';
import type { ChatFilePart } from 'mantine-chat';
import React from 'react';
import { text } from './private-messages-text';

/** An audio file as a voice message: Play, the waveform and the time, with `@gfazioli/mantine-audio` */
export function VoiceNote({ part }: { part: ChatFilePart }) {
  return (
    <Audio
      src={part.url}
      controls={false}
      variant="minimal"
      color="teal.8"
      size="sm"
      w={260}
      maw="100%"
      styles={{ timeDisplay: { whiteSpace: 'nowrap' } }}
      role="group"
      aria-label={text.voiceMessage}
    >
      <Audio.Controls>
        <Audio.PlayButton />
        <Audio.Waveform height={32} />
        <Audio.TimeDisplay />
      </Audio.Controls>
    </Audio>
  );
}
