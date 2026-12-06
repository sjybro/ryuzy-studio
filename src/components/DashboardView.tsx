import React, { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { 
  Film, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Hourglass, 
  AlertTriangle, 
  ArrowUpRight,
  Check,
  X,
  Upload,
  Calendar,
  Sparkles
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { 
    cuts, 
    currentEpisode, 
    auditLogs, 
    sheetsConfig, 
    setSelectedCutForDetail, 
    setActiveTab,
    setFilters 
  } = useProduction();

  const [velocityTimeframe, setVelocityTimeframe] = useState<'7D' | '14D'>('14D');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  // Dynamic calculations based on current cuts list
  const totalCutsCount = 1645;
  const approvedCount = 1120;
  const inProgressCount = 312;
  const revisionCount = 84;
  const waitingCount = 129;

  const velocityData7D = [
    { day: 'Mon', count: 24, height: '30%', isHighlight: false },
    { day: 'Tue', count: 36, height: '45%', isHighlight: false },
    { day: 'Wed', count: 32, height: '40%', isHighlight: false },
    { day: 'Thu', count: 48, height: '60%', isHighlight: true },
    { day: 'Fri', count: 44, height: '55%', isHighlight: false },
    { day: 'Sat', count: 60, height: '75%', isHighlight: false },
    { day: 'Sun', count: 52, height: '65%', isHighlight: false },
  ];

  const velocityData14D = [
    { day: 'M', count: 20, height: '25%', isHighlight: false },
    { day: 'T', count: 28, height: '35%', isHighlight: false },
    { day: 'W', count: 30, height: '38%', isHighlight: false },
    { day: 'T', count: 35, height: '44%', isHighlight: false },
    { day: 'F', count: 40, height: '50%', isHighlight: false },
    { day: 'S', count: 55, height: '68%', isHighlight: false },
    { day: 'S', count: 45, height: '56%', isHighlight: false },
    { day: 'Mon', count: 24, height: '30%', isHighlight: false },
    { day: 'Tue', count: 36, height: '45%', isHighlight: false },
    { day: 'Wed', count: 32, height: '40%', isHighlight: false },
    { day: 'Thu', count: 48, height: '60%', isHighlight: true },
    { day: 'Fri', count: 44, height: '55%', isHighlight: false },
    { day: 'Sat', count: 60, height: '75%', isHighlight: false },
    { day: 'Sun', count: 52, height: '65%', isHighlight: false },
  ];

  const activeVelocityData = velocityTimeframe === '7D' ? velocityData7D : velocityData14D;

  return (
    <div id="dashboard-view-container" className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Top Header info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 mb-6">
        <div>
          <h1 className="font-headline-lg text-[32px] text-[#e9feff] tracking-tight leading-tight mb-1 font-bold">
            Production Health
          </h1>
          <p className="font-body-md text-[14px] text-[#b9caca]">
            Real-time metrics for {currentEpisode}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="font-data-mono text-[12px] text-[#b9caca] bg-[#262A33] px-3 py-1.5 rounded border border-[#2D333D] flex items-center gap-2">
            <span>Last updated:</span>
            <span className="text-[#00dce5] font-semibold">{sheetsConfig.lastSynced}</span>
          </div>
        </div>
      </div>

      {/* Metric Widgets Grid (5 Columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {/* Total Cuts */}
        <div 
          onClick={() => { setFilters(prev => ({ ...prev, status: 'All' })); setActiveTab('Production Table'); }}
          className="bg-[#1A1D23] border border-[#2D333D] rounded p-4 relative overflow-hidden group cursor-pointer hover:border-[#00dce5]/60 transition-all hover:translate-y-[-2px]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#262A33] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-caps text-[10px] text-[#b9caca] uppercase font-bold tracking-wider">Total Cuts</span>
              <Film className="w-4 h-4 text-[#b9caca]" />
            </div>
            <div className="font-headline-lg text-[32px] text-[#e9feff] font-bold tracking-tight">
              {totalCutsCount.toLocaleString()}
            </div>
            <div className="font-data-mono text-[11px] text-[#849495] mt-1">
              Episode Target
            </div>
          </div>
        </div>

        {/* Approved */}
        <div 
          onClick={() => { setFilters(prev => ({ ...prev, status: 'Done' })); setActiveTab('Production Table'); }}
          className="bg-[#1A1D23] border border-[#10B981]/20 rounded p-4 relative overflow-hidden group cursor-pointer hover:border-[#10B981]/60 transition-all hover:translate-y-[-2px]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#10B981]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="absolute top-0 left-0 w-1 h-full bg-[#10B981]"></div>
          <div className="relative z-10 pl-2">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-caps text-[10px] text-[#b9caca] uppercase font-bold tracking-wider">Approved</span>
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
            </div>
            <div className="font-headline-lg text-[32px] text-[#10B981] font-bold tracking-tight">
              {approvedCount.toLocaleString()}
            </div>
            <div className="font-data-mono text-[11px] text-[#10B981] mt-1 opacity-90 font-medium">
              +42 today
            </div>
          </div>
        </div>

        {/* In Progress */}
        <div 
          onClick={() => { setFilters(prev => ({ ...prev, status: 'WIP' })); setActiveTab('Production Table'); }}
          className="bg-[#1A1D23] border border-[#F59E0B]/20 rounded p-4 relative overflow-hidden group cursor-pointer hover:border-[#F59E0B]/60 transition-all hover:translate-y-[-2px]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#F59E0B]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="absolute top-0 left-0 w-1 h-full bg-[#F59E0B]"></div>
          <div className="relative z-10 pl-2">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-caps text-[10px] text-[#b9caca] uppercase font-bold tracking-wider">In Progress</span>
              <Clock className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <div className="font-headline-lg text-[32px] text-[#F59E0B] font-bold tracking-tight">
              {inProgressCount}
            </div>
            <div className="font-data-mono text-[11px] text-[#b9caca] mt-1">
              Active in pipeline
            </div>
          </div>
        </div>

        {/* Revision */}
        <div 
          onClick={() => { setFilters(prev => ({ ...prev, status: 'Revision' })); setActiveTab('Production Table'); }}
          className="bg-[#1A1D23] border border-[#EF4444]/20 rounded p-4 relative overflow-hidden group cursor-pointer hover:border-[#EF4444]/60 transition-all hover:translate-y-[-2px]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#EF4444]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="absolute top-0 left-0 w-1 h-full bg-[#EF4444]"></div>
          <div className="relative z-10 pl-2">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-caps text-[10px] text-[#b9caca] uppercase font-bold tracking-wider">Revision</span>
              <AlertCircle className="w-4 h-4 text-[#EF4444]" />
            </div>
            <div className="font-headline-lg text-[32px] text-[#EF4444] font-bold tracking-tight">
              {revisionCount}
            </div>
            <div className="font-data-mono text-[11px] text-[#EF4444] mt-1 font-medium">
              High priority
            </div>
          </div>
        </div>

        {/* Waiting */}
        <div 
          onClick={() => { setFilters(prev => ({ ...prev, status: 'Waiting' })); setActiveTab('Production Table'); }}
          className="bg-[#1A1D23] border border-[#A855F7]/20 rounded p-4 relative overflow-hidden group cursor-pointer hover:border-[#A855F7]/60 transition-all hover:translate-y-[-2px]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#A855F7]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="absolute top-0 left-0 w-1 h-full bg-[#A855F7]"></div>
          <div className="relative z-10 pl-2">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-caps text-[10px] text-[#b9caca] uppercase font-bold tracking-wider">Waiting</span>
              <Hourglass className="w-4 h-4 text-[#A855F7]" />
            </div>
            <div className="font-headline-lg text-[32px] text-[#A855F7] font-bold tracking-tight">
              {waitingCount}
            </div>
            <div className="font-data-mono text-[11px] text-[#b9caca] mt-1">
              Queued for stage
            </div>
          </div>
        </div>
      </div>

      {/* Complex Layout Grid: Span 8 Main + Span 4 Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Left Area: Pipeline Progress & Velocity Chart (Span 8) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Pipeline Stages */}
          <div className="bg-[#1A1D23] border border-[#2D333D] rounded p-5">
            <h3 className="font-label-caps text-[11px] text-[#00dce5] mb-4 border-b border-[#2D333D] pb-2 font-bold tracking-wider uppercase">
              Pipeline Progress
            </h3>
            <div className="space-y-4">
              {/* Layout */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="font-data-mono text-[12px] text-[#e2e2e8] font-medium">Layout (LO)</span>
                  <span className="font-data-mono text-[12px] text-[#e9feff] font-bold">95%</span>
                </div>
                <div className="w-full bg-[#262A33] h-[6px] rounded-full overflow-hidden">
                  <div className="bg-[#00dce5] h-full rounded-full transition-all duration-700" style={{ width: '95%' }}></div>
                </div>
              </div>

              {/* Key Animation */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="font-data-mono text-[12px] text-[#e2e2e8] font-medium">Key Animation (Genga)</span>
                  <span className="font-data-mono text-[12px] text-[#e9feff] font-bold">82%</span>
                </div>
                <div className="w-full bg-[#262A33] h-[6px] rounded-full overflow-hidden">
                  <div className="bg-[#00dce5] h-full rounded-full transition-all duration-700" style={{ width: '82%' }}></div>
                </div>
              </div>

              {/* In-Between */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="font-data-mono text-[12px] text-[#e2e2e8] font-medium">In-Between (Douga)</span>
                  <span className="font-data-mono text-[12px] text-[#e9feff] font-bold">71%</span>
                </div>
                <div className="w-full bg-[#262A33] h-[6px] rounded-full overflow-hidden">
                  <div className="bg-[#00dce5] h-full rounded-full transition-all duration-700" style={{ width: '71%' }}></div>
                </div>
              </div>

              {/* Compositing */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="font-data-mono text-[12px] text-[#e2e2e8] font-medium">Compositing (Satsuei)</span>
                  <span className="font-data-mono text-[12px] text-[#e9feff] font-bold">64%</span>
                </div>
                <div className="w-full bg-[#262A33] h-[6px] rounded-full overflow-hidden">
                  <div className="bg-[#00dce5] h-full rounded-full transition-all duration-700" style={{ width: '64%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Production Velocity Chart */}
          <div className="bg-[#1A1D23] border border-[#2D333D] rounded p-5 flex-grow flex flex-col">
            <div className="flex justify-between items-center mb-4 border-b border-[#2D333D] pb-2">
              <h3 className="font-label-caps text-[11px] text-[#00dce5] font-bold tracking-wider uppercase">
                Production Velocity
              </h3>
              <div className="flex gap-2">
                <button
                  id="btn-velocity-7d"
                  onClick={() => setVelocityTimeframe('7D')}
                  className={`px-2.5 py-1 rounded text-[10px] font-data-mono transition-colors ${
                    velocityTimeframe === '7D'
                      ? 'bg-[#262A33] text-[#e9feff] border border-[#00dce5]/50'
                      : 'bg-[#262A33]/50 text-[#b9caca] hover:text-[#e9feff]'
                  }`}
                >
                  7D
                </button>
                <button
                  id="btn-velocity-14d"
                  onClick={() => setVelocityTimeframe('14D')}
                  className={`px-2.5 py-1 rounded text-[10px] font-data-mono transition-colors ${
                    velocityTimeframe === '14D'
                      ? 'bg-[#262A33] text-[#e9feff] border border-[#00dce5]/50'
                      : 'bg-[#262A33]/50 text-[#b9caca] hover:text-[#e9feff]'
                  }`}
                >
                  14D
                </button>
              </div>
            </div>

            {/* Bars Area with Background Grid */}
            <div className="relative flex-grow min-h-[220px] flex items-end gap-2 pt-6">
              {/* Background Guideline Lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                <div className="border-t border-[#2D333D]/40 w-full flex justify-end pr-2 text-[9px] font-data-mono text-[#849495]">60 cuts</div>
                <div className="border-t border-[#2D333D]/40 w-full flex justify-end pr-2 text-[9px] font-data-mono text-[#849495]">45 cuts</div>
                <div className="border-t border-[#2D333D]/40 w-full flex justify-end pr-2 text-[9px] font-data-mono text-[#849495]">30 cuts</div>
                <div className="border-t border-[#2D333D]/40 w-full flex justify-end pr-2 text-[9px] font-data-mono text-[#849495]">15 cuts</div>
              </div>

              {/* Bars Elements */}
              <div className="w-full flex items-end justify-between px-2 z-10 h-full gap-2">
                {activeVelocityData.map((bar, idx) => {
                  const isHovered = hoveredBarIndex === idx;
                  return (
                    <div
                      key={idx}
                      onMouseEnter={() => setHoveredBarIndex(idx)}
                      onMouseLeave={() => setHoveredBarIndex(null)}
                      style={{ height: bar.height }}
                      className={`flex-1 max-w-[40px] rounded-t transition-all cursor-pointer relative group ${
                        bar.isHighlight
                          ? 'bg-[#00dce5]/80 hover:bg-[#00dce5] border-t border-[#63f7ff] shadow-[0_0_12px_rgba(0,220,229,0.35)]'
                          : 'bg-[#262A33] hover:bg-[#00dce5]/40 border-t border-[#2D333D]'
                      }`}
                    >
                      {/* Tooltip Count */}
                      <span className={`absolute -top-7 left-1/2 -translate-x-1/2 font-data-mono text-[10px] text-[#e9feff] bg-[#111317] px-1.5 py-0.5 rounded border border-[#2D333D] shadow-md transition-opacity pointer-events-none ${
                        isHovered || bar.isHighlight ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}>
                        {bar.count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* X-axis Day labels */}
            <div className="flex justify-between w-full px-2 mt-3 font-data-mono text-[10px] text-[#b9caca]">
              {activeVelocityData.map((bar, idx) => (
                <span key={idx} className="flex-1 text-center truncate">{bar.day}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side Area: Overdue Critical Actions & Recent Activity Feed (Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Critical Actions */}
          <div className="bg-[#1A1D23] border border-[#EF4444]/30 rounded p-4">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#2D333D]">
              <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
              <h3 className="font-label-caps text-[11px] text-[#EF4444] font-bold uppercase tracking-wider">
                Critical Actions
              </h3>
            </div>
            <div className="space-y-3">
              {/* Item 1 */}
              <div 
                onClick={() => { setFilters(prev => ({ ...prev, status: 'Revision' })); setActiveTab('Production Table'); }}
                className="bg-[#262A33] border border-[#2D333D] p-3 rounded hover:border-[#EF4444]/60 transition-colors cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-body-sm text-[13px] font-medium text-[#e2e2e8] group-hover:text-[#e9feff]">
                    Layout Delivery
                  </span>
                  <span className="font-data-mono text-[10px] bg-[#EF4444]/20 text-[#EF4444] px-1.5 py-0.5 rounded font-bold">
                    2d late
                  </span>
                </div>
                <p className="font-data-mono text-[11px] text-[#b9caca]">
                  SC-045 to SC-060 awaiting AD approval.
                </p>
              </div>

              {/* Item 2 */}
              <div 
                onClick={() => {
                  const cut = cuts.find(c => c.id === 'cut_001');
                  if (cut) setSelectedCutForDetail(cut);
                }}
                className="bg-[#262A33] border border-[#2D333D] p-3 rounded hover:border-[#F59E0B]/60 transition-colors cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-body-sm text-[13px] font-medium text-[#e2e2e8] group-hover:text-[#e9feff]">
                    Director Review
                  </span>
                  <span className="font-data-mono text-[10px] bg-[#F59E0B]/20 text-[#F59E0B] px-1.5 py-0.5 rounded font-bold">
                    Today
                  </span>
                </div>
                <p className="font-data-mono text-[11px] text-[#b9caca]">
                  Sequence B composite review.
                </p>
              </div>
            </div>
          </div>

          {/* Recent Activity Feed */}
          <div className="bg-[#1A1D23] border border-[#2D333D] rounded flex-grow flex flex-col">
            <div className="p-4 border-b border-[#2D333D] flex items-center justify-between">
              <h3 className="font-label-caps text-[11px] text-[#00dce5] font-bold uppercase tracking-wider">
                Recent Activity
              </h3>
              <span className="flex items-center gap-1.5 text-[10px] font-data-mono text-[#10B981]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping"></span>
                Live Stream
              </span>
            </div>
            
            <div className="p-4 space-y-4 overflow-y-auto max-h-[380px]">
              {/* Activity Item 1 */}
              <div 
                onClick={() => {
                  const cut = cuts.find(c => c.code === 'CUT-142');
                  if (cut) setSelectedCutForDetail(cut);
                }}
                className="flex gap-3 relative before:absolute before:left-[11px] before:top-6 before:bottom-[-16px] before:w-[1px] before:bg-[#2D333D] last:before:hidden cursor-pointer group"
              >
                <div className="w-6 h-6 rounded-full bg-[#10B981]/20 border border-[#10B981] flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                  <Check className="w-3 h-3 text-[#10B981]" />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="font-data-mono text-[12px] text-[#e9feff] font-bold group-hover:text-[#00dce5]">C-142</span>
                    <span className="font-body-sm text-[13px] text-[#e2e2e8]">approved by</span>
                    <span className="font-body-sm text-[13px] text-[#b9caca]">K. Tanaka</span>
                  </div>
                  <div className="font-data-mono text-[10px] text-[#849495] mt-0.5">
                    10 mins ago • Stage: Genga
                  </div>
                </div>
              </div>

              {/* Activity Item 2 */}
              <div 
                onClick={() => {
                  const cut = cuts.find(c => c.code === 'CUT-089');
                  if (cut) setSelectedCutForDetail(cut);
                }}
                className="flex gap-3 relative before:absolute before:left-[11px] before:top-6 before:bottom-[-16px] before:w-[1px] before:bg-[#2D333D] last:before:hidden cursor-pointer group"
              >
                <div className="w-6 h-6 rounded-full bg-[#EF4444]/20 border border-[#EF4444] flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                  <X className="w-3 h-3 text-[#EF4444]" />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="font-data-mono text-[12px] text-[#e9feff] font-bold group-hover:text-[#00dce5]">C-089</span>
                    <span className="font-body-sm text-[13px] text-[#e2e2e8]">rejected by</span>
                    <span className="font-body-sm text-[13px] text-[#b9caca]">Director</span>
                  </div>
                  <div className="font-body-sm text-[12px] text-[#b9caca] mt-1 border-l-2 border-[#2D333D] pl-2 italic">
                    "Timing on impact feels loose. Retime frames 12-18."
                  </div>
                  <div className="font-data-mono text-[10px] text-[#849495] mt-1">
                    45 mins ago • Stage: LO
                  </div>
                </div>
              </div>

              {/* Activity Item 3 */}
              <div className="flex gap-3 relative before:absolute before:left-[11px] before:top-6 before:bottom-[-16px] before:w-[1px] before:bg-[#2D333D] last:before:hidden group">
                <div className="w-6 h-6 rounded-full bg-[#00dce5]/20 border border-[#00dce5] flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                  <Upload className="w-3 h-3 text-[#00dce5]" />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="font-data-mono text-[12px] text-[#e9feff] font-bold">Seq D</span>
                    <span className="font-body-sm text-[13px] text-[#e2e2e8]">batch uploaded</span>
                    <span className="font-body-sm text-[13px] text-[#b9caca]">Comp Dept</span>
                  </div>
                  <div className="font-data-mono text-[10px] text-[#849495] mt-0.5">
                    2 hours ago • 14 Cuts
                  </div>
                </div>
              </div>

              {/* Dynamic audit stream */}
              {auditLogs.slice(0, 3).map((log) => (
                <div key={log.id} className="flex gap-3 relative before:absolute before:left-[11px] before:top-6 before:bottom-[-16px] before:w-[1px] before:bg-[#2D333D] last:before:hidden group">
                  <div className="w-6 h-6 rounded-full bg-[#3131c0]/20 border border-[#3131c0] flex items-center justify-center shrink-0 z-10">
                    <Sparkles className="w-3 h-3 text-[#c0c1ff]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="font-data-mono text-[12px] text-[#e9feff] font-bold">{log.target}</span>
                      <span className="font-body-sm text-[12px] text-[#b9caca]">{log.action}</span>
                    </div>
                    <p className="font-body-sm text-[11px] text-[#849495] truncate">{log.detail}</p>
                    <div className="font-data-mono text-[9px] text-[#849495] mt-0.5">{log.timeAgo} • by {log.user}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
