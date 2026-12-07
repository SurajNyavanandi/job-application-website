// Extracts, normalizes, and deduplicates mobile numbers from pasted/dropped text or arrays.
// Normalizes 10-digit numbers to India (+91 -> 91XXXXXXXXXX) when no country code is present.
export function extractCleanPhones(input) {
  if (!input) return [];
  const rawString = Array.isArray(input) ? input.join(' ') : String(input);
  if (!rawString.trim()) return [];

  const candidates = rawString.match(/(?:\+?\d[\d\s\-().]{7,18}\d)/g) || [];
  const cleaned = [];
  const seen = new Set();

  for (const candidate of candidates) {
    let digits = candidate.replace(/\D/g, '');
    digits = digits.replace(/^0+/, '');

    if (digits.length === 10) {
      digits = `91${digits}`;
    }

    if (digits.length >= 10 && digits.length <= 15 && !seen.has(digits)) {
      seen.add(digits);
      cleaned.push(digits);
    }
  }

  return cleaned;
}

export function formatPhoneDisplay(digits) {
  if (!digits) return '';
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}
