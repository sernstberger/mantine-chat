import type { GetStylesApi, ModalProps } from '@mantine/core';
import React, { createContext, use } from 'react';
import type { MessageDeleteScope, MessageListBehavior } from '../MessageList/use-message-list';
import type { ChatMessage, ChatMessagePart } from '../types';
import type { MessageActionsPosition, MessageFactory, MessageProps } from './Message.types';
import type { MessageLabels } from './Message.labels';
import type { MessageActionsDisplay } from './MessageAction';

/** What `Message.Actions` sets for the message: how and where its actions show */
export interface MessageActionsSettings {
  display?: MessageActionsDisplay;
  position?: MessageActionsPosition;
  opened?: boolean;
  defaultOpened?: boolean;
}

/** The props of `Message` after defaults, and the behavior of its store, for its compound parts */
export interface MessageContextValue
  extends
    Omit<MessageProps, 'labels' | 'store' | 'renderPart' | 'own' | 'withAuthor' | 'mentioned'>,
    Omit<MessageListBehavior, 'deleteScopes'> {
  renderPart?: (payload: {
    part: ChatMessagePart;
    index: number;
    message: ChatMessage;
  }) => React.ReactNode;

  /** How the actions show here: `display` of `Message.Actions` with `'auto'` decided */
  actionsDisplay: Exclude<MessageActionsDisplay, 'auto'>;

  /** The menu of the actions is open, or the bar is kept in view */
  actionsOpened: boolean;
  setActionsOpened: (opened: boolean) => void;

  /** `Message.Actions` sets its own `display`, `position` and `opened` here */
  setActionsSettings: (settings: MessageActionsSettings | null) => void;

  /** `onOpenedChange` of `Message.Actions` */
  actionsChange: React.RefObject<((opened: boolean) => void) | undefined>;

  /** A long press does something: it opens the actions, or picks the message */
  longPress: boolean;

  /** Who the message can be deleted for: `deleteScopes` of the store */
  deleteScopes: MessageDeleteScope[];
  getStyles: GetStylesApi<MessageFactory>;
  labels: MessageLabels;
  own: boolean;
  withAuthor: boolean;

  /** The time shows after a press on the body, with `timeDisplay="click"` */
  timeShown: boolean;

  /** The time is in view: not with `timeDisplay="never"`, and with `"click"` only after a press on the body */
  withTime: boolean;

  /** Where the action bar is: `position` of `Message.Actions`, or its default for the role of the message */
  actionsPosition: MessageActionsPosition;

  /** A press on the body: shows and hides the time with `timeDisplay="click"`, unless it was on a control */
  onBodyClick: (event: React.MouseEvent<HTMLElement>) => void;

  /** The message mentions the current user */
  mentioned: boolean;

  /** The avatar shows: with the author, or on the last message of a run with `avatarPosition="bottom"` */
  withAvatar: boolean;

  /** The message is the newest of its list: the bar of an answer with Regenerate stays in view */
  last: boolean;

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

  /** What Delete does: the dialog that asks first, with the props of `Message.DeleteAction`; `onDelete` at once with `skipConfirm` */
  requestDelete: (skipConfirm?: boolean, confirmProps?: Partial<ModalProps>) => void;

  /** The dialog that asks before deleting is open */
  confirmingDelete: boolean;

  /** `confirmProps` of the `Message.DeleteAction` that opened the dialog */
  confirmProps?: Partial<ModalProps>;
  confirmDelete: (scope: MessageDeleteScope) => void;
  cancelDelete: () => void;

  /** The button that gets focus back when editing ends outside a list: "More actions", or Edit in the bar */
  focusRef: React.RefObject<HTMLButtonElement | null>;
}

/** `renderText` and `toolVariant` of `Message.Parts` */
export const PartsContext = createContext<{
  renderText?: (text: string) => React.ReactNode;
  toolVariant?: 'default' | 'plain';
}>({});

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
