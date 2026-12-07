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
    row: 'Wrapper of one conversation: its button and its menu button',
    item: 'Button for one conversation',
    menuControl: 'Menu button of a row, see `renderMenu`',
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
    { modifier: 'data-with-menu', selector: 'row', condition: 'The row has a menu button' },
    {
      modifier: 'data-expanded',
      selector: 'menuControl',
      condition: 'The menu of the row is open',
    },
  ],
};

export const MessageListStylesApi: StylesApiData<MessageListFactory> = {
  selectors: {
    root: 'Root element',
    scrollArea: 'The `ScrollArea`',
    list: 'The log that holds the messages',
    divider: 'Date or time divider',
    unread: 'Line above the first unread message',
    typing: 'Status under the newest message that says who is typing',
    typingDots: 'Animated dots before the names of who is typing',
    loader: 'Loader shown while older messages load',
    item: 'Wrapper of one message',
    jump: 'Jump to latest button',
  },
  vars: {},
  modifiers: [
    { modifier: 'data-active', selector: 'typing', condition: 'Someone is typing' },
    {
      modifier: 'data-highlighted',
      selector: 'item',
      condition: 'The message was scrolled to with `scrollToMessageRef`, for a moment',
    },
  ],
};

export const MessageStylesApi: StylesApiData<MessageFactory> = {
  selectors: {
    root: 'Root element',
    avatar: '`Message.Avatar`',
    author: '`Message.Author`',
    body: '`Message.Body`: the bubble in the bubble variant',
    meta: '`Message.Meta`: time and status',
    retry: 'Retry button after the status of a message that was not delivered',
    quote: '`Message.Quote`: the message that is answered, a button with `onQuoteClick`',
    quoteAuthor: 'Author in the quote',
    quoteText: 'First line of the quoted message',
    reactions: '`Message.Reactions`: the row of reactions and the react button',
    reaction: 'One reaction: the emoji and its count',
    reactionCount: 'Count of a reaction',
    react: 'Button that opens the quick reactions',
    quickReactions: 'Dropdown with the quick reactions',
    quickReaction: 'One quick reaction, and the More emoji button',
    text: 'Text part',
    link: 'Web address in a text part: an `Anchor`',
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
    {
      modifier: 'data-emoji-only',
      selector: 'root',
      condition: 'The message is one to three emoji and nothing else',
    },
    { modifier: 'data-state', selector: 'tool', value: 'State of the tool part' },
    {
      modifier: 'data-active',
      selector: 'reaction',
      condition: 'The current user reacted with it',
    },
    { modifier: 'data-empty', selector: 'reactions', condition: 'The message has no reactions' },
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
    attach: 'Attach button, with `withAttachments`; the target of a menu on touch screens',
    reply: 'Bar above the text box that says which message is answered',
    replyAuthor: '"Replying to" and the name of the author',
    replyText: 'First line of the message that is answered',
    replyCancel: 'Button that cancels the reply',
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
