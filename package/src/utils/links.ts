const SAFE_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];

/** The `href` of a link in a message when it is safe to follow: a web, mail or phone address, or one without a scheme; `undefined` for `javascript:`, `data:` and the like */
export function safeHref(href: string | undefined) {
  // Browsers drop tabs, line breaks and leading control characters and spaces before they read the scheme
  const cleaned = Array.from(href ?? '')
    .filter((char) => char.charCodeAt(0) > 32)
    .join('');
  const scheme = cleaned.match(/^([^/?#]*?):/)?.[1];
  return scheme === undefined || SAFE_PROTOCOLS.includes(`${scheme.toLowerCase()}:`)
    ? href
    : undefined;
}

export interface TextLink {
  /** The address as it was written */
  text: string;
  href: string;
}

/** A code span, which is skipped, or an address; one ends at CJK and full-width punctuation, and at characters that show nothing or turn the text around */
const TOKEN =
  /`[^`\n]+`|\b(?:https?:\/\/|www\.)[^\s<>`\u200B-\u200F\u202A-\u202E\u2060-\u2069\u3000-\u303F\uFEFF\uFF01-\uFF0F\uFF1A-\uFF20\uFF3B-\uFF40\uFF5B-\uFF65]+/gi;
const TRAILING = '.,;:!?\'"“”‘’«»…';
const BRACKETS: Record<string, string> = { ')': '(', ']': '[' };

const count = (text: string, char: string) => text.split(char).length - 1;

/** An address ends before the punctuation of its sentence, and before a closing bracket it did not open */
function trimAddress(address: string): string {
  const unopened = Object.fromEntries(
    Object.entries(BRACKETS).map(([close, open]) => [
      close,
      count(address, close) - count(address, open),
    ])
  );
  let end = address.length;

  for (;;) {
    while (TRAILING.includes(address[end - 1])) {
      end -= 1;
    }

    const close = address[end - 1];

    if (!(unopened[close] > 0)) {
      return address.slice(0, end);
    }

    unopened[close] -= 1;
    end -= 1;
  }
}

/** Splits text into plain pieces and the http, https and www addresses in it; code between backticks stays text */
export function splitLinks(text: string): Array<string | TextLink> {
  const pieces: Array<string | TextLink> = [];
  let plain = '';
  let end = 0;

  for (const match of text.matchAll(TOKEN)) {
    const trimmed = match[0].startsWith('`') ? '' : trimAddress(match[0]);
    const address = /^https?:\/\/$/i.test(trimmed) ? '' : trimmed;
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
