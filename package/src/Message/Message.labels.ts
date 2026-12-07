export interface MessageLabels {
  /** Summary of a reasoning part */
  reasoning: string;

  /** Summary of a reasoning part while it is written */
  reasoningStreaming: string;

  /** States of a tool step */
  toolRunning: string;
  toolDone: string;
  toolError: string;

  /** Copy button of an answer and of a code block in markdown, and what it says for a moment after copying */
  copy: string;
  copied: string;

  /** Button under an answer, with `onRegenerate` */
  regenerate: string;

  /** Alert under an answer with `status: 'error'` */
  answerError: string;

  /** Accessible label of the loader shown while an answer has no parts yet */
  streaming: string;

  /** Statuses shown after the time; `sent` and `streaming` show nothing */
  sending: string;
  delivered: string;
  read: string;
  error: string;
  cancelled: string;

  /** Button after the `error` status and in the alert of a failed answer, with `onRetry` */
  retry: string;
}

export const defaultLabels: MessageLabels = {
  reasoning: 'Reasoning',
  reasoningStreaming: 'Thinking',
  toolRunning: 'Running',
  toolDone: 'Done',
  toolError: 'Failed',
  copy: 'Copy',
  copied: 'Copied',
  regenerate: 'Regenerate',
  answerError: 'Something went wrong',
  streaming: 'Writing',
  sending: 'Sending',
  delivered: 'Delivered',
  read: 'Read',
  error: 'Not delivered',
  cancelled: 'Stopped',
  retry: 'Retry',
};
