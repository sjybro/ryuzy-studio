import React, { useState } from 'react';
import { useProduction, ActiveTab } from '../context/ProductionContext';
import { 
  FolderOpen, 
  Film, 
  Users, 
  BarChart3, 
  Settings, 
  HelpCircle, 
  Sun, 
  Moon, 
  FileSpreadsheet, 
  Radio, 
  Layers, 
  Sparkles, 
  Clock, 
  LayoutGrid, 
  Eye, 
  Table, 
  X,
  Plus,
  ChevronDown,
  Clapperboard
} from 'lucide-react';

interface SidebarProps {
  currentNav: string;
  setCurrentNav: (nav: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentNav, setCurrentNav }) => {
  const { 
    activeTab,
    setActiveTab,
    projects,
    currentProject,
    setCurrentProject,
    setIsNewProjectModalOpen,
    episodes,
    currentEpisode,
    setCurrentEpisode,
    setIsNewEpisodeModalOpen,
    isDark, 
    toggleTheme, 
    sheetsConfig, 
    setIsSheetsModalOpen,
    setIsSettingsModalOpen,
    setIsSupportModalOpen,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
    isSimulatingLive,
    toggleLiveSimulation,
    simulateLiveTeamActivity,
    cuts
  } = useProduction();

  const [isProjectsListOpen, setIsProjectsListOpen] = useState(false);

  const viewModes: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; count?: string }[] = [
    { id: 'Production Table', label: 'Production Table', icon: Table, count: `${cuts.length} Cuts` },
    { id: 'Video Approval', label: 'Video Review', icon: Film },
    { id: 'Dashboard', label: 'Analytics Dashboard', icon: BarChart3, count: 'Live' },
    { id: 'Timeline', label: 'Gantt Timeline', icon: Clock, count: '24 FPS' },
    { id: 'Workload', label: 'Team Workload', icon: Users, count: '6 Staff' },
    { id: 'Board', label: 'Kanban Board', icon: LayoutGrid },
    { id: 'Overview', label: 'Episode Overview', icon: Eye, count: 'Specs' },
  ];

  const handleViewSelect = (viewId: ActiveTab) => {
    setActiveTab(viewId);
    setIsMobileSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileSidebarOpen && (
        <div 
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden animate-in fade-in"
        />
      )}

      <aside 
        id="main-sidebar"
        className={`bg-[#0c0e12] dark:bg-[#0c0e12] text-[#e2e2e8] w-[280px] h-screen fixed left-0 top-0 border-r border-[#2D333D] flex flex-col p-2 z-50 transition-all duration-300 overflow-y-auto ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header & Mobile Close */}
        <div className="p-2.5 mb-1 flex items-center justify-between">
          <div 
            onClick={() => handleViewSelect('Overview')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="flex flex-col">
              <img 
                src="/logo/RYUZY_Logo_Horizontal.png" 
                alt="RYUZY Studio Logo" 
                className="h-8 sm:h-9 w-auto max-w-[180px] object-contain group-hover:scale-[1.02] transition-transform"
                onError={(e) => {
                  // Fallback to raw github link if needed
                  (e.target as HTMLImageElement).src = 'https://raw.githubusercontent.com/Sungjiyo/ryuzy-studio/main/public/logo/RYUZY_Logo_Horizontal.png';
                }}
              />
              <div className="flex items-center gap-1.5 mt-1 px-0.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#00dce5] animate-pulse"></span>
                <span className="font-label-caps text-[9px] text-[#849495] uppercase tracking-widest font-semibold">
                  Anime Production OS
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="p-1.5 rounded-lg text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33] md:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Project Card & Switcher */}
        <div className="px-2 mb-3">
          <div className="flex items-center justify-between px-1 mb-1">
            <span className="font-label-caps text-[9px] text-[#849495] tracking-wider uppercase">
              Active Project
            </span>
            <button
              onClick={() => setIsNewProjectModalOpen(true)}
              className="font-label-caps text-[9px] text-[#00dce5] hover:underline flex items-center gap-0.5 font-bold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>New</span>
            </button>
          </div>

          <div className="p-2.5 rounded-lg bg-[#1A1D23] border border-[#2D333D] hover:border-[#00dce5]/60 transition-all">
            <div className="flex items-center justify-between mb-1">
              <button
                onClick={() => setIsProjectsListOpen(!isProjectsListOpen)}
                className="flex items-center gap-1.5 text-left font-data-mono text-[12px] font-bold text-[#e9feff] hover:text-[#00dce5] cursor-pointer truncate max-w-[170px]"
              >
                <Clapperboard className="w-3.5 h-3.5 text-[#00dce5] shrink-0" />
                <span className="truncate">{currentProject.name}</span>
                <ChevronDown className={`w-3 h-3 text-[#849495] transition-transform ${isProjectsListOpen ? 'rotate-180' : ''}`} />
              </button>
              <span className="font-data-mono text-[9px] text-[#10B981] bg-[#10B981]/10 px-1.5 py-0.5 rounded border border-[#10B981]/30">
                {currentProject.format.includes('TV') ? 'TV' : 'Film'}
              </span>
            </div>

            {isProjectsListOpen && (
              <div className="mt-2 pt-2 border-t border-[#2D333D] space-y-1 animate-in fade-in">
                {projects.map(proj => (
                  <button
                    key={proj.id}
                    onClick={() => {
                      setCurrentProject(proj);
                      setIsProjectsListOpen(false);
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded text-[11px] font-data-mono flex items-center justify-between cursor-pointer ${
                      currentProject.id === proj.id ? 'bg-[#3131c0]/20 text-[#00dce5] font-bold' : 'text-[#b9caca] hover:bg-[#262A33]'
                    }`}
                  >
                    <span className="truncate">{proj.name}</span>
                    <span className="text-[9px] text-[#849495]">{proj.fps}fps</span>
                  </button>
                ))}
                <button
                  onClick={() => {
                    setIsProjectsListOpen(false);
                    setIsNewProjectModalOpen(true);
                  }}
                  className="w-full text-center py-1 text-[10px] text-[#00dce5] hover:underline font-data-mono cursor-pointer"
                >
                  + Create Another Project
                </button>
              </div>
            )}

            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[#2D333D]/60 text-[10px] font-data-mono text-[#849495]">
              <span>FPS: <strong className="text-[#e2e2e8]">{currentProject.fps}</strong></span>
              <span>{currentProject.totalEpisodes} Total Eps</span>
            </div>
          </div>
        </div>

        {/* Studio View Modes Selector */}
        <div className="px-2 mb-3">
          <span className="font-label-caps text-[9px] text-[#849495] tracking-wider uppercase px-2 mb-1.5 block">
            Studio Views
          </span>
          <div className="space-y-0.5">
            {viewModes.map((v) => {
              const Icon = v.icon;
              const isCurrent = activeTab === v.id;
              return (
                <button
                  key={v.id}
                  id={`sidebar-view-${v.id.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => handleViewSelect(v.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[12px] font-data-mono transition-all text-left cursor-pointer ${
                    isCurrent
                      ? 'bg-[#3131c0] text-[#e1e0ff] font-bold shadow-[0_0_12px_rgba(49,49,192,0.4)] scale-[0.99]'
                      : 'text-[#b9caca] hover:text-[#e9feff] hover:bg-[#262A33]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-[#c0c1ff]' : 'text-[#849495]'}`} />
                    <span className="truncate">{v.label}</span>
                  </div>
                  {v.count && (
                    <span className={`text-[10px] font-data-mono px-1.5 py-0.2 rounded ${
                      isCurrent ? 'bg-[#00dce5] text-[#003739] font-bold' : 'text-[#849495]'
                    }`}>
                      {v.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Episode Quick Switcher */}
        <div className="px-2 mb-3">
          <div className="flex items-center justify-between px-1 mb-1.5">
            <span className="font-label-caps text-[9px] text-[#849495] tracking-wider uppercase">
              Episodes ({episodes.length})
            </span>
            <button
              onClick={() => setIsNewEpisodeModalOpen(true)}
              className="font-label-caps text-[9px] text-[#00dce5] hover:underline flex items-center gap-0.5 font-bold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add</span>
            </button>
          </div>

          <div className="space-y-1 max-h-36 overflow-y-auto pr-0.5">
            {episodes
              .filter(ep => !ep.projectId || ep.projectId === currentProject.id)
              .map((ep, idx) => {
                const isActive = currentEpisode === ep.id;
                return (
                  <button
                    key={`${ep.projectId || currentProject.id}_${ep.id}_${idx}`}
                    onClick={() => setCurrentEpisode(ep.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-[11px] font-data-mono transition-all text-left cursor-pointer ${
                      isActive
                        ? 'bg-[#1A1D23] text-[#00dce5] font-bold border border-[#00dce5]/50 shadow-sm'
                        : 'text-[#849495] hover:text-[#e2e2e8] hover:bg-[#262A33]/70'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <Film className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#00dce5]' : 'text-[#849495]'}`} />
                      <span className="truncate">{ep.id}: {ep.title}</span>
                    </div>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00dce5] shrink-0"></span>
                    )}
                  </button>
                );
              })}
          </div>
        </div>

        {/* Google Sheets Live Integration Widget */}
        <div className="px-2 mb-3">
          <button
            id="btn-open-sheets-sync"
            onClick={() => setIsSheetsModalOpen(true)}
            className="w-full p-2.5 rounded-lg bg-[#1A1D23] border border-[#2D333D] hover:border-[#00dce5]/60 transition-all text-left group relative overflow-hidden cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-label-caps text-[10px] text-[#00dce5] flex items-center gap-1.5 font-bold">
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#00dce5]" />
                Google Sheets
              </span>
              <span className="flex items-center gap-1 text-[9px] font-data-mono text-[#10B981]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping"></span>
                2-Way
              </span>
            </div>
            <p className="font-data-mono text-[10px] text-[#b9caca] truncate">
              Tab: {currentEpisode} (Auto-sync)
            </p>
            <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-[#2D333D]/60 font-data-mono text-[9px] text-[#849495]">
              <span>Synced: <strong className="text-[#00dce5]">{sheetsConfig.lastSynced}</strong></span>
              <span className="group-hover:translate-x-0.5 transition-transform text-[#00dce5]">Configure →</span>
            </div>
          </button>

          {/* Realtime Live Simulation Badge / Trigger */}
          <div className="mt-2 px-2 py-1.5 rounded-lg bg-[#1A1D23]/60 border border-[#2D333D] flex items-center justify-between text-[11px] font-data-mono">
            <div className="flex items-center gap-1.5 text-[#b9caca]">
              <Radio className={`w-3.5 h-3.5 ${isSimulatingLive ? 'text-[#10B981] animate-pulse' : 'text-[#849495]'}`} />
              <span className="text-[10px]">Realtime Stream</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                id="btn-simulate-event"
                onClick={simulateLiveTeamActivity}
                title="Simulate incoming team cut update"
                className="p-1 rounded bg-[#262A33] hover:bg-[#00dce5]/20 text-[#00dce5] hover:text-[#e9feff] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
              </button>
              <button
                id="btn-toggle-live-sim"
                onClick={toggleLiveSimulation}
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer transition-colors ${
                  isSimulatingLive 
                    ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40' 
                    : 'bg-[#282a2e] text-[#849495]'
                }`}
              >
                {isSimulatingLive ? 'LIVE' : 'PAUSED'}
              </button>
            </div>
          </div>
        </div>

        {/* Footer Navigation & Theme Toggle */}
        <div className="mt-auto px-2 pb-2 pt-2 border-t border-[#2D333D] space-y-1">
          {/* Dark/Light mode toggle switch */}
          <button
            id="btn-theme-toggle"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg font-body-md text-[12px] text-[#b9caca] hover:bg-[#262A33] hover:text-[#e9feff] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              {isDark ? <Moon className="w-4 h-4 text-[#c0c1ff]" /> : <Sun className="w-4 h-4 text-[#F59E0B]" />}
              <span>{isDark ? 'Dark Studio' : 'Light Canvas'}</span>
            </div>
            <span className="px-1.5 py-0.2 rounded bg-[#262A33] text-[9px] font-data-mono border border-[#2D333D]">
              {isDark ? 'DARK' : 'LIGHT'}
            </span>
          </button>

          <button 
            id="btn-sidebar-settings"
            onClick={() => setIsSettingsModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg font-body-md text-[12px] text-[#b9caca] hover:bg-[#262A33] hover:text-[#e9feff] transition-colors cursor-pointer text-left"
          >
            <Settings className="w-4 h-4 text-[#849495]" />
            <span>Workspace Settings</span>
          </button>

          <button 
            id="btn-sidebar-support"
            onClick={() => setIsSupportModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg font-body-md text-[12px] text-[#b9caca] hover:bg-[#262A33] hover:text-[#e9feff] transition-colors cursor-pointer text-left"
          >
            <HelpCircle className="w-4 h-4 text-[#849495]" />
            <span>Sakuga Guide & Hotkeys</span>
          </button>

          {/* User Profile Info */}
          <div className="mt-1 pt-2 border-t border-[#2D333D]/60 flex items-center gap-2 px-2 py-1 rounded-lg bg-[#1A1D23]/80">
            <div className="w-7 h-7 rounded-full bg-[#3131c0] text-[#e1e0ff] font-data-mono text-[10px] font-bold flex items-center justify-center border border-[#c0c1ff]/30 shrink-0">
              KT
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-body-sm text-[12px] font-medium text-[#e9feff] truncate">K. Tanaka</div>
              <div className="font-label-caps text-[9px] text-[#849495] truncate">Animation Director</div>
            </div>
            <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" title="Online & Synced"></span>
          </div>
        </div>
      </aside>
    </>
  );
};
