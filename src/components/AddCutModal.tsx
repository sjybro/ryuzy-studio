import React, { useState, useEffect } from 'react';
import { useProduction } from '../context/ProductionContext';
import { CutGrade, CutStatus } from '../types';
import { Plus, X, Film, Sparkles, AlertCircle } from 'lucide-react';

export const AddCutModal: React.FC = () => {
  const { isAddCutModalOpen, setIsAddCutModalOpen, addCut, artists, currentEpisode, cuts } = useProduction();

  const nextCutNum = cuts.length + 1;
  const defaultCode = `CUT-${String(nextCutNum).padStart(3, '0')}`;

  const [code, setCode] = useState(defaultCode);
  const [sequenceName, setSequenceName] = useState('SEQUENCE 01 - INTRODUCTION');
  const [customSequence, setCustomSequence] = useState('');
  const [sceneCode, setSceneCode] = useState('Sc01');
  const [durationSec, setDurationSec] = useState(3.5);
  const [grade, setGrade] = useState<CutGrade>('A');
  const [animatorId, setAnimatorId] = useState('art_4');
  const [character, setCharacter] = useState('Ren, Haru');
  const [notes, setNotes] = useState('');
  const [initialStageStatus, setInitialStageStatus] = useState<CutStatus>('WIP');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low' | 'Urgent'>('Medium');

  useEffect(() => {
    if (isAddCutModalOpen) {
      const num = cuts.length + 1;
      setCode(`CUT-${String(num).padStart(3, '0')}`);
    }
  }, [isAddCutModalOpen, cuts.length]);

  if (!isAddCutModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const artist = artists.find(a => a.id === animatorId);
    const finalSeqName = sequenceName === '__custom__' ? (customSequence.trim() || 'SEQUENCE NEW') : sequenceName;
    
    addCut({
      code: code.trim(),
      episodeId: currentEpisode,
      sequenceId: finalSeqName.replace(/\s+/g, '_').toUpperCase(),
      sequenceName: finalSeqName,
      sceneCode: sceneCode.trim() || 'Sc01',
      durationSec: Number(durationSec),
      durationFrames: Math.round(Number(durationSec) * 24),
      grade,
      priority,
      animatorId: artist?.id || 'unassigned',
      animatorName: artist?.name || 'Unassigned',
      animatorInitials: artist?.initials || 'UN',
      character: character.trim() || 'Protagonist',
      notes: notes.trim() || 'Newly created production cut.',
      stages: {
        keyAnim: initialStageStatus,
        inBetween: initialStageStatus === 'Done' ? 'WIP' : 'Waiting',
        cleanup: 'Waiting',
        color: 'Waiting',
        compositing: 'Waiting'
      },
      approvalStatus: initialStageStatus === 'Done' ? 'Pending' : 'Not Requested',
      comments: [
        {
          id: `c_${Date.now()}`,
          author: 'System',
          timestamp: 'Just now',
          timecode: '00:00',
          frameNumber: 0,
          text: `Cut created in ${currentEpisode}.`,
          resolved: true
        }
      ]
    });

    setIsAddCutModalOpen(false);
    setNotes('');
  };

  // Get unique existing sequences in this episode
  const existingSequences = Array.from(new Set(cuts.map(c => c.sequenceName).filter(Boolean)));
  if (existingSequences.length === 0) {
    existingSequences.push('SEQUENCE 01 - INTRODUCTION', 'SEQUENCE 02 - ACTION SET', 'SEQUENCE 03 - CLIMAX');
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={() => setIsAddCutModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 border-b border-[#2D333D] pb-3">
          <div className="w-9 h-9 rounded bg-[#00dce5]/20 border border-[#00dce5]/40 flex items-center justify-center text-[#00dce5]">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-headline-md text-[18px] text-[#e9feff] font-bold">
                Register New Production Cut
              </h3>
              <span className="px-2 py-0.5 rounded bg-[#3131c0] text-[#c0c1ff] font-data-mono text-[10px] font-bold">
                {currentEpisode}
              </span>
            </div>
            <p className="font-body-sm text-[12px] text-[#849495]">
              Add a cut to {currentEpisode} with custom sakuga grade and animator assignment.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Cut ID Code *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. CUT-090"
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[13px] text-[#e2e2e8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Scene Code *
              </label>
              <input
                type="text"
                required
                value={sceneCode}
                onChange={(e) => setSceneCode(e.target.value)}
                placeholder="e.g. Sc01 or SC-04"
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[13px] text-[#e2e2e8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
              Sequence Group
            </label>
            <select
              value={sequenceName}
              onChange={(e) => setSequenceName(e.target.value)}
              className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer mb-2"
            >
              {existingSequences.map(seq => (
                <option key={seq} value={seq}>{seq}</option>
              ))}
              <option value="__custom__">+ Add New Custom Sequence...</option>
            </select>

            {sequenceName === '__custom__' && (
              <input
                type="text"
                required
                value={customSequence}
                onChange={(e) => setCustomSequence(e.target.value)}
                placeholder="Enter new sequence title (e.g. SEQUENCE 05 - ROOFTOP DUEL)"
                className="w-full bg-[#262A33] border border-[#00dce5]/60 focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#00dce5] focus:outline-none"
              />
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Duration (Sec)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                max="60"
                value={durationSec}
                onChange={(e) => setDurationSec(Number(e.target.value))}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
              <span className="text-[10px] font-data-mono text-[#849495] mt-0.5 block">
                {Math.round(durationSec * 24)} frames @ 24fps
              </span>
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Sakuga Grade
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as CutGrade)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                <option value="S">Grade S (Hero Climax)</option>
                <option value="A">Grade A (High Action)</option>
                <option value="B">Grade B (Standard Anim)</option>
                <option value="C">Grade C (Dialogue/Still)</option>
              </select>
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Assign Key Animator
              </label>
              <select
                value={animatorId}
                onChange={(e) => setAnimatorId(e.target.value)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                {artists.map(art => (
                  <option key={art.id} value={art.id}>
                    {art.name} ({art.initials}) - {art.role} ({art.capacity}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Starting Key Anim Status
              </label>
              <select
                value={initialStageStatus}
                onChange={(e) => setInitialStageStatus(e.target.value as CutStatus)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                <option value="WIP">WIP (In Progress)</option>
                <option value="Ready">Ready / Backlog</option>
                <option value="Waiting">Waiting / Queued</option>
                <option value="Revision">Revision Required</option>
                <option value="Done">Done (Approved)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
              Characters & Location Notes
            </label>
            <input
              type="text"
              value={character}
              onChange={(e) => setCharacter(e.target.value)}
              placeholder="e.g. Ren, Haru, Drone Mech"
              className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none mb-2"
            />
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key animation requirements, framing direction, camera speed..."
              className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2D333D]">
            <button
              type="button"
              onClick={() => setIsAddCutModalOpen(false)}
              className="px-4 py-2 rounded bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] font-body-sm text-[13px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#00dce5] hover:bg-[#63f7ff] text-[#003739] font-body-sm text-[13px] font-bold flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,220,229,0.4)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Cut to {currentEpisode}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
