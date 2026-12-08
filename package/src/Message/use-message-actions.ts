import type { ModalProps } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { useState } from 'react';
import type { MessageDeleteScope, MessageListBehavior } from '../MessageList/use-message-list';
import type { ChatMessage } from '../types';
import { getMessageText } from '../utils/message';
import type { MessageLabels } from './Message.labels';

interface Options extends Pick<
  MessageListBehavior,
  'onEdit' | 'onDelete' | 'canEdit' | 'canDelete' | 'deleteScopes' | 'withDeleteConfirm'
> {
  message: ChatMessage;
  own: boolean;
  labels: MessageLabels;
  announce: (text: string) => void;

  /** Gives focus back to the message, or to the button that opened the dialog */
  restoreFocus: () => void;
}

/** Who may edit and delete the message, and what Delete does: a dialog that asks first, or `onDelete` at once */
export function useMessageActions(options: Options) {
  const { message, own, onDelete, canEdit = () => own, canDelete = () => own } = options;
  const [confirming, setConfirming] = useState<{ props?: Partial<ModalProps> } | null>(null);
  const confirmingDelete = confirming !== null;
  const text = getMessageText(message);
  const deleteScopes = options.deleteScopes?.(message) ?? (['everyone'] as MessageDeleteScope[]);

  useDidUpdate(() => {
    if (!confirmingDelete) {
      options.restoreFocus();
    }
  }, [confirmingDelete]);

  const confirmDelete = (scope: MessageDeleteScope) => {
    setConfirming(null);
    onDelete!(message, scope);
    options.announce(options.labels.deleted);
  };

  const requestDelete = (skipConfirm?: boolean, confirmProps?: Partial<ModalProps>) => {
    if (skipConfirm || !options.withDeleteConfirm) {
      confirmDelete(deleteScopes[0]);
    } else {
      setConfirming({ props: confirmProps });
    }
  };

  return {
    text,
    editable: Boolean(options.onEdit && text && canEdit(message)),
    deletable: Boolean(onDelete && canDelete(message)),
    deleteScopes,
    confirmingDelete,
    confirmProps: confirming?.props,
    requestDelete,
    confirmDelete,
    cancelDelete: () => setConfirming(null),
  };
}
