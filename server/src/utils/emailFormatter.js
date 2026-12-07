export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function linkifyText(text) {
  return text.replace(
    /(^|[\s(])((?:https?:\/\/|www\.)[^\s<)]+|[a-zA-Z0-9-]+\.(?:com|in|app|io|org|net|dev|co|ai)(?:\/[^\s<)]*)?)/gi,
    (match, prefix, url) => {
      const cleanUrl = url.replace(/[.,;:]+$/, '');
      const trailing = url.slice(cleanUrl.length);
      const href = cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`;
      return `${prefix}<a href="${href}" target="_blank" style="color: #2563eb; text-decoration: underline; font-weight: 500;">${cleanUrl}</a>${trailing}`;
    }
  );
}

export function formatEmailHtml(rawBody) {
  const hasHtml = /<[a-z][\s\S]*>/i.test(rawBody);

  let content;
  if (hasHtml) {
    content = rawBody;
  } else {
    const lines = rawBody.split('\n');
    let inList = false;
    const formatted = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        if (!inList) {
          formatted.push('<ul style="margin: 4px 0 12px 20px; line-height: 1.8;">');
          inList = true;
        }
        formatted.push(`<li>${linkifyText(trimmed.slice(2))}</li>`);
      } else {
        if (inList) {
          formatted.push('</ul>');
          inList = false;
        }
        if (trimmed) {
          formatted.push(`<p style="margin-bottom: 12px;">${linkifyText(trimmed)}</p>`);
        }
      }
    }
    if (inList) formatted.push('</ul>');
    content = formatted.join('\n');
  }

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; font-size: 14px; margin: 0; padding: 0; }
    a { color: #2563eb; text-decoration: underline; }
    p { margin: 0 0 10px 0; }
  </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; font-size: 14px; max-width: 580px; margin: 0 auto; padding: 12px 4px;">
  ${content}
</body>
</html>`.trim();
}

export function htmlToPlainText(html) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
    .replace(/<[^>]+>/g, '')
    .trim();
}
