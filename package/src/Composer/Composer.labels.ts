export interface ComposerLabels {
  /** Accessible name of the composer, a group that holds the text box, the files and the buttons */
  composer: string;

  /** Accessible label of the text box, and its placeholder unless `placeholder` is set */
  input: string;

  /** Accessible label of the send button */
  send: string;

  /** Accessible label of the stop button, shown while `streaming` */
  stop: string;

  /** The line of the reply bar with the name of the author, which shows bold, see `replyTo`; `name` is empty for a message without an author */
  replyingTo: (name: string) => string;

  /** Accessible label of the button that cancels the reply */
  cancelReply: string;

  /** Accessible label of the attach button */
  attach: string;

  /** Entry of the attach menu on touch screens that opens the camera */
  takePhoto: string;

  /** Entry of the attach menu on touch screens that picks pictures and videos */
  photoLibrary: string;

  /** Entry of the attach menu on touch screens that opens the file picker */
  chooseFiles: string;

  /** Accessible name of the list of attached files */
  files: string;

  /** Accessible label of the button that removes an attached file */
  removeFile: (name: string) => string;

  /** Shown over the window while files are dragged onto it */
  drop: string;

  /** Error for a file whose type is not in `accept` */
  rejectType: (name: string) => string;

  /** Error for a file over `maxSize`, which comes formatted, for example "5 MB" */
  rejectSize: (name: string, maxSize: string) => string;

  /** Error for files past `maxFiles` */
  rejectCount: (maxFiles: number) => string;
}

/** The English text of `Composer`: spread it to change some of the labels, or to translate from */
export const DEFAULT_COMPOSER_LABELS: ComposerLabels = {
  composer: 'Write a message',
  input: 'Message',
  send: 'Send',
  stop: 'Stop',
  replyingTo: (name) => `Replying to ${name}`.trim(),
  cancelReply: 'Cancel reply',
  attach: 'Attach files',
  takePhoto: 'Take photo',
  photoLibrary: 'Photo library',
  chooseFiles: 'Files',
  files: 'Attached files',
  removeFile: (name) => `Remove ${name}`,
  drop: 'Drop files to attach',
  rejectType: (name) => `${name}: this file type cannot be attached`,
  rejectSize: (name, maxSize) => `${name} is larger than ${maxSize}`,
  rejectCount: (maxFiles) =>
    `Only ${maxFiles} ${maxFiles === 1 ? 'file' : 'files'} can be attached`,
};
