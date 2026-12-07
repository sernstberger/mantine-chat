import { useDidUpdate } from '@mantine/hooks';
import { useState } from 'react';
import { getMessageText } from '../utils/message';
import type { MessageLabels } from './Message.labels';
import type { MessageDeleteScope, MessageProps } from './Message.types';

interface Options extends Pick<
  MessageProps,
  | 'message'
  | 'onEdit'
  | 'onDelete'
  | 'onDeleteRequest'
  | 'canEdit'
  | 'canDelete'
  | 'deleteScopes'
  | 'withDeleteConfirm'
> {
  own: boolean;
  labels: MessageLabels;
  announce: (text: string) => void;

  /** Gives focus back to the message, or to the button that opened the dialog */
  restoreFocus: () => void;
}

/** Who may edit and delete the message, and what Delete does: `onDeleteRequest`, or a dialog that asks first */
export function useMessageActions(options: Options) {
  const { message, own, onDelete, canEdit = () => own, canDelete = () => own } = options;
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const text = getMessageText(message);
  const deleteScopes = options.deleteScopes?.(message) ?? (['everyone'] as MessageDeleteScope[]);

  useDidUpdate(() => {
    if (!confirmingDelete) {
      options.restoreFocus();
    }
  }, [confirmingDelete]);

  const confirmDelete = (scope: MessageDeleteScope) => {
    setConfirmingDelete(false);
    onDelete!(message, scope);
    options.announce(options.labels.deleted);
  };

  const requestDelete = (skipConfirm?: boolean) => {
    if (options.onDeleteRequest) {
      options.onDeleteRequest(message);
    } else if (skipConfirm || !options.withDeleteConfirm) {
      confirmDelete(deleteScopes[0]);
    } else {
      setConfirmingDelete(true);
    }
  };

  return {
    text,
    editable: Boolean(options.onEdit && text && canEdit(message)),
    deletable: Boolean((onDelete || options.onDeleteRequest) && canDelete(message)),
    deleteScopes,
    confirmingDelete,
    requestDelete,
    confirmDelete,
    cancelDelete: () => setConfirmingDelete(false),
  };
}
