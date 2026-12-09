import { Box, Code, Loader } from '@mantine/core';
import React, { use } from 'react';
import type { ChatToolPart } from '../types';
import { PartsContext, useMessageContext } from './Message.context';
import { CheckIcon, ChevronIcon, ErrorIcon } from './Message.icons';
import { TOOL_LABELS } from './Message.words';
import { lookup } from '../utils/lookup';

const TOOL_ICONS = {
  running: null,
  done: <CheckIcon />,
  error: <ErrorIcon />,
};

/** The value as text: JSON on one line, or `String` for one JSON cannot write, as a BigInt, a cycle or a function */
function asText(value: unknown) {
  if (typeof value === 'string') {
    return value;
  }

  try {
    return (JSON.stringify(value, null, 1) ?? String(value)).replace(/\n\s*/g, ' ');
  } catch {
    return String(value);
  }
}

/** A tool an assistant called: one line with its state, which opens to show the input and the output when the part has them */
export function ToolPart({ part }: { part: ChatToolPart }) {
  const { getStyles, unstyled, labels } = useMessageContext();
  const { toolVariant } = use(PartsContext);
  const plain = toolVariant === 'plain';
  const mod = { state: part.state, variant: plain ? 'plain' : undefined };
  const results = [
    { label: labels.toolInput, value: part.input },
    { label: labels.toolOutput, value: part.output },
  ].filter(({ value }) => value !== undefined);
  const expands = results.length > 0;
  const line = (
    <>
      {lookup(TOOL_ICONS, part.state) ?? <Loader size={14} unstyled={unstyled} aria-hidden />}
      <Box component="span" mod={{ code: part.title === undefined }} {...getStyles('toolTitle')}>
        {part.title ?? part.name}
      </Box>
      <Box component="span" mod={{ hidden: plain }} {...getStyles('toolState')}>
        {labels[lookup(TOOL_LABELS, part.state) ?? TOOL_LABELS.running]}
      </Box>
      {expands && <ChevronIcon />}
    </>
  );

  if (!expands) {
    return (
      <Box mod={mod} {...getStyles('tool')}>
        {line}
      </Box>
    );
  }

  return (
    <details {...getStyles('toolDetails')}>
      <Box component="summary" mod={mod} {...getStyles('tool', { focusable: true })}>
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
