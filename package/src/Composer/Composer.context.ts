import { createSafeContext } from '@mantine/core';
import type { ComposerViewProps } from './ComposerView';
import type { ComposerController } from './use-composer';

/** The props of `Composer` after defaults and what its buttons do, for its compound parts */
export interface ComposerContextValue extends ComposerViewProps {
  /** The controller of the composer: the `controller` prop, or the composer's own; for example its `value` and `setValue` for a text box in `inputSection` */
  controller: ComposerController;

  /** There is text or a file to send, and the composer is neither disabled nor streaming */
  canSend: boolean;
  send: () => void;
  stop: () => void;
  addFiles: (files: File[]) => void;
}

export const [ComposerProvider, useComposerContext] = createSafeContext<ComposerContextValue>(
  'Composer component was not found in the tree'
);
