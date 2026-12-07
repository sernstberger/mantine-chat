import { IconArrowBackUp } from '@tabler/icons-react';
import { Message, type MessageProps } from 'mantine-chat';
import React from 'react';
import { me } from '../../data';
import type { PhoneMessage } from './phone-messages-data';
import { text } from './phone-messages-text';

const UNDO_SEND_MS = 2 * 60_000;
const EDIT_MS = 15 * 60_000;

const age = (message: PhoneMessage) => Date.now() - new Date(message.createdAt).getTime();
const readTime = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

export interface PhoneBubbleProps extends Omit<MessageProps, 'message'> {
  message: PhoneMessage;

  /** A conversation of three or more: other people's groups get a name above and an avatar below */
  group: boolean;

  /** "Delivered" or "Read 9:44 AM" shows under the message: the last one of your own only */
  withStatus: boolean;
  onUndoSend: (message: PhoneMessage) => void;
}

/** One bubble: the tapbacks sit on its corner, and its actions are Tapback, Reply and a menu */
export function PhoneBubble({
  message,
  group,
  withStatus,
  onUndoSend,
  ...others
}: PhoneBubbleProps) {
  const { own, continued, lastInGroup } = others;
  const named = group && !own;
  const shown = withStatus && (message.status === 'delivered' || message.status === 'read');

  return (
    <Message
      // Without a status the time stays for screen readers only
      message={shown ? message : { ...message, status: undefined }}
      mod={{ named, group }}
      canEdit={(item) => !!own && age(item) < EDIT_MS}
      renderMenu={(item) => (
        <>
          <Message.CopyAction />
          <Message.EditAction />
          {own && age(item) < UNDO_SEND_MS && (
            <Message.Action label={text.undoSend} onClick={() => onUndoSend(item)}>
              <IconArrowBackUp size={16} />
            </Message.Action>
          )}
          <Message.DeleteAction />
        </>
      )}
      {...others}
    >
      {named && !continued && <Message.Author />}
      {named && lastInGroup && <Message.Avatar />}
      <Message.Quote mod={{ own: message.replyTo?.author?.id === me.id }} />
      <Message.Body>
        <Message.Parts />
        <Message.Reactions />
      </Message.Body>
      <Message.Actions>
        <Message.ReactAction />
        <Message.ReplyAction />
        <Message.MoreAction />
      </Message.Actions>
      {shown ? (
        <Message.Meta>
          <Message.Status />
          {message.readAt && (
            <time dateTime={message.readAt.toISOString()}>{readTime.format(message.readAt)}</time>
          )}
        </Message.Meta>
      ) : (
        <Message.Meta />
      )}
    </Message>
  );
}
