import { AlertCircle, FileText, RefreshCw } from 'lucide-react';

export default function ResumeBanner({ resume, onRefresh }) {
  return (
    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-[#E5E5EA] text-xs">
      <div className="flex items-center gap-2.5 text-[#1D1D1F]">
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
            resume ? 'bg-[#007AFF]/10 text-[#007AFF]' : 'bg-amber-50 text-amber-600'
          }`}
        >
          {resume ? <FileText className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
        </div>
        {resume ? (
          <span>
            <span className="text-[#6E6E73]">Resume attached:</span>{' '}
            <strong className="text-[#1D1D1F] font-medium font-mono">{resume.filename}</strong>{' '}
            <span className="text-[#6E6E73]">({resume.sizeFormatted})</span>
          </span>
        ) : (
          <span className="text-amber-700">
            No resume detected in{' '}
            <code className="bg-amber-100/80 px-1.5 py-0.5 rounded text-amber-900 font-mono text-[11px]">
              server/resume/
            </code>{' '}
            folder.
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={onRefresh}
        className="p-1.5 text-[#6E6E73] hover:text-[#1D1D1F] rounded-lg hover:bg-white border border-transparent hover:border-[#E5E5EA] transition-all cursor-pointer"
        title="Refresh status"
      >
        <RefreshCw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
