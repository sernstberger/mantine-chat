import { useId } from '@mantine/hooks';
import React, { useEffect, useRef, useState } from 'react';
import type { MessageListBehavior } from '../MessageList/use-message-list';
import type { ChatMessage } from '../types';
import { isFailedAnswer } from '../utils/message';
import { useMessageListAnnounce, useMessageListItem } from '../MessageList/MessageList.context';
import { useAnnouncer } from '../utils/use-announcer';
import type { MessageLabels } from './Message.labels';
import type { MessageProps } from './Message.types';

interface Options
  extends
    Pick<MessageProps, 'message' | 'variant' | 'selected' | 'children'>,
    Pick<MessageListBehavior, 'currentUserId' | 'onReact'> {
  own: boolean;
  mentioned: boolean;
  withAuthor: boolean;
  labels: MessageLabels;
}

/** What to say when the status of a message changes: a send that failed, an answer that ended */
function statusWords(before: ChatMessage['status'], message: ChatMessage, labels: MessageLabels) {
  if (before === message.status) {
    return undefined;
  }

  if (message.status === 'error') {
    // A failed answer says so in its alert
    return isFailedAnswer(message) ? undefined : labels.error;
  }

  if (before === 'streaming') {
    return message.status === 'cancelled' ? labels.cancelled : labels.answerDone;
  }

  return undefined;
}

/** Says a send that failed and an answer that finished when the status changes; a streaming answer is never read as it grows */
function useStatusAnnouncement(
  message: ChatMessage,
  labels: MessageLabels,
  announce: (text: string) => void
) {
  const before = useRef(message.status);
  const latest = useRef({ message, labels });
  latest.current = { message, labels };

  useEffect(() => {
    const words = statusWords(before.current, latest.current.message, latest.current.labels);
    before.current = message.status;

    if (words) {
      announce(words);
    }
  }, [message.status, announce]);
}

/** `id`s of the parts that name the message for screen readers, in the order they are read */
function usePartIds() {
  const id = useId();
  return {
    selected: `${id}-selected`,
    mentioned: `${id}-mentioned`,
    who: `${id}-who`,
    author: `${id}-author`,
    time: `${id}-time`,
    body: `${id}-body`,
    edited: `${id}-edited`,
    state: `${id}-state`,
    alert: `${id}-alert`,
    reactions: `${id}-reactions`,
    quote: `${id}-quote`,
    thread: `${id}-thread`,
  };
}

/**
 * What a message is for screen readers. It is one article named by its own parts: in a
 * `MessageList` the item of the list is that article, outside a list the message itself. It
 * speaks in the polite live region of the list, also from `topSection`, or in its own outside one
 */
export function useMessageFeedback(options: Options) {
  const { message, labels, own, currentUserId } = options;
  const item = useMessageListItem();
  const announcer = useAnnouncer();
  const listAnnounce = useMessageListAnnounce();
  const announce = item?.announce ?? listAnnounce ?? announcer.announce;
  const ids = usePartIds();
  const labelledBy = Object.values(ids).join(' ');
  const setLabelledBy = item?.setLabelledBy;
  useEffect(() => setLabelledBy?.(labelledBy), [setLabelledBy, labelledBy]);
  useStatusAnnouncement(message, labels, announce);

  // Where the author is not shown, as on own bubbles and continued messages, screen readers still hear who wrote it
  const composed = options.children !== undefined;
  const [authorShown, setAuthorShown] = useState(!composed && options.withAuthor);
  const hiddenName = own && options.variant === 'bubble' ? labels.you : message.author?.name;
  const name = !(composed ? authorShown : options.withAuthor) && hiddenName;

  const react = (emoji: string) => {
    const mine = message.reactions?.some(
      (reaction) =>
        reaction.emoji === emoji && reaction.users.some((user) => user.id === currentUserId)
    );
    options.onReact!(message, emoji);
    announce(mine ? labels.reactionRemoved(emoji) : labels.reactionAdded(emoji));
  };

  return {
    ids,
    setAuthorShown,
    announce,
    react,
    focusItem: item?.focus,
    article: item
      ? undefined
      : {
          role: 'article',
          'aria-labelledby': labelledBy,
          'aria-busy': message.status === 'streaming' || undefined,
        },
    who: (
      <>
        {options.selected && (
          <span id={ids.selected} hidden>
            {labels.selected}
          </span>
        )}
        {options.mentioned && (
          <span id={ids.mentioned} hidden>
            {labels.mentioned}
          </span>
        )}
        {name && (
          <span id={ids.who} hidden>
            {name}
          </span>
        )}
      </>
    ),
    region: item || listAnnounce ? null : announcer.region,
  };
}
