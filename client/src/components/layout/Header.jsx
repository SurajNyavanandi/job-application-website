import { Database, Mail } from 'lucide-react';

export default function Header({ systemStatus }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E5EA]">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#007AFF]/10 border border-[#007AFF]/15 flex items-center justify-center shrink-0">
          <Mail className="w-4 h-4 text-[#007AFF]" />
        </div>
        <div>
          <h1 className="text-base font-semibold tracking-tight text-[#1D1D1F]">
            Recruiter Outreach
          </h1>
          <p className="text-xs text-[#6E6E73]">
            Bulk email dispatcher with resume attachment &amp; MongoDB deduplication
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-medium">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
            systemStatus?.mongoConnected
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
          title={systemStatus?.mongoUri || 'MongoDB'}
        >
          <Database
            className={`w-3.5 h-3.5 ${
              systemStatus?.mongoConnected ? 'text-emerald-600' : 'text-red-600'
            }`}
          />
          {systemStatus?.mongoConnected ? 'MongoDB Connected' : 'MongoDB Offline'}
        </span>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
            systemStatus?.emailConfigured
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-amber-50 border-amber-200 text-amber-700'
          }`}
        >
          <Mail
            className={`w-3.5 h-3.5 ${
              systemStatus?.emailConfigured ? 'text-emerald-600' : 'text-amber-600'
            }`}
          />
          {systemStatus?.emailConfigured ? systemStatus.senderEmail || 'Email Ready' : '.env Needed'}
        </span>
      </div>
    </header>
  );
}
