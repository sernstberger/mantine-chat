import type React from 'react';

/** Enter without Shift, outside an IME composition: the key that sends */
export function isSubmitKey(event: React.KeyboardEvent) {
  // Safari ends a composition before the keydown of its Enter, and marks it only with 229
  const composing = event.nativeEvent.isComposing || event.keyCode === 229;
  return event.key === 'Enter' && !event.shiftKey && !composing;
}
