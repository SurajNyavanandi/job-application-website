export async function fetchSystemStatus() {
  const res = await fetch('/api/status');
  if (!res.ok) throw new Error('Failed to load system status.');
  return res.json();
}

export async function checkDuplicateEmails(recipients) {
  const res = await fetch('/api/check-duplicates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipients })
  });
  if (!res.ok) throw new Error('Duplicate check failed.');
  return res.json();
}

export async function sendBulkEmails({ recipients, subject, body }) {
  const res = await fetch('/api/send-bulk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipients, subject, body })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to dispatch emails.');
  }
  return data;
}

export async function fetchOutreachHistory() {
  const res = await fetch('/api/history');
  if (!res.ok) throw new Error('Failed to load history.');
  return res.json();
}

export async function deleteHistoryEntry(id) {
  const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete history entry.');
  return res.json();
}

export async function checkDuplicatePhones(recipients) {
  const res = await fetch('/api/whatsapp/check-duplicates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipients })
  });
  if (!res.ok) throw new Error('WhatsApp duplicate check failed.');
  return res.json();
}

export async function logWhatsAppSend({ recipients, message }) {
  const res = await fetch('/api/whatsapp/log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipients, message })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to log WhatsApp outreach.');
  }
  return data;
}

export async function fetchWhatsAppHistory() {
  const res = await fetch('/api/whatsapp/history');
  if (!res.ok) throw new Error('Failed to load WhatsApp history.');
  return res.json();
}

export async function deleteWhatsAppHistoryEntry(id) {
  const res = await fetch(`/api/whatsapp/history/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete WhatsApp history entry.');
  return res.json();
}
