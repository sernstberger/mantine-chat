import type { FileRejection } from '@mantine/dropzone';
import { useIsomorphicEffect, useUncontrolled } from '@mantine/hooks';
import { useEffect, useRef, useState } from 'react';
import { validateFiles } from '../utils/files';
import { formatBytes } from '../utils/format';
import type { ComposerProps } from './Composer';
import type { ComposerLabels } from './Composer.labels';
import { focusTargetIn } from './use-focus-fallback';

type Options = Pick<
  ComposerProps,
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'files'
  | 'defaultFiles'
  | 'onFilesChange'
  | 'onSend'
  | 'replyTo'
  | 'onStop'
  | 'onReject'
  | 'accept'
  | 'maxSize'
  | 'maxFiles'
  | 'locale'
  | 'disabled'
  | 'streaming'
> & { labels: ComposerLabels };

/** One line per kind of rejection: why files were not attached */
function rejectionErrors(rejections: FileRejection[], options: Options) {
  const { labels, maxSize, maxFiles, locale } = options;
  const messages: Record<string, (name: string) => string> = {
    'file-invalid-type': labels.rejectType,
    'file-too-large': (name) => labels.rejectSize(name, formatBytes(maxSize!, locale)),
    'too-many-files': () => labels.rejectCount(maxFiles!),
  };

  return [...new Set(rejections.map(({ file, errors: [{ code }] }) => messages[code](file.name)))];
}

/** Puts text in the box at the caret, in place of what is selected, and the caret after it */
function useInsert(
  inputRef: React.RefObject<HTMLTextAreaElement | null>,
  text: string,
  setText: (text: string) => void
) {
  // Where the caret goes once the inserted text is in the box
  const caret = useRef<number | null>(null);

  useIsomorphicEffect(() => {
    if (caret.current !== null) {
      inputRef.current?.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  });

  return (inserted: string) => {
    // No text box while an `inputSection` stands in for it: the text goes to the end
    const { selectionStart, selectionEnd } = inputRef.current ?? {
      selectionStart: text.length,
      selectionEnd: text.length,
    };
    setText(text.slice(0, selectionStart) + inserted + text.slice(selectionEnd));
    caret.current = selectionStart + inserted.length;
  };
}

/** Text, attached files and their errors of a `Composer`, and what its buttons do */
export function useComposer(options: Options) {
  const { value, defaultValue, onChange, onSend, onStop, onReject, disabled, streaming } = options;
  const [text, setText] = useUncontrolled({ value, defaultValue, finalValue: '', onChange });
  const [files, setFiles] = useUncontrolled<File[]>({
    value: options.files,
    defaultValue: options.defaultFiles,
    finalValue: [],
    onChange: options.onFilesChange,
  });
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = !disabled && !streaming && (text.trim().length > 0 || files.length > 0);

  const inputSectionRef = useRef<HTMLDivElement>(null);

  // Each action would leave focus on a button that goes away or is disabled; keep it in the box, or in the section that stands in for it
  const focusInput = () => (inputRef.current ?? focusTargetIn(inputSectionRef.current))?.focus();

  const addFiles = (added: File[]) => {
    const result = validateFiles(added, options, files.length);
    setFiles([...files, ...result.accepted]);
    setRejections(result.rejections);

    if (result.rejections.length > 0) {
      onReject?.(result.rejections);
    }

    focusInput();
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, item) => item !== index));
    setRejections([]);
    focusInput();
  };

  const send = () => {
    if (canSend) {
      onSend?.({ text: text.trim(), files, ...(options.replyTo && { replyTo: options.replyTo }) });
      setText('');
      setFiles([]);
      setRejections([]);
      focusInput();
    }
  };

  // A reply starts with a button on a message: move to the box, so the answer can be typed at once
  const replyId = options.replyTo?.id;
  useEffect(() => {
    if (replyId !== undefined) {
      inputRef.current?.focus();
    }
  }, [replyId]);

  const insert = useInsert(inputRef, text, setText);

  const stop = () => {
    onStop?.();
    focusInput();
  };

  return {
    text,
    setText,
    files,
    errors: rejectionErrors(rejections, options),
    inputRef,
    inputSectionRef,
    focusInput,
    canSend,
    addFiles,
    removeFile,
    send,
    insert,
    stop,
  };
}
