import { AlertCircle, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

export default function SendResultBanner({ sendResult }) {
  if (!sendResult) return null;

  return (
    <div
      className={`p-3.5 rounded-xl border text-xs flex flex-col gap-2 ${
        sendResult.success
          ? 'bg-emerald-50/70 border-emerald-200 text-[#1D1D1F]'
          : 'bg-red-50 border-red-200 text-red-900'
      }`}
    >
      {sendResult.success ? (
        <>
          <div className="flex items-center gap-2 font-semibold text-emerald-700 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            Dispatch Completed
          </div>
          <div className="text-xs space-y-1.5 text-[#1D1D1F]">
            {sendResult.sent.length > 0 && (
              <p className="flex items-center gap-1.5 text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  Successfully sent to <strong>{sendResult.sent.length}</strong> recruiter(s)
                  {sendResult.resumeAttached && ` with ${sendResult.resumeAttached} attached`}.
                </span>
              </p>
            )}
            {sendResult.skippedDuplicates.length > 0 && (
              <p className="flex items-start gap-1.5 text-amber-800">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Skipped <strong>{sendResult.skippedDuplicates.length}</strong> duplicate(s) (already in MongoDB):{' '}
                  <span className="font-mono text-[11px] text-[#6E6E73]">
                    {sendResult.skippedDuplicates.join(', ')}
                  </span>
                </span>
              </p>
            )}
            {sendResult.failed.length > 0 && (
              <p className="flex items-start gap-1.5 text-red-700">
                <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                <span>
                  Failed for {sendResult.failed.length} email(s):{' '}
                  {sendResult.failed.map((f) => `${f.email} (${f.error})`).join(', ')}
                </span>
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="flex items-start gap-2 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold">Dispatch failed:</strong> {sendResult.error}
          </div>
        </div>
      )}
    </div>
  );
}
