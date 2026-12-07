import { createSafeContext } from '@mantine/core';
import type { ComposerViewProps } from './ComposerView';

/** The props of `Composer` after defaults and what its buttons do, for its compound parts */
export interface ComposerContextValue extends ComposerViewProps {
  /** There is text or a file to send, and the composer is neither disabled nor streaming */
  canSend: boolean;
  send: () => void;
  stop: () => void;
  addFiles: (files: File[]) => void;

  /** Opens the file picker, which is there with `withAttachments` */
  openPicker: () => void;
}

export const [ComposerProvider, useComposerContext] = createSafeContext<ComposerContextValue>(
  'Composer component was not found in the tree'
);
