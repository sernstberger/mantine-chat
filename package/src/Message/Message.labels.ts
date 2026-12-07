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
  delivered: string;
  read: string;
  error: string;
  cancelled: string;

  /** Button after the `error` status, with `onRetry` */
  retry: string;

  /** Read by screen readers before the quote of the message that is answered */
  inReplyTo: string;

  /** Accessible label of the button that opens the quick reactions */
  react: string;

  /** Accessible label of the button that opens the emoji picker, next to the quick reactions */
  moreEmoji: string;

  /** The current user in the list of who reacted */
  you: string;

  /** Accessible label of one reaction; `people` is the list of who reacted, for example "Maya Chen and You" */
  reaction: (emoji: string, count: number, people: string) => string;

  /** Accessible label of an image, a button with `onMediaClick`; `name` is the name of the file */
  openImage: (name: string) => string;

  /** Accessible labels of the players of an audio file and a video file */
  audio: (name: string) => string;
  video: (name: string) => string;

  /** Accessible label of the button on a video, shown with `onMediaClick` */
  openVideo: (name: string) => string;
}

export const defaultLabels: MessageLabels = {
  reasoning: 'Reasoning',
  reasoningStreaming: 'Thinking',
  toolRunning: 'Running',
  toolDone: 'Done',
  toolError: 'Failed',
  streaming: 'Writing',
  sending: 'Sending',
  delivered: 'Delivered',
  read: 'Read',
  error: 'Not delivered',
  cancelled: 'Stopped',
  retry: 'Retry',
  inReplyTo: 'In reply to',
  react: 'Add reaction',
  moreEmoji: 'More emoji',
  you: 'You',
  reaction: (emoji, count, people) => `${emoji} ${count}: ${people}`,
  openImage: (name) => `Open image ${name}`,
  audio: (name) => `Audio: ${name}`,
  video: (name) => `Video: ${name}`,
  openVideo: (name) => `Open video ${name}`,
};
