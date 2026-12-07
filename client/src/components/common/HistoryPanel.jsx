import { ChevronDown, ChevronUp, History, RefreshCw, Trash2 } from 'lucide-react';

export default function HistoryPanel({
  totalSentCount,
  showHistory,
  isLoadingHistory,
  history,
  onToggle,
  onDeleteItem
}) {
  return (
    <div className="pt-3 border-t border-[#E5E5EA]">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between text-xs text-[#6E6E73] hover:text-[#1D1D1F] py-1.5 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2 font-medium">
          <History className="w-3.5 h-3.5 text-[#007AFF]" />
          Contacted History ({totalSentCount ?? 0} saved in MongoDB)
        </span>
        {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {showHistory && (
        <div className="mt-2 bg-[#F5F5F7] border border-[#E5E5EA] rounded-xl p-3 max-h-72 overflow-y-auto space-y-2">
          {isLoadingHistory ? (
            <div className="text-center py-5 text-xs text-[#6E6E73] flex items-center justify-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#007AFF]" /> Loading MongoDB history...
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-5 text-xs text-[#6E6E73]">
              No sent emails recorded in MongoDB yet.
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-white border border-[#E5E5EA] hover:border-[#D2D2D7] transition-colors"
              >
                <div className="flex flex-col truncate pr-2">
                  <span className="font-mono font-medium text-[#1D1D1F]">{item.email}</span>
                  <span className="text-[11px] text-[#6E6E73] truncate mt-0.5">
                    {item.subject} • {new Date(item.sentAt).toLocaleDateString()} at{' '}
                    {new Date(item.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                      item.status === 'sent'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {item.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item._id)}
                    className="text-[#86868B] hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                    title="Delete from MongoDB (allows re-sending)"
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
  );
}
