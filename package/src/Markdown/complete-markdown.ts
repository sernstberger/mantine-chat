const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const HALF_MARKER = /^\s*(?:[-=+>#]+|\d+[.)]|`{1,2}|~{1,2})\s*$/;
const DELIMITER_SO_FAR = /^[\s|:-]*$/;
const HALF_LINK = /(!?\[)([^\]]*)(?:\](?:\((?:[^()]|\([^()]*(?:\)|$))*)?)?$/;
// One tilde only counts at the end, as half of two: "~5 minutes" is not strikethrough
const EMPHASIS = /\*{1,3}|_{1,3}|~~|~$/g;
const WORD = /[\p{L}\p{N}]/u;

/** Index of the line that opened a code fence which is still open at the end, or -1 */
function findOpenFence(lines: string[]): number {
  let fence: string | null = null;
  let open = -1;

  lines.forEach((line, index) => {
    const marker = FENCE.exec(line);

    if (!marker) {
      return;
    }

    if (fence === null) {
      // A backtick in the info string after backticks makes the line inline code, not a fence
      if (!(marker[1][0] === '`' && marker[2].includes('`'))) {
        fence = marker[1];
        open = index;
      }
    } else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) {
      fence = null;
      open = -1;
    }
  });

  return open;
}

/** An open fence already shows as a code block: hidden while it has no code, and without a half-written closing fence */
function completeFence(lines: string[], open: number): string[] {
  const code = lines.slice(open + 1);

  if (!code.join('').trim()) {
    return lines.slice(0, open);
  }

  return /^\s*[`~]+\s*$/.test(lines.at(-1)!) ? lines.slice(0, -1) : lines;
}

const isRow = (line: string | undefined) => line?.trimStart().startsWith('|') ?? false;

/** A table shows once its delimiter row is whole: written here from the header while it is not */
function completeTable(lines: string[]): string[] {
  const last = lines.length - 1;
  const headerAt = [last, last - 1].find(
    (index) =>
      isRow(lines[index]) &&
      !isRow(lines[index - 1]) &&
      (index === last || DELIMITER_SO_FAR.test(lines[last]))
  );

  if (headerAt === undefined) {
    return lines;
  }

  const text = lines[headerAt].trimEnd();
  const header = text.length > 1 && text.endsWith('|') ? text : `${text} |`;
  const cells = header.split('|').length - 2;
  const before = lines.slice(0, headerAt);
  return text.length > 1 ? [...before, header, `|${' --- |'.repeat(cells)}`] : before;
}

/** Code spans as letters of the same length, so what is inside them is not read as markdown */
const maskCode = (text: string) =>
  text.replace(/(`+)(?!`)(?:.*?[^`])??\1(?!`)/g, (span) => 'x'.repeat(span.length));

/** The words of a link whose address is not whole yet */
function dropHalfLink(text: string): string {
  const link = HALF_LINK.exec(maskCode(text));

  if (!link) {
    return text;
  }

  const start = link.index + link[1].length;
  return text.slice(0, link.index) + text.slice(start, start + link[2].length);
}

/** Emphasis markers that opened and did not close, and where a marker with nothing after it starts */
function findOpenEmphasis(masked: string) {
  const open: string[] = [];
  let end = masked.length;

  for (const match of masked.matchAll(EMPHASIS)) {
    const before = masked[match.index - 1];
    const after = masked[match.index + match[0].length];

    // An underscore inside a word, as in snake_case, opens nothing
    const inWord = match[0][0] === '_' && WORD.test(before ?? '');

    if (before?.trim() && open.at(-1) === match[0] && !(inWord && WORD.test(after ?? ''))) {
      open.pop();
    } else if (inWord && !(after === undefined && open.at(-1)?.[0] === '_')) {
      continue;
    } else if (after === undefined) {
      end = match.index;
    } else if (after.trim()) {
      open.push(match[0]);
    }
  }

  return { open, end };
}

/** Closes a code span that is open at the end of the line; backticks with nothing after them are held back */
function closeCode(text: string): string {
  const tick = maskCode(text).indexOf('`');

  if (tick < 0) {
    return text;
  }

  const ticks = /^`+/.exec(text.slice(tick))![0];
  return tick + ticks.length === text.length ? text.slice(0, tick).trimEnd() : text + ticks;
}

/** Closes the code span and the emphasis that are open at the end of the line */
function completeInline(line: string): string {
  const text = closeCode(dropHalfLink(line.trimEnd()));
  const { open, end } = findOpenEmphasis(maskCode(text));
  return text.slice(0, end).trimEnd() + open.reverse().join('');
}

/**
 * Markdown that is still being written, completed so that it never shows as raw symbols: an
 * open emphasis or code span is closed, a table shows from its first cell, and a marker with
 * nothing after it is held back
 */
export function completeMarkdown(text: string): string {
  const lines = text.split('\n');
  const open = findOpenFence(lines);

  if (open >= 0) {
    return completeFence(lines, open).join('\n');
  }

  const whole = HALF_MARKER.test(lines.at(-1)!) ? lines.slice(0, -1) : lines;
  const table = completeTable(whole);

  if (table !== whole || table.length === 0) {
    return table.join('\n');
  }

  return [...table.slice(0, -1), completeInline(table.at(-1)!)].join('\n');
}
