import React, { useState, useEffect } from 'react';
import { useProduction } from '../context/ProductionContext';
import { 
  FileSpreadsheet, 
  RefreshCw, 
  ExternalLink, 
  Check, 
  AlertCircle, 
  Layers, 
  X, 
  Link as LinkIcon,
  Clock
} from 'lucide-react';

export const GoogleSheetsSyncModal: React.FC = () => {
  const { 
    isSheetsModalOpen, 
    setIsSheetsModalOpen, 
    sheetsConfig, 
    setSheetsConfig,
    updateSheetsConfig, 
    triggerManualSync 
  } = useProduction();

  const [inputUrl, setInputUrl] = useState<string>(sheetsConfig.url || '');
  const [urlError, setUrlError] = useState('');
  const [worksheet, setWorksheet] = useState<string>(sheetsConfig.worksheetName || 'Episode 04');
  const [autoSync, setAutoSync] = useState<boolean>(sheetsConfig.autoSync ?? true);
  const [interval, setInterval] = useState<number>(sheetsConfig.syncIntervalSec || 30);

  useEffect(() => {
    if (isSheetsModalOpen) {
      setInputUrl(sheetsConfig.url || '');
      setWorksheet(sheetsConfig.worksheetName || 'Episode 04');
      setAutoSync(sheetsConfig.autoSync ?? true);
      setInterval(sheetsConfig.syncIntervalSec || 30);
    }
  }, [isSheetsModalOpen, sheetsConfig]);

  if (!isSheetsModalOpen) return null;

  const isSyncing = sheetsConfig.syncStatus === 'Syncing';

  const handleSaveAndSync = async () => {
    const url = inputUrl.trim();
    const spreadsheetId = url.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?:[/?#]|$)/)?.[1];
    if (!spreadsheetId) {
      setUrlError('Enter a valid Google Sheets URL.');
      return;
    }
    setUrlError('');
    const config = { url, spreadsheetId, worksheetName: worksheet, autoSync, syncIntervalSec: interval };
    updateSheetsConfig(config);
    await triggerManualSync(config);
  };

  const columnMappings = [
    { appField: 'Cut / Scene ID (code)', sheetCol: 'Col B: SCENE (001, 002, 017A...)' },
    { appField: 'Sakuga Grade (S, A1, A2, B, C, BG)', sheetCol: 'Col C: GRADE' },
    { appField: 'Duration Seconds', sheetCol: 'Col D: Seconds' },
    { appField: 'Character Cast (Juki, Coro, Burung...)', sheetCol: 'Col E: Character' },
    { appField: 'Props / Location Scene Set', sheetCol: 'Col F: Props' },
    { appField: 'Director & Supervisor Notes', sheetCol: 'Col G: NOTES' },
    { appField: 'Key Animation Artist (Genga)', sheetCol: 'Col H: KEYPOSE Animator' },
    { appField: 'Key Animation Stage Status', sheetCol: 'Col I: KP Status (Done/WIP/Revisi)' },
    { appField: 'In-Between / Cleanup Artist', sheetCol: 'Col K: INBETWEEN Animator' },
    { appField: 'In-Between Stage Status', sheetCol: 'Col L: Inbetween Status' },
    { appField: 'Compositing Render Type', sheetCol: 'Col N: RENDER TYPE (IB_TGA4, IB_Mov+)' },
    { appField: 'Compositing Stage Status', sheetCol: 'Col O: COMPOSITING Status' },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl max-w-2xl w-full p-6 shadow-2xl animate-in zoom-in-95 relative max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button
          onClick={() => setIsSheetsModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6 border-b border-[#2D333D] pb-4">
          <div className="w-10 h-10 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 flex items-center justify-center text-[#10B981]">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-headline-md text-[20px] text-[#e9feff] font-bold">
              Import from Google Sheets
            </h2>
            <p className="font-body-sm text-[12px] text-[#849495]">
              Seamless bidirectional sync with studio production cut spreadsheet.
            </p>
          </div>
        </div>

        {/* Sheet Link Info */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1.5">
              Google Spreadsheet Link
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                className="flex-1 bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
                {urlError && <p role="alert" className="mt-1 text-xs text-red-300">{urlError}</p>}
              <a
                href={inputUrl || '#'}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded bg-[#262A33] hover:bg-[#282a2e] text-[#00dce5] border border-[#2D333D] flex items-center gap-1.5 text-data-mono text-[12px]"
              >
                <span>Open</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1.5">
                Worksheet Tab Name
              </label>
              <input
                type="text"
                value={worksheet}
                onChange={(e) => setWorksheet(e.target.value)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1.5">
                Sync Frequency
              </label>
              <select
                value={interval}
                onChange={(e) => setInterval(Number(e.target.value))}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                <option value={15}>Every 15 seconds (Real-time)</option>
                <option value={30}>Every 30 seconds</option>
                <option value={60}>Every 1 minute</option>
                <option value={300}>Every 5 minutes</option>
              </select>
            </div>
          </div>
        </div>

        {/* Column Mapping Preview */}
        <div className="mb-6">
          <div className="font-label-caps text-[11px] text-[#00dce5] font-bold uppercase mb-2">
            Column Field Mappings
          </div>
          <div className="bg-[#262A33] rounded-lg border border-[#2D333D] p-3 max-h-40 overflow-y-auto divide-y divide-[#2D333D]/60 text-[11px] font-data-mono">
            {columnMappings.map((m, idx) => (
              <div key={idx} className="py-1.5 flex items-center justify-between">
                <span className="text-[#e2e2e8] font-medium">{m.appField}</span>
                <span className="text-[#00dce5] flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-[#10B981]" />
                  {m.sheetCol}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Sync Status Banner */}
        <div className="p-3.5 rounded-lg bg-[#262A33] border border-[#2D333D] flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse"></span>
            <span className="font-data-mono text-[11px] text-[#e2e2e8]">
              Status: <strong className="text-[#10B981]">{isSyncing ? 'Synchronizing...' : 'Connected & Active'}</strong>
            </span>
          </div>
          <span className="font-data-mono text-[10px] text-[#849495]">
            Last Synced: {sheetsConfig.lastSynced}
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2D333D]">
          <button
            onClick={() => setIsSheetsModalOpen(false)}
            className="px-4 py-2 rounded bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] font-body-sm text-[13px]"
          >
            Close
          </button>
          <button
            onClick={handleSaveAndSync}
            disabled={isSyncing}
            className="px-5 py-2 rounded bg-[#00dce5] hover:bg-[#63f7ff] text-[#003739] font-body-sm text-[13px] font-bold flex items-center gap-2 shadow-[0_0_12px_rgba(0,220,229,0.4)] disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
