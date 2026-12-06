import React, { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { X, Film, Plus } from 'lucide-react';

export const NewEpisodeModal: React.FC = () => {
  const { isNewEpisodeModalOpen, setIsNewEpisodeModalOpen, addEpisode, episodes } = useProduction();

  const nextNumber = episodes.length + 1;
  const [number, setNumber] = useState(nextNumber);
  const [title, setTitle] = useState('');
  const [director, setDirector] = useState('K. Tanaka');
  const [targetAirDate, setTargetAirDate] = useState('Nov 15, 2026');
  const [totalCutsPlanned, setTotalCutsPlanned] = useState(320);
  const [description, setDescription] = useState('');

  if (!isNewEpisodeModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const epCode = `EP${String(number).padStart(2, '0')}`;
    const epId = `Episode ${String(number).padStart(2, '0')}`;

    addEpisode({
      id: epId,
      number: Number(number),
      title: title.trim() || `Episode ${number}`,
      code: epCode,
      status: 'In Production (0% Done)',
      director,
      targetAirDate,
      totalCutsPlanned: Number(totalCutsPlanned),
      worksheetName: epId,
      description: description || `Episode ${number} production cycle.`,
    });

    setIsNewEpisodeModalOpen(false);
    setTitle('');
    setDescription('');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 relative">
        <button
          onClick={() => setIsNewEpisodeModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 border-b border-[#2D333D] pb-3">
          <div className="w-9 h-9 rounded bg-[#00dce5]/20 border border-[#00dce5]/40 flex items-center justify-center text-[#00dce5]">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-headline-md text-[18px] text-[#e9feff] font-bold">
              Add New Episode to Production
            </h3>
            <p className="font-body-sm text-[12px] text-[#849495]">
              Creates a dedicated cut tracker, timeline schedule, and spreadsheet tab.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Episode # *
              </label>
              <input
                type="number"
                min={1}
                max={99}
                required
                value={number}
                onChange={(e) => setNumber(Number(e.target.value))}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[13px] text-[#e2e2e8] focus:outline-none"
              />
            </div>

            <div className="col-span-2">
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Episode Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Whispers in the Fog"
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[13px] text-[#e2e2e8] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Episode Director
              </label>
              <input
                type="text"
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Target Air / Lock Date
              </label>
              <input
                type="text"
                value={targetAirDate}
                onChange={(e) => setTargetAirDate(e.target.value)}
                placeholder="e.g. Nov 15, 2026"
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
              Planned Total Cuts (Estimate)
            </label>
            <input
              type="number"
              min={10}
              max={800}
              value={totalCutsPlanned}
              onChange={(e) => setTotalCutsPlanned(Number(e.target.value))}
              className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
              Episode Synopsis / Focus Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key action points, key animation demands, or guest staff notes..."
              className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2D333D]">
            <button
              type="button"
              onClick={() => setIsNewEpisodeModalOpen(false)}
              className="px-4 py-2 rounded bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] font-body-sm text-[13px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#00dce5] hover:bg-[#63f7ff] text-[#003739] font-body-sm text-[13px] font-bold flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,220,229,0.4)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Episode</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
