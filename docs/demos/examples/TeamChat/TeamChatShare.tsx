import {
  Blockquote,
  Button,
  Group,
  Modal,
  NativeSelect,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import React, { useState } from 'react';
import { Channel, channelLabel, messageText, TeamMessage } from './team-chat-data';
import { text } from './team-chat-text';

interface TeamChatShareProps {
  /** The message to share; the dialog is closed without one */
  message: TeamMessage | null;

  /** Where it can go */
  channels: Channel[];
  onShare: (channelId: string, note: string) => void;
  onClose: () => void;
}

/** Shares a message to another channel or person, with a note */
export function TeamChatShare({ message, channels, onShare, onClose }: TeamChatShareProps) {
  const [to, setTo] = useState(channels[0].id);
  const [note, setNote] = useState('');
  const target = channels.some((item) => item.id === to) ? to : channels[0].id;

  return (
    <Modal opened={message !== null} onClose={onClose} title={text.shareTitle} centered>
      <form
        onSubmit={(event) => {
          event.preventDefault();

          // A second Enter while the dialog fades out finds no message
          if (message) {
            onShare(target, note.trim());
            setNote('');
          }
        }}
      >
        <Stack>
          <NativeSelect
            label={text.shareTo}
            data={channels.map((item) => ({ value: item.id, label: channelLabel(item) }))}
            value={target}
            onChange={(event) => setTo(event.currentTarget.value)}
          />
          <TextInput
            label={text.shareNote}
            value={note}
            onChange={(event) => setNote(event.currentTarget.value)}
          />
          {message && (
            <Blockquote p="sm">
              <Text size="sm" fw={600}>
                {message.author?.name}
              </Text>
              {messageText(message)}
            </Blockquote>
          )}
          <Group justify="flex-end">
            <Button variant="default" onClick={onClose}>
              {text.cancel}
            </Button>
            <Button type="submit">{text.shareSubmit}</Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
