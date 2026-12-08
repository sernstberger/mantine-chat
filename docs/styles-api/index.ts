import type {
  ComposerFactory,
  ConversationListFactory,
  MessageFactory,
  MessageListFactory,
  MessageListTypingFactory,
} from 'mantine-chat';
import type { StylesApiData } from '../components/styles-api.types';

export const ConversationListStylesApi: StylesApiData<ConversationListFactory> = {
  selectors: {
    root: 'Root element',
    topSection: 'Wrapper of `topSection`',
    list: 'Group that holds the rows',
    group: 'Rows under one heading, see `conversations`',
    groupLabel: 'Heading of a group; a button when the group is `collapsible`',
    groupChevron: 'Chevron of a heading that is a button',
    row: 'Wrapper of one conversation: its button and its menu button',
    item: 'Button for one conversation',
    menuControl: 'Menu button of a row, see `renderMenu`',
    leftSection: 'Wrapper of the `leftSection` of a conversation, in place of its avatar',
    rightSection: 'Wrapper of the `rightSection` of a conversation, at the end of its row',
    avatar: 'Conversation avatar: a `Persona`, or the `Avatar.Group` of a group',
    body: 'Grid holding the title, time, preview, muted icon and unread count',
    title: 'Conversation title',
    time: 'Time of the last message',
    preview: 'One line of the last message, or the draft',
    draft: 'The word "Draft:" before the unsent text',
    muted: 'Icon of a muted conversation',
    unread: 'Badge with the `unread` count, or with `mentions`',
    empty: 'Wrapper of `emptyState` or `labels.empty`, shown when there are no conversations',
  },
  vars: {
    root: {
      '--conversation-list-radius': 'Corner radius of rows, from `radius`',
      '--conversation-list-active-bg': 'Background of the open conversation, from `color`',
      '--conversation-list-active-border': 'Edge of the open conversation, from `color`',
      '--conversation-list-dimmed': 'Color of the time, the preview and other dimmed text',
      '--conversation-list-error': 'Color of the word "Draft:" before a draft',
    },
  },
  modifiers: [
    { modifier: 'data-active', selector: 'item', condition: 'The conversation is open' },
    { modifier: 'data-group', selector: 'item', condition: 'The row shows a group avatar' },
    {
      modifier: 'data-unread',
      selector: 'item',
      condition: '`unread` or `mentions` is above 0, or `unread` is `true`',
    },
    {
      modifier: 'data-mentions',
      selector: 'unread',
      condition: 'The badge shows `mentions`',
    },
    { modifier: 'data-muted', selector: 'item', condition: 'The conversation is muted' },
    { modifier: 'data-draft', selector: 'item', condition: 'The conversation has a `draft`' },
    { modifier: 'data-compact', selector: 'item', condition: '`withPreview` is `false`' },
    { modifier: 'data-disabled', selector: 'item', condition: 'The conversation is `disabled`' },
    {
      modifier: 'data-collapsed',
      selector: 'groupLabel',
      condition: 'The group is in `collapsedGroups`',
    },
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
    list: 'The feed that holds the messages',
    topSection: 'Wrapper of `topSection`, above the feed',
    emptyState: 'Wrapper of `emptyState`, in place of the feed',
    divider: 'Date or time divider',
    unread: 'Line above the first unread message',
    typing: 'Status that says who is typing: under the newest message, or under the scroll area',
    typingDots: 'Animated dots before the names of who is typing',
    typingLabel: 'The words that say who is typing',
    loader: 'Loader shown while older messages load',
    item: 'Wrapper of one message',
    virtualRow: 'With `virtualize`, a message and the dividers above it, placed by the virtualizer',
    jump: 'Jump to latest button, a `Button` that takes `jumpProps`',
  },
  vars: {
    root: {
      '--message-list-typing-height':
        'Height kept for the typing line with `typingPosition="below"`, so messages do not move',
      '--message-list-dimmed': 'Color of the words of the dividers and of the typing line',
      '--message-list-accent': 'Color of the unread line and its words',
    },
  },
  modifiers: [
    { modifier: 'data-active', selector: 'typing', condition: 'Someone is typing' },
    {
      modifier: 'data-position',
      selector: 'typing',
      value: '`inside` or `below`, from `typingPosition`',
    },
    {
      modifier: 'data-typing-position',
      selector: 'root',
      value: '`inside` or `below`, from `typingPosition`',
    },
    { modifier: 'data-empty', selector: 'root', condition: '`messages` is empty' },
    { modifier: 'data-selecting', selector: 'root', condition: '`selectedIds` is not empty' },
    {
      modifier: 'data-new',
      selector: 'jump',
      condition: 'Messages arrived since the reader left the newest one: the button counts them',
    },
    {
      modifier: 'data-block',
      selector: 'jump',
      condition: '`fullWidth` is set in `jumpProps`: the button is a bar',
    },
    {
      modifier: 'data-highlighted',
      selector: 'item',
      condition: 'The message was scrolled to with `scrollToMessageRef`, for a moment',
    },
  ],
};

export const MessageListTypingStylesApi: StylesApiData<MessageListTypingFactory> = {
  selectors: {
    root: 'Status that says who is typing; the line stays, empty, while nobody is',
    dots: 'Animated dots before the names of who is typing',
    label: 'The words that say who is typing',
  },
  vars: {},
  modifiers: [
    { modifier: 'data-active', selector: 'root', condition: 'Someone is typing' },
    { modifier: 'data-position', selector: 'root', value: 'Always `below`' },
  ],
};

export const MessageStylesApi: StylesApiData<MessageFactory> = {
  selectors: {
    root: 'Root element',
    avatar: '`Message.Avatar`',
    author: '`Message.Author`',
    body: '`Message.Body`: the bubble in the bubble variant',
    meta: '`Message.Meta`: time and status',
    time: '`Message.Time`: when the message was sent, a `<time>`; in `Message.Meta` by default, or a child of `Message` after `Message.Author`',
    status: '`Message.Status`: the status and Retry',
    state: 'The status in words, inside `status`',
    statusIcon: 'Icon of a status, with `withIcons` of `Message.Status`',
    retry:
      'Retry button after the status of a message that was not delivered, and in the alert of a failed answer',
    answerError: 'Alert under an assistant answer that failed: an `Alert`',
    quote:
      '`Message.Quote`: the message that is answered, a button that scrolls to the quoted message in a list',
    quoteAuthor: 'Author in the quote',
    quoteText: 'First line of the quoted message, or more with `lineClamp` of `Message.Quote`',
    quoteImage: 'Picture of the quoted message, with `replyTo.image`',
    deleted: '"Message deleted", in the body of a message with `deleted`',
    edited:
      '`Message.Edited`: the edited note, in `Message.Meta` by default, or in `Message.Body` after `Message.Parts`',
    loader: 'Loader of an answer that is streaming and has no parts yet: a `Loader`',
    bottomSection: 'Wrapper of `bottomSection`, under the parts of the message',
    actions:
      '`Message.Actions`: the action bar, shown on hover or focus; where it is comes from `position`',
    action:
      '`Message.Action`: a button in the action bar, the built-in ones included; `aria-pressed="true"` gives it a tint and an edge',
    actionItem: 'An action as an item of the menu of the actions: a `Menu.Item`',
    editor: 'Editor in the body while the text is edited',
    editorInput: 'Text box of the editor',
    editorButtons: 'Cancel and Save of the editor',
    deleteButtons: 'Buttons of the delete dialog: they stack when they do not fit in a row',
    thread: '`Message.Thread`: the summary of the thread, a button with `onThreadOpen`',
    threadAvatars: 'Avatars of the last repliers in the thread summary',
    threadCount: 'Number of replies in the thread summary',
    threadTime: 'Time of the last reply in the thread summary',
    threadUnread: 'Replies not read yet in the thread summary: a dot and bold words',
    reactions: '`Message.Reactions`: the row of reactions',
    reaction: 'One reaction: the emoji and its count',
    reactionCount: 'Count of a reaction',
    reactionAdd:
      'Button that ends the reactions and adds one, with `withAddButton` of `Message.Reactions`',
    react: 'Button in the action bar that opens the quick reactions',
    quickReactions: 'Dropdown with the quick reactions; a row of items in the menu of the actions',
    quickReaction: 'One quick reaction, and the More emoji button',
    text: 'Text part shown as it is',
    link: 'Web address in a text part, or a markdown link: an `Anchor`',
    markdown: 'Text part shown as markdown: a `Typography`',
    code: 'Inline code in markdown: a `Code`',
    codeBlock: 'Code block in markdown: a `CodeHighlight`',
    file: 'File part: a link; a button when `onMediaClick` can show the file',
    fileSize: 'Size of a file part',
    fileWrapper: 'Wrapper of a file part that `onMediaClick` can show and its download link',
    fileDownload: 'Download link next to a file part that `onMediaClick` can show',
    imageLink: 'Link around the picture of an image file part; a button with `onMediaClick`',
    image: 'Picture of an image file part',
    audio: 'Player of an audio file part: an `<audio>`',
    videoWrapper: 'Wrapper of the player of a video file part and its button',
    video: 'Player of a video file part: a `<video>`',
    videoOpen: 'Button on a video that calls `onMediaClick`',
    reasoning: 'Reasoning part',
    reasoningLabel: 'Summary line of a reasoning part',
    reasoningText: 'Text of a reasoning part',
    tool: 'Tool part',
    toolTitle: 'Title of a tool part, or the name of the tool',
    toolState: 'State of a tool part, in words',
    toolDetails: 'A tool part that opens: a `<details>` whose summary is `tool`',
    toolResult: 'Input and output of a tool part that opens',
    toolResultLabel: '"Input" and "Output" above each one',
  },
  vars: {
    root: {
      '--message-radius': 'Corner radius of bubbles and of the highlight of a row, from `radius`',
      '--message-own-bg': 'Background of own bubbles, from `color`',
      '--message-own-color': 'Text color of own bubbles, from `color` and `autoContrast`',
      '--message-avatar-size': 'Size of the avatar; the gutter of a row follows it',
      '--message-bubble-max':
        'Widest a bubble gets: 85% of the row and no more than 640px by default',
      '--message-bubble-room':
        'Width a row has for a bubble: all of it, less the avatar and the action bar where they sit beside the bubble',
      '--message-actions-space':
        'Room kept free beside a bubble for the action bar on hover devices; set it with `vars` when the bar has more or fewer buttons',
      '--message-gutter-size':
        'Width of the gutter of a row: the avatar and the gap after it. Read it to line your own content up with the text',
      '--message-dimmed': 'Color of the time, the status and other dimmed text',
      '--message-error': 'Color of a status that failed and its Retry',
      '--message-accent': 'Color of links and other accents in a message',
      '--message-mark': 'Color of the edge of a message that mentions the current user',
      '--message-emoji-size': 'Size of a message of only emoji: `h1` by default',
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
      modifier: 'data-pinned',
      selector: 'actions',
      condition:
        '`pinned` of `Message.Actions` is set, or `onRegenerate` by default: the bar shows without hover',
    },
    {
      modifier: 'data-actions-position',
      selector: 'root',
      value:
        'Value of `position` of `Message.Actions`: `bottom` for an assistant answer and `side` for others by default',
    },
    {
      modifier: 'data-avatar-position',
      selector: 'root',
      value: 'Value of `avatarPosition`',
    },
    { modifier: 'data-count', selector: 'reaction', value: 'Number of people who reacted with it' },
    {
      modifier: 'data-own',
      selector: 'quote',
      condition: 'The current user wrote the quoted message',
    },
    {
      modifier: 'data-line-clamp',
      selector: 'quote',
      value:
        '`lineClamp` of `Message.Quote` when it is more than 1; `--message-quote-line-clamp` holds it too',
    },
    {
      modifier: 'data-code',
      selector: 'toolTitle',
      condition: 'The tool part has no `title`: the name of the tool shows, in a monospace font',
    },
    {
      modifier: 'data-hidden',
      selector: 'time',
      condition:
        '`timeDisplay` is `never`, or `click` and the time is closed: the time stays for screen readers',
    },
    {
      modifier: 'data-active',
      selector: 'reaction',
      condition: 'The current user reacted with it',
    },
    {
      modifier: 'data-display',
      selector: 'actions',
      value: '`bar`, or `menu` when the actions are one menu',
    },
    {
      modifier: 'data-opened',
      selector: 'actions',
      condition:
        'The actions were opened by a long press, the context menu or `opened` of `Message.Actions`',
    },
    {
      modifier: 'data-actions-display',
      selector: 'root',
      value: '`display` of `Message.Actions`: `auto`, `bar` or `menu`',
    },
    { modifier: 'data-last-in-group', selector: 'root', condition: '`lastInGroup` is set' },
    { modifier: 'data-selected', selector: 'root', condition: '`selected` is set' },
    { modifier: 'data-unread', selector: 'thread', condition: '`thread.unread` is set' },
    {
      modifier: 'data-status',
      selector: 'statusIcon',
      value: 'Value of `message.status`',
    },
    { modifier: 'data-editing', selector: 'root', condition: 'The text is being edited' },
    { modifier: 'data-deleted', selector: 'root', condition: '`message.deleted` is set' },
    { modifier: 'data-copied', selector: 'action', condition: 'The text was just copied' },
    {
      modifier: 'data-danger',
      selector: 'action',
      condition:
        'The action destroys something, as `Message.DeleteAction`; `actionItem` has it too',
    },
    {
      modifier: 'data-mentioned',
      selector: 'root',
      condition: '`isMentioned` returns `true` for the message',
    },
    { modifier: 'data-time-display', selector: 'root', value: 'Value of `timeDisplay`' },
    {
      modifier: 'data-time-shown',
      selector: 'root',
      condition: '`timeDisplay="click"` and the body was pressed: the time shows',
    },
    {
      modifier: 'data-keep-bubble',
      selector: 'root',
      condition: '`keepBubble` is set: a deleted or emoji-only message keeps the bubble',
    },
    {
      modifier: 'data-long-press',
      selector: 'root',
      condition:
        'A long press on the message does something: it opens the actions or calls `onLongPress`',
    },
    {
      modifier: 'data-streaming',
      selector: 'text',
      condition:
        'The part is being written: the last text part of a streaming message. `markdown` and `reasoning` have it too',
    },
    {
      modifier: 'data-variant',
      selector: 'tool',
      value: '`plain` with `toolVariant="plain"`',
    },
    {
      modifier: 'data-hidden',
      selector: 'toolState',
      condition: '`toolVariant="plain"`: the state stays for screen readers',
    },
    {
      modifier: 'data-in-body',
      selector: 'quote',
      condition: 'The quote is inside `Message.Body`; `meta` and `reactions` have it too',
    },
    {
      modifier: 'data-with-right-section',
      selector: 'author',
      condition: '`Message.Author` has a `rightSection`',
    },
    {
      modifier: 'data-scopes',
      selector: 'deleteButtons',
      value: 'Number of choices in the delete dialog',
    },
    {
      modifier: 'data-vector',
      selector: 'image',
      condition:
        'The picture is an SVG with no size of its own, which shows 0 wide without a width',
    },
    {
      modifier: 'data-hidden',
      selector: 'meta',
      condition: 'The time is hidden and the message has no status or edited note to show',
    },
  ],
};

export const ComposerStylesApi: StylesApiData<ComposerFactory> = {
  selectors: {
    root: 'Root element: the box, or with `outsideSection` a row of the field and that section',
    field:
      'Everything but `outsideSection`. It makes no box of its own (`display: contents`) unless there is an `outsideSection`: then it is the box',
    section:
      'Wrapper of `leftSection`, `rightSection`, `bottomSection`, `outsideSection` and `inputSection`',
    input: 'The `Textarea`',
    send: 'Send and stop button, `Composer.Send`',
    attach:
      'Attach button, `Composer.Attach`, with `withAttachments`; the target of a menu on touch screens',
    reply: 'Header above the text box that says which message is answered',
    replyIcon: 'Reply icon of the header, in `color`',
    replyBody: 'The two lines of the header',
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
      '--composer-dimmed': 'Color of the placeholder, the reply header and the file sizes',
    },
  },
  modifiers: [
    { modifier: 'data-disabled', selector: ['root', 'field'], condition: '`disabled` is set' },
    {
      modifier: 'data-box',
      selector: ['root', 'field'],
      condition:
        'The element is the box with the border: the field with `outsideSection`, else the root',
    },
    { modifier: 'data-variant', selector: ['root', 'field'], value: '`default` or `filled`' },
    {
      modifier: 'data-position',
      selector: 'section',
      value: '`left`, `right`, `bottom`, `outside` or `input`',
    },
    { modifier: 'data-streaming', selector: 'send', condition: '`streaming` is set' },
  ],
};

export const STYLES_API_DATA = {
  ConversationList: ConversationListStylesApi,
  MessageList: MessageListStylesApi,
  MessageListTyping: MessageListTypingStylesApi,
  Message: MessageStylesApi,
  Composer: ComposerStylesApi,
};
