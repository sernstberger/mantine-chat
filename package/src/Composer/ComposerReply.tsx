import { CloseButton } from '@mantine/core';
import React from 'react';
import type { ChatReply } from '../types';
import type { ComposerViewProps } from './ComposerView';

interface ComposerReplyProps extends Pick<ComposerViewProps, 'getStyles' | 'labels' | 'unstyled'> {
  replyTo: ChatReply;
  onCancel: () => void;
}

/** The bar above the text box that says which message is being answered */
export function ComposerReply(props: ComposerReplyProps) {
  const { replyTo, onCancel, getStyles, labels, unstyled } = props;
  const [firstLine] = replyTo.text.trim().split('\n');

  return (
    // A status, so screen readers hear who is answered when the bar appears
    <div role="status" {...getStyles('reply')}>
      <span {...getStyles('replyAuthor')}>
        {labels.replyingTo} <b>{replyTo.author?.name}</b>
      </span>
      <bdi {...getStyles('replyText')}>{firstLine}</bdi>
      <CloseButton
        size="sm"
        radius="xl"
        unstyled={unstyled}
        aria-label={labels.cancelReply}
        onClick={onCancel}
        {...getStyles('replyCancel')}
      />
    </div>
  );
}
