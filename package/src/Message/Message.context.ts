import type { GetStylesApi } from '@mantine/core';
import React, { createContext, use } from 'react';
import type { ChatFilePart } from '../types';
import type {
  MessageActionsPosition,
  MessageDeleteScope,
  MessageFactory,
  MessageProps,
} from './Message.types';
import type { MessageLabels } from './Message.labels';
import type { MessageActionsDisplay } from './MessageAction';

/** The props of `Message` after defaults, for its compound parts */
export interface MessageContextValue extends Omit<
  MessageProps,
  'labels' | 'deleteScopes' | 'actionsDisplay' | 'actionsOpened' | 'actionsPosition'
> {
  /** How the actions show here: `actionsDisplay` with `'auto'` decided */
  actionsDisplay: Exclude<MessageActionsDisplay, 'auto'>;

  /** The menu of the actions is open, or the bar is kept in view */
  actionsOpened: boolean;
  setActionsOpened: (opened: boolean) => void;

  /** A long press does something: it opens the actions, or calls `onLongPress` */
  longPress: boolean;

  /** Who the message can be deleted for: `deleteScopes` of the message */
  deleteScopes: MessageDeleteScope[];
  getStyles: GetStylesApi<MessageFactory>;
  labels: MessageLabels;
  own: boolean;
  withAuthor: boolean;

  /** The time shows after a press on the body, with `timeDisplay="click"` */
  timeShown: boolean;

  /** The time is in view: not with `timeDisplay="never"`, and with `"click"` only after a press on the body */
  withTime: boolean;

  /** Where the action bar is: `actionsPosition`, or its default for the role of the message */
  actionsPosition: MessageActionsPosition;

  /** A press on the body: shows and hides the time with `timeDisplay="click"`, unless it was on a control */
  onBodyClick: (event: React.MouseEvent<HTMLElement>) => void;

  /** `isMentioned` says the message mentions the current user */
  mentioned: boolean;

  /** The avatar shows: with the author, or on the last message of a run with `avatarPosition="bottom"` */
  withAvatar: boolean;
  quickReactions: string[];
  isViewable: (part: ChatFilePart) => boolean;

  /** The text of the message is being edited in place */
  editing: boolean;
  setEditing: (editing: boolean) => void;

  /** `Message.Author` is shown: composed messages without it say the author with their name */
  setAuthorShown: (shown: boolean) => void;

  /** `id`s of the parts that name the message for screen readers */
  ids: Record<
    | 'selected'
    | 'mentioned'
    | 'who'
    | 'author'
    | 'time'
    | 'body'
    | 'edited'
    | 'state'
    | 'alert'
    | 'reactions'
    | 'quote'
    | 'thread',
    string
  >;

  /** Says a text in the polite live region of the list, or of the message outside a list */
  announce: (text: string) => void;

  /** Calls `onReact` and says whether the reaction was added or removed */
  react: (emoji: string) => void;

  /** The text parts of the message: what Copy copies and Edit edits */
  text: string;

  /** Edit applies: `onEdit` is set, the message has text and `canEdit` allows it */
  editable: boolean;

  /** Delete applies: `onDelete` is set and `canDelete` allows it */
  deletable: boolean;

  /** What Delete does: `onDeleteRequest`, or the dialog that asks first; `onDelete` at once with `skipConfirm` */
  requestDelete: (skipConfirm?: boolean) => void;

  /** The dialog that asks before deleting is open */
  confirmingDelete: boolean;
  confirmDelete: (scope: MessageDeleteScope) => void;
  cancelDelete: () => void;

  /** The button that gets focus back when editing ends outside a list: "More actions", or Edit in the bar */
  focusRef: React.RefObject<HTMLButtonElement | null>;
}

/** `true` inside `Message.Body`: a quote and the time in the bubble look different from those around it */
export const MessageBodyContext = createContext(false);

const MessageContext = createContext<MessageContextValue | null>(null);

export const MessageProvider = MessageContext.Provider;

/** `null` outside a `Message` */
export const useOptionalMessageContext = () => use(MessageContext);

export function useMessageContext() {
  const ctx = use(MessageContext);

  if (!ctx) {
    throw new Error('Message component was not found in the tree');
  }

  return ctx;
}
