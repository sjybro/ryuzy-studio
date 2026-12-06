import React from 'react';
import { useProduction } from '../context/ProductionContext';
import { History, X, Clock, Sparkles, User, CheckCircle2 } from 'lucide-react';

export const AuditHistoryModal: React.FC = () => {
  const { isAuditModalOpen, setIsAuditModalOpen, auditLogs, currentEpisode } = useProduction();

  if (!isAuditModalOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl max-w-2xl w-full p-6 shadow-2xl animate-in zoom-in-95 relative max-h-[85vh] flex flex-col">
        <button
          onClick={() => setIsAuditModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4 border-b border-[#2D333D] pb-3 shrink-0">
          <div className="w-9 h-9 rounded bg-[#3131c0]/20 border border-[#3131c0] flex items-center justify-center text-[#c0c1ff]">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-headline-md text-[18px] text-[#e9feff] font-bold">
              Production Audit Trail & Activity Log
            </h3>
            <p className="font-body-sm text-[12px] text-[#849495]">
              Real-time changelog and event records for {currentEpisode}.
            </p>
          </div>
        </div>

        {/* Audit Log Stream */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 divide-y divide-[#2D333D]/40">
          {auditLogs.map(log => (
            <div key={log.id} className="pt-3 first:pt-0 flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-[#262A33] border border-[#2D333D] flex items-center justify-center shrink-0 mt-0.5 text-[#00dce5]">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-data-mono text-[12px] font-bold text-[#e9feff] bg-[#262A33] px-1.5 py-0.2 rounded border border-[#2D333D]">
                      {log.target}
                    </span>
                    <span className="font-body-sm text-[13px] text-[#00dce5] font-medium">{log.action}</span>
                  </div>
                  <span className="font-data-mono text-[10px] text-[#849495] shrink-0">{log.timeAgo}</span>
                </div>
                <p className="font-body-sm text-[12px] text-[#b9caca] mt-1">
                  {log.detail}
                </p>
                <div className="font-data-mono text-[10px] text-[#849495] mt-1 flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span>By: <strong className="text-[#e2e2e8]">{log.user}</strong></span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#2D333D] flex justify-end shrink-0">
          <button
            onClick={() => setIsAuditModalOpen(false)}
            className="px-4 py-1.5 rounded bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] font-body-sm text-[13px]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
