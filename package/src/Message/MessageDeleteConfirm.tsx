import { Button, Group, Modal, Text } from '@mantine/core';
import React from 'react';
import { useMessageContext } from './Message.context';
import type { MessageLabels } from './Message.labels';
import type { MessageDeleteScope } from '../MessageList/use-message-list';

const SCOPE_LABELS = {
  me: 'deleteForMe',
  everyone: 'deleteForEveryone',
} satisfies Record<MessageDeleteScope, keyof MessageLabels>;

/** The dialog that asks before a message is deleted: one button for each scope, or one that deletes for a single scope */
export function MessageDeleteConfirm() {
  const ctx = useMessageContext();
  const { labels, unstyled, deleteScopes } = ctx;

  if (!ctx.confirmingDelete) {
    return null;
  }

  return (
    <Modal
      opened
      onClose={ctx.cancelDelete}
      title={labels.deleteTitle}
      size="sm"
      centered
      // Focus goes back to the message, or to the button of the menu that is closed by now
      returnFocus={false}
      closeButtonProps={{ 'aria-label': labels.close }}
      unstyled={unstyled}
      {...ctx.confirmProps}
    >
      <Text size="sm" unstyled={unstyled}>
        {labels.deleteDescription}
      </Text>
      <Group
        justify="flex-end"
        gap="xs"
        mt="lg"
        // Stacked, the last button is on top: Cancel is under the buttons that delete
        wrap={deleteScopes.length > 1 ? 'wrap-reverse' : 'wrap'}
        data-scopes={deleteScopes.length}
        unstyled={unstyled}
        {...ctx.getStyles('deleteButtons')}
      >
        <Button variant="default" unstyled={unstyled} data-autofocus onClick={ctx.cancelDelete}>
          {labels.cancel}
        </Button>
        {deleteScopes.map((scope) => (
          <Button
            key={scope}
            // Shade 8: white text on Mantine's filled red is below 4.5:1
            color="red.8"
            unstyled={unstyled}
            onClick={() => ctx.confirmDelete(scope)}
          >
            {deleteScopes.length === 1 ? labels.deleteConfirm : labels[SCOPE_LABELS[scope]]}
          </Button>
        ))}
      </Group>
    </Modal>
  );
}
