import { Box, Code, Loader } from '@mantine/core';
import React from 'react';
import type { ChatToolPart } from '../types';
import { useMessageContext } from './Message.context';
import { CheckIcon, ChevronIcon, ErrorIcon } from './Message.icons';
import { TOOL_LABELS } from './Message.words';

const TOOL_ICONS = {
  running: null,
  done: <CheckIcon />,
  error: <ErrorIcon />,
};

const asText = (value: unknown) =>
  typeof value === 'string' ? value : JSON.stringify(value, null, 1).replace(/\n\s*/g, ' ');

/** A tool an assistant called: one line with its state, which opens to show the input and the output when the part has them */
export function ToolPart({ part }: { part: ChatToolPart }) {
  const { getStyles, unstyled, labels } = useMessageContext();
  const results = [
    { label: labels.toolInput, value: part.input },
    { label: labels.toolOutput, value: part.output },
  ].filter(({ value }) => value !== undefined);
  const expands = results.length > 0;
  const line = (
    <>
      {TOOL_ICONS[part.state] ?? <Loader size={14} unstyled={unstyled} aria-hidden />}
      <Box component="span" mod={{ code: part.title === undefined }} {...getStyles('toolTitle')}>
        {part.title ?? part.name}
      </Box>
      <span {...getStyles('toolState')}>{labels[TOOL_LABELS[part.state]]}</span>
      {expands && <ChevronIcon />}
    </>
  );

  if (!expands) {
    return (
      <Box mod={{ state: part.state }} {...getStyles('tool')}>
        {line}
      </Box>
    );
  }

  return (
    <details {...getStyles('toolDetails')}>
      <Box
        component="summary"
        mod={{ state: part.state }}
        {...getStyles('tool', { focusable: true })}
      >
        {line}
      </Box>
      <div {...getStyles('toolResult')}>
        {results.map(({ label, value }) => (
          <React.Fragment key={label}>
            <span {...getStyles('toolResultLabel')}>{label}</span>
            <Code block unstyled={unstyled}>
              {asText(value)}
            </Code>
          </React.Fragment>
        ))}
      </div>
    </details>
  );
}
