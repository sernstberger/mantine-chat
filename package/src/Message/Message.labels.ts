export interface MessageLabels {
  /** Summary of a reasoning part */
  reasoning: string;

  /** Summary of a reasoning part while it is written */
  reasoningStreaming: string;

  /** States of a tool step */
  toolRunning: string;
  toolDone: string;
  toolError: string;

  /** Accessible label of the loader shown while an answer has no parts yet */
  streaming: string;

  /** Statuses shown after the time; `sent` and `streaming` show nothing */
  sending: string;
  read: string;
  error: string;
  cancelled: string;
}

export const defaultLabels: MessageLabels = {
  reasoning: 'Reasoning',
  reasoningStreaming: 'Thinking',
  toolRunning: 'Running',
  toolDone: 'Done',
  toolError: 'Failed',
  streaming: 'Writing',
  sending: 'Sending',
  read: 'Read',
  error: 'Not sent',
  cancelled: 'Stopped',
};
