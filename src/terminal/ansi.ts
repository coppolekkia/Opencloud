const ANSI_SGR_PATTERN = "\\x1b\\[[0-9;]*m";
// OSC-8 hyperlinks: ESC ] 8 ; ; url ST ... ESC ] 8 ; ; ST
const OSC8_PATTERN = "\\x1b\\]8;;.*?\\x1b\\\\|\\x1b\\]8;;\\x1b\\\\";

const ANSI_REGEX = new RegExp(ANSI_SGR_PATTERN, "g");
const OSC8_REGEX = new RegExp(OSC8_PATTERN, "g");

export function stripAnsi(input: string): string {
  return input.replace(OSC8_REGEX, "").replace(ANSI_REGEX, "");
}

/**
 * Sanitize a value for safe interpolation into log messages.
 * Strips ANSI escape sequences, C0/C1 control characters, DEL (U+007F),
 * and Unicode line/paragraph separators to prevent log forging /
 * terminal escape injection (CWE-117).
 */
export function sanitizeForLog(v: string): string {
  const out = stripAnsi(v);
  let sanitized = "";
  for (const ch of out) {
    const code = ch.codePointAt(0) ?? 0;
    const isC0 = code >= 0x00 && code <= 0x1f;
    const isDelOrC1 = code >= 0x7f && code <= 0x9f;
    const isSeparator = code === 0x2028 || code === 0x2029;
    if (isC0 || isDelOrC1 || isSeparator) {
      continue;
    }
    sanitized += ch;
  }
  return sanitized;
}

export function visibleWidth(input: string): number {
  return Array.from(stripAnsi(input)).length;
}
