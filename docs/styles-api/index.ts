import type {
  ComposerFactory,
  ConversationListFactory,
  MessageFactory,
  MessageListFactory,
} from 'mantine-chat';
import type { StylesApiData } from '../components/styles-api.types';

export const ConversationListStylesApi: StylesApiData<ConversationListFactory> = {
  selectors: {
    root: 'Root element',
    search: 'Wrapper of `searchSection`',
    list: 'Group that holds the rows',
    item: 'Button for one conversation',
    avatar: 'Conversation avatar: a `Persona`, or the `Avatar.Group` of a group',
    body: 'Grid holding the title, time, preview, muted icon and unread count',
    title: 'Conversation title',
    time: 'Time of the last message',
    preview: 'One line of the last message, or the draft',
    draft: 'The word "Draft:" before the unsent text',
    muted: 'Icon of a muted conversation',
    unread: 'Unread count badge',
    empty: 'Shown when there are no conversations',
  },
  vars: {
    root: {
      '--conversation-list-radius': 'Corner radius of rows, from `radius`',
      '--conversation-list-active-bg': 'Background of the open conversation, from `color`',
      '--conversation-list-active-border': 'Edge of the open conversation, from `color`',
    },
  },
  modifiers: [
    { modifier: 'data-active', selector: 'item', condition: 'The conversation is open' },
    { modifier: 'data-group', selector: 'item', condition: 'The row shows a group avatar' },
    { modifier: 'data-unread', selector: 'item', condition: '`unreadCount` is above 0' },
    { modifier: 'data-muted', selector: 'item', condition: 'The conversation is muted' },
    { modifier: 'data-draft', selector: 'item', condition: 'The conversation has a `draft`' },
  ],
};

export const MessageListStylesApi: StylesApiData<MessageListFactory> = {
  selectors: {
    root: 'Root element',
    scrollArea: 'The `ScrollArea`',
    list: 'The log that holds the messages',
    divider: 'Date or time divider',
    unread: 'Line above the first unread message',
    loader: 'Loader shown while older messages load',
    item: 'Wrapper of one message',
    jump: 'Jump to latest button',
  },
  vars: {},
};

export const MessageStylesApi: StylesApiData<MessageFactory> = {
  selectors: {
    root: 'Root element',
    avatar: '`Message.Avatar`',
    author: '`Message.Author`',
    body: '`Message.Body`: the bubble in the bubble variant',
    meta: '`Message.Meta`: time and status',
    retry:
      'Retry button after the status of a message that was not delivered, and in the alert of a failed answer',
    answerActions: '`Message.AnswerActions`: the buttons under an assistant answer',
    answerAction: 'Copy and Regenerate buttons: each an `ActionIcon`',
    answerError: 'Alert under an assistant answer that failed: an `Alert`',
    text: 'Text part shown as it is',
    link: 'Web address in a text part, or a markdown link: an `Anchor`',
    markdown: 'Text part shown as markdown: a `Typography`',
    code: 'Inline code in markdown: a `Code`',
    codeBlock: 'Code block in markdown: a `CodeHighlight`',
    file: 'File part: a link',
    fileSize: 'Size of a file part',
    imageLink: 'Link around the picture of an image file part',
    image: 'Picture of an image file part',
    reasoning: 'Reasoning part',
    reasoningLabel: 'Summary line of a reasoning part',
    reasoningText: 'Text of a reasoning part',
    tool: 'Tool part',
    toolTitle: 'Title of a tool part',
    toolState: 'State of a tool part, in words',
  },
  vars: {
    root: {
      '--message-radius': 'Corner radius of bubbles, from `radius`',
      '--message-own-bg': 'Background of own bubbles, from `color`',
      '--message-own-color': 'Text color of own bubbles, from `color` and `autoContrast`',
    },
  },
  modifiers: [
    { modifier: 'data-variant', selector: 'root', value: 'Value of `variant`' },
    { modifier: 'data-own', selector: 'root', condition: 'The current user wrote the message' },
    { modifier: 'data-continued', selector: 'root', condition: '`continued` is set' },
    { modifier: 'data-role', selector: 'root', value: 'Value of `message.role`' },
    { modifier: 'data-status', selector: 'root', value: 'Value of `message.status`' },
    { modifier: 'data-state', selector: 'tool', value: 'State of the tool part' },
    {
      modifier: 'data-pinned',
      selector: 'answerActions',
      condition: '`onRegenerate` is set: the buttons show without hover',
    },
    {
      modifier: 'data-hidden',
      selector: 'meta',
      condition: '`withTime` is `false` and the message has no status to show',
    },
  ],
};

export const ComposerStylesApi: StylesApiData<ComposerFactory> = {
  selectors: {
    root: 'Root element',
    section: 'Wrapper of `leftSection` and `rightSection`',
    input: 'The `Textarea`',
    send: 'Send and stop button',
    attach: 'Attach button, with `withAttachments`',
    files: 'List of attached files',
    file: 'One attached file',
    fileName: 'Name of an attached file',
    fileSize: 'Size of an attached file',
    fileRemove: 'Button that removes an attached file',
    error: 'Errors of rejected files',
    dropzone: 'Text shown over the window while files are dragged',
  },
  vars: {
    root: {
      '--composer-radius': 'Corner radius, from `radius`',
      '--composer-color': 'Focus border color, from `color`',
    },
  },
  modifiers: [
    { modifier: 'data-disabled', selector: 'root', condition: '`disabled` is set' },
    { modifier: 'data-position', selector: 'section', value: '`left` or `right`' },
    { modifier: 'data-streaming', selector: 'send', condition: '`streaming` is set' },
  ],
};

export const STYLES_API_DATA = {
  ConversationList: ConversationListStylesApi,
  MessageList: MessageListStylesApi,
  Message: MessageStylesApi,
  Composer: ComposerStylesApi,
};
