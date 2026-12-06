import React, { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { X, Calendar, Plus, Layers } from 'lucide-react';
import { CutStatus } from '../types';

export const AddTaskModal: React.FC = () => {
  const { isAddTaskModalOpen, setIsAddTaskModalOpen, addTimelineTask, timelineData } = useProduction();

  const [sequenceId, setSequenceId] = useState(timelineData[0]?.id || 'seq_010');
  const [sceneName, setSceneName] = useState('SC_010');
  const [taskName, setTaskName] = useState('Key Animation Pass');
  const [dept, setDept] = useState<'STB' | 'LO' | 'ANIM' | 'COMP' | 'COLOR'>('ANIM');
  const [durationDays, setDurationDays] = useState(5);
  const [startDayOffset, setStartDayOffset] = useState(2);
  const [status, setStatus] = useState<CutStatus>('WIP');

  if (!isAddTaskModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTimelineTask({
      sequenceId,
      sceneName,
      name: taskName,
      dept,
      durationDays: Number(durationDays),
      startDayOffset: Number(startDayOffset),
      status,
      progressPercent: status === 'Done' ? 100 : status === 'WIP' ? 40 : 0,
    });

    setIsAddTaskModalOpen(false);
    setTaskName('');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D23] border border-[#2D333D] rounded-xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 relative">
        <button
          onClick={() => setIsAddTaskModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded text-[#849495] hover:text-[#e9feff] hover:bg-[#262A33] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 border-b border-[#2D333D] pb-3">
          <div className="w-9 h-9 rounded bg-[#3131c0]/30 border border-[#3131c0] flex items-center justify-center text-[#c0c1ff]">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-headline-md text-[18px] text-[#e9feff] font-bold">
              Add Timeline Task / Schedule
            </h3>
            <p className="font-body-sm text-[12px] text-[#849495]">
              Insert milestone or department task block into the Gantt schedule.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Target Sequence
              </label>
              <select
                value={sequenceId}
                onChange={(e) => setSequenceId(e.target.value)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                {timelineData.map(seq => (
                  <option key={seq.id} value={seq.id}>{seq.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Scene Code
              </label>
              <input
                type="text"
                required
                value={sceneName}
                onChange={(e) => setSceneName(e.target.value)}
                placeholder="e.g. SC_010"
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
              Task Name / Deliverable *
            </label>
            <input
              type="text"
              required
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="e.g. Genga 1st Pass, Color Grading, 3D CG Pass"
              className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-2 text-data-mono text-[13px] text-[#e2e2e8] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Department
              </label>
              <select
                value={dept}
                onChange={(e) => setDept(e.target.value as any)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                <option value="STB">STB (Storyboard)</option>
                <option value="LO">LO (Layout)</option>
                <option value="ANIM">ANIM (Key Anim & Douga)</option>
                <option value="COLOR">COLOR (Coloring)</option>
                <option value="COMP">COMP (Compositing / Satsuei)</option>
              </select>
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Initial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none cursor-pointer"
              >
                <option value="WIP">WIP (In Progress)</option>
                <option value="Waiting">Waiting / Queued</option>
                <option value="Approval">Pending Approval</option>
                <option value="Done">Done (Approved)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Start Day Offset (Days)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={startDayOffset}
                onChange={(e) => setStartDayOffset(Number(e.target.value))}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label-caps text-[10px] text-[#b9caca] uppercase font-bold mb-1">
                Duration (Days)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full bg-[#262A33] border border-[#2D333D] focus:border-[#00dce5] rounded px-3 py-1.5 text-data-mono text-[12px] text-[#e2e2e8] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2D333D]">
            <button
              type="button"
              onClick={() => setIsAddTaskModalOpen(false)}
              className="px-4 py-2 rounded bg-[#262A33] hover:bg-[#282a2e] text-[#e2e2e8] font-body-sm text-[13px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#00dce5] hover:bg-[#63f7ff] text-[#003739] font-body-sm text-[13px] font-bold flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,220,229,0.4)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
