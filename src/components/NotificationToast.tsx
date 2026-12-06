import React, { useEffect, useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  X, 
  RefreshCw, 
  UserCheck, 
  ArrowRight,
  Volume2,
  VolumeX,
  Radio
} from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const { 
    activeToast, 
    dismissToast, 
    cuts, 
    setSelectedCutForDetail,
    isSoundEnabled,
    toggleSound
  } = useProduction();

  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!activeToast) {
      setProgress(100);
      return;
    }

    setProgress(100);
    const startTime = Date.now();
    const duration = 6000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        dismissToast();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [activeToast, dismissToast]);

  if (!activeToast) return null;

  const targetCut = activeToast.cutId ? cuts.find(c => c.id === activeToast.cutId || c.code === activeToast.cutId) : null;

  const handleReview = () => {
    if (targetCut) {
      setSelectedCutForDetail(targetCut);
    }
    dismissToast();
  };

  const getIcon = () => {
    switch (activeToast.type) {
      case 'approval':
        return <CheckCircle2 className="w-4 h-4 text-[#10B981]" />;
      case 'revision':
        return <AlertTriangle className="w-4 h-4 text-[#EF4444]" />;
      case 'assignment':
        return <UserCheck className="w-4 h-4 text-[#3B82F6]" />;
      case 'sync':
      default:
        return <Sparkles className="w-4 h-4 text-[#00dce5] animate-spin-slow" />;
    }
  };

  const getBadgeClass = () => {
    switch (activeToast.type) {
      case 'approval':
        return 'text-[#10B981] bg-[#10B981]/15 border-[#10B981]/30';
      case 'revision':
        return 'text-[#EF4444] bg-[#EF4444]/15 border-[#EF4444]/30';
      case 'assignment':
        return 'text-[#3B82F6] bg-[#3B82F6]/15 border-[#3B82F6]/30';
      case 'sync':
      default:
        return 'text-[#00dce5] bg-[#00dce5]/15 border-[#00dce5]/30';
    }
  };

  return (
    <div id="live-notification-toast" className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className="bg-[#1A1D23]/95 backdrop-blur-md border border-[#00dce5]/50 text-[#e2e2e8] rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.6),0_0_20px_rgba(0,220,229,0.2)] max-w-sm w-[380px] overflow-hidden relative">
        {/* Progress Bar */}
        <div 
          className="h-0.5 bg-gradient-to-r from-[#00dce5] via-[#10B981] to-[#3B82F6] transition-all duration-75 ease-linear"
          style={{ width: `${progress}%` }}
        />

        <div className="p-4 flex items-start gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border mt-0.5 ${getBadgeClass()}`}>
            {getIcon()}
          </div>

          <div className="flex-1 min-w-0 pr-6">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded border ${getBadgeClass()}`}>
                {activeToast.type === 'sync' ? 'Live Sheets Sync' : `${activeToast.type} update`}
              </span>
              <span className="flex items-center gap-1 text-[10px] text-[#10B981] font-mono">
                <Radio className="w-2.5 h-2.5 animate-pulse" />
                Live
              </span>
            </div>

            <h4 className="font-semibold text-[13px] text-[#e9feff] mt-1 line-clamp-1">
              {activeToast.title}
            </h4>
            <p className="text-[12px] text-[#b9caca] mt-0.5 leading-snug line-clamp-2">
              {activeToast.message}
            </p>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-[#2D333D]">
              {targetCut ? (
                <button
                  id="toast-review-btn"
                  onClick={handleReview}
                  className="px-2.5 py-1 text-[11px] font-medium text-[#001f24] bg-[#00dce5] hover:bg-[#00c5cd] rounded-md flex items-center gap-1 transition-colors shadow-sm"
                >
                  Review Scene
                  <ArrowRight className="w-3 h-3" />
                </button>
              ) : null}

              <button
                id="toast-sound-toggle"
                onClick={toggleSound}
                title={isSoundEnabled ? "Sound enabled (click to mute)" : "Sound muted (click to unmute)"}
                className="p-1 text-[#849495] hover:text-[#e9feff] rounded hover:bg-[#262A33] transition-colors ml-auto flex items-center gap-1 text-[11px]"
              >
                {isSoundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#00dce5]" /> : <VolumeX className="w-3.5 h-3.5 text-[#EF4444]" />}
              </button>
            </div>
          </div>

          <button
            id="toast-dismiss-btn"
            onClick={dismissToast}
            className="p-1 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33] transition-colors absolute top-2 right-2"
            title="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

