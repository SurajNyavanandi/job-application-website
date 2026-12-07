import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  History,
  MessageCircle,
  Phone,
  RefreshCw,
  Trash2
} from 'lucide-react';
import {
  checkDuplicatePhones,
  deleteWhatsAppHistoryEntry,
  fetchWhatsAppHistory,
  logWhatsAppSend
} from '../../api/outreachApi';
import { DEFAULT_WHATSAPP_MESSAGE } from '../../constants/emailTemplate';
import { extractCleanPhones, formatPhoneDisplay } from '../../utils/phoneParser';

export default function WhatsAppSection({ totalWhatsAppCount, onStatusRefresh }) {
  const [phonesInput, setPhonesInput] = useState('');
  const [message, setMessage] = useState(DEFAULT_WHATSAPP_MESSAGE);
  const [duplicateNotice, setDuplicateNotice] = useState('');
  const [duplicateCheck, setDuplicateCheck] = useState({ newPhones: [], existingPhones: [] });
  const [isOpening, setIsOpening] = useState(false);

  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const parsedPhones = useMemo(() => extractCleanPhones(phonesInput), [phonesInput]);

  useEffect(() => {
    if (parsedPhones.length === 0) return;

    const timer = setTimeout(async () => {
      try {
        const data = await checkDuplicatePhones(parsedPhones);
        setDuplicateCheck({
          newPhones: data.newPhones || [],
          existingPhones: data.existingPhones || []
        });
      } catch (err) {
        console.error('WhatsApp duplicate check error:', err);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [parsedPhones]);

  const effectiveDuplicateCheck =
    parsedPhones.length === 0 ? { newPhones: [], existingPhones: [] } : duplicateCheck;

  const appendPhonesWithoutDuplicates = (rawText) => {
    if (!rawText) return false;
    const incoming = extractCleanPhones(rawText);
    if (incoming.length === 0) return false;

    const existing = extractCleanPhones(phonesInput);
    const existingSet = new Set(existing);
    const uniqueIncoming = incoming.filter((p) => !existingSet.has(p));
    const blockedCount = incoming.length - uniqueIncoming.length;

    if (blockedCount > 0) {
      setDuplicateNotice(
        `Blocked ${blockedCount} duplicate number${blockedCount === 1 ? '' : 's'} already in the box.`
      );
    } else {
      setDuplicateNotice('');
    }

    const combined = [...existing, ...uniqueIncoming];
    setPhonesInput(combined.map(formatPhoneDisplay).join(', ') + (combined.length > 0 ? ', ' : ''));
    return true;
  };

  const handlePaste = (e) => {
    const pastedText = e.clipboardData?.getData('text') || '';
    if (!pastedText) return;

    const extracted = extractCleanPhones(pastedText);
    if (extracted.length > 0) {
      e.preventDefault();
      appendPhonesWithoutDuplicates(pastedText);
    }
  };

  const handleFormat = () => {
    const cleaned = extractCleanPhones(phonesInput);
    if (cleaned.length > 0) {
      setPhonesInput(cleaned.map(formatPhoneDisplay).join(', ') + ', ');
    }
  };

  const loadHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const data = await fetchWhatsAppHistory();
      setHistory(data.history || []);
    } catch (err) {
      console.error('Failed to load WhatsApp history:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleToggleHistory = () => {
    if (!showHistory) {
      loadHistory();
    }
    setShowHistory(!showHistory);
  };

  const handleDeleteHistoryItem = async (id) => {
    try {
      await deleteWhatsAppHistoryEntry(id);
      setHistory((prev) => prev.filter((item) => item._id !== id));
      onStatusRefresh?.();
    } catch (err) {
      console.error('WhatsApp history delete error:', err);
    }
  };

  const openWhatsAppForNumber = async (phoneDigits) => {
    if (!phoneDigits || !message.trim()) return;
    const url = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message.trim())}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    setIsOpening(true);
    try {
      await logWhatsAppSend({ recipients: [phoneDigits], message });
      const remaining = parsedPhones.filter((p) => p !== phoneDigits);
      setPhonesInput(
        remaining.length > 0 ? remaining.map(formatPhoneDisplay).join(', ') + ', ' : ''
      );
      setDuplicateNotice('');
      onStatusRefresh?.();
      if (showHistory) loadHistory();
    } catch (err) {
      console.error('Failed to log WhatsApp outreach:', err);
    } finally {
      setIsOpening(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const firstNewPhone = effectiveDuplicateCheck.newPhones[0];
    if (!firstNewPhone || !message.trim()) return;
    await openWhatsAppForNumber(firstNewPhone);
  };

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <label htmlFor="wa-phones" className="font-medium text-[#1D1D1F] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#007AFF]" />
                WhatsApp Numbers
              </label>
              {phonesInput.trim() && (
                <button
                  type="button"
                  onClick={handleFormat}
                  className="text-[11px] text-[#007AFF] hover:text-[#0066D6] hover:underline font-medium cursor-pointer"
                >
                  Format &amp; Clean
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 text-[11px] font-medium">
              {parsedPhones.length > 0 && (
                <>
                  <span className="text-[#6E6E73]">Parsed: {parsedPhones.length}</span>
                  {effectiveDuplicateCheck.newPhones.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      {effectiveDuplicateCheck.newPhones.length} new
                    </span>
                  )}
                  {effectiveDuplicateCheck.existingPhones.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-amber-700">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      {effectiveDuplicateCheck.existingPhones.length} duplicate (blocked)
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          <textarea
            id="wa-phones"
            rows={2}
            value={phonesInput}
            onChange={(e) => {
              setDuplicateNotice('');
              setPhonesInput(e.target.value);
            }}
            onPaste={handlePaste}
            onBlur={handleFormat}
            placeholder="Paste mobile numbers (duplicates are automatically blocked):&#10;+91 98765 43210, 9123456789"
            className="w-full bg-white border border-[#D2D2D7] rounded-xl p-3 text-xs font-mono text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-all resize-y shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          />

          {duplicateNotice && (
            <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{duplicateNotice}</span>
            </div>
          )}

          {effectiveDuplicateCheck.existingPhones.length > 0 && (
            <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                <strong>{effectiveDuplicateCheck.existingPhones.length}</strong> number(s) already contacted in MongoDB:{' '}
                <span className="font-mono">
                  {effectiveDuplicateCheck.existingPhones.map(formatPhoneDisplay).join(', ')}
                </span>
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="wa-message" className="text-xs font-medium text-[#1D1D1F]">
            WhatsApp Message
          </label>
          <textarea
            id="wa-message"
            rows={16}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your WhatsApp message..."
            className="w-full min-h-[380px] bg-white border border-[#D2D2D7] rounded-xl p-4 text-xs font-sans text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-all resize-y leading-relaxed shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          />
        </div>

        {effectiveDuplicateCheck.newPhones.length > 1 && (
          <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-[#F5F5F7] border border-[#E5E5EA]">
            <span className="w-full text-[11px] font-medium text-[#6E6E73]">
              Click any number to redirect directly to WhatsApp:
            </span>
            {effectiveDuplicateCheck.newPhones.map((phone) => (
              <button
                key={phone}
                type="button"
                onClick={() => openWhatsAppForNumber(phone)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-[#D2D2D7] hover:border-[#007AFF] text-xs font-mono text-[#1D1D1F] hover:text-[#007AFF] transition-all cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                {formatPhoneDisplay(phone)}
                <ExternalLink className="w-3 h-3 text-[#86868B]" />
              </button>
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={isOpening || effectiveDuplicateCheck.newPhones.length === 0 || !message.trim()}
          className="w-full bg-[#007AFF] hover:bg-[#0066D6] disabled:bg-[#E5E5EA] disabled:text-[#86868B] disabled:cursor-not-allowed text-white font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.99] text-xs cursor-pointer"
        >
          {isOpening ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Opening WhatsApp...
            </>
          ) : (
            <>
              <MessageCircle className="w-4 h-4" />
              {effectiveDuplicateCheck.newPhones.length > 0
                ? `Open WhatsApp (${formatPhoneDisplay(effectiveDuplicateCheck.newPhones[0])})`
                : 'Open in WhatsApp'}
              <ExternalLink className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>

      <div className="pt-3 border-t border-[#E5E5EA]">
        <button
          type="button"
          onClick={handleToggleHistory}
          className="w-full flex items-center justify-between text-xs text-[#6E6E73] hover:text-[#1D1D1F] py-1.5 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 font-medium">
            <History className="w-3.5 h-3.5 text-[#007AFF]" />
            WhatsApp History ({totalWhatsAppCount ?? 0} saved in MongoDB)
          </span>
          {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showHistory && (
          <div className="mt-2 bg-[#F5F5F7] border border-[#E5E5EA] rounded-xl p-3 max-h-72 overflow-y-auto space-y-2">
            {isLoadingHistory ? (
              <div className="text-center py-5 text-xs text-[#6E6E73] flex items-center justify-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#007AFF]" /> Loading WhatsApp history...
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-5 text-xs text-[#6E6E73]">
                No WhatsApp messages logged in MongoDB yet.
              </div>
            ) : (
              history.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-white border border-[#E5E5EA] hover:border-[#D2D2D7] transition-colors"
                >
                  <div className="flex flex-col truncate pr-2">
                    <span className="font-mono font-medium text-[#1D1D1F]">
                      {formatPhoneDisplay(item.phone)}
                    </span>
                    <span className="text-[11px] text-[#6E6E73] truncate mt-0.5">
                      {new Date(item.sentAt).toLocaleDateString()} at{' '}
                      {new Date(item.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                      {item.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteHistoryItem(item._id)}
                      className="text-[#86868B] hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete from MongoDB (allows re-contacting)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
