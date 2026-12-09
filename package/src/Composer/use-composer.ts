import { useIsomorphicEffect, useUncontrolled } from '@mantine/hooks';
import { useCallback, useMemo, useRef } from 'react';

export interface ComposerControllerOptions {
  /** Text in the box, controlled */
  value?: string;

  /** Text in the box at first, uncontrolled */
  defaultValue?: string;

  /** Called when the text changes */
  onChange?: (value: string) => void;

  /** Attached files, controlled */
  files?: File[];

  /** Attached files at first, uncontrolled */
  defaultFiles?: File[];

  /** Called when files are attached or removed, and with an empty array when they are sent */
  onFilesChange?: (files: File[]) => void;
}

/** What the associated `Composer` gives its controller */
export interface ComposerRegisteredSettings {
  /** The text box, `null` while `inputSection` stands in for it */
  getInput: () => HTMLTextAreaElement | null;

  /** Moves focus to the text box, or to the section that stands in for it */
  focus: () => void;

  /** Opens the file picker of `withAttachments` */
  openFilePicker: () => void;

  /** Hides the messages about rejected files */
  clearErrors: () => void;
}

export interface ComposerController {
  /** Text in the box */
  value: string;

  /** Sets the text in the box */
  setValue: (value: string) => void;

  /** Attached files */
  files: File[];

  /** Sets the attached files; they do not go through `accept`, `maxSize` and `maxFiles` */
  setFiles: (files: File[]) => void;

  /** Puts text in the box at the caret, in place of what is selected, for example the emoji of a picker; focus stays where it is. Without a text box the text goes to the end */
  insert: (text: string) => void;

  /** Opens the file picker; the files go through `accept`, `maxSize` and `maxFiles` as any other. Does nothing without `withAttachments` */
  openFilePicker: () => void;

  /** Moves focus to the text box, or to `inputSection` while it stands in for it */
  focus: () => void;

  /** Empties the box and removes the attached files */
  clear: () => void;

  /** Registers the associated `Composer`, used internally by `Composer` */
  registerComposer: (settings: ComposerRegisteredSettings) => () => void;
}

const EMPTY_SETTINGS: ComposerRegisteredSettings = {
  getInput: () => null,
  focus: () => {},
  openFilePicker: () => {},
  clearErrors: () => {},
};

/** Text and files of a `Composer`, and actions on it from anywhere in the app: pass the result to its `controller` prop */
export function useComposer(options: ComposerControllerOptions = {}): ComposerController {
  const [value, setValueState] = useUncontrolled({
    value: options.value,
    defaultValue: options.defaultValue,
    finalValue: '',
    onChange: options.onChange,
  });
  const [files, setFilesState] = useUncontrolled<File[]>({
    value: options.files,
    defaultValue: options.defaultFiles,
    finalValue: [],
    onChange: options.onFilesChange,
  });

  // The actions are stable: they read the latest state and setters from here
  const latest = useRef({ value, files, setValueState, setFilesState });
  latest.current = { value, files, setValueState, setFilesState };
  const settings = useRef(EMPTY_SETTINGS);
  // Where the caret goes once the inserted text is in the box
  const caret = useRef<number | null>(null);

  useIsomorphicEffect(() => {
    if (caret.current !== null) {
      settings.current.getInput()?.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  });

  const setValue = useCallback((next: string) => {
    latest.current.value = next;
    latest.current.setValueState(next);
  }, []);

  const setFiles = useCallback((next: File[]) => {
    latest.current.files = next;
    latest.current.setFilesState(next);
  }, []);

  const insert = useCallback(
    (text: string) => {
      const current = latest.current.value;
      const input = settings.current.getInput();
      // Text inserted before the box re-rendered is not in it yet: go on from its end
      const start = caret.current ?? input?.selectionStart ?? current.length;
      const end = caret.current ?? input?.selectionEnd ?? current.length;
      setValue(current.slice(0, start) + text + current.slice(end));
      caret.current = start + text.length;
    },
    [setValue]
  );

  const clear = useCallback(() => {
    setValue('');
    setFiles([]);
    settings.current.clearErrors();
  }, [setValue, setFiles]);

  const openFilePicker = useCallback(() => settings.current.openFilePicker(), []);
  const focus = useCallback(() => settings.current.focus(), []);

  const registerComposer = useCallback((next: ComposerRegisteredSettings) => {
    settings.current = next;

    return () => {
      if (settings.current === next) {
        settings.current = EMPTY_SETTINGS;
      }
    };
  }, []);

  return useMemo(
    () => ({
      value,
      setValue,
      files,
      setFiles,
      insert,
      openFilePicker,
      focus,
      clear,
      registerComposer,
    }),
    [value, files]
  );
}
