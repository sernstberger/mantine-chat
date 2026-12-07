import { ActionIcon } from '@mantine/core';
import React from 'react';
import { IconTooltip } from '../utils/IconTooltip';

import { SendIcon, StopIcon } from './Composer.icons';
import type { ComposerViewProps } from './ComposerView';

interface ComposerSendProps extends Pick<
  ComposerViewProps,
  'getStyles' | 'labels' | 'unstyled' | 'streaming' | 'color'
> {
  canSend: boolean;
  onSend: () => void;
  onStop: () => void;
}

/** The Send button, which is Stop while an answer streams */
export function ComposerSend(props: ComposerSendProps) {
  const { getStyles, labels, streaming } = props;

  return (
    <IconTooltip label={streaming ? labels.stop : labels.send} unstyled={props.unstyled}>
      <ActionIcon
        size="lg"
        color={props.color}
        radius="var(--composer-radius, var(--mantine-radius-xl))"
        unstyled={props.unstyled}
        aria-label={streaming ? labels.stop : labels.send}
        disabled={!streaming && !props.canSend}
        onClick={streaming ? props.onStop : props.onSend}
        mod={{ streaming }}
        {...getStyles('send')}
      >
        {streaming ? <StopIcon /> : <SendIcon />}
      </ActionIcon>
    </IconTooltip>
  );
}
