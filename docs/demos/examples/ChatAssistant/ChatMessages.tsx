import { Menu, Text } from '@mantine/core';
import {
  IconChevronLeft,
  IconChevronRight,
  IconPlayerStop,
  IconRefresh,
  IconThumbDown,
  IconThumbDownFilled,
  IconThumbUp,
  IconThumbUpFilled,
  IconVolume,
} from '@tabler/icons-react';
import { type ChatFilePart, type ChatMessagePart, Message, type MessageLabels } from 'mantine-chat';
import React, { useMemo } from 'react';
import { DEMO_TIME_ZONE } from '../../data';
import classes from './ChatAssistant.module.css';
import type { AssistantView, SourcesPart } from './chats';
import { CitationsContext, type OpenSources, SourcesButton } from './Sources';
import { MODELS, TEXT } from './text';
import type { Chats } from './use-chats';
import type { ReadAloud } from './use-read-aloud';

const LABELS: Partial<MessageLabels> = {
  edit: TEXT.edit,
  editInput: TEXT.editInput,
  save: TEXT.send,
  reasoningStreaming: TEXT.thinking,
  reasoningDuration: TEXT.thoughtFor,
};

const ICON = 16;

export interface ChatMessageProps {
  message: AssistantView;
  chats: Chats;

  /** `id` of the model the next answer is written by */
  model: string;

  /** The last message of the chat: its actions stay in view */
  last: boolean;
  reader: ReadAloud;

  /** `nodeId` of the answer whose sources the panel shows */
  sourcesId?: string;
  onOpenSources: (sources: OpenSources) => void;
  onOpenImage: (image: ChatFilePart) => void;
}

/** "< 2/2 >": steps between the versions of a prompt that was edited or an answer that was tried again */
function Versions({ message, chats }: Pick<ChatMessageProps, 'message' | 'chats'>) {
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

/** A prompt: a gray bubble on the right, with Copy and Edit under it */
export function Prompt({ message, chats, model }: ChatMessageProps) {
  return (
    <Message
      message={message}
      timeZone={DEMO_TIME_ZONE}
      labels={LABELS}
      actionsPosition="bottom"
      onEdit={(_, text) => chats.edit(message, text, model)}
    >
      <Message.Body />
      <Message.Actions pinned={message.versions > 1}>
        <Versions message={message} chats={chats} />
        <Message.CopyAction />
        <Message.EditAction disabled={chats.streaming} />
      </Message.Actions>
    </Message>
  );
}

/** "Try again…": a menu that writes the answer again, with the same model or another */
function TryAgain({ message, chats }: Pick<ChatMessageProps, 'message' | 'chats'>) {
  const used = MODELS.find(({ id }) => id === message.model) ?? MODELS[0];

  return (
    <Menu position="bottom-start" disabled={chats.streaming}>
      <Menu.Target>
        <Message.Action label={TEXT.tryAgainWith} aria-disabled={chats.streaming}>
          <IconRefresh size={ICON} />
        </Message.Action>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>{TEXT.usedModel(used.name)}</Menu.Label>
        <Menu.Item
          leftSection={<IconRefresh size={ICON} />}
          onClick={() => chats.retry(message, used.id)}
        >
          {TEXT.tryAgain}
        </Menu.Item>
        <Menu.Divider />
        <Menu.Label>{TEXT.tryAgainWith}</Menu.Label>
        {MODELS.filter(({ id }) => id !== used.id).map((item) => (
          <Menu.Item key={item.id} onClick={() => chats.retry(message, item.id)}>
            <Text size="sm">{item.name}</Text>
            <Text size="xs" c="dimmed">
              {item.description}
            </Text>
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

/** An answer: markdown with no bubble and no avatar, its sources, and its actions in a row under it */
export function Answer(props: ChatMessageProps) {
  const { message, chats, last, reader, sourcesId, onOpenSources, onOpenImage } = props;
  const { feedback, nodeId } = message;
  const written = message.status !== 'streaming' && message.status !== 'error';
  const reading = reader.readingId === nodeId;
  const sources = message.parts.find(
    (part): part is SourcesPart => part.type === 'data-sources'
  )?.data;
  const citations = useMemo(
    () => sources && { sources, onOpen: () => onOpenSources({ id: nodeId, sources }) },
    [sources, nodeId, onOpenSources]
  );

  // The sources show as citations in the text and as a button under it, not where the part is
  const renderPart = (part: ChatMessagePart) => (part.type === 'data-sources' ? null : undefined);

  return (
    <CitationsContext value={citations ?? null}>
      <Message
        message={message}
        variant="row"
        withAuthor={false}
        timeZone={DEMO_TIME_ZONE}
        labels={LABELS}
        renderPart={renderPart}
        onRetry={() => chats.rewrite(message)}
        onMediaClick={onOpenImage}
      >
        <Message.Body>
          <Message.Parts />
          {citations && written && (
            <SourcesButton
              sources={citations.sources}
              opened={sourcesId === nodeId}
              onOpen={citations.onOpen}
            />
          )}
        </Message.Body>
        <Message.Actions pinned={last}>
          <Message.CopyAction />
          {written && (
            <>
              <Message.Action
                label={TEXT.good}
                aria-pressed={feedback === 'up'}
                onClick={() => chats.rate(message, 'up')}
              >
                {feedback === 'up' ? (
                  <IconThumbUpFilled size={ICON} />
                ) : (
                  <IconThumbUp size={ICON} />
                )}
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
              {reader.supported && (
                <Message.Action
                  label={reading ? TEXT.stopReading : TEXT.readAloud}
                  aria-pressed={reading}
                  onClick={() => reader.toggle(message)}
                >
                  {reading ? <IconPlayerStop size={ICON} /> : <IconVolume size={ICON} />}
                </Message.Action>
              )}
              <TryAgain message={message} chats={chats} />
              <Versions message={message} chats={chats} />
            </>
          )}
        </Message.Actions>
        <Message.Meta />
      </Message>
    </CitationsContext>
  );
}
