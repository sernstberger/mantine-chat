import { Avatar, Group, Mentions, Text } from '@mantine/core';
import {
  ChatReply,
  Composer,
  ComposerSendPayload,
  INITIALS_COLORS,
  useComposerContext,
} from 'mantine-chat';
import React from 'react';
import { me, people } from './comments-data';
import { TEXT } from './comments-text';
import classes from './Comments.module.css';

const suggestions = people
  .filter((person) => person.id !== me.id)
  .map((person) => ({ id: person.id, display: person.name }));

/** Mantine's `Mentions` in place of the composer's text box: Enter picks a person while the list is open, and sends otherwise */
function MentionsField() {
  const { controller } = useComposerContext();

  return (
    <Mentions
      variant="unstyled"
      aria-label={TEXT.composer}
      placeholder={TEXT.placeholder}
      value={controller.value}
      onChange={(payload) => controller.setValue(payload.value)}
      minRows={2}
      maxRows={8}
      suggestionsPlacement="auto"
      nothingFoundMessage={TEXT.noMatch}
      a11ySuggestionsListLabel={TEXT.mentionList}
      classNames={{
        root: classes.mentions,
        highlight: classes.mentionHighlight,
        option: classes.mentionOption,
      }}
    >
      <Mentions.Mention
        trigger="@"
        data={suggestions}
        withTrigger
        appendSpaceOnAdd
        renderSuggestion={({ item }) => (
          <Group gap="sm" wrap="nowrap">
            <Avatar
              size="sm"
              name={item.display}
              color="initials"
              allowedInitialsColors={INITIALS_COLORS}
              aria-hidden
            />
            <Text size="sm">{item.display}</Text>
          </Group>
        )}
      />
    </Mentions>
  );
}

interface CommentComposerProps {
  replyTo: ChatReply | null;
  onReplyCancel: () => void;
  onSend: (payload: ComposerSendPayload) => void;
}

/** The comment box under the activity: @mentions, files and a reply quote */
export function CommentComposer({ replyTo, onReplyCancel, onSend }: CommentComposerProps) {
  return (
    <Composer
      aria-label={TEXT.composer}
      onSend={onSend}
      replyTo={replyTo}
      onReplyCancel={onReplyCancel}
      radius="md"
      withAttachments
      withAttachButton={false}
      withSendButton={false}
      inputSection={<MentionsField />}
      bottomSection={
        <Group justify="space-between" w="100%">
          <Composer.Attach />
          <Composer.Send />
        </Group>
      }
    />
  );
}
