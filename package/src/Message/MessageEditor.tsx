import { Button, Textarea } from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import React, { useRef, useState } from 'react';
import { getMessageText, hasVisibleText } from '../utils/message';
import { isSubmitKey } from '../utils/keys';
import { useEnterSends } from '../utils/use-enter-sends';
import { useMessageContext } from './Message.context';

/**
 * Whether the text is edited in place. When editing ends focus goes to the message in a
 * `MessageList`, and to the button that started it outside one
 */
export function useEditing(focusItem?: () => void) {
  const [editing, setEditing] = useState(false);
  const focusRef = useRef<HTMLButtonElement>(null);

  const restoreFocus = focusItem ?? (() => focusRef.current?.focus());

  useDidUpdate(() => {
    if (!editing) {
      restoreFocus();
    }
  }, [editing]);

  return { editing, setEditing, focusRef, restoreFocus };
}

/** The text of the message in a text box, in place of its parts: Enter saves, Escape cancels */
export function MessageEditor() {
  const { getStyles, unstyled, labels, message, onEdit, setEditing } = useMessageContext();
  const original = getMessageText(message);
  const [text, setText] = useState(original);
  const trimmed = hasVisibleText(text) ? text.trim() : '';
  const enterSaves = useEnterSends();

  const close = () => setEditing(false);

  const save = () => {
    if (trimmed && trimmed !== original) {
      onEdit!(message, trimmed);
    }

    close();
  };

  return (
    <div {...getStyles('editor')}>
      <Textarea
        autosize
        minRows={1}
        autoFocus
        unstyled={unstyled}
        aria-label={labels.editInput}
        enterKeyHint={enterSaves ? 'done' : 'enter'}
        attributes={{ input: { dir: text ? 'auto' : undefined } }}
        // Escape closes the editor: a Modal around the message leaves it alone, as with Select
        data-mantine-stop-propagation
        value={text}
        onChange={(event) => setText(event.currentTarget.value)}
        onFocus={({ currentTarget }) => currentTarget.setSelectionRange(text.length, text.length)}
        onKeyDown={(event) => {
          if (enterSaves && isSubmitKey(event)) {
            event.preventDefault();
            save();
          }

          if (event.key === 'Escape') {
            // The key ends here: a dialog around the chat stays open
            event.stopPropagation();
            close();
          }
        }}
        {...getStyles('editorInput')}
      />
      <div {...getStyles('editorButtons')}>
        <Button size="compact-sm" variant="default" unstyled={unstyled} onClick={close}>
          {labels.cancel}
        </Button>
        <Button size="compact-sm" unstyled={unstyled} disabled={!trimmed} onClick={save}>
          {labels.save}
        </Button>
      </div>
    </div>
  );
}
