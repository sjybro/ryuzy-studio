import React, { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { ProductionCut, CutStatus, CutGrade } from '../types';
import { 
  ChevronDown, 
  ChevronRight, 
  MoreHorizontal, 
  AlertCircle, 
  Check, 
  Plus, 
  Trash2, 
  UserPlus, 
  ExternalLink,
  Layers,
  Sparkles,
  Zap
} from 'lucide-react';

export const ProductionTableView: React.FC = () => {
  const { 
    filteredCuts, 
    selectedCutIds, 
    toggleSelectCut, 
    selectAllCuts, 
    updateCutStatus,
    bulkUpdateStatus,
    bulkAssignArtist,
    deleteCut,
    setSelectedCutForDetail,
    artists,
    setIsAddCutModalOpen,
    recentlyUpdatedCutIds,
    getUnitLabel,
    getGroupLabel
  } = useProduction();

  const [sortBy, setSortBy] = useState<string>('cut_asc');
  const [collapsedSeqs, setCollapsedSeqs] = useState<Record<string, boolean>>({});
  const [activeStatusMenu, setActiveStatusMenu] = useState<{
    cutId: string;
    stageKey: keyof ProductionCut['stages'];
    x: number;
    y: number;
  } | null>(null);

  // Group cuts by Sequence / Group
  const groupedCuts = filteredCuts.reduce<Record<string, ProductionCut[]>>((acc, cut) => {
    const seq = cut.sequenceName || 'SEQUENCE 01 - INTRODUCTION';
    if (!acc[seq]) acc[seq] = [];
    acc[seq].push(cut);
    return acc;
  }, {});

  const toggleSequenceCollapse = (seqName: string) => {
    setCollapsedSeqs(prev => ({ ...prev, [seqName]: !prev[seqName] }));
  };

  const statusOptions: CutStatus[] = ['Done', 'WIP', 'Revision', 'Waiting', 'Approval', 'Hold'];

  const getStatusChipClass = (status: CutStatus) => {
    switch (status) {
      case 'Done':
      case 'Done SPV':
      case 'Done Transit':
        return 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30';
      case 'WIP':
        return 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30';
      case 'Revision':
        return 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30';
      case 'Waiting':
        return 'bg-[#A855F7]/20 text-[#A855F7] border border-[#A855F7]/30';
      case 'Approval':
        return 'bg-[#3B82F6]/20 text-[#3B82F6] border border-[#3B82F6]/30';
      default:
        return 'bg-[#282a2e] text-[#849495] border border-[#2D333D]';
    }
  };

  const getGradeColor = (grade: CutGrade) => {
    switch (grade) {
      case 'S': return 'text-[#EF4444] font-bold';
      case 'A':
      case 'A1':
      case 'A2': return 'text-[#F59E0B] font-bold';
      case 'B': return 'text-[#00dce5] font-semibold';
      case 'C': return 'text-[#b9caca]';
      case 'BG': return 'text-[#A855F7] font-semibold';
      default: return 'text-[#b9caca]';
    }
  };

  // Calculate totals
  const totalDurationSec = filteredCuts.reduce((acc, c) => acc + c.durationSec, 0);
  const hours = Math.floor(totalDurationSec / 3600);
  const minutes = Math.floor((totalDurationSec % 3600) / 60);
  const seconds = Math.floor(totalDurationSec % 60);
  const formattedDuration = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const doneCount = filteredCuts.filter(c => c.stages.compositing === 'Done' || c.approvalStatus === 'Approved').length;
  const wipCount = filteredCuts.filter(c => Object.values(c.stages).includes('WIP')).length;
  const revisionCount = filteredCuts.filter(c => Object.values(c.stages).includes('Revision') || c.approvalStatus === 'Revision').length;

  const isAllSelected = filteredCuts.length > 0 && selectedCutIds.length === filteredCuts.length;

  return (
    <div id="production-table-container" className="flex flex-col h-[calc(100vh-120px)] bg-[#0F1115] border border-[#2D333D] rounded overflow-hidden relative">
      {/* Secondary Toolbar */}
      <div className="flex-none p-3 px-4 border-b border-[#2D333D] bg-[#1A1D23] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="font-data-mono text-[12px] text-[#b9caca]">
            Showing: <span className="text-[#00dce5] font-semibold">All {getGroupLabel(true)}</span> ({filteredCuts.length} {getUnitLabel(true)})
          </div>

          {/* Bulk Action Controls */}
          {selectedCutIds.length > 0 && (
            <div className="flex items-center gap-2 pl-3 border-l border-[#2D333D] animate-in fade-in">
              <span className="font-data-mono text-[11px] text-[#e9feff] bg-[#3131c0] px-2 py-0.5 rounded">
                {selectedCutIds.length} Selected
              </span>

              {/* Set Status Dropdown */}
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    bulkUpdateStatus('keyAnim', e.target.value as CutStatus);
                    e.target.value = '';
                  }
                }}
                defaultValue=""
                className="bg-[#262A33] border border-[#2D333D] text-[11px] font-data-mono text-[#e2e2e8] rounded px-2 py-1 focus:outline-none focus:border-[#00dce5]"
              >
                <option value="" disabled>Set Key Anim...</option>
                {statusOptions.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>

              {/* Bulk Assign Artist */}
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    bulkAssignArtist(e.target.value);
                    e.target.value = '';
                  }
                }}
                defaultValue=""
                className="bg-[#262A33] border border-[#2D333D] text-[11px] font-data-mono text-[#e2e2e8] rounded px-2 py-1 focus:outline-none focus:border-[#00dce5]"
              >
                <option value="" disabled>Assign Artist...</option>
                {artists.map(art => (
                  <option key={art.id} value={art.id}>{art.name} ({art.initials})</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Sort & Quick Add */}
        <div className="flex items-center gap-3 font-data-mono text-[12px]">
          <div className="flex items-center gap-1.5">
            <span className="text-[#849495] text-[11px]">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#262A33] border border-[#2D333D] text-[#e2e2e8] rounded py-1 pl-2 pr-6 focus:border-[#00dce5] cursor-pointer text-[11px]"
            >
              <option value="cut_asc">{getUnitLabel()} ID (Asc)</option>
              <option value="status_prio">Status (Priority)</option>
              <option value="dur_desc">Duration (Desc)</option>
              <option value="grade_desc">Grade (S → C)</option>
            </select>
          </div>

          <button
            onClick={() => setIsAddCutModalOpen(true)}
            className="px-2.5 py-1 bg-[#262A33] hover:bg-[#00dce5]/20 text-[#00dce5] border border-[#2D333D] rounded font-data-mono text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Add Row</span>
          </button>
        </div>
      </div>

      {/* Production Grid Table */}
      <div className="flex-1 overflow-auto bg-[#0F1115] relative">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          {/* Table Header (Sticky top) */}
          <thead className="sticky top-0 bg-[#1A1D23] z-20 shadow-sm border-b border-[#2D333D]">
            <tr className="font-data-mono text-[12px] text-[#849495] h-[36px]">
              {/* Checkbox column */}
              <th className="px-2 py-2 font-medium w-9 text-center sticky left-0 bg-[#1A1D23] z-30 border-r border-[#2D333D]">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={(e) => selectAllCuts(e.target.checked)}
                  className="bg-[#262A33] border-[#2D333D] rounded text-[#00dce5] focus:ring-[#00dce5] cursor-pointer w-3.5 h-3.5"
                />
              </th>
              {/* Cut ID sticky column */}
              <th className="px-3 py-2 font-medium sticky left-9 bg-[#1A1D23] z-30 border-r border-[#2D333D] w-32">
                {getUnitLabel()} ID
              </th>
              <th className="px-3 py-2 font-medium w-16">{getGroupLabel()}</th>
              <th className="px-3 py-2 font-medium w-16">Scene</th>
              <th className="px-3 py-2 font-medium w-20 text-right pr-4">Dur (s)</th>
              <th className="px-3 py-2 font-medium w-14 text-center">Gr</th>
              <th className="px-3 py-2 font-medium w-36 border-l border-[#2D333D] pl-4">Animator</th>
              <th className="px-3 py-2 font-medium w-28">Key Anim</th>
              <th className="px-3 py-2 font-medium w-28">In-Between</th>
              <th className="px-3 py-2 font-medium w-28">Clean-up</th>
              <th className="px-3 py-2 font-medium w-28">Color</th>
              <th className="px-3 py-2 font-medium w-28 border-l border-[#2D333D] pl-4">Approval</th>
              <th className="px-3 py-2 font-medium w-16 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="font-data-mono text-[12px] text-[#e2e2e8]">
            {(Object.entries(groupedCuts) as [string, ProductionCut[]][]).map(([seqName, cutsInSeq]) => {
              const isCollapsed = collapsedSeqs[seqName];
              return (
                <React.Fragment key={seqName}>
                  {/* Sequence Group Header */}
                  <tr className="bg-[#282a2e]/70 border-b border-[#2D333D] select-none">
                    <td colSpan={13} className="px-3 py-1.5 font-label-caps text-[10px] text-[#00dce5]">
                      <button
                        onClick={() => toggleSequenceCollapse(seqName)}
                        className="flex items-center gap-2 hover:text-[#63f7ff] transition-colors cursor-pointer"
                      >
                        {isCollapsed ? (
                          <ChevronRight className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                        <span className="font-bold tracking-wider">{seqName}</span>
                        <span className="text-[#849495] font-normal">({cutsInSeq.length} {getUnitLabel(true).toLowerCase()})</span>
                      </button>
                    </td>
                  </tr>

                  {/* Cut Rows */}
                  {!isCollapsed && cutsInSeq.map((cut) => {
                    const isSelected = selectedCutIds.includes(cut.id);
                    const isRecentlyUpdated = Boolean(recentlyUpdatedCutIds[cut.id] || recentlyUpdatedCutIds[cut.code]);
                    
                    return (
                      <tr
                        key={cut.id}
                        className={`border-b border-[#2D333D] hover:bg-[#262A33] transition-all duration-300 h-[32px] group ${
                          isRecentlyUpdated ? 'bg-[#10B981]/15 shadow-[inset_3px_0_0_#10B981]' : 
                          isSelected ? 'bg-[#262A33] shadow-[inset_2px_0_0_#00dce5]' : ''
                        }`}
                      >
                        {/* Checkbox Cell */}
                        <td className={`px-2 text-center sticky left-0 group-hover:bg-[#262A33] border-r border-[#2D333D] z-10 table-cell-hover ${
                          isRecentlyUpdated ? 'bg-[#132822]' : 'bg-[#0F1115]'
                        }`}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectCut(cut.id)}
                            className="bg-[#111317] border-[#2D333D] rounded text-[#00dce5] focus:ring-[#00dce5] cursor-pointer w-3.5 h-3.5"
                          />
                        </td>

                        {/* Cut ID Cell */}
                        <td 
                          onClick={() => setSelectedCutForDetail(cut)}
                          className={`px-3 font-bold text-[#00dce5] sticky left-9 group-hover:bg-[#262A33] border-r border-[#2D333D] z-10 table-cell-hover cursor-pointer flex items-center justify-between gap-1.5 ${
                            isRecentlyUpdated ? 'bg-[#132822]' : 'bg-[#0F1115]'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            {cut.code}
                            {isRecentlyUpdated && (
                              <span className="inline-flex items-center gap-0.5 px-1 py-0.2 bg-[#10B981] text-[#001f24] rounded text-[8px] font-bold animate-pulse">
                                <Zap className="w-2 h-2" />
                                LIVE
                              </span>
                            )}
                          </span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 text-[#849495]" />
                        </td>

                        {/* Sequence */}
                        <td className="px-3 text-[#849495] table-cell-hover">
                          {cut.sequenceId.replace('SEQ_', 'S')}
                        </td>

                        {/* Scene */}
                        <td className="px-3 text-[#849495] table-cell-hover">
                          {cut.sceneCode}
                        </td>

                        {/* Duration */}
                        <td className="px-3 text-right pr-4 text-[#b9caca] table-cell-hover">
                          {cut.durationSec.toFixed(1)}
                        </td>

                        {/* Grade */}
                        <td className={`px-3 text-center table-cell-hover ${getGradeColor(cut.grade)}`}>
                          {cut.grade}
                        </td>

                        {/* Animator */}
                        <td className="px-3 border-l border-[#2D333D] pl-3 table-cell-hover flex items-center gap-2 h-[32px]">
                          {cut.animatorName === 'Unassigned' ? (
                            <>
                              <div className="w-4 h-4 rounded-full bg-[#333539] text-[#849495] flex items-center justify-center text-[8px] font-bold">?</div>
                              <span className="text-[#849495] italic">Unassigned</span>
                            </>
                          ) : (
                            <>
                              <div className="w-4 h-4 rounded-full bg-[#3131c0] text-[#e1e0ff] flex items-center justify-center text-[8px] font-bold">
                                {cut.animatorInitials}
                              </div>
                              <span className="truncate max-w-[100px]">{cut.animatorName}</span>
                            </>
                          )}
                        </td>

                        {/* Key Animation Chip */}
                        <td 
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setActiveStatusMenu({ cutId: cut.id, stageKey: 'keyAnim', x: rect.left, y: rect.bottom });
                          }}
                          className="px-3 table-cell-hover cursor-pointer"
                        >
                          <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full font-label-caps text-[9px] font-bold ${getStatusChipClass(cut.stages.keyAnim)}`}>
                            {cut.stages.keyAnim}
                          </span>
                        </td>

                        {/* In-Between Chip */}
                        <td 
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setActiveStatusMenu({ cutId: cut.id, stageKey: 'inBetween', x: rect.left, y: rect.bottom });
                          }}
                          className="px-3 table-cell-hover cursor-pointer"
                        >
                          <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full font-label-caps text-[9px] font-bold ${getStatusChipClass(cut.stages.inBetween)}`}>
                            {cut.stages.inBetween}
                          </span>
                        </td>

                        {/* Clean-up Chip */}
                        <td 
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setActiveStatusMenu({ cutId: cut.id, stageKey: 'cleanup', x: rect.left, y: rect.bottom });
                          }}
                          className="px-3 table-cell-hover cursor-pointer"
                        >
                          <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full font-label-caps text-[9px] font-bold ${getStatusChipClass(cut.stages.cleanup)}`}>
                            {cut.stages.cleanup}
                          </span>
                        </td>

                        {/* Color Chip */}
                        <td 
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setActiveStatusMenu({ cutId: cut.id, stageKey: 'color', x: rect.left, y: rect.bottom });
                          }}
                          className="px-3 table-cell-hover cursor-pointer"
                        >
                          <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full font-label-caps text-[9px] font-bold ${getStatusChipClass(cut.stages.color)}`}>
                            {cut.stages.color}
                          </span>
                        </td>

                        {/* Approval status */}
                        <td className="px-3 border-l border-[#2D333D] pl-3 table-cell-hover">
                          {cut.approvalStatus === 'Approved' ? (
                            <span className="inline-flex items-center gap-1 text-[#10B981] font-medium text-[11px]">
                              <Check className="w-3.5 h-3.5" />
                              Approved
                            </span>
                          ) : cut.approvalStatus === 'Revision' ? (
                            <span className="inline-flex items-center gap-1 text-[#EF4444] font-medium text-[11px]">
                              <AlertCircle className="w-3.5 h-3.5" />
                              Revision
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#F59E0B] font-medium text-[11px]">
                              Pending
                            </span>
                          )}
                        </td>

                        {/* Action buttons */}
                        <td className="px-2 text-center table-cell-hover">
                          <button
                            onClick={() => setSelectedCutForDetail(cut)}
                            title={`Inspect ${getUnitLabel().toLowerCase()} detail & review`}
                            className="p-1 text-[#849495] hover:text-[#00dce5] transition-colors cursor-pointer"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Interactive Status Popover Menu */}
      {activeStatusMenu && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setActiveStatusMenu(null)}
          ></div>
          <div
            style={{ top: `${activeStatusMenu.y}px`, left: `${activeStatusMenu.x}px` }}
            className="fixed z-50 bg-[#1A1D23] border border-[#2D333D] rounded-lg shadow-2xl py-1 w-32 animate-in fade-in zoom-in-95"
          >
            <div className="px-2 py-1 font-label-caps text-[8px] text-[#849495] uppercase border-b border-[#2D333D]/60 mb-1">
              Select Status
            </div>
            {statusOptions.map(option => (
              <button
                key={option}
                onClick={() => {
                  updateCutStatus(activeStatusMenu.cutId, activeStatusMenu.stageKey, option);
                  setActiveStatusMenu(null);
                }}
                className="w-full px-2.5 py-1 text-left flex items-center justify-between text-[11px] font-data-mono hover:bg-[#262A33] text-[#e2e2e8] transition-colors cursor-pointer"
              >
                <span>{option}</span>
                <span className={`w-2 h-2 rounded-full ${
                  option === 'Done' ? 'bg-[#10B981]' :
                  option === 'WIP' ? 'bg-[#F59E0B]' :
                  option === 'Revision' ? 'bg-[#EF4444]' :
                  option === 'Waiting' ? 'bg-[#A855F7]' : 'bg-[#3B82F6]'
                }`}></span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Bottom Status Bar matching Image 5 */}
      <div className="flex-none h-[32px] bg-[#0c0e12] border-t border-[#2D333D] flex items-center px-4 font-data-mono text-[11px] text-[#849495] justify-between">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#10B981] block"></span>
            Done: <strong className="text-[#e2e2e8] font-bold">{doneCount}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B] block"></span>
            WIP: <strong className="text-[#e2e2e8] font-bold">{wipCount}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#EF4444] block"></span>
            Revision: <strong className="text-[#e2e2e8] font-bold">{revisionCount}</strong>
          </span>
        </div>
        <div>
          Total Duration: <span className="text-[#e2e2e8] font-bold font-data-mono">{formattedDuration}</span>
        </div>
      </div>
    </div>
  );
};
