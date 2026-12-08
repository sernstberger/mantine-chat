/** Every word of the example, apart from the comments in comments-data.ts. Northwind is a made-up company */
export const TEXT = {
  app: 'Northwind Projects',
  breadcrumbs: 'Breadcrumbs',
  details: 'Details',
  status: 'Status',
  assignee: 'Assignee',
  reporter: 'Reporter',
  priority: 'Priority',
  due: 'Due',
  project: 'Project',
  labels: 'Labels',
  otherTasks: 'Other tasks',
  description: 'Description',
  activity: 'Activity',
  activityList: 'Comments and changes',
  commentCount: (count: number) => (count === 1 ? '1 comment' : `${count} comments`),
  openedBy: (name: string, date: string) => `Opened by ${name} on ${date}`,
  you: 'you',

  emptyTitle: 'No comments yet',
  emptyText: 'Ask a question, share a file or mention a teammate with @.',

  composer: 'Add a comment',
  placeholder: 'Add a comment… Type @ to mention someone',
  mentionList: 'People to mention',
  noMatch: 'Nobody by that name',
  send: 'Comment',

  edited: '(edited)',
  deleteTitle: 'Delete comment?',
  deleteDescription: 'The comment is removed for everyone on the task.',
  deleted: 'Comment deleted',

  statusChanged: (who: string, from: string, to: string) =>
    `${who} changed the status from ${from} to ${to}`,
  assigned: (who: string, to: string) => `${who} assigned the task to ${to}`,
  created: (who: string) => `${who} created the task`,
};
