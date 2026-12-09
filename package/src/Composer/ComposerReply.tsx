import { CloseButton } from '@mantine/core';
import React from 'react';
import { IconTooltip } from '../utils/IconTooltip';

import type { ChatReply } from '../types';
import { ReplyIcon } from './Composer.icons';
import type { ComposerViewProps } from './ComposerView';

interface ComposerReplyProps extends Pick<ComposerViewProps, 'getStyles' | 'labels' | 'unstyled'> {
  replyTo: ChatReply;
  onCancel: () => void;
}

/** The header of the composer that says which message is being answered: who wrote it, then its first line */
export function ComposerReply(props: ComposerReplyProps) {
  const { replyTo, onCancel, getStyles, labels, unstyled } = props;
  const [firstLine] = replyTo.text.trim().split('\n');
  const name = replyTo.author?.name ?? '';
  const line = labels.replyingTo(name);
  const at = name ? line.indexOf(name) : -1;

  return (
    // A status, so screen readers hear who is answered when the bar appears
    <div role="status" {...getStyles('reply')}>
      <span {...getStyles('replyIcon')}>
        <ReplyIcon />
      </span>
      <div {...getStyles('replyBody')}>
        <div {...getStyles('replyAuthor')}>
          {at < 0 ? (
            line
          ) : (
            <>
              {line.slice(0, at)}
              <b>{name}</b>
              {line.slice(at + name.length)}
            </>
          )}
        </div>
        <bdi {...getStyles('replyText')}>{firstLine}</bdi>
      </div>
      <IconTooltip label={labels.cancelReply} unstyled={unstyled}>
        <CloseButton
          size="md"
          radius="xl"
          unstyled={unstyled}
          aria-label={labels.cancelReply}
          onClick={onCancel}
          {...getStyles('replyCancel')}
        />
      </IconTooltip>
    </div>
  );
}
