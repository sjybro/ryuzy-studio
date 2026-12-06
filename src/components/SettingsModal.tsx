import React, { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { Settings, X, Sliders, CheckCircle2, Database, Shield, Zap, Film } from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const { isSettingsModalOpen, setIsSettingsModalOpen, sheetsConfig, updateSheetsConfig } = useProduction();
  const [fps, setFps] = useState('24');
  const [resolution, setResolution] = useState('4K (3840x2160)');
  const [colorSpace] = useState('ACEScg / DCI-P3');
  const [autoSave, setAutoSave] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  if (!isSettingsModalOpen) return null;

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      setIsSettingsModalOpen(false);
    }, 800);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 relative max-h-[90vh] flex flex-col">
        <button
          onClick={() => setIsSettingsModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center justify-between mb-5 border-b border-[#2D333D] pb-3 shrink-0 pr-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#00dce5]/20 border border-[#00dce5] flex items-center justify-center text-[#00dce5]">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <img 
                  src="/logo/RYUZY_Logo_Horizontal.png" 
                  alt="RYUZY Studio" 
                  className="h-4 w-auto object-contain"
                />
                <span className="font-label-caps text-[10px] text-[#00dce5] font-bold">Workspace</span>
              </div>
              <p className="font-body-sm text-[12px] text-[#849495]">
                Configure pipeline standards, frame rates, and sync rules.
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          <div>
            <label className="block font-label-caps text-[11px] text-[#00dce5] uppercase font-bold mb-1.5 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              Frame Rate & Animation Standard
            </label>
            <select
              value={fps}
              onChange={(e) => setFps(e.target.value)}
              className="w-full bg-[#262A33] border border-[#2D333D] rounded px-3 py-2 text-data-mono text-[12px] text-[#e2e2e8] focus:border-[#00dce5] focus:outline-none"
            >
              <option value="24">24 FPS (Standard Anime / Cinematic)</option>
              <option value="30">30 FPS (Broadcast / TV Special)</option>
              <option value="60">60 FPS (High-framerate / Game Cutscene)</option>
            </select>
          </div>

          <div>
            <label className="block font-label-caps text-[11px] text-[#00dce5] uppercase font-bold mb-1.5 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              Render Canvas Resolution
            </label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              className="w-full bg-[#262A33] border border-[#2D333D] rounded px-3 py-2 text-data-mono text-[12px] text-[#e2e2e8] focus:border-[#00dce5] focus:outline-none"
            >
              <option value="4K (3840x2160)">4K UHD (3840x2160) - Master Delivery</option>
              <option value="2K (2048x1080)">2K DCI (2048x1080) - Theatrical</option>
              <option value="1080p (1920x1080)">1080p Full HD (1920x1080) - TV Broadcast</option>
            </select>
          </div>

          <div>
            <label className="block font-label-caps text-[11px] text-[#00dce5] uppercase font-bold mb-1.5 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" />
              Spreadsheet Sync Frequency
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[15, 30, 60].map((sec) => (
                <button
                  key={sec}
                  onClick={() => updateSheetsConfig({ syncIntervalSec: sec })}
                  className={`py-2 rounded text-center text-[12px] font-data-mono font-bold transition-colors ${
                    sheetsConfig.syncIntervalSec === sec
                      ? 'bg-[#00dce5] text-[#003739]'
                      : 'bg-[#262A33] text-[#b9caca] hover:text-[#e2e2e8]'
                  }`}
                >
                  {sec}s Interval
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-[#262A33]/70 rounded-lg border border-[#2D333D] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-body-sm text-[12px] text-[#e2e2e8] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#F59E0B]" />
                Auto-save stage changes
              </span>
              <button
                onClick={() => setAutoSave(!autoSave)}
                className={`w-10 h-5 rounded-full transition-colors relative ${autoSave ? 'bg-[#10B981]' : 'bg-[#282a2e]'}`}
              >
                <span className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-transform ${autoSave ? 'right-1' : 'left-1'}`}></span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#2D333D]/60">
              <span className="font-body-sm text-[12px] text-[#e2e2e8] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#00dce5]" />
                Color Management
              </span>
              <span className="font-data-mono text-[11px] text-[#00dce5] font-bold">
                {colorSpace}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#2D333D] flex items-center justify-between shrink-0">
          <button
            onClick={() => setIsSettingsModalOpen(false)}
            className="px-4 py-1.5 rounded bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] font-body-sm text-[13px]"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded bg-[#00dce5] hover:bg-[#63f7ff] text-[#003739] font-label-caps text-[11px] font-bold shadow-[0_0_10px_rgba(0,220,229,0.3)] flex items-center gap-1.5"
          >
            {isSaved ? <CheckCircle2 className="w-4 h-4 text-[#003739]" /> : null}
            <span>{isSaved ? 'Settings Applied' : 'Save Preferences'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
