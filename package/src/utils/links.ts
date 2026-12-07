export interface TextLink {
  /** The address as it was written */
  text: string;
  href: string;
}

/** A code span, which is skipped, or an address */
const TOKEN = /`[^`\n]+`|\b(?:https?:\/\/|www\.)[^\s<>`]+/gi;
const TRAILING = /[.,;:!?'"]+$/;
const BRACKETS: Record<string, string> = { ')': '(', ']': '[' };

/** An address ends before the punctuation of its sentence, and before a bracket it did not open */
function trimAddress(address: string): string {
  const trimmed = address.replace(TRAILING, '');
  const open = BRACKETS[trimmed.at(-1)!];
  const unopened = open !== undefined && !trimmed.includes(open);
  return unopened ? trimAddress(trimmed.slice(0, -1)) : trimmed;
}

/** Splits text into plain pieces and the http, https and www addresses in it; code between backticks stays text */
export function splitLinks(text: string): Array<string | TextLink> {
  const pieces: Array<string | TextLink> = [];
  let plain = '';
  let end = 0;

  for (const match of text.matchAll(TOKEN)) {
    const address = match[0].startsWith('`') ? '' : trimAddress(match[0]);
    plain += text.slice(end, match.index);
    end = match.index + (address.length || match[0].length);

    if (address) {
      pieces.push(...(plain ? [plain] : []), {
        text: address,
        href: address.startsWith('www.') ? `https://${address}` : address,
      });
      plain = '';
    } else {
      plain += match[0];
    }
  }

  plain += text.slice(end);
  return plain ? [...pieces, plain] : pieces;
}
