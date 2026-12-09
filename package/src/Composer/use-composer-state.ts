import type { FileRejection } from '@mantine/dropzone';
import { useDidUpdate } from '@mantine/hooks';
import { useRef, useState } from 'react';
import { validateFiles, visibleFileName } from '../utils/files';
import { formatBytes } from '../utils/format';
import { lookup } from '../utils/lookup';
import { hasVisibleText } from '../utils/message';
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

  // A code of a `validator` or `minSize` in `dropzoneProps` has no words of its own: `onReject` gets it
  return [
    ...new Set(
      rejections.flatMap(
        ({ file, errors: [{ code }] }) => lookup(messages, code)?.(visibleFileName(file.name)) ?? []
      )
    ),
  ];
}

/** The errors of the files of a `Composer` and what its buttons do, around the text and files of its controller */
export function useComposerState(controller: ComposerController, options: Options) {
  const { onSend, onStop, onReject, disabled, streaming } = options;
  const { value: text, setValue: setText, files, setFiles } = controller;
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = !disabled && !streaming && (hasVisibleText(text) || files.length > 0);

  const inputSectionRef = useRef<HTMLDivElement>(null);

  // Each action would leave focus on a button that goes away or is disabled; keep it in the box, or in the section that stands in for it
  const focusInput = () => (inputRef.current ?? focusTargetIn(inputSectionRef.current))?.focus();

  /** Attaches the files that pass the limits; `rejected` are the ones the drop area turned away already */
  const addFiles = (added: File[], rejected: FileRejection[] = []) => {
    const result = validateFiles(added, options, files.length);
    const all = [...rejected, ...result.rejections];

    setFiles([...files, ...result.accepted]);
    setRejections(all);

    if (all.length > 0) {
      onReject?.(all);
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
  // Not on mount: a reply restored with a draft leaves focus where it is
  useDidUpdate(() => {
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
