import { Button, Group, Modal, Select, Text } from '@mantine/core';
import React from 'react';
import { contacts } from './material-messages-data';
import { text } from './material-messages-text';

interface StartChatModalProps {
  opened: boolean;
  onClose: () => void;
  onExitTransitionEnd: () => void;
  onStart: (id: string) => void;
}

/** Picks the person to start a conversation with */
export function StartChatModal({
  opened,
  onClose,
  onExitTransitionEnd,
  onStart,
}: StartChatModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      onExitTransitionEnd={onExitTransitionEnd}
      title={text.newConversation}
      closeButtonProps={{ 'aria-label': text.close }}
      radius={28}
    >
      <Select
        data-autofocus
        label={text.to}
        placeholder={text.toPlaceholder}
        nothingFoundMessage={text.nobodyFound}
        data={contacts.map((person) => ({ value: person.id, label: person.name }))}
        value={null}
        onChange={(id) => id && onStart(id)}
        searchable
      />
    </Modal>
  );
}

interface DeleteModalProps {
  opened: boolean;
  count: number;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Asks before the selected messages are deleted */
export function DeleteModal({ opened, count, onCancel, onConfirm }: DeleteModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onCancel}
      title={text.deleteTitle(count)}
      withCloseButton={false}
      radius={28}
      size="sm"
      centered
    >
      <Text size="sm">{text.deleteDescription(count)}</Text>
      <Group justify="flex-end" mt="lg" gap="xs">
        <Button variant="subtle" onClick={onCancel}>
          {text.cancel}
        </Button>
        <Button variant="subtle" data-autofocus onClick={onConfirm}>
          {text.delete}
        </Button>
      </Group>
    </Modal>
  );
}
