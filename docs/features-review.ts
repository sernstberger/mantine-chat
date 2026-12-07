export interface ReviewItem {
  name: string;
  reason: string;
}

export const SUGGESTED_REMOVALS: ReviewItem[] = [
  { name: 'Backend adapter', reason: 'The app keeps its own state.' },
  { name: 'Shared settings', reason: 'There is no provider; each component takes its own props.' },
  { name: 'Forward', reason: 'The app adds it to the action menu.' },
  { name: 'Pin to the conversation', reason: 'The app adds it to the action menu.' },
  { name: 'Save for later', reason: 'The app adds it to the action menu.' },
  { name: 'Answer versions', reason: 'Large, and few assistants need it.' },
];

export const SUGGESTED_ADDITIONS: ReviewItem[] = [];
