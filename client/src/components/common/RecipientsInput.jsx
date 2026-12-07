import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Users } from 'lucide-react';
import { extractCleanEmails } from '../../utils/emailParser';

export default function RecipientsInput({
  value,
  onChange,
  parsedEmails,
  duplicateCheck
}) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const appendEmailsSafely = (rawText) => {
    if (!rawText) return false;
    const newEmails = extractCleanEmails(rawText);
    if (newEmails.length === 0) return false;

    const existing = extractCleanEmails(value);
    const combined = Array.from(new Set([...existing, ...newEmails]));
    onChange(combined.join(', ') + (combined.length > 0 ? ', ' : ''));
    return true;
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedText = e.clipboardData?.getData('text') || '';
    if (!pastedText) return;

    const appended = appendEmailsSafely(pastedText);
    if (!appended) {
      const target = e.target;
      const start = target.selectionStart || 0;
      const end = target.selectionEnd || 0;
      const nextVal = value.substring(0, start) + pastedText + value.substring(end);
      onChange(nextVal);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    const droppedText =
      e.dataTransfer.getData('text/plain') ||
      e.dataTransfer.getData('text/uri-list') ||
      e.dataTransfer.getData('text/html') ||
      e.dataTransfer.getData('text') ||
      '';

    if (droppedText) {
      appendEmailsSafely(droppedText);
    }
  };

  const handleFormat = () => {
    const cleaned = extractCleanEmails(value);
    if (cleaned.length > 0) {
      onChange(cleaned.join(', ') + ', ');
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <label htmlFor="recipients" className="font-medium text-[#1D1D1F] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#007AFF]" />
            Send To (Bulk Emails)
          </label>
          {value.trim() && (
            <button
              type="button"
              onClick={handleFormat}
              className="text-[11px] text-[#007AFF] hover:text-[#0066D6] hover:underline font-medium cursor-pointer"
              title="Clean extracted emails and format with commas"
            >
              Format &amp; Clean
            </button>
          )}
        </div>
        <div className="flex items-center gap-2.5 text-[11px] font-medium">
          {parsedEmails.length > 0 && (
            <>
              <span className="text-[#6E6E73]">Parsed: {parsedEmails.length}</span>
              {duplicateCheck.newEmails.length > 0 && (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  {duplicateCheck.newEmails.length} new
                </span>
              )}
              {duplicateCheck.existingEmails.length > 0 && (
                <span
                  className="inline-flex items-center gap-1 text-amber-700"
                  title="Will be automatically skipped"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                  {duplicateCheck.existingEmails.length} duplicate (skipped)
                </span>
              )}
            </>
          )}
        </div>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative"
      >
        <textarea
          id="recipients"
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onPaste={handlePaste}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onBlur={handleFormat}
          placeholder="Paste or drag & drop emails from another tab – auto-cleaned, appended to the end, and padded with commas:&#10;recruiter1@company.com, hiring@tech.io, "
          className={`w-full bg-white border rounded-xl p-3 text-xs font-mono text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none transition-all resize-y shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
            isDraggingOver
              ? 'border-[#007AFF] ring-2 ring-[#007AFF]/20 bg-[#007AFF]/[0.03]'
              : 'border-[#D2D2D7] focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15'
          }`}
        />
        {isDraggingOver && (
          <div className="absolute inset-0 bg-white/90 border-2 border-dashed border-[#007AFF] rounded-xl flex items-center justify-center text-xs font-medium text-[#007AFF] pointer-events-none backdrop-blur-[2px]">
            Drop emails here (appends safely to the end with commas)
          </div>
        )}
      </div>

      {duplicateCheck.existingEmails.length > 0 && (
        <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>
            Note: <strong>{duplicateCheck.existingEmails.length}</strong> of these emails were already contacted and will be skipped.
          </span>
        </div>
      )}
    </div>
  );
}
