import type { ChatMessage, ChatReply, ComposerSendPayload } from 'mantine-chat';
import { useMemo, useState } from 'react';
import { editText, replyTo as quoteOf, toggleReaction } from '../../data';
import {
  comment,
  event,
  initialActivity,
  initialTasks,
  me,
  personOf,
  plainMentions,
  Status,
  statusOf,
  Task,
} from './comments-data';
import { TEXT } from './comments-text';

/** What a comment can do; the functions stay the same between renders */
export interface CommentActions {
  react: (message: ChatMessage, emoji: string) => void;
  edit: (message: ChatMessage, text: string) => void;
  remove: (message: ChatMessage) => void;
  reply: (message: ChatMessage) => void;
}

const fileParts = (files: File[]) =>
  files.map((file) => ({
    type: 'file' as const,
    name: file.name,
    url: URL.createObjectURL(file),
    mediaType: file.type,
    size: file.size,
  }));

/** The tasks and their activity. A real app keeps them on a server; here they live in the page */
export function useComments() {
  const [tasks, setTasks] = useState(initialTasks);
  const [activity, setActivity] = useState(initialActivity);
  const [taskId, setTaskId] = useState(initialTasks[0].id);
  const [replyTo, setReplyTo] = useState<ChatReply | null>(null);
  const task = tasks.find((item) => item.id === taskId)!;

  const add = (message: ChatMessage) =>
    setActivity((current) => ({ ...current, [taskId]: [...current[taskId], message] }));

  const change = (id: string, to: (message: ChatMessage) => ChatMessage | null) =>
    setActivity((current) =>
      Object.fromEntries(
        Object.entries(current).map(([key, list]) => [
          key,
          list.flatMap((item) => (item.id === id ? (to(item) ?? []) : item)),
        ])
      )
    );

  const actions = useMemo<CommentActions>(
    () => ({
      react: ({ id }, emoji) =>
        change(id, (item) => ({ ...item, reactions: toggleReaction(item.reactions, emoji, me) })),
      edit: ({ id }, text) => change(id, (item) => ({ ...item, ...editText(item, text) })),
      remove: ({ id }) => change(id, () => null),
      reply: (message) => setReplyTo(quoteOf(message)),
    }),
    []
  );

  const send = ({ text, files }: ComposerSendPayload) => {
    add(
      comment(me, new Date(), plainMentions(text), {
        files: fileParts(files),
        ...(replyTo && { replyTo }),
      })
    );
    setReplyTo(null);
  };

  const update = (changes: Partial<Task>, note: string) => {
    setTasks((current) =>
      current.map((item) => (item.id === taskId ? { ...item, ...changes } : item))
    );
    add(event(changes.status ? 'status' : 'assignee', new Date(), note));
  };

  const setStatus = (status: Status) =>
    status !== task.status &&
    update(
      { status },
      TEXT.statusChanged(me.name, statusOf(task.status).label, statusOf(status).label)
    );

  const setAssignee = (assignee: string) =>
    assignee !== task.assignee &&
    update({ assignee }, TEXT.assigned(me.name, personOf(assignee).name));

  const open = (id: string) => {
    setTaskId(id);
    setReplyTo(null);
  };

  return {
    tasks,
    task,
    messages: activity[taskId],
    replyTo,
    cancelReply: () => setReplyTo(null),
    actions,
    send,
    setStatus,
    setAssignee,
    open,
  };
}
