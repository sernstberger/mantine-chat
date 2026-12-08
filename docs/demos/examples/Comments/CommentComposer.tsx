import { Avatar, Group, Mentions, Text } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import {
  ChatReply,
  Composer,
  ComposerSendPayload,
  INITIALS_COLORS,
  useComposerContext,
} from 'mantine-chat';
import React, { useRef, useState } from 'react';
import { me, people } from './comments-data';
import { TEXT } from './comments-text';
import classes from './Comments.module.css';

const suggestions = people
  .filter((person) => person.id !== me.id)
  .map((person) => ({ id: person.id, display: person.name }));

interface MentionsFieldProps {
  value: string;
  onChange: (value: string) => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

/** Mantine's `Mentions` in place of the composer's text box: Enter picks a person while the list is open, and sends otherwise */
function MentionsField({ value, onChange, inputRef }: MentionsFieldProps) {
  const { send, replyTo, onReplyCancel } = useComposerContext();

  return (
    <Mentions
      ref={inputRef as React.Ref<HTMLTextAreaElement>}
      variant="unstyled"
      aria-label={TEXT.composer}
      placeholder={TEXT.placeholder}
      value={value}
      onChange={(payload) => onChange(payload.value)}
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
      onKeyDown={(event) => {
        // `Mentions` handles the key after this: with a person picked in the list, Enter is theirs
        const picking = event.currentTarget.hasAttribute('aria-activedescendant');

        if (
          event.key === 'Enter' &&
          !event.shiftKey &&
          !picking &&
          !event.nativeEvent.isComposing
        ) {
          event.preventDefault();
          send();
        }

        if (
          event.key === 'Escape' &&
          replyTo &&
          !event.currentTarget.hasAttribute('aria-controls')
        ) {
          onReplyCancel?.();
        }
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
  const [text, setText] = useState('');
  const input = useRef<HTMLTextAreaElement>(null);
  // The composer focuses its own text box on a reply: here `Mentions` stands in for it
  useDidUpdate(() => {
    if (replyTo) {
      input.current?.focus();
    }
  }, [replyTo?.id]);

  return (
    <Composer
      aria-label={TEXT.composer}
      value={text}
      onChange={setText}
      onSend={onSend}
      replyTo={replyTo}
      onReplyCancel={onReplyCancel}
      radius="md"
      withAttachments
      withAttachButton={false}
      withSendButton={false}
      inputSection={<MentionsField value={text} onChange={setText} inputRef={input} />}
      bottomSection={
        <Group justify="space-between" w="100%">
          <Composer.Attach />
          <Composer.Send />
        </Group>
      }
    />
  );
}
