/** Every word of the app's own interface; the words of the chat components are their `labels` */
export const TEXT = {
  assistant: 'Lumen',
  newChat: 'New chat',
  searchChats: 'Search chats',
  searchPlaceholder: 'Search chats',
  noMatches: 'No chats match',
  assistants: 'Assistants',
  chats: 'Chats',
  sidebar: 'Sidebar',
  noChats: 'No chats yet',
  openSidebar: 'Open sidebar',
  closeSidebar: 'Close sidebar',
  rowMenu: 'Chat actions',
  share: 'Share',
  shareTitle: 'Share a link to this chat',
  shareLabel: 'Link',
  shareNote: 'A made-up link: this example shares nothing.',
  copyLink: 'Copy link',
  copiedLink: 'Copied',
  rename: 'Rename',
  renameTitle: 'Rename chat',
  renameLabel: 'Name',
  archive: 'Archive',
  delete: 'Delete',
  deleteTitle: 'Delete chat?',
  deleteDescription: (title: string) => `"${title}" will be deleted. This cannot be undone.`,
  save: 'Save',
  cancel: 'Cancel',
  close: 'Close',
  account: 'Account',
  userName: 'Riley Moreno',
  userPlan: 'Personal plan',
  settings: 'Settings',
  help: 'Help',
  logOut: 'Log out',
  greeting: 'What can I help with?',
  temporary: 'Temporary chat',
  temporaryDescription: 'Not saved to your history',
  temporaryNote: 'This chat will not appear in your history.',
  placeholder: 'Ask anything',
  composer: 'Write a prompt',
  input: 'Prompt',
  add: 'Add files and tools',
  addFiles: 'Add photos and files',
  removeTool: (tool: string) => `Remove ${tool}`,
  dictate: 'Dictate',
  stopDictation: 'Stop dictation',
  voice: 'Use voice mode',
  voiceTitle: 'Voice mode',
  voiceListening: 'Listening',
  voiceNote: 'A mock-up: nothing is recorded or sent.',
  voiceEnd: 'End',
  model: 'Model',
  disclaimer: 'Assistant can make mistakes. Check important info.',
  conversation: 'Conversation',
  edit: 'Edit',
  editInput: 'Edit prompt',
  send: 'Send',
  thinking: 'Thinking',
  thoughtFor: (seconds: number) => `Thought for ${seconds}s`,
  good: 'Good response',
  bad: 'Bad response',
  readAloud: 'Read aloud',
  stopReading: 'Stop reading',
  tryAgain: 'Try again',
  tryAgainWith: 'Try again with…',
  usedModel: (model: string) => `Used ${model}`,
  previousVersion: 'Previous version',
  nextVersion: 'Next version',
  version: (index: number, count: number) => `Version ${index} of ${count}`,
  sources: 'Sources',
  sourcesCount: (count: number) => `Sources: ${count}`,
  source: (index: number, title: string) => `Source ${index}: ${title}`,
  closeSources: 'Close sources',
  searching: 'Searching the web',
  searched: 'Searched the web',
  imageName: (prompt: string) => `Image: ${prompt}`,
  days: ['Today', 'Yesterday', 'Previous 7 days'],
} as const;

export interface Model {
  id: string;
  name: string;
  description: string;
}

/** Made-up models; the last one reasons before it answers */
export const MODELS: Model[] = [
  { id: 'core', name: 'Lumen Core', description: 'Great for everyday tasks' },
  { id: 'dash', name: 'Lumen Dash', description: 'Fastest, for quick answers' },
  { id: 'ponder', name: 'Lumen Ponder', description: 'Thinks longer for hard questions' },
];

export type ToolId = 'image' | 'search' | 'research';

/** The tools of the "+" menu; a chosen one shows as a chip in the prompt box */
export const TOOLS: { id: ToolId; name: string; chip: string }[] = [
  { id: 'image', name: 'Create image', chip: 'Image' },
  { id: 'search', name: 'Search the web', chip: 'Search' },
  { id: 'research', name: 'Deep research', chip: 'Research' },
];

export interface Starter {
  id: string;
  label: string;

  /** What the chip writes in the prompt box */
  prompt: string;
  tool?: ToolId;
}

/** The chips under the prompt box of a new chat */
export const STARTERS: Starter[] = [
  {
    id: 'image',
    label: 'Create image',
    prompt: 'A lighthouse at dusk, in watercolor',
    tool: 'image',
  },
  {
    id: 'summarize',
    label: 'Summarize text',
    prompt: 'Summarize the main points of a long article in five bullets',
  },
  {
    id: 'analyze',
    label: 'Analyze data',
    prompt: 'Analyze monthly sales data and point out the trends',
  },
  { id: 'brainstorm', label: 'Brainstorm', prompt: 'Brainstorm names for a neighborhood bakery' },
];

export interface CustomAssistant {
  id: string;
  name: string;
  description: string;
}

/** Made-up custom assistants, the icon rows of the sidebar */
export const ASSISTANTS: CustomAssistant[] = [
  { id: 'recipes', name: 'Pantry Chef', description: 'Dinner from what is in your kitchen' },
  { id: 'tutor', name: 'Code Tutor', description: 'Explains code one step at a time' },
  { id: 'trips', name: 'Trip Sketcher', description: 'Day-by-day plans for short trips' },
];
