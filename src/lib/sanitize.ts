// User-supplied text crossing a trust boundary is normalised and stripped here.
const MAX_LEN = 120;
const CONTROL = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202F\uFEFF]/g;
const DANGEROUS = /[<>&"'`]/g;

export function sanitizeUserText(input: unknown, maxLength = MAX_LEN): string {
  if (typeof input !== 'string') return '';
  const limit = Math.max(1, Math.min(MAX_LEN, Math.floor(maxLength)));
  return input
    .normalize('NFC')
    .replace(CONTROL, '')
    .replace(DANGEROUS, '')
    .trim()
    .slice(0, limit);
}

export function sanitizeIdentifier(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}
