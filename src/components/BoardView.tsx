import React from 'react';
import { useProduction } from '../context/ProductionContext';
import { CutStatus, ProductionCut } from '../types';
import { Film, Clock, Plus } from 'lucide-react';

function getColumn(cut: ProductionCut): CutStatus {
  if (cut.workflowStatus) return cut.workflowStatus;
  const stages = Object.values(cut.stages);
  if (cut.approvalStatus === 'Approved') return 'Done';
  if (cut.approvalStatus === 'Revision' || stages.includes('Revision')) return 'Revision';
  if (cut.approvalStatus === 'Pending' || stages.includes('Approval')) return 'Approval';
  if (stages.includes('Hold')) return 'Hold';
  if (stages.includes('WIP')) return 'WIP';
  if (stages.includes('Waiting')) return 'Waiting';
  return 'Ready';
}

export const BoardView: React.FC = () => {
  const { filteredCuts, moveCut, setSelectedCutForDetail, setIsAddCutModalOpen,
    setSelectedApprovalCutId, setActiveTab } = useProduction();
  const [draggedCutId, setDraggedCutId] = React.useState<string | null>(null);

  const columns: { status: CutStatus; label: string; color: string; bg: string }[] = [
    { status: 'Ready', label: 'Backlog & Ready', color: '#849495', bg: 'bg-[#849495]/10' },
    { status: 'WIP', label: 'In Progress (WIP)', color: '#F59E0B', bg: 'bg-[#F59E0B]/10' },
    { status: 'Waiting', label: 'Waiting / Queued', color: '#A855F7', bg: 'bg-[#A855F7]/10' },
    { status: 'Hold', label: 'On Hold', color: '#94A3B8', bg: 'bg-slate-400/10' },
    { status: 'Revision', label: 'Revision Required', color: '#EF4444', bg: 'bg-[#EF4444]/10' },
    { status: 'Approval', label: 'Approval Queue', color: '#3B82F6', bg: 'bg-[#3B82F6]/10' },
    { status: 'Done', label: 'Approved & Done', color: '#10B981', bg: 'bg-[#10B981]/10' },
  ];

  return (
    <div id="board-view-container" className="h-[calc(100vh-120px)] flex flex-col space-y-4">
      {/* Board Header info */}
      <div className="flex items-center justify-between px-2">
        <div className="font-data-mono text-[12px] text-[#b9caca]">
          Production Pipeline Kanban: <span className="text-[#00dce5]">{filteredCuts.length} Cuts active</span>
        </div>
        <button
          onClick={() => setIsAddCutModalOpen(true)}
          className="px-3 py-1 bg-[#262A33] hover:bg-[#00dce5]/20 text-[#00dce5] border border-[#2D333D] rounded font-data-mono text-[11px] flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Cut Card</span>
        </button>
      </div>

      {/* Kanban Columns Horizontal Scroll Container */}
      <div className="flex-1 flex gap-4 overflow-x-auto pb-4 items-start">
        {columns.map(col => {
          const cutsInCol = filteredCuts.filter(cut => getColumn(cut) === col.status);
          return (
            <div
              key={col.status}
              onDragOver={event => {
                if (draggedCutId) event.preventDefault();
              }}
              onDrop={event => {
                event.preventDefault();
                const cut = filteredCuts.find(item => item.id === draggedCutId);
                if (cut && getColumn(cut) !== col.status) moveCut(cut.id, col.status);
                setDraggedCutId(null);
              }}
              className="w-72 sm:w-80 shrink-0 bg-[#1A1D23] border border-[#2D333D] rounded-xl flex flex-col max-h-full overflow-hidden shadow-sm"
            >
              {/* Column Header */}
              <div className="p-3 border-b border-[#2D333D] flex items-center justify-between bg-[#111317]/80">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: col.color }}></span>
                  <span className="font-label-caps text-[11px] text-[#e9feff] font-bold tracking-wider">
                    {col.label}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-data-mono bg-[#262A33] text-[#b9caca] border border-[#2D333D]">
                  {cutsInCol.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="p-3 space-y-3 overflow-y-auto flex-1 max-h-[calc(100vh-230px)]">
                {cutsInCol.map(cut => (
                  <div
                    key={cut.id}
                    draggable
                    onDragStart={event => {
                      event.dataTransfer.setData('text/plain', cut.code);
                      event.dataTransfer.effectAllowed = 'move';
                      setDraggedCutId(cut.id);
                    }}
                    onDragEnd={() => setDraggedCutId(null)}
                    className="p-3 rounded-lg bg-[#262A33] border border-[#2D333D] hover:border-[#00dce5]/60 transition-all cursor-pointer group shadow-sm hover:translate-y-[-1px]"
                  >
                    {/* Top Row: Cut ID + Grade Badge */}
                    <div className="flex items-center justify-between mb-2">
                      <button onClick={() => setSelectedCutForDetail(cut)} className="font-data-mono text-[13px] font-bold text-[#00dce5] hover:underline flex items-center gap-1.5">
                        <Film className="w-3.5 h-3.5 text-[#849495]" />
                        {cut.code}
                      </button>
                      <span className={`px-1.5 py-0.2 rounded font-data-mono text-[10px] font-bold border ${
                        cut.grade === 'S' ? 'bg-[#EF4444]/20 border-[#EF4444]/40 text-[#EF4444]' :
                        cut.grade === 'A' ? 'bg-[#F59E0B]/20 border-[#F59E0B]/40 text-[#F59E0B]' :
                        'bg-[#00dce5]/20 border-[#00dce5]/40 text-[#00dce5]'
                      }`}>
                        Grade {cut.grade}
                      </span>
                    </div>

                    {/* Sequence & Scene Info */}
                    <div className="font-body-sm text-[12px] text-[#e2e2e8] mb-1 font-medium">
                      {cut.sceneCode} • {cut.character || 'Main Cast'}
                    </div>
                    <div className="font-data-mono text-[10px] text-[#849495] truncate mb-3">
                      {cut.sequenceName}
                    </div>

                    {/* Footer Row: Duration + Assignee + Stage indicator */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#2D333D]/60 font-data-mono text-[11px]">
                      <span className="text-[#b9caca] flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#849495]" />
                        {cut.durationSec}s ({cut.durationFrames}f)
                      </span>

                      <div className="flex items-center gap-1.5">
                        {cut.animatorName !== 'Unassigned' ? (
                          <div className="w-5 h-5 rounded-full bg-[#3131c0] text-[#e1e0ff] text-[8px] font-bold flex items-center justify-center border border-[#c0c1ff]/30" title={cut.animatorName}>
                            {cut.animatorInitials}
                          </div>
                        ) : (
                          <span className="text-[10px] text-[#849495] italic">Unassigned</span>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <select aria-label={`Move ${cut.code}`} value={col.status}
                        className="max-w-full rounded border border-slate-600 bg-[#1A1D23] p-1"
                        onChange={event => moveCut(cut.id, event.target.value as CutStatus)}>
                        {columns.map(column => <option key={column.status} value={column.status}>{column.label}</option>)}
                      </select>
                      <button className="text-[#00dce5] hover:underline" onClick={() => {
                        setSelectedApprovalCutId(cut.id);
                        setActiveTab('Video Approval');
                      }}>Review video</button>
                    </div>
                  </div>
                ))}

                {cutsInCol.length === 0 && (
                  <div className="py-8 text-center font-data-mono text-[11px] text-[#849495] border border-dashed border-[#2D333D] rounded-lg">
                    No cuts in this column
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
