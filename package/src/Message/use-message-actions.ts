import { getMessageText } from '../utils/message';
import type { MessageLabels } from './Message.labels';
import type { MessageProps } from './Message.types';

type Options = Pick<MessageProps, 'message' | 'onEdit' | 'onDelete' | 'canEdit' | 'canDelete'> & {
  own: boolean;
};

/** Who may edit and delete the message, and what Delete does */
export function useMessageActions(
  options: Options,
  announce: (text: string) => void,
  labels: MessageLabels
) {
  const { message, own, onDelete, canEdit = () => own, canDelete = () => own } = options;
  const text = getMessageText(message);

  const requestDelete = () => {
    onDelete!(message, 'everyone');
    announce(labels.deleted);
  };

  return {
    text,
    editable: Boolean(options.onEdit && text && canEdit(message)),
    deletable: Boolean(onDelete && canDelete(message)),
    requestDelete,
  };
}
