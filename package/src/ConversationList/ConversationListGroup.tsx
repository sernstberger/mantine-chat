import { GetStylesApi } from '@mantine/core';
import { useId } from '@mantine/hooks';
import React from 'react';
import type { ConversationListFactory } from './ConversationList';

interface ConversationListGroupProps {
  label: React.ReactNode;
  getStyles: GetStylesApi<ConversationListFactory>;
  children: React.ReactNode;
}

/** Rows of `ConversationList` under a heading, as `Combobox.Group` does for options */
export function ConversationListGroup({ label, getStyles, children }: ConversationListGroupProps) {
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} {...getStyles('group')}>
      <div id={labelId} {...getStyles('groupLabel')}>
        {label}
      </div>
      {children}
    </div>
  );
}
