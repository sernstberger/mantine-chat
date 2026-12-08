import type { FileRejection } from '@mantine/dropzone';
import { useEffect, useRef, useState } from 'react';
import { validateFiles } from '../utils/files';
import { formatBytes } from '../utils/format';
import type { ComposerProps } from './Composer';
import type { ComposerLabels } from './Composer.labels';
import type { ComposerController } from './use-composer';
import { focusTargetIn } from './use-focus-fallback';

type Options = Pick<
  ComposerProps,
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

/** The errors of the files of a `Composer` and what its buttons do, around the text and files of its controller */
export function useComposerState(controller: ComposerController, options: Options) {
  const { onSend, onStop, onReject, disabled, streaming } = options;
  const { value: text, setValue: setText, files, setFiles } = controller;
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
      onSend?.({ text: text.trim(), files, replyTo: options.replyTo ?? null });
      controller.clear();
      focusInput();
    }
  };

  // A reply starts with a button on a message: move to the box, so the answer can be typed at once
  const replyId = options.replyTo?.id;
  useEffect(() => {
    if (replyId !== undefined) {
      focusInput();
    }
  }, [replyId]);

  const stop = () => {
    onStop?.();
    focusInput();
  };

  return {
    text,
    setText,
    files,
    errors: rejectionErrors(rejections, options),
    clearErrors: () => setRejections([]),
    inputRef,
    inputSectionRef,
    focusInput,
    canSend,
    addFiles,
    removeFile,
    send,
    stop,
  };
}
