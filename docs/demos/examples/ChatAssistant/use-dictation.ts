import { useEffect, useRef, useState } from 'react';
import { useBrowserSupport } from './use-browser-support';

/** The part of `SpeechRecognition` that is used; TypeScript has the events and not the class */
interface Recognizer {
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type Recognition = new () => Recognizer;

/** Chrome and Safari have speech recognition, under a prefix in some versions; Firefox has none */
const getRecognition = () => {
  const speech = window as unknown as Record<string, Recognition | undefined>;
  return speech.SpeechRecognition ?? speech.webkitSpeechRecognition;
};

/** Not in an automated browser: it has the API and no microphone behind it */
const hasDictation = () => !navigator.webdriver && Boolean(getRecognition());

/** Dictation with the speech recognition of the browser: `onText` gets each phrase once it is final */
export function useDictation(onText: (text: string) => void) {
  const supported = useBrowserSupport(hasDictation);
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognizer | null>(null);

  useEffect(() => () => recognition.current?.abort(), []);

  const toggle = () => {
    if (listening) {
      recognition.current?.stop();
      return;
    }

    const next = new (getRecognition()!)();
    next.continuous = true;
    next.onresult = (event) =>
      onText(
        [...event.results]
          .slice(event.resultIndex)
          .map((result) => result[0].transcript.trim())
          .join(' ')
      );
    // Fires after an error as well, for example when the microphone is refused
    next.onend = () => setListening(false);
    next.start();
    recognition.current = next;
    setListening(true);
  };

  return { supported, listening, toggle };
}
