import { Text } from '@mantine/core';
import {
  IconChevronLeft,
  IconChevronRight,
  IconThumbDown,
  IconThumbDownFilled,
  IconThumbUp,
  IconThumbUpFilled,
} from '@tabler/icons-react';
import { type ChatDataPart, type ChatMessagePart, Message, type MessageLabels } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from '../../data';
import classes from './AiChat.module.css';
import type { Artifact } from './answers';
import { ArtifactCard } from './Artifact';
import { TEXT } from './text';
import type { ChatView } from './tree';
import type { Chats } from './use-chats';

const LABELS: Partial<MessageLabels> = {
  regenerate: TEXT.retry,
  edit: TEXT.edit,
  editInput: TEXT.editInput,
  save: TEXT.send,
  reasoningStreaming: TEXT.thinking,
  reasoningDuration: TEXT.thoughtFor,
};

const ICON = 16;

export interface ChatMessageProps {
  message: ChatView;
  chats: Chats;

  /** `id` of the artifact the panel shows */
  artifactId?: string;
  onOpenArtifact: (artifact: Artifact) => void;
}

/** "< 2/2 >": steps between the versions of a prompt that was edited or an answer that was retried */
function Versions({ message, chats }: ChatMessageProps) {
  const { version, versions } = message;
  const arrow = (by: number, label: string, Icon: typeof IconChevronLeft) => {
    const disabled = chats.streaming || version + by < 1 || version + by > versions;

    return (
      // Not `disabled`: a button that turns disabled while it has focus loses the focus
      <Message.Action
        label={label}
        aria-disabled={disabled}
        data-disabled={disabled || undefined}
        onClick={() => !disabled && chats.step(message, by)}
      >
        <Icon size={ICON} />
      </Message.Action>
    );
  };

  return versions > 1 ? (
    <>
      {arrow(-1, TEXT.previousVersion, IconChevronLeft)}
      <Text size="xs" className={classes.version} aria-label={TEXT.version(version, versions)}>
        {version}/{versions}
      </Text>
      {arrow(1, TEXT.nextVersion, IconChevronRight)}
    </>
  ) : null;
}

/** A prompt: a soft box on the right, with Edit and Copy under it */
export function Prompt(props: ChatMessageProps) {
  const { message, chats } = props;

  return (
    <Message
      message={message}
      timeZone={DEMO_TIME_ZONE}
      labels={LABELS}
      onEdit={(_, text) => chats.edit(message, text)}
    >
      <Message.Body />
      <Message.Actions mod={{ pinned: message.versions > 1 }}>
        <Versions {...props} />
        <Message.EditAction disabled={chats.streaming} />
        <Message.CopyAction />
      </Message.Actions>
    </Message>
  );
}

/** An answer: plain text with no bubble and no avatar, with its actions in a row under it */
export function Answer(props: ChatMessageProps) {
  const { message, chats, artifactId, onOpenArtifact } = props;
  const { feedback } = message;
  const written = message.status !== 'streaming' && message.status !== 'error';

  const renderPart = (part: ChatMessagePart) => {
    if (part.type !== 'data-artifact') {
      return undefined;
    }

    const { data } = part as ChatDataPart<'artifact', Artifact>;
    return <ArtifactCard artifact={data} opened={data.id === artifactId} onOpen={onOpenArtifact} />;
  };

  return (
    <Message
      message={message}
      variant="row"
      withAuthor={false}
      timeZone={DEMO_TIME_ZONE}
      labels={LABELS}
      renderPart={renderPart}
      onRetry={() => chats.rewrite(message)}
      onRegenerate={() => chats.retry(message)}
    >
      <Message.Body />
      <Message.Actions>
        <Message.CopyAction />
        {written && (
          <>
            <Message.Action
              label={TEXT.good}
              aria-pressed={feedback === 'up'}
              onClick={() => chats.rate(message, 'up')}
            >
              {feedback === 'up' ? <IconThumbUpFilled size={ICON} /> : <IconThumbUp size={ICON} />}
            </Message.Action>
            <Message.Action
              label={TEXT.bad}
              aria-pressed={feedback === 'down'}
              onClick={() => chats.rate(message, 'down')}
            >
              {feedback === 'down' ? (
                <IconThumbDownFilled size={ICON} />
              ) : (
                <IconThumbDown size={ICON} />
              )}
            </Message.Action>
          </>
        )}
        <Message.RegenerateAction disabled={chats.streaming} />
        {written && <Versions {...props} />}
      </Message.Actions>
      <Message.Meta>
        <Message.Status />
      </Message.Meta>
    </Message>
  );
}
