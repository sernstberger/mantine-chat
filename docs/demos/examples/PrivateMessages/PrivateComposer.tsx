import data from '@emoji-mart/data';
import { ActionIcon, Text, Tooltip } from '@mantine/core';
import { emojiMartAdapter, EmojiPickerPopover } from '@mantine/emoji';
import { getHotkeyHandler, useInterval } from '@mantine/hooks';
import {
  IconMicrophone,
  IconMoodSmile,
  IconPaperclip,
  IconSend2,
  IconTrash,
} from '@tabler/icons-react';
import {
  type ChatReply,
  Composer,
  type ComposerSendPayload,
  useComposerContext,
} from 'mantine-chat';
import React, { useRef, useState } from 'react';
import classes from './PrivateMessages.module.css';
import { text } from './private-messages-text';

export const emojiData = emojiMartAdapter(data);

export interface Draft {
  text: string;
  files: File[];
  replyTo?: ChatReply | null;
}

interface PrivateComposerProps {
  draft: Draft;
  onDraftChange: (change: Partial<Draft>) => void;
  onSend: (payload: ComposerSendPayload) => void;
  onSendVoice: () => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  announce: (words: string) => void;
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Send once there is something to send, and the children until then */
function SendOr({ children }: { children: React.ReactNode }) {
  return useComposerContext().canSend ? (
    <Composer.Send className={classes.round} size={44} radius="xl">
      <IconSend2 size={22} />
    </Composer.Send>
  ) : (
    children
  );
}

/**
 * The field with the emoji and attach buttons in it, and a round button after it: the microphone
 * while there is nothing to send, Send once there is. A recording takes the place of the text
 * box. It is simulated: the microphone starts a timer, and sending it posts a clip that ships
 * with the example
 */
export function PrivateComposer(props: PrivateComposerProps) {
  const { draft, onDraftChange, inputRef } = props;
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timer = useInterval(() => setSeconds((current) => current + 1), 1000);
  const insert = useRef<(text: string) => void>(null);

  const record = () => {
    setSeconds(0);
    timer.start();
    setRecording(true);
    props.announce(text.recordingStarted);
  };

  const finish = (send: boolean) => {
    timer.stop();
    setRecording(false);

    if (send) {
      props.onSendVoice();
    } else {
      props.announce(text.recordingCanceled);
    }
  };

  // On the buttons: a tooltip that is open takes the Escape that reaches the document
  const onKeyDown = getHotkeyHandler([['Escape', () => finish(false)]]);

  const emoji = (
    <EmojiPickerPopover
      data={emojiData}
      onEmojiSelect={({ emoji: picked }) => insert.current?.(picked)}
      popoverProps={{
        position: 'top-start',
        onExitTransitionEnd: () => inputRef.current?.focus(),
      }}
    >
      <ActionIcon variant="subtle" color="gray" size="lg" radius="xl" aria-label={text.emoji}>
        <IconMoodSmile size={22} />
      </ActionIcon>
    </EmojiPickerPopover>
  );

  const discard = (
    <Tooltip label={text.cancelRecording}>
      <ActionIcon
        variant="subtle"
        color="gray"
        size="lg"
        radius="xl"
        aria-label={text.cancelRecording}
        onClick={() => finish(false)}
        onKeyDown={onKeyDown}
      >
        <IconTrash size={20} />
      </ActionIcon>
    </Tooltip>
  );

  // Its own key: it mounts in the place of the microphone, and `autoFocus` works on mount only
  const sendRecording = (
    <Tooltip key="send-recording" label={text.sendRecording}>
      <ActionIcon
        autoFocus
        className={classes.round}
        size={44}
        aria-label={text.sendRecording}
        onClick={() => finish(true)}
        onKeyDown={onKeyDown}
      >
        <IconSend2 size={22} />
      </ActionIcon>
    </Tooltip>
  );

  const microphone = (
    <Tooltip label={text.record}>
      <ActionIcon className={classes.round} size={44} aria-label={text.record} onClick={record}>
        <IconMicrophone size={22} />
      </ActionIcon>
    </Tooltip>
  );

  return (
    <Composer
      value={draft.text}
      onChange={(value) => onDraftChange({ text: value })}
      files={draft.files}
      onFilesChange={(files) => onDraftChange({ files })}
      replyTo={draft.replyTo}
      onCancelReply={() => onDraftChange({ replyTo: null })}
      onSend={props.onSend}
      inputRef={inputRef}
      insertRef={insert}
      withAttachments
      withAttachButton={false}
      withSendButton={false}
      // While it records, the composer is the recorder: the draft stays in it
      labels={recording ? { ...text.composerLabels, composer: text.recording } : undefined}
      leftSection={recording ? discard : emoji}
      inputSection={
        recording && (
          <>
            <span className={classes.recorderDot} aria-hidden />
            <Text span ff="monospace" role="timer">
              {clock(seconds)}
            </Text>
            <Text span size="sm" c="dimmed">
              {text.recordingHint}
            </Text>
          </>
        )
      }
      rightSection={
        !recording && (
          <Composer.Attach variant="subtle" color="gray" radius="xl">
            <IconPaperclip size={20} />
          </Composer.Attach>
        )
      }
      // The round button stands after the field: the microphone while there is nothing to send
      outsideSection={recording ? sendRecording : <SendOr>{microphone}</SendOr>}
    />
  );
}
