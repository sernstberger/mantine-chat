import { useMediaQuery } from '@mantine/hooks';

/** Enter sends where a keyboard is the way to type; on a touch screen without a hover pointer it makes a new line, as in phone chat apps, and a button sends */
export function useEnterSends() {
  return !useMediaQuery('(hover: none) and (pointer: coarse)');
}
