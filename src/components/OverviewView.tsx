import React from 'react';
import { useProduction } from '../context/ProductionContext';
import { 
  Film, 
  Layers, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  FileSpreadsheet, 
  Sparkles, 
  ArrowRight, 
  Users, 
  Award,
  Flame,
  Plus,
  Clapperboard
} from 'lucide-react';

export const OverviewView: React.FC = () => {
  const { 
    currentProject, 
    currentEpisode, 
    episodes,
    setActiveTab, 
    setIsSheetsModalOpen, 
    setIsAddCutModalOpen,
    setIsNewEpisodeModalOpen,
    setIsNewProjectModalOpen,
    cuts 
  } = useProduction();

  const currentEpData = episodes.find(e => e.id === currentEpisode);

  const milestones = [
    { title: 'Storyboard & Script Lock', date: 'Sep 15, 2026', status: 'Completed', progress: 100 },
    { title: 'Layout (LO) Delivery', date: 'Oct 02, 2026', status: 'Completed', progress: 100 },
    { title: 'Key Animation (Genga) Lock', date: 'Oct 14, 2026', status: 'In Progress', progress: 82 },
    { title: 'In-Between (Douga) & Cleanup', date: 'Oct 20, 2026', status: 'In Progress', progress: 71 },
    { title: 'Compositing (Satsuei) & VFX', date: 'Oct 24, 2026', status: 'Queued', progress: 64 },
    { title: 'Master Sound Dubbing & QC', date: 'Oct 28, 2026', status: 'Queued', progress: 0 },
  ];

  const totalDurationSec = cuts.reduce((acc, c) => acc + c.durationSec, 0);
  const minutes = Math.floor(totalDurationSec / 60);
  const seconds = Math.floor(totalDurationSec % 60);
  const totalFrames = Math.round(totalDurationSec * (currentProject.fps || 24));

  return (
    <div id="overview-view-container" className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Project Hero Card */}
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#00dce5]/10 via-[#3131c0]/5 to-transparent pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <img 
                src="/logo/RYUZY_Logo_Horizontal.png" 
                alt="RYUZY Studio" 
                className="h-6 w-auto max-w-[140px] object-contain opacity-90"
              />
              <span className="px-2.5 py-0.5 rounded bg-[#3131c0] text-[#e1e0ff] font-data-mono text-[10px] font-bold tracking-wider uppercase">
                {currentProject.format}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#10B981]/20 text-[#10B981] font-data-mono text-[10px] font-bold border border-[#10B981]/30">
                {currentProject.status || 'ON TRACK'}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#262A33] text-[#00dce5] font-data-mono text-[10px] border border-[#2D333D]">
                {currentProject.fps} FPS Sakuga
              </span>
            </div>
            <h1 className="font-headline-lg text-[26px] sm:text-[32px] text-[#e9feff] font-bold tracking-tight">
              {currentProject.name} — {currentEpisode}
            </h1>
            <p className="font-body-md text-[13px] sm:text-[14px] text-[#b9caca] max-w-2xl mt-1">
              {currentEpData?.description || currentProject.description}
            </p>
            <div className="flex items-center gap-4 mt-2 font-data-mono text-[11px] text-[#849495]">
              <span>Director: <strong className="text-[#e2e2e8]">{currentEpData?.director || currentProject.director}</strong></span>
              <span>•</span>
              <span>Resolution: <strong className="text-[#e2e2e8]">{currentProject.resolution}</strong></span>
              <span>•</span>
              <span>Target Air Date: <strong className="text-[#00dce5]">{currentEpData?.targetAirDate || 'Nov 2026'}</strong></span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsAddCutModalOpen(true)}
              className="px-4 py-2 bg-[#00dce5] text-[#003739] hover:bg-[#63f7ff] rounded font-label-caps text-[11px] font-bold flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(0,220,229,0.3)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Cut to Episode</span>
            </button>
            <button
              onClick={() => setIsNewEpisodeModalOpen(true)}
              className="px-3.5 py-2 bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] border border-[#2D333D] rounded font-label-caps text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Film className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>+ New Episode</span>
            </button>
            <button
              onClick={() => setIsSheetsModalOpen(true)}
              className="px-3.5 py-2 bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] border border-[#2D333D] rounded font-label-caps text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#10B981]" />
              <span>Sheets Sync</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label-caps text-[11px] text-[#849495] uppercase font-bold">Total Episode Cuts & Runtime</span>
            <Film className="w-4 h-4 text-[#00dce5]" />
          </div>
          <div className="font-headline-lg text-[28px] text-[#e9feff] font-bold font-data-mono">
            {cuts.length} cuts / {minutes}m {seconds}s
          </div>
          <p className="font-data-mono text-[11px] text-[#849495] mt-1">
            {totalFrames.toLocaleString()} Total Frames @ {currentProject.fps} FPS
          </p>
        </div>

        <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label-caps text-[11px] text-[#849495] uppercase font-bold">Velocity Pace</span>
            <Flame className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="font-headline-lg text-[28px] text-[#F59E0B] font-bold font-data-mono">
            48 cuts / day
          </div>
          <p className="font-data-mono text-[11px] text-[#849495] mt-1">
            +14% ahead of studio schedule
          </p>
        </div>

        <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="font-label-caps text-[11px] text-[#849495] uppercase font-bold">Episode Pipeline Progress</span>
            <Award className="w-4 h-4 text-[#10B981]" />
          </div>
          <div className="font-headline-lg text-[28px] text-[#10B981] font-bold font-data-mono">
            {cuts.length > 0 ? `${Math.round((cuts.filter(c => c.approvalStatus === 'Approved' || c.stages.compositing === 'Done').length / cuts.length) * 100)}%` : '0%'} Lock
          </div>
          <p className="font-data-mono text-[11px] text-[#849495] mt-1">
            {cuts.filter(c => c.approvalStatus === 'Approved').length} of {cuts.length} cuts final approved
          </p>
        </div>
      </div>

      {/* Production Stage Milestones */}
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-headline-md text-[18px] text-[#e9feff] font-bold">
              {currentEpisode} Production Delivery Milestones
            </h3>
            <p className="font-body-sm text-[13px] text-[#849495]">
              Key animation gate deliveries from storyboard to final composite broadcast master.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('Timeline')}
            className="text-[12px] font-data-mono text-[#00dce5] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View Gantt Timeline</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {milestones.map((m, idx) => (
            <div key={idx} className="p-4 rounded-lg bg-[#262A33] border border-[#2D333D]/70 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span className="font-data-mono text-[13px] font-bold text-[#e2e2e8]">{m.title}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-data-mono font-bold ${
                  m.status === 'Completed' ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30' :
                  m.status === 'In Progress' ? 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30' :
                  'bg-[#282a2e] text-[#849495]'
                }`}>
                  {m.status}
                </span>
              </div>
              <div className="w-full bg-[#1A1D23] h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${
                    m.progress === 100 ? 'bg-[#10B981]' : m.progress > 50 ? 'bg-[#00dce5]' : 'bg-[#F59E0B]'
                  }`} 
                  style={{ width: `${m.progress}%` }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-[11px] font-data-mono text-[#849495]">
                <span>Target: {m.date}</span>
                <span className="font-bold text-[#e2e2e8]">{m.progress}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
