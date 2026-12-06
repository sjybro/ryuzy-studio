import React, { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { 
  Users, 
  Scale, 
  ArrowDownRight, 
  ArrowUpRight, 
  Sparkles, 
  Check, 
  AlertCircle,
  Clock,
  Layers
} from 'lucide-react';

export const WorkloadView: React.FC = () => {
  const { artists, currentEpisode } = useProduction();
  const [selectedDept, setSelectedDept] = useState<string>('All Depts');
  const [timeframe, setTimeframe] = useState<string>('Next 4 Weeks');
  const [showAutoBalanceModal, setShowAutoBalanceModal] = useState<boolean>(false);
  const [autoBalancedApplied, setAutoBalancedApplied] = useState<boolean>(false);

  const filteredArtists = artists.filter(artist => {
    if (selectedDept === 'All Depts') return true;
    if (selectedDept === 'Animation' && (artist.department === 'Key Animation' || artist.department === 'In-Between')) return true;
    if (selectedDept === 'Background' && artist.department === 'Layout') return true;
    if (selectedDept === 'Composite' && artist.department === 'Compositing') return true;
    return artist.department === selectedDept;
  });

  const getHeatmapCellColor = (val: number) => {
    if (val >= 100) return 'bg-[#EF4444]/30 border-[#EF4444]/60 text-[#EF4444]';
    if (val >= 75) return 'bg-[#F59E0B]/30 border-[#F59E0B]/60 text-[#F59E0B]';
    if (val >= 40) return 'bg-[#3B82F6]/30 border-[#3B82F6]/60 text-[#3B82F6]';
    return 'bg-[#282a2e] border-[#2D333D] text-[#849495]';
  };

  const getCapacityBarColor = (cap: number) => {
    if (cap >= 90) return 'bg-[#EF4444] text-[#EF4444]';
    if (cap >= 70) return 'bg-[#F59E0B] text-[#F59E0B]';
    return 'bg-[#3B82F6] text-[#3B82F6]';
  };

  return (
    <div id="workload-view-container" className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header Banner & Filters matching Image 8 */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 bg-[#1A1D23] p-6 rounded-xl border border-[#2D333D]">
        <div>
          <h2 className="font-headline-lg text-[28px] text-[#e9feff] font-bold mb-1 tracking-tight">
            Team Workload
          </h2>
          <p className="font-body-md text-[14px] text-[#b9caca] max-w-2xl">
            Monitor capacity, identify bottlenecks, and balance assignments across departments for {currentEpisode} production.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Department Filter Pills */}
          <div className="flex items-center gap-1.5 bg-[#262A33] rounded p-1 border border-[#2D333D]">
            {['All Depts', 'Background', 'Animation', 'Composite'].map(dept => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1 rounded font-body-sm text-[12px] transition-colors ${
                  selectedDept === dept
                    ? 'bg-[#3131c0] text-[#e1e0ff] font-medium shadow-sm'
                    : 'text-[#b9caca] hover:text-[#e9feff]'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          {/* Timeframe Select */}
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="bg-[#262A33] border border-[#2D333D] rounded text-body-sm text-[13px] text-[#e2e2e8] py-1.5 pl-3 pr-8 focus:border-[#00dce5] cursor-pointer"
          >
            <option>Next 4 Weeks</option>
            <option>Next 8 Weeks</option>
            <option>This Month</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Left 8 Cols (Artists Table) + Right 4 Cols (Studio Overview) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Department Groups & Artists (8 cols) */}
        <div className="xl:col-span-8 space-y-6">
          <div className="bg-[#1A1D23] rounded-xl border border-[#2D333D] overflow-hidden">
            {/* Department Card Header */}
            <div className="px-4 py-3 bg-[#282a2e] border-b border-[#2D333D] flex justify-between items-center flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#00dce5] text-sm">draw</span>
                <h3 className="font-label-caps text-[11px] text-[#e9feff] tracking-wider uppercase font-bold">
                  {selectedDept === 'All Depts' ? 'Key Animators & Production Staff' : selectedDept}
                </h3>
                <span className="bg-[#262A33] px-2 py-0.5 rounded text-data-mono text-[11px] text-[#b9caca] ml-2 border border-[#2D333D]">
                  {filteredArtists.length} Active
                </span>
              </div>

              {/* Status Indicator Legend */}
              <div className="flex items-center gap-4 text-[11px] font-label-caps">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#3B82F6]"></div>
                  <span className="text-[#b9caca]">Available</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#F59E0B]"></div>
                  <span className="text-[#b9caca]">At Capacity</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#EF4444]"></div>
                  <span className="text-[#b9caca]">Overloaded</span>
                </div>
              </div>
            </div>

            {/* Table Header Row */}
            <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-[#1a1c20] border-b border-[#2D333D] font-data-mono text-[11px] text-[#849495] font-bold">
              <div className="col-span-4">Artist</div>
              <div className="col-span-2 text-center">Capacity</div>
              <div className="col-span-2 text-center">Assigned</div>
              <div className="col-span-4 text-right">Heatmap (W1-W4)</div>
            </div>

            {/* Artist Rows List matching Image 8 */}
            <div className="divide-y divide-[#2D333D]">
              {filteredArtists.map((artist) => {
                const isOOO = artist.isOOO;
                return (
                  <div
                    key={artist.id}
                    className={`grid grid-cols-12 gap-4 px-4 py-3 items-center hover:bg-[#262A33] transition-colors group ${
                      isOOO ? 'opacity-60 bg-[#111317]/50' : ''
                    }`}
                  >
                    {/* Artist Column (Col 4) */}
                    <div className="col-span-4 flex items-center gap-3">
                      <div className="relative">
                        {artist.avatar ? (
                          <div className="w-8 h-8 rounded bg-[#333539] border border-[#2D333D] overflow-hidden">
                            <img
                              src={artist.avatar}
                              alt={artist.name}
                              className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                            />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded bg-[#262A33] border border-[#2D333D] overflow-hidden flex items-center justify-center font-data-mono text-[11px] text-[#00dce5] font-bold">
                            {artist.initials}
                          </div>
                        )}
                        <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-[#1A1D23] ${
                          isOOO ? 'bg-[#849495]' : 'bg-[#10B981]'
                        }`}></div>
                      </div>

                      <div>
                        <div className={`font-body-sm text-[13px] font-medium text-[#e2e2e8] group-hover:text-[#00dce5] transition-colors ${
                          isOOO ? 'line-through text-[#849495]' : ''
                        }`}>
                          {artist.name}
                        </div>
                        <div className={`font-label-caps text-[10px] ${
                          isOOO ? 'text-[#F59E0B] font-bold' : 'text-[#849495]'
                        }`}>
                          {isOOO ? artist.oooNote : artist.role}
                        </div>
                      </div>
                    </div>

                    {/* Capacity Column (Col 2) */}
                    <div className="col-span-2 flex items-center justify-center">
                      {!isOOO ? (
                        <div className="flex flex-col items-center gap-1 w-full max-w-[65px]">
                          <span className={`font-data-mono text-[11px] font-bold ${
                            artist.capacity >= 90 ? 'text-[#EF4444]' :
                            artist.capacity >= 70 ? 'text-[#F59E0B]' : 'text-[#3B82F6]'
                          }`}>
                            {artist.capacity}%
                          </span>
                          <div className="w-full h-1 bg-[#262A33] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${
                                artist.capacity >= 90 ? 'bg-[#EF4444]' :
                                artist.capacity >= 70 ? 'bg-[#F59E0B]' : 'bg-[#3B82F6]'
                              }`}
                              style={{ width: `${artist.capacity}%` }}
                            ></div>
                          </div>
                        </div>
                      ) : (
                        <span className="font-data-mono text-[11px] text-[#849495]">--</span>
                      )}
                    </div>

                    {/* Assigned Cuts Column (Col 2) */}
                    <div className="col-span-2 flex items-center justify-center">
                      <span className="px-2 py-0.5 bg-[#262A33] border border-[#2D333D] rounded font-data-mono text-[11px] text-[#e2e2e8]">
                        {artist.assignedCuts} Cuts
                      </span>
                    </div>

                    {/* Heatmap Blocks Column (Col 4) */}
                    <div className="col-span-4 flex items-center justify-end gap-1.5">
                      {isOOO ? (
                        <>
                          <div 
                            className="w-8 h-6 bg-[#0c0e12] border border-[#2D333D] rounded flex items-center justify-center heatmap-cell"
                            style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 2px, #2D333D 2px, #2D333D 4px)' }}
                            title="Week 1: OOO"
                          ></div>
                          <div 
                            className="w-8 h-6 bg-[#0c0e12] border border-[#2D333D] rounded flex items-center justify-center heatmap-cell"
                            style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 2px, #2D333D 2px, #2D333D 4px)' }}
                            title="Week 2: OOO"
                          ></div>
                          <div className="w-8 h-6 bg-[#3B82F6]/20 border border-[#3B82F6]/40 rounded flex items-center justify-center heatmap-cell cursor-pointer" title="Week 3: Return 30%"></div>
                          <div className="w-8 h-6 bg-[#3B82F6]/40 border border-[#3B82F6]/60 rounded flex items-center justify-center heatmap-cell cursor-pointer" title="Week 4: 40%"></div>
                        </>
                      ) : (
                        artist.heatmap.map((val, idx) => (
                          <div
                            key={idx}
                            className={`w-8 h-6 rounded border flex items-center justify-center heatmap-cell cursor-pointer font-data-mono text-[9px] ${getHeatmapCellColor(val)}`}
                            title={`Week ${idx + 1}: ${val}% Load`}
                          >
                            {val > 100 && '!'}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Studio Capacity Overview Widget (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-[#1A1D23] rounded-xl border border-[#2D333D] p-5 shadow-sm">
            <h3 className="font-label-caps text-[11px] text-[#00dce5] tracking-wider uppercase font-bold mb-4">
              Studio Capacity Overview
            </h3>

            {/* Big Stat Load 78% */}
            <div className="flex items-end gap-4 mb-6">
              <div className="text-[48px] leading-none font-headline-lg font-bold text-[#F59E0B] tracking-tighter">
                {autoBalancedApplied ? '72' : '78'}
                <span className="text-2xl text-[#849495] font-normal">%</span>
              </div>
              <div className="pb-1">
                <div className="font-body-sm text-[13px] text-[#e2e2e8] font-medium">Overall Load</div>
                <div className="font-label-caps text-[10px] text-[#10B981] flex items-center gap-1 font-bold">
                  <ArrowDownRight className="w-3.5 h-3.5" /> 5% from last week
                </div>
              </div>
            </div>

            {/* Department Load Bars */}
            <div className="space-y-4">
              {/* Key Animation Bar (92%) */}
              <div>
                <div className="flex justify-between font-label-caps text-[10px] mb-1.5">
                  <span className="text-[#e2e2e8] font-medium">Key Animation</span>
                  <span className="text-[#EF4444] font-bold">{autoBalancedApplied ? '82%' : '92%'}</span>
                </div>
                <div className="w-full h-1.5 bg-[#262A33] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#EF4444] rounded-full transition-all duration-700" 
                    style={{ width: autoBalancedApplied ? '82%' : '92%' }}
                  ></div>
                </div>
              </div>

              {/* Background Art Bar (75%) */}
              <div>
                <div className="flex justify-between font-label-caps text-[10px] mb-1.5">
                  <span className="text-[#e2e2e8] font-medium">Background Art</span>
                  <span className="text-[#F59E0B] font-bold">75%</span>
                </div>
                <div className="w-full h-1.5 bg-[#262A33] rounded-full overflow-hidden">
                  <div className="h-full bg-[#F59E0B] rounded-full transition-all duration-700" style={{ width: '75%' }}></div>
                </div>
              </div>

              {/* Composite Bar (40%) */}
              <div>
                <div className="flex justify-between font-label-caps text-[10px] mb-1.5">
                  <span className="text-[#e2e2e8] font-medium">Composite</span>
                  <span className="text-[#3B82F6] font-bold">40%</span>
                </div>
                <div className="w-full h-1.5 bg-[#262A33] rounded-full overflow-hidden">
                  <div className="h-full bg-[#3B82F6] rounded-full transition-all duration-700" style={{ width: '40%' }}></div>
                </div>
              </div>
            </div>

            {/* Auto-Balance Button */}
            <button
              id="btn-auto-balance-suggestions"
              onClick={() => setShowAutoBalanceModal(true)}
              className="w-full mt-6 py-2.5 border border-[#2D333D] rounded bg-[#1a1c20] hover:bg-[#262A33] text-[#e2e2e8] hover:text-[#00dce5] hover:border-[#00dce5]/50 font-body-sm text-[13px] font-medium transition-all flex justify-center items-center gap-2 group shadow-sm"
            >
              <Scale className="w-4 h-4 text-[#00dce5] group-hover:rotate-12 transition-transform" />
              <span>Auto-Balance Suggestions</span>
            </button>
          </div>
        </div>
      </div>

      {/* Auto Balance Suggestions Modal */}
      {showAutoBalanceModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4 border-b border-[#2D333D] pb-3">
              <div className="w-9 h-9 rounded bg-[#3131c0]/20 border border-[#3131c0] flex items-center justify-center text-[#c0c1ff]">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-headline-md text-[18px] text-[#e9feff] font-bold">
                  Workload Optimization Recommendations
                </h3>
                <p className="font-body-sm text-[12px] text-[#849495]">
                  AI algorithm detected bottlenecks in Key Animation department.
                </p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="p-3 rounded bg-[#262A33] border border-[#2D333D]">
                <div className="flex items-center justify-between font-label-caps text-[11px] text-[#F59E0B] font-bold mb-1">
                  <span>Shift 3 Cuts from Makoto K. (85%) → Sarah Y. (45%)</span>
                  <span>+15% Balance</span>
                </div>
                <p className="font-body-sm text-[12px] text-[#b9caca]">
                  Reallocates CUT-006, CUT-018 Genga clean passes to maintain delivery window without overtime.
                </p>
              </div>

              <div className="p-3 rounded bg-[#262A33] border border-[#2D333D]">
                <div className="flex items-center justify-between font-label-caps text-[11px] text-[#00dce5] font-bold mb-1">
                  <span>Queue Pre-comp passes to Composite team</span>
                  <span>Ready</span>
                </div>
                <p className="font-body-sm text-[12px] text-[#b9caca]">
                  Composite capacity is at 40%, ready to receive Sequence 01 early batches.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowAutoBalanceModal(false)}
                className="px-4 py-2 rounded bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] font-body-sm text-[13px]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setAutoBalancedApplied(true);
                  setShowAutoBalanceModal(false);
                }}
                className="px-4 py-2 rounded bg-[#00dce5] hover:bg-[#63f7ff] text-[#003739] font-body-sm text-[13px] font-bold shadow-[0_0_12px_rgba(0,220,229,0.4)]"
              >
                Apply Rebalancing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
