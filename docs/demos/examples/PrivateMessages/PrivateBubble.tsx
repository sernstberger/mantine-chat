import { Message, type MessageProps } from 'mantine-chat';
import React from 'react';
import type { PrivateMessage } from './private-messages-data';
import { TICKS } from './Ticks';
import { VoiceNote } from './VoiceNote';

type PartPayload = Parameters<NonNullable<MessageProps['renderPart']>>[0];

const renderVoiceNote = ({ part }: PartPayload) =>
  part.type === 'file' && part.mediaType?.startsWith('audio/') ? (
    <VoiceNote part={part} />
  ) : undefined;

/** The "More actions" menu: Copy and Delete */
export const renderMenu = () => (
  <>
    <Message.CopyAction />
    <Message.DeleteAction />
  </>
);

export interface PrivateBubbleProps extends MessageProps<PrivateMessage> {
  /** A chat of three or more: the first bubble of a run by someone else starts with their name */
  group: boolean;
}

/** One bubble: the quote, the parts, the time and the ticks are all inside it, and the reactions hang under its corner */
export function PrivateBubble({ message, group, ...others }: PrivateBubbleProps) {
  if (message.role === 'system') {
    return <Message message={message} />;
  }

  return (
    <Message message={message} renderPart={renderVoiceNote} {...others}>
      <Message.Body>
        {group && !others.own && !others.continued && <Message.Author />}
        <Message.Quote lineClamp={2} />
        <Message.Parts />
        <Message.Meta>
          <Message.Time />
          <Message.Status icons={TICKS} />
        </Message.Meta>
      </Message.Body>
      <Message.Actions>
        <Message.ReactAction />
        <Message.ReplyAction />
        <Message.MoreAction />
      </Message.Actions>
      <Message.Reactions />
    </Message>
  );
}
