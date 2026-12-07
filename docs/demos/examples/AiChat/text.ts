/** Every word of the app's own interface; the words of the chat components are their `labels` */
export const TEXT = {
  assistant: 'Assistant',
  newChat: 'New chat',
  chats: 'Chats',
  noChats: 'No chats yet',
  openSidebar: 'Open sidebar',
  closeSidebar: 'Close sidebar',
  rowMenu: 'Chat actions',
  rename: 'Rename',
  renameTitle: 'Rename chat',
  renameLabel: 'Name',
  delete: 'Delete',
  deleteTitle: 'Delete chat?',
  deleteDescription: (title: string) => `"${title}" will be deleted. This cannot be undone.`,
  save: 'Save',
  cancel: 'Cancel',
  close: 'Close',
  greeting: 'How can I help you today?',
  placeholder: 'Ask anything',
  composer: 'Write a prompt',
  input: 'Prompt',
  attach: 'Add files',
  model: 'Model',
  disclaimer:
    'Answers are simulated and can be wrong. A person should check anything an assistant writes.',
  conversation: 'Conversation',
  copy: 'Copy',
  retry: 'Retry',
  edit: 'Edit',
  editInput: 'Edit prompt',
  send: 'Send',
  thinking: 'Thinking',
  thoughtFor: (seconds: number) => `Thought for ${seconds}s`,
  good: 'Good answer',
  bad: 'Bad answer',
  previousVersion: 'Previous version',
  nextVersion: 'Next version',
  version: (index: number, count: number) => `Version ${index} of ${count}`,
  openArtifact: 'Open',
  closeArtifact: 'Close panel',
  copyArtifact: 'Copy',
  copiedArtifact: 'Copied',
  artifactKinds: { document: 'Document', code: 'Code' },
  days: ['Today', 'Yesterday', 'Previous 7 days'],
} as const;

export interface Model {
  id: string;
  name: string;
  description: string;
}

/** Made-up models */
export const MODELS: Model[] = [
  { id: 'fast', name: 'Quill Swift', description: 'Quick answers for everyday questions' },
  { id: 'balanced', name: 'Quill', description: 'Balanced, for most work' },
  { id: 'deep', name: 'Quill Deep', description: 'Slower, for hard problems' },
];

export const SUGGESTIONS = [
  'Draft a project brief',
  'Compare note-taking methods',
  'Write a function that removes duplicates',
  'Plan a weekend in the mountains',
];
