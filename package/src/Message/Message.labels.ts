export interface MessageLabels {
  /** Accessible name of the action bar, a toolbar */
  actions: string;

  /** Summary of a reasoning part */
  reasoning: string;

  /** Summary of a reasoning part while it is written */
  reasoningStreaming: string;

  /** Summary of a reasoning part with a `duration`, in seconds */
  reasoningDuration: (seconds: number) => string;

  /** Above the input and the output of a tool step that opens */
  toolInput: string;
  toolOutput: string;

  /** States of a tool step */
  toolRunning: string;
  toolDone: string;
  toolError: string;

  /** Alert under an answer with `status: 'error'` */
  answerError: string;

  /** Accessible label of the loader shown while an answer has no parts yet */
  streaming: string;

  /** Statuses shown after the time; `streaming` shows nothing, and `sent` only names its icon with `Message.Status withIcons` */
  sending: string;
  sent: string;
  delivered: string;
  read: string;
  error: string;
  cancelled: string;

  /** The `read` status of a message with `readAt`; `time` is when it was read, 3:30 PM */
  readAt: (time: string) => string;

  /** Button after the `error` status and in the alert of a failed answer, with `onRetry` */
  retry: string;

  /** Shown next to the time of a message with `edited` */
  edited: string;

  /** Shown in place of a message with `deleted`, and said by screen readers when the user deletes one */
  deleted: string;

  /** Accessible labels of the buttons in the action bar; `copy` and `copied` are also the copy button of a code block in markdown */
  reply: string;
  copy: string;
  copied: string;
  regenerate: string;
  more: string;

  /** Items of the menu behind the "More actions" button, on own messages */
  edit: string;
  delete: string;

  /** The dialog that asks before a message is deleted: its title and text, the accessible label of its close button, and the button that deletes; with more than one scope of `deleteScopes` there is a button for each instead */
  deleteTitle: string;
  deleteDescription: string;
  deleteConfirm: string;
  close: string;
  deleteForMe: string;
  deleteForEveryone: string;

  /** Accessible label of the text box that edits a message, and its buttons */
  editInput: string;
  save: string;
  cancel: string;

  /** Number of replies in the thread summary */
  replies: (count: number) => string;

  /** When the last reply of the thread came; `time` is 9:41 AM today, Mon within a week, Nov 3 before that */
  lastReply: (time: string) => string;

  /** Replies of the thread the current user has not read: `unread` as a number, and as `true` */
  unreadReplies: (count: number) => string;
  newReplies: string;

  /** Read by screen readers before a message with `selected` */
  selected: string;

  /** Read by screen readers before a message that `isMentioned` marks */
  mentioned: string;

  /** Read by screen readers before the quote of the message that is answered */
  inReplyTo: string;

  /** Accessible label of the button that opens the quick reactions */
  react: string;

  /** Accessible label of the button that opens the emoji picker, next to the quick reactions */
  moreEmoji: string;

  /** The current user: in the list of who reacted, and as the author of own messages for screen readers */
  you: string;

  /** Accessible label of one reaction; `people` is the list of who reacted, for example "Maya Chen and You" */
  reaction: (emoji: string, count: number, people: string) => string;

  /** The end of the list of who reacted when there are too many to name, for example "2990 others" */
  reactionOthers: (count: number) => string;

  /** Said by screen readers when the current user adds a reaction, and when they take it back */
  reactionAdded: (emoji: string) => string;
  reactionRemoved: (emoji: string) => string;

  /** Said by screen readers when an answer that was streaming is complete */
  answerDone: string;

  /** Accessible name of a code block in markdown, which takes focus so the keyboard can scroll it */
  code: string;

  /** Accessible label of an image, a button with `onMediaClick`; `name` is the name of the file */
  openImage: (name: string) => string;

  /** Accessible labels of the players of an audio file and a video file */
  audio: (name: string) => string;
  video: (name: string) => string;

  /** Accessible label of the button on a video, shown with `onMediaClick` */
  openVideo: (name: string) => string;

  /** Said by screen readers in place of the name of a file that `onMediaClick` can show, a button, and the accessible label of the download link next to it */
  openFile: (name: string) => string;
  downloadFile: (name: string) => string;
}

/** The English text of `Message`: spread it to change some of the labels, or to translate from */
export const DEFAULT_MESSAGE_LABELS: MessageLabels = {
  actions: 'Message actions',
  reasoning: 'Reasoning',
  reasoningStreaming: 'Thinking',
  reasoningDuration: (seconds) => `Thought for ${Math.round(seconds)}s`,
  toolInput: 'Input',
  toolOutput: 'Output',
  toolRunning: 'Running',
  toolDone: 'Done',
  toolError: 'Failed',
  answerError: 'Something went wrong',
  streaming: 'Writing',
  sending: 'Sending',
  sent: 'Sent',
  delivered: 'Delivered',
  read: 'Read',
  error: 'Not delivered',
  cancelled: 'Stopped',
  readAt: (time) => `Read ${time}`,
  retry: 'Retry',
  edited: 'Edited',
  deleted: 'Message deleted',
  reply: 'Reply',
  copy: 'Copy',
  copied: 'Copied',
  regenerate: 'Regenerate',
  more: 'More actions',
  edit: 'Edit',
  delete: 'Delete',
  deleteTitle: 'Delete message?',
  deleteDescription: 'This cannot be undone.',
  deleteConfirm: 'Delete',
  close: 'Close',
  deleteForMe: 'Delete for me',
  deleteForEveryone: 'Delete for everyone',
  editInput: 'Edit message',
  save: 'Save',
  cancel: 'Cancel',
  replies: (count) => `${count} ${count === 1 ? 'reply' : 'replies'}`,
  lastReply: (time) => `Last reply ${time}`,
  unreadReplies: (count) => `${count} new`,
  newReplies: 'New replies',
  selected: 'Selected',
  mentioned: 'Mentions you',
  inReplyTo: 'In reply to',
  react: 'Add reaction',
  moreEmoji: 'More emoji',
  you: 'You',
  reaction: (emoji, count, people) => `${emoji} ${count}: ${people}`,
  reactionOthers: (count) => `${count} ${count === 1 ? 'other' : 'others'}`,
  reactionAdded: (emoji) => `You reacted with ${emoji}`,
  reactionRemoved: (emoji) => `You removed ${emoji}`,
  answerDone: 'Answer finished',
  code: 'Code',
  openImage: (name) => `Open image ${name}`,
  audio: (name) => `Audio: ${name}`,
  video: (name) => `Video: ${name}`,
  openVideo: (name) => `Open video ${name}`,
  openFile: (name) => `Open file ${name}`,
  downloadFile: (name) => `Download ${name}`,
};
