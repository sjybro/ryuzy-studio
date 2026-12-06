import React, { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { X, Clapperboard, Plus, Sparkles } from 'lucide-react';
import { Project } from '../types';

export const NewProjectModal: React.FC = () => {
  const { isNewProjectModalOpen, setIsNewProjectModalOpen, addProject } = useProduction();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [format, setFormat] = useState<Project['format']>('TV Anime Series');
  const [fps, setFps] = useState(24);
  const [resolution, setResolution] = useState('4K (3840x2160)');
  const [director, setDirector] = useState('K. Tanaka');
  const [totalEpisodes, setTotalEpisodes] = useState(12);
  const [description, setDescription] = useState('');

  if (!isNewProjectModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addProject({
      name: name.trim(),
      code: code.trim() || name.substring(0, 3).toUpperCase() + '-2026',
      format,
      fps: Number(fps),
      resolution,
      director,
      totalEpisodes: Number(totalEpisodes),
      description: description || 'New studio animation production pipeline.',
      status: 'In Production',
    });

    setIsNewProjectModalOpen(false);
    setName('');
    setCode('');
    setDescription('');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 relative">
        <button
          onClick={() => setIsNewProjectModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 border-b border-[#2D333D] pb-3">
          <div className="w-9 h-9 rounded bg-[#3131c0]/30 border border-[#3131c0] flex items-center justify-center text-[#00dce5]">
            <Clapperboard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-headline-md text-[18px] text-[#e9feff] font-bold">
              Create New Animation Project
            </h3>
            <p className="font-body-sm text-[12px] text-[#849495]">
              Configure master production pipeline, format, and episode volume.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cyber Samurai 2088 or Chrono Blade"
              className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[13px] text-[#e2e2e8] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Project Code
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. CS-88"
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Production Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                <option value="TV Anime Series">TV Anime Series</option>
                <option value="Feature Film">Feature Film (Movie)</option>
                <option value="Web Anime / ONA">Web Anime / ONA</option>
                <option value="Game Cinematics">Game Cinematics</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                FPS
              </label>
              <select
                value={fps}
                onChange={(e) => setFps(Number(e.target.value))}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                <option value={24}>24 FPS (Sakuga standard)</option>
                <option value={30}>30 FPS</option>
                <option value={60}>60 FPS (Cinematics)</option>
              </select>
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Resolution
              </label>
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                <option value="4K (3840x2160)">4K (3840x2160)</option>
                <option value="2K DCI (2048x1080)">2K DCI (2048x1080)</option>
                <option value="1080p FHD (1920x1080)">1080p FHD</option>
              </select>
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Total Episodes
              </label>
              <input
                type="number"
                min={1}
                max={52}
                value={totalEpisodes}
                onChange={(e) => setTotalEpisodes(Number(e.target.value))}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
              Series Director / Animation Director
            </label>
            <input
              type="text"
              value={director}
              onChange={(e) => setDirector(e.target.value)}
              placeholder="e.g. K. Tanaka, Makoto K."
              className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
              Synopsis / Production Brief
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief note about the project's visual direction and storyline..."
              className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2D333D]">
            <button
              type="button"
              onClick={() => setIsNewProjectModalOpen(false)}
              className="px-4 py-2 rounded bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] font-body-sm text-[13px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#00dce5] hover:bg-[#63f7ff] text-[#003739] font-body-sm text-[13px] font-bold flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,220,229,0.4)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Project</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
