import React from 'react';
import { useProduction } from '../context/ProductionContext';
import { X, Filter, RotateCcw } from 'lucide-react';
import { CutGrade, CutStatus } from '../types';

export const FilterDrawer: React.FC = () => {
  const { 
    isFilterDrawerOpen, 
    setIsFilterDrawerOpen, 
    filters, 
    setFilters, 
    resetFilters,
    artists 
  } = useProduction();

  if (!isFilterDrawerOpen) return null;

  const sequences = [
    'All',
    'SEQUENCE 01 - INTRODUCTION',
    'SEQUENCE 02 - CHASE SCENE',
    'SEQUENCE 03 - CLIMAX BATTLE',
    'SEQUENCE 04 - EPILOGUE'
  ];

  const statuses: ('All' | CutStatus)[] = ['All', 'Done', 'WIP', 'Revision', 'Waiting', 'Approval', 'Hold'];
  const grades: ('All' | CutGrade)[] = ['All', 'S', 'A', 'B', 'C'];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-end animate-in fade-in">
      <div className="bg-[#1A1D23] border-l border-[#2D333D] w-full max-w-md h-full flex flex-col p-6 shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2D333D] pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <Filter className="w-5 h-5 text-[#00dce5]" />
            <h3 className="font-headline-md text-[18px] text-[#e9feff] font-bold">
              Filter Cuts
            </h3>
          </div>
          <button
            onClick={() => setIsFilterDrawerOpen(false)}
            className="p-1.5 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Content */}
        <div className="flex-1 overflow-y-auto space-y-6 pr-2">
          {/* Sequence Filter */}
          <div>
            <label className="block font-label-caps text-[11px] text-[#00dce5] uppercase font-bold mb-2">
              Sequence Group
            </label>
            <div className="space-y-1.5">
              {sequences.map(seq => (
                <button
                  key={seq}
                  onClick={() => setFilters(prev => ({ ...prev, sequence: seq }))}
                  className={`w-full px-3 py-2 rounded text-left text-[12px] font-data-mono transition-colors ${
                    filters.sequence === seq
                      ? 'bg-[#3131c0] text-[#e1e0ff] font-bold border border-[#c0c1ff]/40'
                      : 'bg-[#262A33] text-[#b9caca] hover:text-[#e2e2e8]'
                  }`}
                >
                  {seq}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block font-label-caps text-[11px] text-[#00dce5] uppercase font-bold mb-2">
              Cut Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {statuses.map(st => (
                <button
                  key={st}
                  onClick={() => setFilters(prev => ({ ...prev, status: st }))}
                  className={`px-3 py-2 rounded text-center text-[12px] font-data-mono transition-colors ${
                    filters.status === st
                      ? 'bg-[#3131c0] text-[#e1e0ff] font-bold border border-[#c0c1ff]/40'
                      : 'bg-[#262A33] text-[#b9caca] hover:text-[#e2e2e8]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Grade Filter */}
          <div>
            <label className="block font-label-caps text-[11px] text-[#00dce5] uppercase font-bold mb-2">
              Quality Grade
            </label>
            <div className="grid grid-cols-5 gap-2">
              {grades.map(gr => (
                <button
                  key={gr}
                  onClick={() => setFilters(prev => ({ ...prev, grade: gr }))}
                  className={`py-1.5 rounded text-center text-[12px] font-data-mono font-bold transition-colors ${
                    filters.grade === gr
                      ? 'bg-[#00dce5] text-[#003739]'
                      : 'bg-[#262A33] text-[#b9caca] hover:text-[#e2e2e8]'
                  }`}
                >
                  {gr}
                </button>
              ))}
            </div>
          </div>

          {/* Animator Filter */}
          <div>
            <label className="block font-label-caps text-[11px] text-[#00dce5] uppercase font-bold mb-2">
              Animator / Assignee
            </label>
            <select
              value={filters.animator}
              onChange={(e) => setFilters(prev => ({ ...prev, animator: e.target.value }))}
              className="w-full bg-[#262A33] border border-[#2D333D] rounded px-3 py-2 text-data-mono text-[12px] text-[#e2e2e8] focus:border-[#00dce5] focus:outline-none cursor-pointer"
            >
              <option value="All">All Animators</option>
              {artists.map(art => (
                <option key={art.id} value={art.name}>{art.name} ({art.role})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[#2D333D] flex items-center justify-between">
          <button
            onClick={resetFilters}
            className="flex items-center gap-1.5 text-data-mono text-[12px] text-[#849495] hover:text-[#e2e2e8] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>

          <button
            onClick={() => setIsFilterDrawerOpen(false)}
            className="px-5 py-2 rounded bg-[#00dce5] text-[#003739] hover:bg-[#63f7ff] font-label-caps text-[11px] font-bold shadow-[0_0_10px_rgba(0,220,229,0.3)]"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};
