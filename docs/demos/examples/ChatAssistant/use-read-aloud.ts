import type { ChatMessage } from 'mantine-chat';
import { useEffect, useState } from 'react';
import type { AssistantView } from './chats';
import { useBrowserSupport } from './use-browser-support';

/** The words of an answer without the marks of markdown and without its citations */
const spoken = (message: ChatMessage) =>
  message.parts
    .flatMap((part) => (part.type === 'text' ? [part.text] : []))
    .join('\n')
    .replace(/\[\d+\]\(#source-\d+\)/g, '')
    .replace(/[*#|`]|^\s*-\s/gm, '');

/** Reads answers aloud with the speech synthesis of the browser, one at a time */
export function useReadAloud() {
  const supported = useBrowserSupport(() => 'speechSynthesis' in window);
  const [readingId, setReadingId] = useState<string | null>(null);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const stop = () => {
    window.speechSynthesis?.cancel();
    setReadingId(null);
  };

  const toggle = (message: AssistantView) => {
    const reading = readingId === message.nodeId;
    stop();

    if (!reading) {
      const utterance = new SpeechSynthesisUtterance(spoken(message));
      const done = () => setReadingId((id) => (id === message.nodeId ? null : id));
      utterance.onend = done;
      utterance.onerror = done;
      window.speechSynthesis.speak(utterance);
      setReadingId(message.nodeId);
    }
  };

  return { supported, readingId, toggle, stop };
}

export type ReadAloud = ReturnType<typeof useReadAloud>;
