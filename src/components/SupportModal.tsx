import React from 'react';
import { useProduction } from '../context/ProductionContext';
import { HelpCircle, X, Keyboard, BookOpen, MessageSquare, PhoneCall, CheckCircle2 } from 'lucide-react';

export const SupportModal: React.FC = () => {
  const { isSupportModalOpen, setIsSupportModalOpen } = useProduction();

  if (!isSupportModalOpen) return null;

  const shortcuts = [
    { key: 'Tab', desc: 'Cycle through views (Table, Timeline, Workload, Board)' },
    { key: 'Ctrl + F / ⌘ + F', desc: 'Focus global search input for cut and sequence codes' },
    { key: 'Space', desc: 'Play / pause video preview in Cut Review modal' },
    { key: '← / →', desc: 'Step 1 frame backward / forward in video scrubber' },
    { key: 'Genga (Key Anim)', desc: 'Stage 1: Primary keyframe layout & action breakdown' },
    { key: 'Douga (In-Between)', desc: 'Stage 2: Motion interpolation and clean timing sheets' },
    { key: 'Sakuga Clean-up', desc: 'Stage 3: Character model correction and line consistency' },
    { key: 'Satsuei (Comp)', desc: 'Stage 4: Lighting, camera effects, grading, and VFX' },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 relative max-h-[90vh] flex flex-col">
        <button
          onClick={() => setIsSupportModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center justify-between mb-5 border-b border-[#2D333D] pb-3 shrink-0 pr-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#c0c1ff]/20 border border-[#3131c0] flex items-center justify-center text-[#c0c1ff]">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <img 
                  src="/logo/RYUZY_Logo_Horizontal.png" 
                  alt="RYUZY Studio" 
                  className="h-4 w-auto object-contain"
                />
                <span className="font-label-caps text-[10px] text-[#00dce5] font-bold">Pipeline Manual</span>
              </div>
              <p className="font-body-sm text-[12px] text-[#849495]">
                Shortcuts, animation pipeline terminology, and production contacts.
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          <div>
            <div className="flex items-center gap-2 font-label-caps text-[11px] text-[#00dce5] uppercase font-bold mb-2">
              <Keyboard className="w-3.5 h-3.5" />
              Keyboard Shortcuts & Pipeline Stages
            </div>
            <div className="space-y-1.5 bg-[#262A33]/50 p-3 rounded-lg border border-[#2D333D]">
              {shortcuts.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-[12px] py-1 border-b border-[#2D333D]/40 last:border-b-0">
                  <span className="font-data-mono font-bold text-[#e9feff] bg-[#1A1D23] px-1.5 py-0.5 rounded border border-[#2D333D]">
                    {item.key}
                  </span>
                  <span className="text-[#b9caca] text-right font-body-sm text-[12px] max-w-[280px]">
                    {item.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-[#1A1D23] rounded-lg border border-[#00dce5]/30">
            <div className="flex items-center gap-2 text-[#00dce5] font-body-md text-[13px] font-bold mb-1">
              <MessageSquare className="w-4 h-4" />
              Studio Hotline & Direct Dispatch
            </div>
            <p className="text-[12px] text-[#b9caca] leading-relaxed">
              For urgent master delivery issues, Google Sheets sync conflicts, or episode deadline extensions, contact your Production Desk lead (<strong className="text-[#e2e2e8]">desk@ryuzy.studio</strong>).
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#2D333D] flex justify-end shrink-0">
          <button
            onClick={() => setIsSupportModalOpen(false)}
            className="px-5 py-2 rounded bg-[#3131c0] hover:bg-[#4343e0] text-[#e1e0ff] font-label-caps text-[11px] font-bold transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
