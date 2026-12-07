// Extracts, normalizes, and deduplicates phone numbers from pasted text or arrays.
// Normalizes 10-digit numbers to India (+91 -> 91XXXXXXXXXX) if no country code is present.
export function extractCleanPhones(input) {
  if (!input) return [];
  const rawString = Array.isArray(input) ? input.join(' ') : String(input);
  if (!rawString.trim()) return [];

  // Match candidate phone-like sequences (digits with optional +, spaces, dashes, parens)
  const candidates = rawString.match(/(?:\+?\d[\d\s\-().]{7,18}\d)/g) || [];
  const cleaned = [];
  const seen = new Set();

  for (const candidate of candidates) {
    let digits = candidate.replace(/\D/g, '');
    // Strip leading zeros (e.g. 09876543210 -> 9876543210)
    digits = digits.replace(/^0+/, '');

    if (digits.length === 10) {
      digits = `91${digits}`;
    }

    // Valid international E.164 digit length is 10-15 digits
    if (digits.length >= 10 && digits.length <= 15 && !seen.has(digits)) {
      seen.add(digits);
      cleaned.push(digits);
    }
  }

  return cleaned;
}
