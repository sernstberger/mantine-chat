import { Alert, Button, Group } from '@mantine/core';
import React from 'react';
import { isFailedAnswer } from '../utils/message';
import { useMessageContext } from './Message.context';
import { ErrorIcon } from './Message.icons';

/** Under an assistant answer that failed: an alert that says so, with Retry when there is `onRetry` */
export function MessageAnswerError() {
  const { getStyles, unstyled, labels, message, onRetry, ids } = useMessageContext();

  if (!isFailedAnswer(message)) {
    return null;
  }

  return (
    <Alert color="red" icon={<ErrorIcon />} unstyled={unstyled} {...getStyles('answerError')}>
      <Group gap="sm" unstyled={unstyled}>
        <span id={ids.alert}>{labels.answerError}</span>
        {onRetry && (
          <Button
            size="compact-sm"
            variant="default"
            unstyled={unstyled}
            onClick={() => onRetry(message)}
            {...getStyles('retry')}
          >
            {labels.retry}
          </Button>
        )}
      </Group>
    </Alert>
  );
}
