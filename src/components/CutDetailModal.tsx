import React, { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { ProductionCut, CutStatus } from '../types';
import { 
  X, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Check, 
  AlertCircle, 
  Send, 
  User, 
  Layers, 
  Clock, 
  CheckCircle2, 
  MessageSquare,
  Sparkles,
  ChevronRight,
  Film,
  Youtube,
  Share2,
  ExternalLink
} from 'lucide-react';

export const CutDetailModal: React.FC = () => {
  const { 
    selectedCutForDetail, 
    setSelectedCutForDetail, 
    updateCutStatus, 
    updateApprovalStatus,
    addCommentToCut,
    setActiveTab: setGlobalActiveTab,
    setSelectedApprovalCutId,
    artists 
  } = useProduction();

  const [currentFrame, setCurrentFrame] = useState<number>(12);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [newComment, setNewComment] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'feedback' | 'pipeline' | 'video'>('feedback');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  if (!selectedCutForDetail) return null;

  const cut = selectedCutForDetail;
  const totalFrames = cut.durationFrames || 72;

  const handleApprove = () => {
    updateCutStatus(cut.id, 'compositing', 'Done');
    updateApprovalStatus(cut.id, 'Approved', 'Cut officially approved for episode master lock.');
    addCommentToCut(cut.id, 'Cut officially approved for episode master lock.', '00:01.00', currentFrame);
  };

  const handleRequestRevision = () => {
    updateCutStatus(cut.id, 'keyAnim', 'Revision');
    updateApprovalStatus(cut.id, 'Revision', `Revision requested at frame #${currentFrame}.`);
    addCommentToCut(cut.id, `Revision requested: Please adjust key poses on frames ${currentFrame}-${Math.min(totalFrames, currentFrame + 12)} for sharper silhouette.`, `00:0${Math.floor(currentFrame / 24)}.${String(currentFrame % 24).padStart(2, '0')}`, currentFrame);
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addCommentToCut(cut.id, newComment, `00:0${Math.floor(currentFrame / 24)}.${String(currentFrame % 24).padStart(2, '0')}`, currentFrame);
    setNewComment('');
  };

  const openInApprovalHub = () => {
    setSelectedApprovalCutId(cut.id);
    setSelectedCutForDetail(null);
    setGlobalActiveTab('Video Approval');
  };

  const handleCopyShareLink = () => {
    if (!cut.videoUrl?.startsWith('https://')) return;
    const url = cut.videoUrl;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const statusOptions: CutStatus[] = ['Done', 'WIP', 'Revision', 'Waiting', 'Approval', 'Hold'];

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
      <div className="bg-[#111317] border border-[#2D333D] rounded-xl max-w-5xl w-full h-[90vh] flex flex-col shadow-2xl overflow-hidden relative">
        {/* Modal Top Header */}
        <div className="px-6 py-3 bg-[#1A1D23] border-b border-[#2D333D] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-data-mono text-[16px] font-bold text-[#00dce5]">{cut.code}</span>
            <span className="text-[#849495]">•</span>
            <span className="font-body-md text-[13px] text-[#e2e2e8]">{cut.sequenceName}</span>
            <span className="text-[#849495]">•</span>
            <span className="font-data-mono text-[12px] text-[#b9caca]">{cut.sceneCode}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-data-mono font-bold ${
              cut.grade === 'S' ? 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30' :
              cut.grade === 'A' ? 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30' :
              'bg-[#00dce5]/20 text-[#00dce5] border border-[#00dce5]/30'
            }`}>
              Grade {cut.grade}
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-data-mono font-bold ${
              cut.approvalStatus === 'Approved' ? 'bg-[#10B981]/20 text-[#10B981]' :
              cut.approvalStatus === 'Revision' ? 'bg-[#EF4444]/20 text-[#EF4444]' :
              'bg-[#F59E0B]/20 text-[#F59E0B]'
            }`}>
              {cut.approvalStatus}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={openInApprovalHub}
              className="px-3 py-1.5 rounded-lg bg-[#00dce5]/10 hover:bg-[#00dce5]/20 text-[#00dce5] border border-[#00dce5]/30 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Open in Video Approval Portal</span>
            </button>

            <button
              onClick={() => setSelectedCutForDetail(null)}
              className="p-1.5 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Left Video Canvas (65%) + Right Detail Panel (35%) */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Canvas Review Area */}
          <div className="lg:w-[65%] flex flex-col bg-[#0c0e12] border-r border-[#2D333D]">
            {/* Viewport Canvas Screen */}
            <div className="flex-1 relative flex items-center justify-center p-4 bg-gradient-to-b from-[#111317] to-[#0c0e12] overflow-hidden">
              {/* Studio Watermark & Info */}
              <div className="absolute top-4 left-4 z-10 font-data-mono text-[11px] text-[#849495] bg-[#111317]/80 px-2.5 py-1 rounded border border-[#2D333D]">
                <span>REC • TC: 00:0{Math.floor(currentFrame / 24)}:{String(currentFrame % 24).padStart(2, '0')}</span>
              </div>

              <div className="absolute top-4 right-4 z-10 font-data-mono text-[11px] text-[#00dce5] bg-[#111317]/80 px-2.5 py-1 rounded border border-[#2D333D] flex items-center gap-2">
                {cut.youtubeVideoId && (
                  <span className="text-[#FF0000] font-bold flex items-center gap-1">
                    <Youtube className="w-3 h-3" /> Unlisted
                  </span>
                )}
                <span>24 FPS • 1920x1080</span>
              </div>

              {/* Video Player or Simulated Animation Frame Canvas */}
              {cut.youtubeVideoId ? (
                <div className="w-full max-w-2xl aspect-video rounded-lg overflow-hidden shadow-2xl border border-[#2D333D]">
                  <iframe
                    src={`https://www.youtube.com/embed/${cut.youtubeVideoId}?rel=0&modestbranding=1`}
                    title="YouTube Video Preview"
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : cut.videoUrl?.startsWith('https://') || cut.videoUrl?.startsWith('/api/media/') ? (
                <div className="w-full max-w-2xl aspect-video bg-black rounded-lg overflow-hidden shadow-2xl border border-[#2D333D]">
                  <video
                    src={cut.videoUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-full max-w-2xl aspect-video bg-[#1A1D23] rounded-lg border border-[#2D333D] relative overflow-hidden shadow-2xl flex items-center justify-center group">
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#3131c0]/20 via-transparent to-[#00dce5]/10 pointer-events-none"></div>
                  
                  {/* Safe Frame Guides */}
                  <div className="absolute inset-4 border border-dashed border-[#849495]/20 pointer-events-none flex items-center justify-center">
                    <div className="w-4 h-4 border-t border-l border-[#00dce5]/40 absolute top-0 left-0"></div>
                    <div className="w-4 h-4 border-t border-r border-[#00dce5]/40 absolute top-0 right-0"></div>
                    <div className="w-4 h-4 border-b border-l border-[#00dce5]/40 absolute bottom-0 left-0"></div>
                    <div className="w-4 h-4 border-b border-r border-[#00dce5]/40 absolute bottom-0 right-0"></div>
                    <div className="w-3 h-3 border border-[#00dce5]/30 rounded-full"></div>
                  </div>

                  {/* Sakuga Frame Graphic illustration */}
                  <div className="text-center p-6 select-none">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-[#3131c0]/30 border border-[#c0c1ff]/40 flex items-center justify-center text-[#00dce5] shadow-[0_0_20px_rgba(0,220,229,0.3)]">
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <h4 className="font-headline-md text-[18px] text-[#e9feff] font-bold">
                      {cut.code} Frame #{currentFrame}
                    </h4>
                    <p className="font-data-mono text-[12px] text-[#b9caca] mt-1">
                      {cut.character || 'Action Keyframe'} • {cut.stages.keyAnim} Stage
                    </p>
                    <button
                      onClick={openInApprovalHub}
                      className="mt-3 px-3 py-1 bg-[#00dce5] hover:bg-[#63f7ff] text-[#003739] text-[11px] font-bold rounded cursor-pointer"
                    >
                      Attach video
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Video Scrubber & Playback Controls */}
            <div className="h-16 bg-[#1A1D23] border-t border-[#2D333D] px-6 flex flex-col justify-center gap-1.5 shrink-0">
              {/* Scrub Slider */}
              <div className="flex items-center gap-3">
                <span className="font-data-mono text-[11px] text-[#849495] w-8">{currentFrame}f</span>
                <input
                  type="range"
                  min="1"
                  max={totalFrames}
                  value={currentFrame}
                  onChange={(e) => setCurrentFrame(Number(e.target.value))}
                  className="flex-1 h-1.5 bg-[#262A33] rounded-lg appearance-none cursor-pointer accent-[#00dce5]"
                />
                <span className="font-data-mono text-[11px] text-[#849495] w-8">{totalFrames}f</span>
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentFrame(prev => Math.max(1, prev - 1))}
                    className="p-1 text-[#849495] hover:text-[#e9feff] cursor-pointer"
                    title="Previous Frame"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-1 rounded bg-[#00dce5] text-[#003739] hover:bg-[#63f7ff] font-bold cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  </button>
                  <button
                    onClick={() => setCurrentFrame(prev => Math.min(totalFrames, prev + 1))}
                    className="p-1 text-[#849495] hover:text-[#e9feff] cursor-pointer"
                    title="Next Frame"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRequestRevision}
                    className="px-3 py-1 bg-[#EF4444]/20 hover:bg-[#EF4444]/30 text-[#EF4444] border border-[#EF4444]/40 rounded font-label-caps text-[10px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Request Revision</span>
                  </button>

                  <button
                    onClick={handleApprove}
                    className="px-3 py-1 bg-[#10B981] hover:bg-[#34D399] text-[#044e3b] rounded font-label-caps text-[10px] font-bold flex items-center gap-1.5 transition-colors shadow-[0_0_8px_rgba(16,185,129,0.4)] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Approve Cut</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Detail / Stage / Feedback Panel */}
          <div className="lg:w-[35%] flex flex-col bg-[#1A1D23] overflow-hidden">
            {/* Tab Selector */}
            <div className="flex border-b border-[#2D333D] bg-[#111317]">
              <button
                onClick={() => setActiveTab('feedback')}
                className={`flex-1 py-2.5 font-label-caps text-[10px] tracking-wider text-center border-b-2 font-bold transition-colors cursor-pointer ${
                  activeTab === 'feedback'
                    ? 'border-[#00dce5] text-[#00dce5] bg-[#1A1D23]'
                    : 'border-transparent text-[#849495] hover:text-[#e2e2e8]'
                }`}
              >
                Feedback & Notes ({cut.comments?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('pipeline')}
                className={`flex-1 py-2.5 font-label-caps text-[10px] tracking-wider text-center border-b-2 font-bold transition-colors cursor-pointer ${
                  activeTab === 'pipeline'
                    ? 'border-[#00dce5] text-[#00dce5] bg-[#1A1D23]'
                    : 'border-transparent text-[#849495] hover:text-[#e2e2e8]'
                }`}
              >
                Pipeline Stages
              </button>
              <button
                onClick={() => setActiveTab('video')}
                className={`flex-1 py-2.5 font-label-caps text-[10px] tracking-wider text-center border-b-2 font-bold transition-colors cursor-pointer ${
                  activeTab === 'video'
                    ? 'border-[#00dce5] text-[#00dce5] bg-[#1A1D23]'
                    : 'border-transparent text-[#849495] hover:text-[#e2e2e8]'
                }`}
              >
                Video Review
              </button>
            </div>

            {/* Tab 1: Feedback */}
            {activeTab === 'feedback' && (
              <div className="flex-1 flex flex-col overflow-hidden p-4">
                {/* Comments List */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
                  {(!cut.comments || cut.comments.length === 0) ? (
                    <div className="h-40 flex flex-col items-center justify-center text-center p-4 text-[#849495]">
                      <MessageSquare className="w-8 h-8 text-[#2D333D] mb-1.5" />
                      <p className="text-[12px]">No feedback notes recorded yet.</p>
                      <p className="text-[10px] text-[#849495]/70">Add a director note or frame review below.</p>
                    </div>
                  ) : (
                    cut.comments.map(c => (
                      <div key={c.id} className="p-3 rounded-lg bg-[#262A33] border border-[#2D333D]">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-body-sm text-[12px] font-bold text-[#e9feff]">
                            {c.author}
                          </span>
                          <span className="font-data-mono text-[9px] text-[#849495]">{c.timestamp || 'Just now'}</span>
                        </div>
                        <p className="font-body-sm text-[12px] text-[#b9caca] leading-relaxed">
                          {c.text}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {/* Comment Input Box */}
                <form onSubmit={handleSendComment} className="pt-3 border-t border-[#2D333D] flex gap-2">
                  <input
                    type="text"
                    placeholder="Add director note or frame review..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="flex-1 bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-body-sm text-[12px] text-[#e2e2e8] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-[#00dce5] text-[#003739] hover:bg-[#63f7ff] rounded font-bold transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}

            {/* Tab 2: Pipeline Stages */}
            {activeTab === 'pipeline' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                <div className="font-label-caps text-[11px] text-[#00dce5] font-bold uppercase mb-2">
                  Stage Progress Toggles
                </div>

                {(Object.keys(cut.stages) as (keyof ProductionCut['stages'])[]).map((stageKey) => {
                  const stageLabels: Record<string, string> = {
                    keyAnim: 'Key Animation (Genga)',
                    inBetween: 'In-Between (Douga)',
                    cleanup: 'Clean-up (Sakuga)',
                    color: 'Color / Painting',
                    compositing: 'Compositing (Satsuei)'
                  };

                  return (
                    <div key={stageKey} className="p-3 rounded-lg bg-[#262A33] border border-[#2D333D] flex items-center justify-between">
                      <div>
                        <div className="font-body-sm text-[13px] font-medium text-[#e2e2e8]">
                          {stageLabels[stageKey]}
                        </div>
                        <span className="font-data-mono text-[10px] text-[#849495]">
                          Current: {cut.stages[stageKey]}
                        </span>
                      </div>

                      <select
                        value={cut.stages[stageKey]}
                        onChange={(e) => updateCutStatus(cut.id, stageKey, e.target.value as CutStatus)}
                        className="bg-[#1A1D23] border border-[#2D333D] rounded px-2.5 py-1 text-data-mono text-[11px] text-[#e2e2e8] focus:border-[#00dce5] focus:outline-none cursor-pointer"
                      >
                        {statusOptions.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab 3: YouTube & Video Approval */}
            {activeTab === 'video' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin">
                <div className="space-y-2">
                  <button
                    onClick={openInApprovalHub}
                    className="w-full py-2.5 rounded-lg bg-[#00dce5] hover:bg-[#63f7ff] text-[#003739] font-bold text-[12px] flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#00dce5]/10"
                  >
                    <Film className="w-4 h-4" />
                    <span>Open Video Review</span>
                  </button>

                  <button
                    disabled={!cut.videoUrl?.startsWith('https://')}
                    onClick={handleCopyShareLink}
                    className="w-full py-2 rounded-lg bg-[#262A33] hover:bg-[#2D333D] text-[#e2e2e8] text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#00dce5]" />
                    <span>{copiedLink ? 'Link Copied!' : 'Copy Video URL'}</span>
                  </button>
                </div>

                {cut.versions && cut.versions.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#2D333D]">
                    <span className="text-[11px] font-bold text-[#849495] uppercase font-data-mono">
                      Submissions ({cut.versions.length})
                    </span>
                    {cut.versions.map((v, i) => (
                      <div key={i} className="p-2.5 rounded bg-[#262A33] border border-[#2D333D] text-[11px] space-y-1">
                        <div className="flex justify-between font-data-mono text-[#00dce5] font-bold">
                          <span>{v.version}</span>
                          <span className="text-[#849495]">{v.uploadedAt}</span>
                        </div>
                        <p className="text-[#b9caca]">{v.notes}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

