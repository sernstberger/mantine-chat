import data from '@emoji-mart/data';
import { ActionIcon, Group, Indicator, Text, Tooltip } from '@mantine/core';
import { emojiMartAdapter, EmojiPickerPopover } from '@mantine/emoji';
import { IconChevronLeft, IconMoodSmile, IconX } from '@tabler/icons-react';
import { ChatMessage, Composer, Message, MessageList, MessageListItemContext } from 'mantine-chat';
import React, { useRef, useState } from 'react';
import { bot, EmailPart, isPart, me, QuickRepliesPart, RatingPart } from './support-widget.data';
import { TEXT } from './support-widget.text';
import { SupportAvatar } from './SupportAvatar';
import { EmailCapture, QuickReplies, RatingRequest } from './SupportParts';
import classes from './SupportWidget.module.css';
import type { SupportChat } from './use-support-chat';

const emojiData = emojiMartAdapter(data);
// The text box takes the focus when the panel opens on a conversation
const AUTOFOCUS = { 'data-autofocus': true };
const MAX_FILE_BYTES = 10 * 1024 ** 2;

interface SupportConversationProps {
  id: string;
  chat: SupportChat;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  onBack: () => void;
  onClose: () => void;
}

/** One conversation: who answers in the header, the messages and a compact composer */
export function SupportConversation(props: SupportConversationProps) {
  const { id, chat, inputRef, onBack, onClose } = props;
  const [text, setText] = useState('');
  const insert = useRef<(text: string) => void>(null);
  const handler = chat.handler(id);
  const automated = handler.id === bot.id;
  // After an answer inside a message, the reader goes on in the text box
  const toComposer = () => inputRef.current?.focus();

  const renderMessage = (
    message: ChatMessage,
    { own, continued, lastOwn }: MessageListItemContext
  ) => {
    if (message.role === 'system') {
      return (
        <Message
          message={message}
          withAuthor={false}
          withTime={false}
          withCopyButton={false}
          classNames={{ root: classes.event, body: classes.eventBody }}
        />
      );
    }

    const replies = message.parts.find((part) =>
      isPart<QuickRepliesPart>(part, 'data-quick-replies')
    );

    return (
      <Message
        // "Delivered" and "Read" show under your last message only
        message={lastOwn ? message : { ...message, status: undefined }}
        own={own}
        continued={continued}
        withTime={false}
        withCopyButton={false}
        renderPart={(part) =>
          isPart<EmailPart>(part, 'data-email') ? (
            <EmailCapture
              email={part.data.email}
              onSubmit={(email) => {
                chat.saveEmail(email);
                toComposer();
              }}
            />
          ) : isPart<RatingPart>(part, 'data-rating') ? (
            <RatingRequest value={part.data.value} onRate={chat.rate} />
          ) : undefined
        }
      >
        {replies && (
          <>
            <Message.Avatar />
            <Message.Author />
            <Message.Body />
            <QuickReplies
              options={replies.data.options}
              onPick={(option) => {
                chat.send(id, option);
                toComposer();
              }}
            />
          </>
        )}
      </Message>
    );
  };

  return (
    <>
      <Group className={classes.header} gap="sm" wrap="nowrap">
        <Tooltip label={TEXT.back}>
          <ActionIcon
            className={classes.headerButton}
            size="lg"
            aria-label={TEXT.back}
            onClick={onBack}
          >
            <IconChevronLeft size={20} />
          </ActionIcon>
        </Tooltip>
        <Indicator
          color="green.8"
          position="bottom-end"
          size={12}
          offset={5}
          withBorder
          disabled={automated}
        >
          <SupportAvatar user={handler} />
        </Indicator>
        <div className={classes.headerText}>
          <Text component="h2" fw={600} size="sm" truncate>
            {handler.name}
          </Text>
          <Text size="xs" truncate>
            {automated ? TEXT.botStatus : TEXT.agentStatus}
          </Text>
        </div>
        <Tooltip label={TEXT.closeChat}>
          <ActionIcon
            className={classes.headerButton}
            size="lg"
            aria-label={TEXT.closeChat}
            onClick={onClose}
          >
            <IconX size={20} />
          </ActionIcon>
        </Tooltip>
      </Group>

      <MessageList
        className={classes.messages}
        messages={chat.threads[id]}
        currentUserId={me.id}
        withTimeDividers
        typing={chat.typingIn === id ? [handler] : []}
        renderMessage={renderMessage}
        aria-label={TEXT.messages(handler.name)}
      />

      <Composer
        className={classes.composer}
        value={text}
        onChange={setText}
        onSend={({ text: sent, files }) => chat.send(id, sent, files)}
        inputRef={inputRef}
        insertRef={insert}
        textareaProps={AUTOFOCUS}
        placeholder={TEXT.composer}
        radius="lg"
        maxRows={4}
        withAttachments
        maxFiles={3}
        maxSize={MAX_FILE_BYTES}
        rightSection={
          <EmojiPickerPopover
            data={emojiData}
            onEmojiSelect={({ emoji }) => insert.current?.(emoji)}
            popoverProps={{ position: 'top-end', onExitTransitionEnd: toComposer }}
          >
            <ActionIcon size="lg" variant="subtle" color="gray" radius="lg" aria-label={TEXT.emoji}>
              <IconMoodSmile size={20} />
            </ActionIcon>
          </EmojiPickerPopover>
        }
      />
    </>
  );
}
