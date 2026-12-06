import React, { useState } from 'react';
import { useProduction } from '../context/ProductionContext';
import { 
  ChevronDown, 
  ChevronRight, 
  Film, 
  Layers, 
  Plus, 
  Calendar as CalendarIcon,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

export const TimelineView: React.FC = () => {
  const { timelineData, setTimelineData, currentEpisode, currentProject, setIsAddTaskModalOpen } = useProduction();

  const [viewMode, setViewMode] = useState<'Days' | 'Weeks' | 'Months'>('Days');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');

  const toggleSequence = (seqId: string) => {
    setTimelineData(prev => prev.map(seq => 
      seq.id === seqId ? { ...seq, isExpanded: !seq.isExpanded } : seq
    ));
  };

  const scheduledSequences = timelineData.map(sequence => {
    const tasks = sequence.scenes.flatMap(scene => scene.subtasks);
    const startDay = tasks.length ? Math.min(...tasks.map(task => task.startDayOffset)) : 0;
    const endDay = Math.max(startDay, ...tasks.map(task => task.startDayOffset + task.durationDays));
    return { ...sequence, startDay, durationDays: endDay - startDay };
  });

  const deptFilters = ['ALL', 'STB', 'LO', 'ANIM', 'COMP'];

  return (
    <div id="timeline-view-container" className="flex flex-col h-[calc(100vh-120px)] bg-[#111317] border border-[#2D333D] rounded overflow-hidden relative">
      {/* Toolbar / Filters matching Image 7 */}
      <div className="h-12 border-b border-[#2D333D] flex flex-wrap items-center justify-between px-4 sm:px-6 bg-[#1a1c20] shrink-0 gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-label-caps text-[10px] text-[#b9caca] uppercase font-bold">VIEW:</span>
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as any)}
              className="bg-[#262A33] border border-[#2D333D] rounded px-2.5 py-1 text-data-mono text-[12px] text-[#e2e2e8] focus:border-[#00dce5] focus:outline-none cursor-pointer"
            >
              <option value="Days">Days (14-Day View)</option>
              <option value="Weeks">Weeks (Monthly Schedule)</option>
              <option value="Months">Months (Series Master)</option>
            </select>
          </div>

          <div className="h-4 w-px bg-[#2D333D] hidden sm:block"></div>

          <div className="flex items-center gap-1.5">
            <span className="font-label-caps text-[10px] text-[#b9caca] uppercase font-bold hidden sm:inline">DEPT:</span>
            <div className="flex gap-1">
              {deptFilters.map(dept => (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  className={`px-2 py-0.5 rounded text-data-mono text-[11px] transition-colors border cursor-pointer ${
                    selectedDept === dept
                      ? 'bg-[#3131c0] text-[#e1e0ff] border-[#c0c1ff]/50 font-bold'
                      : 'bg-[#262A33] text-[#e2e2e8] border-[#2D333D] hover:border-[#00dce5]'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right side: Legend and + Add Task button */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-3 font-data-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-[#F59E0B]">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
              In Progress
            </span>
            <span className="flex items-center gap-1.5 text-[#3B82F6]">
              <span className="w-2 h-2 rounded-full bg-[#3B82F6]"></span>
              Pending
            </span>
            <span className="flex items-center gap-1.5 text-[#10B981]">
              <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
              Approved
            </span>
          </div>

          <button
            onClick={() => setIsAddTaskModalOpen(true)}
            className="px-3 py-1 bg-[#3131c0] hover:bg-[#3d3dd4] text-[#e1e0ff] rounded font-label-caps text-[10px] font-bold flex items-center gap-1.5 border border-[#c0c1ff]/40 shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Task Block</span>
          </button>
        </div>
      </div>

      {/* Main Timeline Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Sequences / Scenes tree */}
        <div className="w-[300px] sm:w-[320px] shrink-0 border-r border-[#2D333D] bg-[#1A1D23] flex flex-col overflow-y-auto select-none">
          {/* Header Row */}
          <div className="h-[32px] border-b border-[#2D333D] flex items-center px-4 bg-[#1a1c20] font-data-mono text-[12px] text-[#849495] sticky top-0 z-10 font-bold">
            <div className="w-8"></div>
            <div className="flex-1">ID / ASSET</div>
            <div className="w-16 text-right">DUR</div>
          </div>

          {/* Sequence & Scene List */}
          {scheduledSequences.map(seq => (
            <div key={seq.id} className="border-b border-[#2D333D]/60">
              {/* Sequence Header */}
              <div 
                onClick={() => toggleSequence(seq.id)}
                className="h-[32px] flex items-center px-3 bg-[#262A33] hover:bg-[#282a2e] cursor-pointer text-[#e9feff] font-bold font-data-mono text-[12px] transition-colors"
              >
                <div className="w-6 flex items-center justify-center">
                  {seq.isExpanded ? <ChevronDown className="w-3.5 h-3.5 text-[#00dce5]" /> : <ChevronRight className="w-3.5 h-3.5 text-[#849495]" />}
                </div>
                <div className="flex-1 truncate flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-[#00dce5]" />
                  <span>{seq.name}</span>
                </div>
                <div className="text-[10px] text-[#849495] font-normal">{Number((seq.durationFrames / (currentProject.fps || 24)).toFixed(1))}s</div>
              </div>

              {/* Scene / Subtask Rows */}
              {seq.isExpanded && seq.scenes.map(scene => (
                <div key={scene.id} className="bg-[#15171C]">
                  {/* Scene Row */}
                  <div className="h-[28px] flex items-center px-4 pl-8 border-b border-[#2D333D]/30 font-data-mono text-[11px] text-[#b9caca]">
                    <div className="flex-1 flex items-center gap-1.5">
                      <Layers className="w-3 h-3 text-[#849495]" />
                      <span className="font-semibold text-[#e2e2e8]">{scene.name}</span>
                    </div>
                    <div className="text-[10px] text-[#849495]">{scene.durationFrames}f</div>
                  </div>

                  {/* Subtask Rows */}
                  {scene.subtasks
                    .filter(t => selectedDept === 'ALL' || t.dept === selectedDept)
                    .map(task => (
                      <div key={task.id} className="h-[28px] flex items-center px-4 pl-12 border-b border-[#2D333D]/20 font-data-mono text-[11px] text-[#849495]">
                        <div className="flex-1 flex items-center gap-2">
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            task.dept === 'ANIM' ? 'bg-[#F59E0B]/20 text-[#F59E0B]' :
                            task.dept === 'LO' ? 'bg-[#3B82F6]/20 text-[#3B82F6]' :
                            task.dept === 'STB' ? 'bg-[#A855F7]/20 text-[#A855F7]' :
                            'bg-[#10B981]/20 text-[#10B981]'
                          }`}>
                            {task.dept}
                          </span>
                          <span className="truncate text-[#e2e2e8]">{task.name}</span>
                        </div>
                        <div className="text-[10px]">{task.durationDays}d</div>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Right Gantt Chart Grid Canvas */}
        <div className="flex-1 bg-[#0F1115] overflow-x-auto flex flex-col">
          {/* Timeline Calendar Header (Days 1 to 14) */}
          <div className="h-[32px] border-b border-[#2D333D] bg-[#1a1c20] flex items-center sticky top-0 z-10 select-none">
            {Array.from({ length: 14 }).map((_, i) => {
              const day = i + 1;
              const isWeekend = day % 7 === 6 || day % 7 === 0;
              return (
                <div 
                  key={i} 
                  className={`w-[68px] h-full flex items-center justify-center font-data-mono text-[11px] border-r border-[#2D333D]/60 shrink-0 ${
                    isWeekend ? 'bg-[#262A33]/40 text-[#849495]' : 'text-[#b9caca]'
                  }`}
                >
                  <span className="font-semibold">D{day}</span>
                  <span className="text-[9px] text-[#849495] ml-1">Nov</span>
                </div>
              );
            })}
          </div>

          {/* Timeline Track Bars Area */}
          <div className="flex-1 flex flex-col">
            {scheduledSequences.map(seq => (
              <div key={seq.id} className="border-b border-[#2D333D]/60">
                {/* Sequence Master Span Bar */}
                <div className="h-[32px] flex items-center relative bg-[#262A33]/30 border-b border-[#2D333D]/20">
                  {/* Grid Lines */}
                  {Array.from({ length: 14 }).map((_, i) => (
                    <div key={i} className="w-[68px] h-full border-r border-[#2D333D]/20 shrink-0"></div>
                  ))}

                  {/* Seq summary bar */}
                  <div 
                    style={{ left: `${seq.startDay * 68}px`, width: `${seq.durationDays * 68}px` }}
                    className="absolute h-5 bg-[#3131c0]/40 border border-[#3131c0] rounded flex items-center px-2 z-1"
                  >
                    <span className="font-data-mono text-[10px] text-[#00dce5] truncate font-bold">
                      {seq.name} Master Span
                    </span>
                  </div>
                </div>

                {/* Scenes / Subtasks Bars */}
                {seq.isExpanded && seq.scenes.map(scene => (
                  <React.Fragment key={scene.id}>
                    <div className="h-[28px] flex items-center relative bg-[#15171C]/50 border-b border-[#2D333D]/20">
                      {Array.from({ length: 14 }).map((_, i) => (
                        <div key={i} className="w-[68px] h-full border-r border-[#2D333D]/20 shrink-0"></div>
                      ))}
                    </div>

                    {scene.subtasks
                      .filter(t => selectedDept === 'ALL' || t.dept === selectedDept)
                      .map(task => {
                        const leftPx = task.startDayOffset * 68;
                        const widthPx = Math.max(task.durationDays * 68 - 4, 30);
                        return (
                          <div key={task.id} className="h-[28px] flex items-center relative border-b border-[#2D333D]/20 hover:bg-[#262A33]/40">
                            {/* Grid vertical markers */}
                            {Array.from({ length: 14 }).map((_, i) => (
                              <div key={i} className="w-[68px] h-full border-r border-[#2D333D]/20 shrink-0"></div>
                            ))}

                            {/* Task Block Bar */}
                            <div 
                              style={{ left: `${leftPx}px`, width: `${widthPx}px` }}
                              className={`absolute h-5 rounded flex items-center justify-between px-2 font-data-mono text-[10px] font-bold border transition-transform hover:scale-[1.02] cursor-pointer shadow-md ${
                                task.status === 'Done' 
                                  ? 'bg-[#10B981]/25 border-[#10B981] text-[#10B981]' 
                                  : task.status === 'WIP'
                                  ? 'bg-[#F59E0B]/25 border-[#F59E0B] text-[#F59E0B]'
                                  : 'bg-[#3B82F6]/25 border-[#3B82F6] text-[#3B82F6]'
                              }`}
                            >
                              <span className="truncate">{task.name}</span>
                              <span className="text-[9px] opacity-80">{task.progressPercent}%</span>
                            </div>
                          </div>
                        );
                      })}
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
