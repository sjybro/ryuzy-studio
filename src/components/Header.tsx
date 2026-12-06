import React, { useState } from 'react';
import { useProduction, ActiveTab } from '../context/ProductionContext';
import { 
  Search, 
  Filter, 
  History, 
  Bell, 
  Download, 
  Plus, 
  ChevronDown, 
  Check, 
  FileSpreadsheet, 
  Layers, 
  Sparkles, 
  X, 
  Menu, 
  Clapperboard, 
  Film,
  RefreshCw,
  Radio,
  Volume2,
  VolumeX,
  Sliders,
  Zap
} from 'lucide-react';
import { UnitNaming } from '../types';

export const Header: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    currentEpisode, 
    setCurrentEpisode,
    episodes,
    setIsNewEpisodeModalOpen,
    currentProject,
    setIsNewProjectModalOpen,
    filters,
    setFilters,
    setIsAddCutModalOpen,
    setIsAddTaskModalOpen,
    setIsSheetsModalOpen,
    setIsAuditModalOpen,
    setIsFilterDrawerOpen,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    cuts,
    sheetsConfig,
    triggerManualSync,
    updateSheetsConfig,
    terminology,
    updateTerminology,
    getUnitLabel,
    isSoundEnabled,
    toggleSound,
    isDesktopNotifEnabled,
    requestDesktopNotif
  } = useProduction();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isEpDropdownOpen, setIsEpDropdownOpen] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isLiveSyncMenuOpen, setIsLiveSyncMenuOpen] = useState(false);
  const [isTerminologyMenuOpen, setIsTerminologyMenuOpen] = useState(false);

  const tabs: ActiveTab[] = [
    'Overview',
    'Production Table',
    'Video Approval',
    'Timeline',
    'Dashboard',
    'Workload',
    'Board',
  ];

  const handleExport = (format: string) => {
    setIsExportOpen(false);
    if (format === 'sheets') {
      setIsSheetsModalOpen(true);
      return;
    }

    const unit = getUnitLabel();
    const headers = [`${unit} ID`, 'Sequence', 'Scene', 'Duration (s)', 'Grade', 'Animator', 'Key Anim', 'In-Between', 'Clean-up', 'Color', 'Compositing', 'Approval'];
    const rows = cuts.map(c => [
      c.code,
      c.sequenceName,
      c.sceneCode,
      c.durationSec,
      c.grade,
      c.animatorName,
      c.stages.keyAnim,
      c.stages.inBetween,
      c.stages.cleanup,
      c.stages.color,
      c.stages.compositing,
      c.approvalStatus
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `RYUZY_Studio_${currentEpisode}_${unit}s_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const namingOptions: { unit: UnitNaming; label: string; desc: string }[] = [
    { unit: 'Cut', label: 'Cut (Standard Anime)', desc: 'Used across standard Japanese 2D animation (C-001, C-002...)' },
    { unit: 'Shot', label: 'Shot (Western / 3D)', desc: 'Industry standard for film, VFX and Western 3D pipelines' },
    { unit: 'Section', label: 'Per-Section / Section', desc: 'Segment & section-based naming for modular batches' },
    { unit: 'Scene', label: 'Scene (Cinematic)', desc: 'Narrative scene-based sequencing' },
  ];

  return (
    <header 
      id="main-top-header"
      className="bg-[#111317] dark:bg-[#111317] fixed top-0 right-0 left-0 md:left-[280px] h-[56px] border-b border-[#2D333D] flex items-center justify-between px-4 sm:px-6 z-40 transition-colors duration-200 shadow-sm"
    >
      {/* Left side: Mobile Toggle + Episode selector + Tabs */}
      <div className="flex items-center gap-2 sm:gap-6 h-full">
        {/* Mobile menu trigger */}
        <button
          id="btn-toggle-mobile-sidebar"
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          className="p-1.5 rounded-lg bg-[#262A33] text-[#e2e2e8] hover:text-[#00dce5] md:hidden cursor-pointer"
          title="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Episode selector dropdown */}
        <div className="relative">
          <button
            id="btn-episode-dropdown"
            onClick={() => setIsEpDropdownOpen(!isEpDropdownOpen)}
            className="flex items-center gap-1.5 sm:gap-2 font-headline-md text-[16px] sm:text-[19px] font-bold text-[#e9feff] hover:text-[#00dce5] transition-colors py-1 cursor-pointer"
          >
            <span className="truncate max-w-[140px] sm:max-w-none">{currentEpisode}</span>
            <ChevronDown className={`w-4 h-4 text-[#849495] transition-transform ${isEpDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isEpDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-72 bg-[#1A1D23] border border-[#2D333D] rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 overflow-hidden">
              <div className="px-3 py-1.5 border-b border-[#2D333D] flex items-center justify-between bg-[#111317]">
                <span className="font-label-caps text-[10px] text-[#849495] uppercase font-bold">
                  Switch Episode
                </span>
                <span className="font-data-mono text-[10px] text-[#00dce5]">
                  {episodes?.length || 0} Episodes
                </span>
              </div>
              
              <div className="max-h-64 overflow-y-auto py-1 divide-y divide-[#2D333D]/40">
                {(episodes || [])
                  .filter(ep => !ep.projectId || ep.projectId === currentProject?.id)
                  .map((ep, idx) => (
                    <button
                      key={`${ep.projectId || currentProject.id}_${ep.id}_${idx}`}
                      onClick={() => {
                        setCurrentEpisode(ep.id);
                        setIsEpDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-[#262A33] transition-colors text-[13px] cursor-pointer ${
                        currentEpisode === ep.id ? 'bg-[#3131c0]/25 text-[#00dce5] font-semibold' : 'text-[#e2e2e8]'
                      }`}
                    >
                      <div>
                        <div className="font-medium">{ep.id}: {ep.title}</div>
                        <div className="text-[10px] text-[#849495] font-data-mono mt-0.5 flex items-center gap-2">
                          <span>{ep.status}</span>
                          <span>•</span>
                          <span>{ep.totalCutsPlanned} {getUnitLabel(true).toLowerCase()}</span>
                        </div>
                      </div>
                      {currentEpisode === ep.id && <Check className="w-4 h-4 text-[#00dce5] shrink-0" />}
                    </button>
                  ))}
              </div>

              <div className="p-2 border-t border-[#2D333D] bg-[#111317]">
                <button
                  onClick={() => {
                    setIsEpDropdownOpen(false);
                    setIsNewEpisodeModalOpen(true);
                  }}
                  className="w-full py-1.5 px-3 rounded bg-[#262A33] hover:bg-[#00dce5]/20 text-[#00dce5] border border-[#2D333D] hover:border-[#00dce5]/50 font-label-caps text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add New Episode</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Terminology Switcher Pill (Cut / Shot / Section) */}
        <div className="relative hidden lg:block">
          <button
            id="btn-terminology-switcher"
            onClick={() => setIsTerminologyMenuOpen(!isTerminologyMenuOpen)}
            title="Switch Terminology: Cut vs Shot vs Section"
            className="flex items-center gap-1.5 px-2 py-1 bg-[#1A1D23] hover:bg-[#262A33] border border-[#2D333D] hover:border-[#00dce5]/50 rounded text-[11px] font-mono text-[#00dce5] transition-colors cursor-pointer"
          >
            <Sliders className="w-3 h-3 text-[#849495]" />
            <span>Unit: <strong className="text-[#e9feff]">{getUnitLabel()}</strong></span>
            <ChevronDown className="w-3 h-3 text-[#849495]" />
          </button>

          {isTerminologyMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-[#1A1D23] border border-[#2D333D] rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in">
              <div className="px-2.5 py-1 text-[10px] font-bold text-[#849495] uppercase tracking-wider border-b border-[#2D333D] mb-1">
                Penyebutan / Unit Naming
              </div>
              {namingOptions.map(opt => (
                <button
                  key={opt.unit}
                  onClick={() => {
                    updateTerminology(opt.unit);
                    setIsTerminologyMenuOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg transition-colors flex items-start justify-between gap-2 ${
                    terminology.unit === opt.unit ? 'bg-[#00dce5]/15 text-[#00dce5]' : 'hover:bg-[#262A33] text-[#e2e2e8]'
                  }`}
                >
                  <div>
                    <div className="text-[12px] font-bold">{opt.label}</div>
                    <div className="text-[10px] text-[#849495] leading-tight mt-0.5">{opt.desc}</div>
                  </div>
                  {terminology.unit === opt.unit && <Check className="w-3.5 h-3.5 text-[#00dce5] shrink-0 mt-0.5" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden lg:flex h-full space-x-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            const tabLabel = tab === 'Production Table' ? `${getUnitLabel()} Table` : tab === 'Video Approval' ? 'Video Review' : tab;
            return (
              <button
                key={tab}
                id={`tab-btn-${tab.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setActiveTab(tab)}
                className={`h-full flex items-center px-3 font-label-caps text-[10px] tracking-wider transition-all relative cursor-pointer ${
                  isActive
                    ? 'text-[#e9feff] opacity-100 font-bold'
                    : 'text-[#b9caca] hover:text-[#00dce5] opacity-80 hover:opacity-100'
                }`}
              >
                <span>{tabLabel}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#00dce5] shadow-[0_0_8px_rgba(0,220,229,0.8)]"></span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right side: Search, Filters, History, Notifications, Export, Add Buttons */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#849495]" />
          <input
            id="search-cuts-input"
            type="text"
            placeholder={`Search ${getUnitLabel(true).toLowerCase()}, scenes...`}
            value={filters.search || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            className="bg-[#262A33] border border-transparent focus:border-[#00dce5]/60 rounded pl-8 pr-3 py-1 text-data-mono text-[12px] text-[#e2e2e8] placeholder-[#849495] focus:outline-none w-40 sm:w-48 transition-all"
          />
          {filters.search && (
            <button
              onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#849495] hover:text-[#e2e2e8] cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Real-time Google Sheets Monitor Badge & Popover */}
        <div className="relative">
          <button
            id="btn-header-realtime-monitor"
            onClick={() => setIsLiveSyncMenuOpen(!isLiveSyncMenuOpen)}
            title="Real-Time Google Sheets Monitor Settings"
            className="px-2 sm:px-2.5 py-1 border border-[#10B981]/40 bg-[#10B981]/10 hover:bg-[#10B981]/20 text-[#10B981] rounded text-[11px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span className="relative flex h-2 w-2">
              {sheetsConfig.autoSync && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${sheetsConfig.autoSync ? 'bg-[#10B981]' : 'bg-[#849495]'}`}></span>
            </span>
            <span className="hidden sm:inline font-bold">
              {sheetsConfig.syncStatus === 'Syncing' ? 'Syncing...' : `Live (${sheetsConfig.syncIntervalSec || 15}s)`}
            </span>
            <ChevronDown className={`w-3 h-3 transition-transform ${isLiveSyncMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Real-Time Sync Dropdown */}
          {isLiveSyncMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-[#1A1D23] border border-[#2D333D] rounded-xl shadow-2xl p-3.5 z-50 animate-in fade-in">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#2D333D]">
                <div className="flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-[#10B981]" />
                  <span className="text-[12px] font-bold text-[#e9feff]">Real-Time Sheet Monitor</span>
                </div>
                <span className="text-[10px] font-mono text-[#00dce5] bg-[#00dce5]/10 px-1.5 py-0.5 rounded">
                  {sheetsConfig.syncCount} Syncs
                </span>
              </div>

              <div className="py-2.5 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#849495]">Status:</span>
                  <span className="text-[#10B981] font-medium flex items-center gap-1">
                    <Radio className="w-3 h-3 animate-pulse" />
                    Auto-Monitoring Active
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#849495]">Last Synced:</span>
                  <span className="text-[#e2e2e8] font-mono">{sheetsConfig.lastSynced || 'Just now'}</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#849495]">Spreadsheet Tab:</span>
                  <span className="text-[#00dce5] font-mono font-semibold">{sheetsConfig.worksheetName}</span>
                </div>

                {/* Polling Interval Speed Presets */}
                <div className="pt-2 border-t border-[#2D333D]/60">
                  <span className="text-[10px] font-bold text-[#849495] uppercase block mb-1.5">
                    Polling Speed (Real-Time Interval)
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {[5, 10, 15, 30].map(sec => (
                      <button
                        key={sec}
                        onClick={() => updateSheetsConfig({ syncIntervalSec: sec })}
                        className={`py-1 text-[10px] font-mono font-bold rounded transition-colors ${
                          (sheetsConfig.syncIntervalSec || 15) === sec
                            ? 'bg-[#00dce5] text-[#001f24]'
                            : 'bg-[#262A33] text-[#b9caca] hover:bg-[#2D333D]'
                        }`}
                      >
                        {sec}s {sec === 5 ? '⚡' : ''}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sound & Desktop Alerts Toggles */}
                <div className="pt-2 border-t border-[#2D333D]/60 space-y-1.5">
                  <button
                    onClick={toggleSound}
                    className="w-full flex items-center justify-between p-1.5 rounded hover:bg-[#262A33] text-[11px] text-[#e2e2e8] transition-colors"
                  >
                    <span className="flex items-center gap-1.5">
                      {isSoundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#00dce5]" /> : <VolumeX className="w-3.5 h-3.5 text-[#EF4444]" />}
                      Audio Chime Alerts
                    </span>
                    <span className={`text-[10px] font-bold ${isSoundEnabled ? 'text-[#10B981]' : 'text-[#849495]'}`}>
                      {isSoundEnabled ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    onClick={requestDesktopNotif}
                    className="w-full flex items-center justify-between p-1.5 rounded hover:bg-[#262A33] text-[11px] text-[#e2e2e8] transition-colors"
                  >
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-[#F59E0B]" />
                      Browser Desktop Push
                    </span>
                    <span className={`text-[10px] font-bold ${isDesktopNotifEnabled ? 'text-[#10B981]' : 'text-[#849495]'}`}>
                      {isDesktopNotifEnabled ? 'ENABLED' : 'ENABLE'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 border-t border-[#2D333D] flex items-center gap-2">
                <button
                  onClick={() => {
                    triggerManualSync();
                    setIsLiveSyncMenuOpen(false);
                  }}
                  className="flex-1 py-1.5 bg-[#00dce5] hover:bg-[#00c5cd] text-[#001f24] font-bold rounded text-[11px] flex items-center justify-center gap-1 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sync Now
                </button>
                <button
                  onClick={() => {
                    setIsLiveSyncMenuOpen(false);
                    setIsSheetsModalOpen(true);
                  }}
                  className="px-2.5 py-1.5 bg-[#262A33] hover:bg-[#2D333D] text-[#e2e2e8] rounded text-[11px] font-medium transition-colors"
                >
                  Settings
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quick Action Icons */}
        <div className="flex items-center gap-1 border-l border-[#2D333D] pl-2 sm:pl-3">
          {/* Filter button */}
          <button
            id="btn-toggle-filters"
            onClick={() => setIsFilterDrawerOpen(true)}
            title="Filter options"
            className="w-7 h-7 rounded flex items-center justify-center hover:bg-[#262A33] text-[#b9caca] hover:text-[#00dce5] transition-colors relative cursor-pointer"
          >
            <Filter className="w-4 h-4" />
            {(filters.sequence !== 'All' || filters.status !== 'All' || filters.grade !== 'All' || filters.animator !== 'All') && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#00dce5] rounded-full"></span>
            )}
          </button>

          {/* History audit modal button */}
          <button
            id="btn-audit-history"
            onClick={() => setIsAuditModalOpen(true)}
            title="Audit log & change history"
            className="w-7 h-7 rounded flex items-center justify-center hover:bg-[#262A33] text-[#b9caca] hover:text-[#00dce5] transition-colors cursor-pointer"
          >
            <History className="w-4 h-4" />
          </button>

          {/* Notifications button with dropdown */}
          <div className="relative">
            <button
              id="btn-notifications-toggle"
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              title="Notifications"
              className="w-7 h-7 rounded flex items-center justify-center hover:bg-[#262A33] text-[#b9caca] hover:text-[#00dce5] transition-colors relative cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#EF4444] text-[9px] font-data-mono font-bold text-white flex items-center justify-center shadow-[0_0_6px_rgba(239,68,68,0.6)]">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Popover Dropdown */}
            {isNotifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-[#1A1D23] border border-[#2D333D] rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in">
                <div className="p-3 border-b border-[#2D333D] flex items-center justify-between bg-[#111317]">
                  <div className="flex items-center gap-2">
                    <span className="font-label-caps text-[11px] text-[#e9feff] font-bold">Production Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.2 bg-[#3131c0] text-[#c0c1ff] rounded text-[9px] font-data-mono">
                        {unreadCount} unread
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[10px] text-[#00dce5] hover:underline font-data-mono cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[#2D333D]/50">
                  {notifications.map(notif => (
                    <div
                      key={notif.id}
                      onClick={() => markNotificationRead(notif.id)}
                      className={`p-3 hover:bg-[#262A33] transition-colors cursor-pointer text-left ${
                        !notif.read ? 'bg-[#00dce5]/5' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-[12px] font-medium ${!notif.read ? 'text-[#00dce5]' : 'text-[#e2e2e8]'}`}>
                          {notif.title}
                        </span>
                        <span className="text-[10px] font-data-mono text-[#849495] shrink-0">{notif.timeAgo}</span>
                      </div>
                      <p className="text-[11px] text-[#b9caca] mt-1 font-body-sm">
                        {notif.message}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-2 border-t border-[#2D333D] bg-[#111317] text-center">
                  <button
                    onClick={() => {
                      setIsNotifOpen(false);
                      setIsAuditModalOpen(true);
                    }}
                    className="text-[11px] font-data-mono text-[#00dce5] hover:underline cursor-pointer"
                  >
                    View Full Audit Stream →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Export Dropdown */}
        <div className="relative">
          <button
            id="btn-export-dropdown"
            onClick={() => setIsExportOpen(!isExportOpen)}
            className="px-2.5 sm:px-3 py-1 border border-[#2D333D] rounded text-[#e2e2e8] font-label-caps text-[10px] hover:bg-[#262A33] hover:border-[#00dce5]/50 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {isExportOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-48 bg-[#1A1D23] border border-[#2D333D] rounded-lg shadow-xl py-1 z-50">
              <button
                onClick={() => handleExport('csv')}
                className="w-full px-3 py-2 text-left text-[12px] text-[#e2e2e8] hover:bg-[#262A33] flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#00dce5]" />
                Export as CSV
              </button>
              <button
                onClick={() => handleExport('sheets')}
                className="w-full px-3 py-2 text-left text-[12px] text-[#e2e2e8] hover:bg-[#262A33] flex items-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#10B981]" />
                Sync with Google Sheets
              </button>
            </div>
          )}
        </div>

        {/* Add Actions Unified Dropdown / Button */}
        <div className="relative">
          <div className="flex items-center">
            <button
              id="btn-add-cut"
              onClick={() => setIsAddCutModalOpen(true)}
              className="px-2.5 sm:px-3 py-1 bg-[#00dce5] text-[#003739] hover:bg-[#63f7ff] rounded-l font-label-caps text-[10px] font-bold transition-all flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,220,229,0.35)] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Add {getUnitLabel()}</span>
            </button>
            <button
              id="btn-add-menu-toggle"
              onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
              className="px-1.5 py-1 bg-[#00c5cd] hover:bg-[#63f7ff] text-[#003739] rounded-r border-l border-[#009da3] font-bold cursor-pointer transition-colors"
              title="More creation options"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isAddMenuOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {isAddMenuOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-52 bg-[#1A1D23] border border-[#2D333D] rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in">
              <button
                onClick={() => {
                  setIsAddMenuOpen(false);
                  setIsAddCutModalOpen(true);
                }}
                className="w-full px-3 py-2 text-left text-[12px] text-[#e2e2e8] hover:bg-[#262A33] flex items-center gap-2.5 cursor-pointer"
              >
                <Film className="w-4 h-4 text-[#00dce5]" />
                <div>
                  <div className="font-semibold text-[#e9feff]">New {getUnitLabel()}</div>
                  <div className="text-[10px] text-[#849495]">Add {getUnitLabel().toLowerCase()} to {currentEpisode}</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setIsAddMenuOpen(false);
                  setIsAddTaskModalOpen(true);
                }}
                className="w-full px-3 py-2 text-left text-[12px] text-[#e2e2e8] hover:bg-[#262A33] flex items-center gap-2.5 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[#c0c1ff]" />
                <div>
                  <div className="font-semibold text-[#e9feff]">New Timeline Task</div>
                  <div className="text-[10px] text-[#849495]">Add schedule task block</div>
                </div>
              </button>

              <div className="my-1 border-t border-[#2D333D]"></div>

              <button
                onClick={() => {
                  setIsAddMenuOpen(false);
                  setIsNewEpisodeModalOpen(true);
                }}
                className="w-full px-3 py-2 text-left text-[12px] text-[#e2e2e8] hover:bg-[#262A33] flex items-center gap-2.5 cursor-pointer"
              >
                <Film className="w-4 h-4 text-[#F59E0B]" />
                <div>
                  <div className="font-semibold text-[#e9feff]">+ New Episode</div>
                  <div className="text-[10px] text-[#849495]">Register new episode track</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setIsAddMenuOpen(false);
                  setIsNewProjectModalOpen(true);
                }}
                className="w-full px-3 py-2 text-left text-[12px] text-[#e2e2e8] hover:bg-[#262A33] flex items-center gap-2.5 cursor-pointer"
              >
                <Clapperboard className="w-4 h-4 text-[#10B981]" />
                <div>
                  <div className="font-semibold text-[#e9feff]">+ New Project</div>
                  <div className="text-[10px] text-[#849495]">Start new anime production</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
