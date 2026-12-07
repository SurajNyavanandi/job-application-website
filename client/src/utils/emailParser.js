// Extracts, cleans, and deduplicates email addresses from pasted/dropped text or arrays.
export function extractCleanEmails(input) {
  if (!input) return [];
  const rawString = Array.isArray(input) ? input.join(' ') : String(input);
  if (!rawString.trim()) return [];

  let text = rawString;
  try {
    text = decodeURIComponent(text);
  } catch {
    // Ignore malformed URI sequences
  }

  // Strip mailto: prefixes and separate concatenated mailto links
  text = text.replace(/mailto:\s*/gi, ' ');

  // Split concatenated domain extensions (e.g. a@b.comc@d.com -> a@b.com c@d.com)
  text = text.replace(
    /(\.(?:com|in|org|net|io|co|tech|ai|dev|app|edu|gov|me|info|biz|cc|xyz|online|site|agency|cloud|digital|global))(?=[a-zA-Z0-9._%+-]+@)/gi,
    '$1 '
  );

  const matches = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  const cleaned = matches
    .map((email) => email.trim().toLowerCase().replace(/^[<"']+|[>"']+$/g, ''))
    .filter((email) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email));

  return Array.from(new Set(cleaned));
}
