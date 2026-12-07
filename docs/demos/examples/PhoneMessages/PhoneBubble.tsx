import { IconArrowBackUp } from '@tabler/icons-react';
import { Message, type MessageProps } from 'mantine-chat';
import React from 'react';
import type { PhoneMessage } from './phone-messages-data';
import { text } from './phone-messages-text';

const UNDO_SEND_MS = 2 * 60_000;
const EDIT_MS = 15 * 60_000;

const age = (message: PhoneMessage) => Date.now() - new Date(message.createdAt).getTime();

export interface PhoneBubbleProps extends Omit<MessageProps, 'message'> {
  message: PhoneMessage;

  /** A conversation of three or more: other people's groups get a name above and an avatar below */
  group: boolean;

  onUndoSend: (message: PhoneMessage) => void;
}

/** One bubble: the tapbacks sit on its corner, and its actions are Tapback, Reply and a menu */
export function PhoneBubble({ message, group, onUndoSend, ...others }: PhoneBubbleProps) {
  const { own, continued, lastInGroup } = others;
  const named = group && !own;

  return (
    <Message
      message={message}
      mod={{ group }}
      avatarPosition={group ? 'bottom' : undefined}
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
      <Message.Quote />
      {named && lastInGroup && <Message.Avatar />}
      <Message.Body>
        <Message.Parts />
        <Message.Reactions />
      </Message.Body>
      <Message.Actions>
        <Message.ReactAction />
        <Message.ReplyAction />
        <Message.MoreAction />
      </Message.Actions>
      <Message.Meta />
    </Message>
  );
}
