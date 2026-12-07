import {
  ActionIcon,
  Alert,
  Box,
  BoxProps,
  Button,
  CompoundStylesApiProps,
  CopyButton,
  ElementProps,
  factory,
  Factory,
  Group,
  Tooltip,
  useProps,
} from '@mantine/core';
import React from 'react';
import type { ChatMessage } from '../types';
import classes from './Message.module.css';
import { useMessageContext } from './Message.context';
import { CheckIcon, ErrorIcon, icon } from './MessagePart';

export interface MessageAnswerActionsProps
  extends BoxProps, CompoundStylesApiProps<MessageAnswerActionsFactory>, ElementProps<'div'> {}

export type MessageAnswerActionsFactory = Factory<{
  props: MessageAnswerActionsProps;
  ref: HTMLDivElement;
  stylesNames: 'answerActions' | 'answerError';
  compound: true;
}>;

const CopyIcon = icon(['M9 9h11v11H9Z', 'M5 15H4V4h11v1']);
const RegenerateIcon = icon(['M20 11a8 8 0 1 0-2.5 6.5', 'M20 5v6h-6']);

/** Text parts joined by a blank line: what Copy copies */
const getAnswerText = (message: ChatMessage) =>
  message.parts.flatMap((part) => (part.type === 'text' ? [part.text] : [])).join('\n\n');

interface ActionProps {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}

function Action({ label, onClick, children }: ActionProps) {
  const { getStyles, unstyled } = useMessageContext();

  return (
    <Tooltip label={label} withArrow unstyled={unstyled}>
      <ActionIcon
        variant="subtle"
        color="gray"
        aria-label={label}
        unstyled={unstyled}
        onClick={onClick}
        {...getStyles('answerAction')}
      >
        {children}
      </ActionIcon>
    </Tooltip>
  );
}

function AnswerError() {
  const { getStyles, unstyled, labels, message, onRetry } = useMessageContext();

  return (
    <Group gap="sm" unstyled={unstyled}>
      {labels.answerError}
      {onRetry && (
        <Button
          size="compact-xs"
          variant="default"
          unstyled={unstyled}
          onClick={() => onRetry(message)}
          {...getStyles('retry')}
        >
          {labels.retry}
        </Button>
      )}
    </Group>
  );
}

function AnswerButtons({ text }: { text: string }) {
  const { labels, message, onRegenerate } = useMessageContext();

  return (
    <>
      {text && (
        <CopyButton value={text}>
          {({ copied, copy }) => (
            <Action label={copied ? labels.copied : labels.copy} onClick={copy}>
              {copied ? <CheckIcon /> : <CopyIcon />}
            </Action>
          )}
        </CopyButton>
      )}
      {onRegenerate && (
        <Action label={labels.regenerate} onClick={() => onRegenerate(message)}>
          <RegenerateIcon />
        </Action>
      )}
    </>
  );
}

/**
 * Under an assistant answer: Copy, and Regenerate with `onRegenerate`; an alert with Retry
 * instead when the answer failed. Renders nothing for other messages and while an answer streams
 */
export const MessageAnswerActions = factory<MessageAnswerActionsFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'MessageAnswerActions',
    null,
    _props
  );
  const ctx = useMessageContext();
  const { role, status } = ctx.message;
  const part = { className, style, classNames, styles };

  if (children === undefined && role === 'assistant' && status === 'error') {
    return (
      <Alert
        color="red"
        icon={<ErrorIcon />}
        unstyled={ctx.unstyled}
        {...ctx.getStyles('answerError', part)}
        {...others}
      >
        <AnswerError />
      </Alert>
    );
  }

  const text = ctx.withCopyButton ? getAnswerText(ctx.message) : '';
  const shown = role === 'assistant' && status !== 'streaming' && (text || ctx.onRegenerate);

  if (children === undefined && !shown) {
    return null;
  }

  return (
    <Box mod={{ pinned: !!ctx.onRegenerate }} {...ctx.getStyles('answerActions', part)} {...others}>
      {children ?? <AnswerButtons text={text} />}
    </Box>
  );
});

MessageAnswerActions.displayName = 'MessageAnswerActions';
MessageAnswerActions.classes = classes;
