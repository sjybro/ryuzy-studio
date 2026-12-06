import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { WorkspaceData, WorkspaceSnapshot } from '../types';
import { TeamApiError, teamApi } from '../services/teamApi';

type SyncStatus = 'synced' | 'saving' | 'offline' | 'conflict' | 'expired';
type Entry = { id: string; projectId?: string };
const same = (first: unknown, second: unknown) => JSON.stringify(first) === JSON.stringify(second);

function mergeCollection<T extends Entry>(
  base: T[], local: T[], incoming: T[], key: (item: T) => string = item => item.id,
) {
  const previous = new Map(base.map(item => [key(item), item]));
  const pending = new Map(local.map(item => [key(item), item]));
  const remote = new Map(incoming.map(item => [key(item), item]));
  const merged: T[] = [];
  const conflicts: string[] = [];
  for (const id of new Set([...remote.keys(), ...pending.keys()])) {
    const before = previous.get(id);
    const mine = pending.get(id);
    const theirs = remote.get(id);
    const changed = !same(before, mine);
    if (changed && !same(before, theirs) && !same(mine, theirs)) conflicts.push(id);
    const item = changed ? mine : theirs;
    if (item) merged.push(item);
  }
  return { merged, conflicts };
}

function mergeWorkspace(base: WorkspaceData, local: WorkspaceData, incoming: WorkspaceData) {
  const projects = mergeCollection(base.projects, local.projects, incoming.projects);
  const episodes = mergeCollection(base.episodes, local.episodes, incoming.episodes, episode => `${episode.projectId}/${episode.id}`);
  const cuts = mergeCollection(base.cuts, local.cuts, incoming.cuts);
  const artists = mergeCollection(base.artists, local.artists, incoming.artists);
  const timeline = mergeCollection(base.timeline, local.timeline, incoming.timeline);
  const auditLogs = mergeCollection(base.auditLogs, local.auditLogs, incoming.auditLogs);
  return {
    data: {
      projects: projects.merged, episodes: episodes.merged, cuts: cuts.merged, artists: artists.merged,
      timeline: timeline.merged, auditLogs: auditLogs.merged.sort((first, second) => second.timestamp.localeCompare(first.timestamp)).slice(0, 250),
    },
    conflicts: [...projects.conflicts, ...episodes.conflicts, ...cuts.conflicts, ...artists.conflicts, ...timeline.conflicts],
  };
}

type Conflict = { remote: WorkspaceSnapshot };

export function useTeamSync(initial: WorkspaceSnapshot | undefined, data: WorkspaceData, apply: (data: WorkspaceData) => void) {
  const baseline = useRef(initial);
  const latest = useRef(data);
  const applyRef = useRef(apply);
  const [status, setStatus] = useState<SyncStatus>('synced');
  const conflict = useRef<Conflict | null>(null);
  const [conflictCount, setConflictCount] = useState(0);

  useLayoutEffect(() => {
    latest.current = data;
    applyRef.current = apply;
  }, [data, apply]);

  useEffect(() => {
    if (!initial) return;
    const controller = new AbortController();
    let running = false;
    const signal = controller.signal;

    async function sync() {
      const base = baseline.current;
      if (!base || running || conflict.current) return;
      running = true;
      try {
        let incoming: WorkspaceSnapshot;
        const pending = latest.current;
        if (!same(base.data, pending)) {
          setStatus('saving');
          try {
            incoming = await teamApi<WorkspaceSnapshot>('/api/workspace', {
              method: 'PUT', body: { revision: base.revision, data: pending }, signal,
            });
            if (signal.aborted) return;
            // If another writer advanced the server before it responded, rebase on the save we did.
            const saved: WorkspaceSnapshot = { revision: base.revision + 1, data: pending };
            baseline.current = saved;
            if (incoming.revision === saved.revision) {
              setStatus(same(pending, latest.current) ? 'synced' : 'saving');
              return;
            }
          } catch (error) {
            if (!(error instanceof TeamApiError) || error.status !== 409) throw error;
            incoming = await teamApi<WorkspaceSnapshot>('/api/workspace', { signal });
          }
        } else {
          const result = await teamApi<WorkspaceSnapshot | { unchanged: true }>(
            `/api/workspace?revision=${base.revision}`, { signal },
          );
          if (signal.aborted) return;
          if ('unchanged' in result) {
            setStatus(same(base.data, latest.current) ? 'synced' : 'saving');
            return;
          }
          incoming = result;
        }
        if (signal.aborted) return;
        const previous = baseline.current ?? base;
        if (previous.revision === incoming.revision) {
          setStatus('synced');
          return;
        }
        const merged = same(previous.data, latest.current)
          ? { data: incoming.data, conflicts: [] }
          : mergeWorkspace(previous.data, latest.current, incoming.data);
        if (merged.conflicts.length) {
          conflict.current = { remote: incoming };
          setConflictCount(merged.conflicts.length);
          setStatus('conflict');
          return;
        }
        baseline.current = incoming;
        latest.current = merged.data;
        applyRef.current(merged.data);
        setStatus(same(merged.data, incoming.data) ? 'synced' : 'saving');
      } catch (error) {
        if (signal.aborted) return;
        setStatus(error instanceof TeamApiError && error.status === 401 ? 'expired' : 'offline');
      } finally {
        running = false;
      }
    }

    const timer = window.setInterval(sync, 1500);
    void sync();
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [initial]);

  useEffect(() => {
    if (!initial) return;
    const preventLoss = (event: BeforeUnloadEvent) => {
      if (baseline.current && !same(baseline.current.data, latest.current)) event.preventDefault();
    };
    window.addEventListener('beforeunload', preventLoss);
    return () => window.removeEventListener('beforeunload', preventLoss);
  }, [initial]);

  function resolveConflict() {
    const pending = conflict.current;
    const base = baseline.current;
    if (!pending || !base) return;
    // The merge keeps local values for conflicts. Reversing the two sides keeps the team values
    // for those items and preserves edits on items that only this browser changed.
    const merged = mergeWorkspace(base.data, pending.remote.data, latest.current).data;
    conflict.current = null;
    baseline.current = pending.remote;
    latest.current = merged;
    applyRef.current(merged);
    setConflictCount(0);
    setStatus(same(merged, pending.remote.data) ? 'synced' : 'saving');
  }

  const dirty = Boolean(baseline.current && !same(baseline.current.data, data));
  return { status: status === 'synced' && dirty ? 'saving' : status, conflictCount, resolveConflict };
}
