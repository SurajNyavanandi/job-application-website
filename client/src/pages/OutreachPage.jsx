import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Code, Eye, Mail, MessageCircle, RefreshCw, Send } from 'lucide-react';
import {
  checkDuplicateEmails,
  deleteHistoryEntry,
  fetchOutreachHistory,
  fetchSystemStatus,
  sendBulkEmails
} from '../api/outreachApi';
import { DEFAULT_EMAIL_BODY, DEFAULT_SUBJECT } from '../constants/emailTemplate';
import { extractCleanEmails } from '../utils/emailParser';
import Header from '../components/layout/Header';
import ResumeBanner from '../components/common/ResumeBanner';
import SendResultBanner from '../components/common/SendResultBanner';
import RecipientsInput from '../components/common/RecipientsInput';
import HistoryPanel from '../components/common/HistoryPanel';
import WhatsAppSection from '../components/common/WhatsAppSection';

export default function OutreachPage() {
  const [activeChannel, setActiveChannel] = useState('email');
  const [systemStatus, setSystemStatus] = useState(null);
  const [recipientsInput, setRecipientsInput] = useState('');
  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [viewMode, setViewMode] = useState('preview');
  const [body, setBody] = useState(DEFAULT_EMAIL_BODY);

  const [duplicateCheck, setDuplicateCheck] = useState({ newEmails: [], existingEmails: [] });
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const loadStatus = async () => {
    try {
      const data = await fetchSystemStatus();
      setSystemStatus(data);
    } catch (err) {
      console.error('Failed to load status:', err);
    }
  };

  useEffect(() => {
    let active = true;
    const syncStatus = async () => {
      try {
        const data = await fetchSystemStatus();
        if (active) setSystemStatus(data);
      } catch (err) {
        console.error('Failed to load status:', err);
      }
    };

    syncStatus();
    const interval = setInterval(syncStatus, 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const parsedEmails = useMemo(() => extractCleanEmails(recipientsInput), [recipientsInput]);

  useEffect(() => {
    if (parsedEmails.length === 0) return;

    const timer = setTimeout(async () => {
      try {
        const data = await checkDuplicateEmails(parsedEmails);
        setDuplicateCheck({
          newEmails: data.newEmails || [],
          existingEmails: data.existingEmails || []
        });
      } catch (err) {
        console.error('Duplicate check error:', err);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [parsedEmails]);

  const effectiveDuplicateCheck =
    parsedEmails.length === 0 ? { newEmails: [], existingEmails: [] } : duplicateCheck;

  const loadHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const data = await fetchOutreachHistory();
      setHistory(data.history || []);
    } catch (err) {
      console.error('Failed to load history:', err);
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
      await deleteHistoryEntry(id);
      setHistory((prev) => prev.filter((item) => item._id !== id));
      loadStatus();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (parsedEmails.length === 0 || !subject.trim() || !body.trim()) return;

    setIsSending(true);
    setSendResult(null);

    try {
      const data = await sendBulkEmails({
        recipients: parsedEmails,
        subject,
        body
      });

      setSendResult({
        success: true,
        sent: data.sent || [],
        skippedDuplicates: data.skippedDuplicates || [],
        failed: data.failed || [],
        resumeAttached: data.resumeAttached
      });

      setRecipientsInput('');
      loadStatus();
      if (showHistory) loadHistory();
    } catch (err) {
      setSendResult({ success: false, error: err.message });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1D1D1F] flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-2xl flex flex-col gap-4">
        <Header systemStatus={systemStatus} />

        <div className="grid grid-cols-2 bg-[#F5F5F7] border border-[#E5E5EA] rounded-xl p-1 text-xs">
          <button
            type="button"
            onClick={() => setActiveChannel('email')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg transition-all cursor-pointer ${
              activeChannel === 'email'
                ? 'bg-white text-[#007AFF] font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                : 'text-[#6E6E73] hover:text-[#1D1D1F] font-medium'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Email Outreach
          </button>
          <button
            type="button"
            onClick={() => setActiveChannel('whatsapp')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg transition-all cursor-pointer ${
              activeChannel === 'whatsapp'
                ? 'bg-white text-[#007AFF] font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                : 'text-[#6E6E73] hover:text-[#1D1D1F] font-medium'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp Outreach
          </button>
        </div>

        {activeChannel === 'whatsapp' ? (
          <WhatsAppSection
            totalWhatsAppCount={systemStatus?.totalWhatsAppCount}
            onStatusRefresh={loadStatus}
          />
        ) : (
          <>
            {systemStatus && !systemStatus.emailConfigured && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">EMAIL and PASSKEY not configured in .env</p>
              <p className="text-amber-800 mt-0.5">
                Add your Gmail address and Google App Password inside{' '}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-[11px]">server/.env</code> or{' '}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-[11px]">.env</code> to enable live email delivery.
              </p>
            </div>
          </div>
        )}

        <ResumeBanner resume={systemStatus?.resume} onRefresh={loadStatus} />
        <SendResultBanner sendResult={sendResult} />

        <form onSubmit={handleSend} className="flex flex-col gap-4">
          <RecipientsInput
            value={recipientsInput}
            onChange={setRecipientsInput}
            parsedEmails={parsedEmails}
            duplicateCheck={effectiveDuplicateCheck}
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="subject" className="text-xs font-medium text-[#1D1D1F]">
              Subject
            </label>
            <input
              id="subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={DEFAULT_SUBJECT}
              className="w-full bg-white border border-[#D2D2D7] rounded-xl px-3.5 py-2 text-xs text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="content" className="text-xs font-medium text-[#1D1D1F]">
                Content (Email Body)
              </label>
              <div className="flex items-center bg-[#F5F5F7] border border-[#E5E5EA] rounded-lg p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] transition-all cursor-pointer ${
                    viewMode === 'preview'
                      ? 'bg-white text-[#007AFF] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Live Preview
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('edit')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] transition-all cursor-pointer ${
                    viewMode === 'edit'
                      ? 'bg-white text-[#007AFF] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  Edit HTML
                </button>
              </div>
            </div>

            {viewMode === 'edit' ? (
              <textarea
                id="content"
                rows={18}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your email body with HTML tags..."
                className="w-full min-h-[440px] bg-white border border-[#D2D2D7] rounded-xl p-4 text-xs font-mono text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15 transition-all resize-y leading-relaxed shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              />
            ) : (
              <div className="w-full min-h-[440px] bg-white text-[#1D1D1F] border border-[#D2D2D7] rounded-xl p-5 text-xs font-sans leading-relaxed shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-y-auto">
                <div
                  className="[&_a]:text-[#007AFF] [&_a]:underline [&_p]:mb-2.5 [&_p:last-child]:mb-0 [&_ul]:mb-2.5"
                  dangerouslySetInnerHTML={{ __html: body }}
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSending || parsedEmails.length === 0 || !subject.trim() || !body.trim()}
            className="w-full bg-[#007AFF] hover:bg-[#0066D6] disabled:bg-[#E5E5EA] disabled:text-[#86868B] disabled:cursor-not-allowed text-white font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.99] text-xs cursor-pointer"
          >
            {isSending ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Dispatching Emails...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                {parsedEmails.length > 0
                  ? `Send to ${effectiveDuplicateCheck.newEmails.length} Recruiter${effectiveDuplicateCheck.newEmails.length === 1 ? '' : 's'}`
                  : 'Send Emails'}
              </>
            )}
          </button>
        </form>

        <HistoryPanel
          totalSentCount={systemStatus?.totalSentCount}
          showHistory={showHistory}
          isLoadingHistory={isLoadingHistory}
          history={history}
          onToggle={handleToggleHistory}
          onDeleteItem={handleDeleteHistoryItem}
        />
          </>
        )}
      </div>
    </div>
  );
}
