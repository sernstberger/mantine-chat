import { IconArrowBackUp } from '@tabler/icons-react';
import { Message, type MessageProps, useMessageContext } from 'mantine-chat';
import React from 'react';
import { me } from '../../data';
import type { PhoneMessage } from './phone-messages-data';
import { text } from './phone-messages-text';

const UNDO_SEND_MS = 2 * 60_000;
const EDIT_MS = 15 * 60_000;

const age = (message: PhoneMessage) => Date.now() - new Date(message.createdAt).getTime();
const mine = (message: PhoneMessage) => message.author?.id === me.id;

/** Your own messages can be edited for fifteen minutes */
export const canEdit = (message: PhoneMessage) => mine(message) && age(message) < EDIT_MS;

/** Takes the message back and says so */
function UndoSendAction({ onUndoSend }: { onUndoSend: (message: PhoneMessage) => void }) {
  const { message, announce } = useMessageContext();

  return mine(message) && age(message) < UNDO_SEND_MS ? (
    <Message.Action
      label={text.undoSend}
      onClick={() => {
        onUndoSend(message);
        announce(text.unsent);
      }}
    >
      <IconArrowBackUp size={16} />
    </Message.Action>
  ) : null;
}

/** The "More actions" menu: Copy, Edit, Undo Send for two minutes, and Delete */
export const createPhoneMenu = (onUndoSend: (message: PhoneMessage) => void) => () => (
  <>
    <Message.CopyAction />
    <Message.EditAction />
    <UndoSendAction onUndoSend={onUndoSend} />
    <Message.DeleteAction />
  </>
);

export interface PhoneBubbleProps extends MessageProps<PhoneMessage> {
  /** A conversation of three or more: other people's groups get a name above and an avatar below */
  group: boolean;
}

/** One bubble: the tapbacks sit on its corner, and its actions are Tapback, Reply and a menu */
export function PhoneBubble({ group, ...others }: PhoneBubbleProps) {
  const { own, continued, lastInGroup } = others;
  const named = group && !own;

  return (
    <Message mod={{ group }} avatarPosition={group ? 'bottom' : undefined} {...others}>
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
