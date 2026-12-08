export type FeatureStatus = 'built' | 'progress' | 'none';
export type FeatureSupport = 'yes' | 'partly' | 'no';
export type FeatureSize = 'small' | 'medium' | 'large';

export interface Feature {
  name: string;
  description: string;
  status: FeatureStatus;

  /** MUI X Chat has it, as its docs describe it */
  mui: FeatureSupport;

  /** mantine-messages had it, so it can be copied */
  messages: FeatureSupport;

  /** How much work it looks like, only where that is obvious */
  size?: FeatureSize;
}

export interface FeatureArea {
  title: string;
  features: Feature[];
}

const feature = (
  name: string,
  description: string,
  status: FeatureStatus,
  mui: FeatureSupport,
  messages: FeatureSupport,
  size?: FeatureSize
): Feature => ({ name, description, status, mui, messages, size });

export const FEATURE_AREAS: FeatureArea[] = [
  {
    title: 'Conversations',
    features: [
      feature(
        'Conversation list',
        'Rows with an avatar, a title, a one-line preview and the time of the last message.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Open conversation',
        'The open row is marked. Your app holds which one is open, or the list does.',
        'built',
        'yes',
        'yes'
      ),
      feature('Unread count', 'A badge with the number of unread messages.', 'built', 'yes', 'yes'),
      feature(
        'Muted conversations',
        'A muted row shows a muted icon and a quieter unread count.',
        'built',
        'no',
        'yes'
      ),
      feature(
        'Search slot',
        'A place above the list for your own search box.',
        'built',
        'no',
        'yes'
      ),
      feature(
        'Empty list message',
        'Text shown when there are no conversations.',
        'built',
        'no',
        'yes'
      ),
      feature(
        'Back button on phones',
        'In the Messenger demo on a phone the list and the thread are two screens. A back arrow with the unread total, or the Back button of the browser, returns to the list.',
        'built',
        'no',
        'partly',
        'small'
      ),
      feature(
        'Group conversations',
        'Several people in one conversation: a group avatar in the list and previews such as "Omar: On my way".',
        'built',
        'partly',
        'partly'
      ),
      feature(
        'Built-in search',
        'A search box that filters the list and says how many matched.',
        'none',
        'no',
        'yes',
        'small'
      ),
      feature(
        'Pinned conversations',
        'Rows you pin stay at the top of the list. The Messenger demo keeps them in a Pinned section, with Pin and Unpin in the row menu.',
        'built',
        'no',
        'yes',
        'small'
      ),
      feature(
        'Sections',
        'Headings such as Channels and Direct messages, with rows sorted into them.',
        'built',
        'no',
        'yes',
        'small'
      ),
      feature(
        'Compact rows',
        'A denser row without the avatar, the preview or the time.',
        'built',
        'yes',
        'partly',
        'small'
      ),
      feature(
        'Row actions',
        'A menu on each row, for example rename, mute, archive and delete.',
        'built',
        'partly',
        'no',
        'small'
      ),
      feature(
        'Mark as unread',
        'A row action that marks a conversation unread again. The Messenger demo has it in the row menu.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'New conversation button',
        'Your own button next to the search box starts a conversation. The Messenger demo writes a new message with a To field, as iOS Messages does.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Draft marker',
        'A row shows "Draft" and the unsent text instead of the last message.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Load more conversations',
        'Older conversations load as the reader scrolls down the list.',
        'none',
        'yes',
        'no',
        'small'
      ),
      feature(
        'Conversation header',
        'A bar above the messages with the title, a subtitle and action buttons.',
        'none',
        'yes',
        'no',
        'small'
      ),
    ],
  },
  {
    title: 'Messages and content',
    features: [
      feature(
        'Copy link to a message',
        'An action that copies a link that opens the message.',
        'none',
        'no',
        'no',
        'small'
      ),
      feature(
        'Bubble and row',
        'A message is a bubble, with your own on the right, or a full-width row.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Message parts',
        'A message is a list of parts shown in order: text, file, reasoning and tool.',
        'built',
        'yes',
        'partly'
      ),
      feature('Custom part rendering', 'Render any part your own way.', 'built', 'yes', 'partly'),
      feature(
        'Compound parts',
        'Place the avatar, the author, the body and the time in your own order.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Avatar with initials',
        'The author image, or initials when there is none.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Runs of messages',
        'A message that follows one by the same author drops the avatar and the name.',
        'built',
        'yes',
        'yes'
      ),
      feature('Message time', 'The time of the message, shown after it.', 'built', 'yes', 'yes'),
      feature(
        'Time on hover only',
        'No time under each bubble: it shows on hover and is read by screen readers. A status keeps its time, as in "Read 9:44 AM".',
        'built',
        'no',
        'no'
      ),
      feature(
        'Clickable links',
        'Web addresses in text become links that open in a new tab. Not inside code, and long ones wrap.',
        'built',
        'partly',
        'no',
        'small'
      ),
      feature(
        'Large emoji-only messages',
        'A message of one to three emoji and nothing else shows them big, without a bubble, as iMessage does.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'File links',
        'A file part shows as a link with its name and size.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Names above runs',
        'In a group chat, the name of the author sits above each run of their messages.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Edited label',
        'The word "edited" after a message that was changed.',
        'built',
        'yes',
        'yes',
        'small'
      ),
      feature(
        'Markdown',
        'Text shown as markdown: bold, lists, links, headings and tables. Raw HTML stays text.',
        'built',
        'yes',
        'yes',
        'medium'
      ),
      feature(
        'Code blocks',
        'Fenced code in a box with a copy button, from @mantine/code-highlight.',
        'built',
        'yes',
        'yes',
        'medium'
      ),
      feature(
        'Syntax highlighting',
        'Colors in code blocks, from a highlighter your app passes in.',
        'built',
        'partly',
        'partly',
        'medium'
      ),
      feature(
        'Image previews',
        'An image file shows as a picture that opens in a new tab. Its box is not reserved before it loads.',
        'built',
        'yes',
        'yes',
        'small'
      ),
      feature(
        'Image viewer',
        'Click a picture to see it large and step through the others. With onMediaClick the picture is a button; your app opens Lightbox, as the Messenger demo does.',
        'built',
        'no',
        'partly',
        'medium'
      ),
      feature(
        'PDF viewer',
        'Click a PDF file to read it in the image viewer, between the pictures. With onMediaClick the file is a button with a download link next to it; canOpenMedia picks the files your app can show.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Audio messages',
        'An audio file or a voice message plays in the message with the player of the browser. Your app can swap the player through renderPart, as the Messenger demo does for a waveform.',
        'built',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Video messages',
        'A video file plays in the message with the player of the browser, and a button on it opens it large in the image viewer.',
        'built',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Link previews',
        'A card under a message with the title and image of a link in it.',
        'none',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Event lines',
        'A centered line for something that happened, for example "Maya joined".',
        'none',
        'partly',
        'yes',
        'small'
      ),
      feature(
        'Message actions',
        'Reply, React and Copy buttons that show on hover or focus, with a menu for Edit and Delete. Copy is on by default.',
        'built',
        'partly',
        'yes',
        'medium'
      ),
      feature(
        'Copy message',
        'An action that copies the text of a message.',
        'built',
        'no',
        'yes',
        'small'
      ),
      feature(
        'Edit message',
        'An action that lets the author change a message they sent.',
        'built',
        'no',
        'yes',
        'medium'
      ),
      feature(
        'Delete message',
        'An action that removes a message and leaves "Message deleted" in its place.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Custom actions',
        'Message.Action adds an action of the app to the bar or the menu, and the built-in ones are parts that can be reordered or left out.',
        'built',
        'partly',
        'no',
        'medium'
      ),
      feature(
        'Custom message menu',
        'renderMenu fills the More actions menu of a message.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Edit and delete permissions',
        'canEdit and canDelete decide which messages have Edit and Delete, so moderators act on the messages of others.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Delete confirmation',
        'Delete asks in a dialog first. It can be turned off, skipped with Shift, or replaced by your own dialog with withDeleteConfirm: false.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Delete for me or everyone',
        'deleteScopes gives the dialog a button for each scope, and onDelete gets the one picked.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Long press on touch',
        'On touch screens a long press or the context menu opens the actions as one menu.',
        'built',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Open actions from code',
        'actionsOpened and onActionsOpenedChange open and close the actions of a message from code.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Time and status parts',
        'Message.Time, Message.Status and Message.Parts, so the time and the status can sit inside the bubble.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Status icons',
        'The status as a clock, one tick, two ticks or two bold ticks, named in words for screen readers.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Custom part types',
        'A data-* part of the app, for quick replies, ratings, forms and cards, rendered by renderPart.',
        'built',
        'yes',
        'no',
        'small'
      ),
      feature(
        'Selected state',
        'A message can be marked as selected for multi-select modes of the app.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Last in group',
        'The last message of a run by one author is marked, for bubble tails.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Hide avatar and author',
        'withAuthor shows or hides the avatar and the author, for example on assistant answers.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Forward',
        'Send a message on to another conversation.',
        'built',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Pin to the conversation',
        'Keep a message at the top of the conversation.',
        'built',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Save for later',
        'Keep a message in a list of your own.',
        'built',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Mentions in text',
        'A name such as @Maya stands out in the text, and your own stands out more. renderText renders the words between links.',
        'built',
        'no',
        'no',
        'small'
      ),
    ],
  },
  {
    title: 'Replies and threads',
    features: [
      feature(
        'Reply with a quote',
        'A reply shows a short quote of the message it answers above it.',
        'built',
        'no',
        'yes',
        'medium'
      ),
      feature(
        'Jump to the quoted message',
        'Click the quote to scroll to the original, which flashes for a moment.',
        'built',
        'no',
        'yes',
        'medium'
      ),
      feature(
        'Reply bar in the composer',
        'A bar above the text box that says who you answer. Escape cancels it.',
        'built',
        'no',
        'yes',
        'small'
      ),
      feature(
        'Thread summary',
        'A line under a message such as "12 replies" with the time of the last one.',
        'built',
        'no',
        'yes',
        'small'
      ),
      feature(
        'Unread replies in a thread',
        'The thread summary marks replies the current user has not read, with a count or "New replies".',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Picture in a reply quote',
        'The quote of a reply shows a small picture of the message it answers.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Thread panel',
        'A thread opens beside the conversation, with the first message, the replies and its own composer.',
        'built',
        'no',
        'yes',
        'large'
      ),
      feature(
        'Also send to the conversation',
        'A checkbox that posts a thread reply to the main conversation too.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'First message scrolls with the thread',
        'In a thread the first message sits above the replies and scrolls away with them.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Unread replies in a thread',
        'The thread summary marks replies you have not read.',
        'progress',
        'no',
        'no',
        'small'
      ),
      feature(
        'Swipe to reply',
        'On a touch screen, swipe a message sideways to answer it.',
        'none',
        'no',
        'no',
        'medium'
      ),
    ],
  },
  {
    title: 'Reactions',
    features: [
      feature(
        'Reaction chips',
        'Emoji under a message, each with a count.',
        'built',
        'no',
        'yes',
        'small'
      ),
      feature(
        'Toggle a reaction',
        'Click a chip to add or remove your own reaction. Yours are marked.',
        'built',
        'no',
        'yes',
        'small'
      ),
      feature(
        'React action',
        'A button on a message that opens the quick reactions and the emoji picker of @mantine/emoji.',
        'built',
        'no',
        'yes',
        'small'
      ),
      feature(
        'Add-reaction chip',
        'A button at the end of the reactions of a message that adds one.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Quick reactions',
        'A short row of common emoji to pick from without a full picker.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Who reacted',
        'Hover or focus a chip to see the names of the people behind it.',
        'built',
        'no',
        'no',
        'small'
      ),
    ],
  },
  {
    title: 'Composer',
    features: [
      feature(
        'Custom input',
        'The composer takes another input in place of its text box, such as a rich text editor or a box with @mentions.',
        'none',
        'no',
        'no',
        'small'
      ),
      feature(
        'Text box that grows',
        'The box grows with the text up to a number of rows, then scrolls.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Enter sends',
        'Enter sends and Shift+Enter starts a new line. Enter that confirms typed Chinese, Japanese or Korean text does not send.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Send and Stop',
        'The send button becomes a stop button while an answer is written.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Side sections',
        'Places before and after the text box for your own buttons, for example attach.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Send button anywhere',
        'The send button is a part that can sit in any section, for example in a row under the text box.',
        'built',
        'partly',
        'no',
        'small'
      ),
      feature(
        'Attach button anywhere',
        'The attach button is a part that can sit in any section, with its own icon.',
        'built',
        'partly',
        'no',
        'small'
      ),
      feature(
        'Another button in place of Send',
        'While the box is empty another button, such as a microphone, takes the place of Send.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Disabled',
        'The text box and the send button can be turned off.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Attach files',
        'A button opens the file picker. Picked files show as chips that can be removed before sending.',
        'built',
        'yes',
        'partly',
        'medium'
      ),
      feature(
        'Camera and photos on phones',
        'On a touch screen the attach button offers Take photo, Photo library and Files.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'File limits',
        'Limits on type, size and count. A refused file shows an error, and a callback says why.',
        'built',
        'yes',
        'no',
        'small'
      ),
      feature(
        'Paste files',
        'Paste a picture or file into the text box to attach it.',
        'built',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Drop files',
        'Drop files anywhere on the window to attach them.',
        'built',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Upload progress',
        'Each attached file shows whether it is waiting, uploading, done or failed.',
        'none',
        'partly',
        'no',
        'medium'
      ),
      feature(
        'Suggestions',
        'Buttons with ready-made text, shown in an empty conversation or above the composer.',
        'none',
        'yes',
        'no',
        'small'
      ),
      feature(
        'Helper text',
        'A line under the box for a hint, a disclaimer or a character count.',
        'none',
        'yes',
        'yes',
        'small'
      ),
      feature(
        'Drafts',
        'Unsent text is kept for each conversation and comes back when it is opened again.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Edit the last message',
        'Arrow Up in an empty box opens your last message for editing.',
        'none',
        'no',
        'no',
        'small'
      ),
      feature(
        'Emoji picker',
        'A button that opens an emoji picker and puts the choice in the text.',
        'none',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Mention picker',
        'Type @ to pick a person from a list.',
        'none',
        'no',
        'no',
        'large'
      ),
      feature(
        'Slash commands',
        'Type / to pick a command from a list.',
        'none',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Text formatting',
        'Buttons for bold, lists and links, with the result shown as you type.',
        'none',
        'no',
        'no',
        'large'
      ),
      feature(
        'Voice messages',
        'Hold a button to record a message and send it as audio.',
        'none',
        'no',
        'no',
        'medium'
      ),
      feature(
        'Dictation',
        'Speak into the text box and the words appear as text.',
        'none',
        'no',
        'no',
        'small'
      ),
    ],
  },
  {
    title: 'Status and presence',
    features: [
      feature(
        'Sending state',
        'A message waiting for the server shows dimmed until it is confirmed.',
        'none',
        'yes',
        'partly',
        'small'
      ),
      feature(
        'Message status',
        'Sending, Delivered, Read, Not delivered or Stopped, in words after the time.',
        'built',
        'yes',
        'yes'
      ),
      feature('Delivered', 'A status between sent and read.', 'built', 'no', 'yes', 'small'),
      feature(
        'Retry a failed message',
        'A button on a message that was not sent, to send it again.',
        'built',
        'yes',
        'partly',
        'small'
      ),
      feature(
        'Typing indicator',
        'A line such as "Maya is typing" under the newest message.',
        'built',
        'yes',
        'partly',
        'small'
      ),
      feature(
        'Typing signal',
        'A callback that tells your app when the user starts and stops typing.',
        'none',
        'yes',
        'no',
        'small'
      ),
      feature(
        'Online dot',
        'A dot on an avatar when the person is online, with the word for screen readers.',
        'none',
        'partly',
        'no',
        'small'
      ),
      feature(
        'Last seen',
        'Text such as "Active 5 minutes ago" in the header or the list.',
        'none',
        'no',
        'no',
        'small'
      ),
      feature(
        'Seen by',
        'In a group chat, small avatars show who has read up to each message.',
        'none',
        'no',
        'no',
        'medium'
      ),
    ],
  },
  {
    title: 'Scrolling and history',
    features: [
      feature(
        'Keep the scroll position',
        'Opening a conversation again lands where you left it.',
        'none',
        'no',
        'no',
        'small'
      ),
      feature(
        'Stay at the newest message',
        'The list follows new messages, also while an answer is written.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Stop following',
        'When the reader scrolls up, the list stays where they are.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Jump to latest',
        'A button shown while the reader is away from the newest message.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Scroll to own messages',
        'The list always scrolls to a message the user sends.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Load older messages',
        'Older messages load at the top with a loader, and the view stays where it was.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Date dividers',
        'A line such as Today, Yesterday or November 3 before the first message of each day.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Time dividers',
        'A line such as "Today 9:41 AM" before each burst of messages, after a gap you set, as in iMessage.',
        'built',
        'no',
        'no'
      ),
      feature(
        'New messages count',
        'The Jump to latest button shows how many messages arrived since the reader left.',
        'built',
        'yes',
        'no',
        'small'
      ),
      feature(
        'Unread line',
        'A "New messages" line above the first unread message.',
        'built',
        'yes',
        'yes',
        'small'
      ),
      feature(
        'Sticky date',
        'The date of the messages in view stays at the top while scrolling.',
        'none',
        'no',
        'no',
        'small'
      ),
      feature(
        'Scroll from code',
        'Your app can scroll the list to the newest message.',
        'none',
        'yes',
        'yes',
        'small'
      ),
      feature(
        'Jump to a message',
        'Your app can scroll to any message, which flashes and takes focus.',
        'built',
        'no',
        'yes',
        'medium'
      ),
      feature(
        'Loading placeholder',
        'Gray lines in place of messages while the first ones load.',
        'none',
        'yes',
        'no',
        'small'
      ),
      feature(
        'Empty conversation',
        'Content shown when a conversation has no messages yet.',
        'built',
        'partly',
        'no',
        'small'
      ),
      feature(
        'Start of the conversation',
        'Content above the first message that scrolls with the messages, such as the start of a channel.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Messages without a render function',
        'The list renders each message itself and knows which are your own and which continue the one before.',
        'built',
        'yes',
        'no',
        'small'
      ),
      feature(
        'Very long conversations',
        'Only the messages in view are rendered, so thousands stay fast.',
        'none',
        'no',
        'yes',
        'large'
      ),
      feature(
        'Search in a conversation',
        'Find text in the messages and step through the matches.',
        'none',
        'no',
        'no',
        'large'
      ),
    ],
  },
  {
    title: 'AI assistant',
    features: [
      feature(
        'Streaming answers',
        'Your app adds to the last part as text arrives, and only that message renders again.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Writing indicator',
        'A loader while an answer has no parts yet.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Reasoning',
        'What the assistant thought, open while it is written and collapsed after.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Reasoning duration',
        'The label of a reasoning part says how long it took, for example "Thought for 12s".',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Tool steps',
        'A line for each tool call that says Running, Done or Failed.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Tool details',
        'Open a tool step to see what went in and what came out.',
        'built',
        'yes',
        'yes',
        'small'
      ),
      feature(
        'Text cursor',
        'A blinking cursor at the end of text that is still arriving.',
        'none',
        'partly',
        'yes',
        'small'
      ),
      feature(
        'Markdown while streaming',
        'Half-written markdown, such as an open code fence, never shows as raw symbols.',
        'built',
        'yes',
        'partly',
        'medium'
      ),
      feature(
        'Error with Retry',
        'A failed answer shows what went wrong and a Retry button.',
        'built',
        'yes',
        'yes',
        'small'
      ),
      feature(
        'Regenerate',
        'An action on the last answer that asks for a new one.',
        'built',
        'partly',
        'yes',
        'small'
      ),
      feature(
        'Copy answer',
        'An action that copies the whole answer as text.',
        'built',
        'no',
        'yes',
        'small'
      ),
      feature(
        'Edit and resend',
        'Change a prompt in place and send it again.',
        'none',
        'no',
        'yes',
        'medium'
      ),
      feature('Feedback', 'Thumbs up and thumbs down on an answer.', 'none', 'no', 'no', 'small'),
      feature(
        'Sources',
        'Links and document excerpts that an answer cites.',
        'none',
        'yes',
        'no',
        'small'
      ),
      feature(
        'Tool approval',
        'Approve and Deny buttons before a tool runs.',
        'none',
        'yes',
        'no',
        'medium'
      ),
      feature(
        'Step dividers',
        'A line between the steps of a long agent run.',
        'none',
        'partly',
        'no',
        'small'
      ),
      feature(
        'Answer versions',
        'Step back and forth between the versions of a regenerated answer or an edited prompt. A docs recipe with Message.Action; the app keeps the versions.',
        'built',
        'no',
        'no',
        'large'
      ),
      feature(
        'Model picker',
        'A menu in the composer that picks the model or the mode.',
        'none',
        'no',
        'no',
        'small'
      ),
      feature(
        'Backend adapter',
        'A small interface that sends messages and streams answers, so the package holds the state. Today your app does this.',
        'none',
        'yes',
        'no',
        'large'
      ),
    ],
  },
  {
    title: 'Accessibility and keyboard',
    features: [
      feature(
        'Message feed',
        'The list is a named feed of articles. New messages from others are announced politely, once.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Quiet streaming',
        'An answer is read once when it is finished, not word by word.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Quiet fast chats',
        'Your app picks which arriving messages screen readers hear, so a busy chat does not talk without end.',
        'built',
        'no',
        'no',
        'small'
      ),
      feature(
        'Arrow keys in the conversation list',
        'The list is one tab stop. Arrow Up and Arrow Down move between rows.',
        'built',
        'yes',
        'no'
      ),
      feature(
        'Unread in words',
        'Screen readers hear "3 unread" after the row.',
        'built',
        'partly',
        'yes'
      ),
      feature(
        'Muted in words',
        'Screen readers hear "Muted" after the row.',
        'built',
        'partly',
        'yes'
      ),
      feature(
        'Never color alone',
        'Statuses and tool states are words or icons, not only a color.',
        'built',
        'partly',
        'yes'
      ),
      feature(
        'Reduced motion',
        'Scrolling is instant when the user asks for less motion.',
        'built',
        'partly',
        'yes'
      ),
      feature(
        'Arrow keys between messages',
        'The message list is one tab stop. Arrow keys move between messages, Enter goes into one and Escape comes back.',
        'built',
        'yes',
        'no'
      ),
      feature(
        'Named regions',
        'The list, the messages and the composer are named regions a screen reader can jump between.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Keyboard shortcuts',
        'Keys for common actions, for example Escape to cancel a reply or R to answer the focused message.',
        'none',
        'no',
        'partly',
        'small'
      ),
    ],
  },
  {
    title: 'Theming and i18n',
    features: [
      feature(
        'Styles API',
        'Every part takes classNames, styles, vars, attributes and unstyled, as Mantine components do.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Light and dark',
        'Both color schemes work without extra code.',
        'built',
        'yes',
        'yes'
      ),
      feature(
        'Color',
        'A prop for the color, with text that keeps its contrast.',
        'built',
        'partly',
        'yes'
      ),
      feature('Radius', 'A prop for the corner radius.', 'built', 'partly', 'yes'),
      feature(
        'Labels',
        'Every word people see or hear comes from a labels prop, for translation.',
        'built',
        'yes',
        'yes'
      ),
      feature('Locale', 'Dates, times and file sizes follow a locale.', 'built', 'partly', 'yes'),
      feature(
        'Time zone',
        'Days start and times show in the time zone you set.',
        'built',
        'partly',
        'yes'
      ),
      feature(
        'Right to left',
        'The layout flips for right-to-left languages.',
        'built',
        'no',
        'no'
      ),
      feature(
        'Shared settings',
        'One provider sets the locale, the time zone and the labels for every component below it.',
        'none',
        'yes',
        'yes',
        'small'
      ),
      feature(
        'Time format',
        'Pick how times look, for example a 24-hour clock.',
        'none',
        'partly',
        'yes',
        'small'
      ),
      feature(
        'Density',
        'A setting for tighter or looser spacing between messages.',
        'none',
        'yes',
        'partly',
        'small'
      ),
    ],
  },
];

/** Features an app gets from a Mantine package or component rather than one of ours */
export const USES_MANTINE: Record<string, string> = {
  'Custom input': 'Mentions, and RichTextEditor from @mantine/tiptap',
  'Text formatting': 'RichTextEditor from @mantine/tiptap, through Custom input',
  'Slash commands': 'Mentions with a "/" trigger, through Custom input',
  'Mention picker': 'Mentions with an "@" trigger, through Custom input',
  'Image viewer':
    'Lightbox from @mantine/lightbox (Embla carousel, as @mantine/carousel), with zoom, thumbnails and video slides',
  'PDF viewer': 'Lightbox custom slides; react-pdf (pdf.js) in the example',
  'Audio messages': 'native player; @gfazioli/mantine-audio (community) in the example',
  'Video messages': 'native player; Lightbox video slides',
  'Search in a conversation': 'Highlight, with Jump to a message',
  'Model picker': "Select or Menu in the composer's side section",
  'Keyboard shortcuts': 'useHotkeys from @mantine/hooks',
  'Emoji picker': 'EmojiPickerPopover from @mantine/emoji',
  'Code blocks': 'CodeHighlight from @mantine/code-highlight',
  Markdown: 'Typography',
  'Attach files': 'Dropzone from @mantine/dropzone',
  'Swipe to reply': 'useDrag from @mantine/hooks',
  'Voice messages': "the browser's MediaRecorder (no Mantine hook); plays with the audio player",
  Dictation:
    "the browser's SpeechRecognition (no Mantine hook); phone keyboards already have a mic",
};
