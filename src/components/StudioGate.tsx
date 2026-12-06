import { useEffect, useState } from 'react';
import type { ReactNode, FormEvent } from 'react';
import type { WorkspaceSnapshot } from '../types';
import { TeamApiError, teamApi } from '../services/teamApi';
import { button, field, primary } from './ReviewPlayer';

type Mode = 'loading' | 'local' | 'signin' | 'shared' | 'error';

export function StudioGate({ children }: {
  children: (workspace: WorkspaceSnapshot | undefined, signOut?: () => Promise<void>) => ReactNode;
}) {
  const [mode, setMode] = useState<Mode>('loading');
  const [workspace, setWorkspace] = useState<WorkspaceSnapshot>();
  const [key, setKey] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function open() {
      try {
        const response = await fetch('/api/session', { signal: controller.signal, cache: 'no-store' });
        if (controller.signal.aborted) return;
        if (response.status === 404 || (response.ok && response.headers.get('Content-Type')?.includes('text/html'))) {
          setMode('local');
          return;
        }
        if (!response.ok) throw new Error('Could not reach the studio server.');
        const { authenticated } = await response.json();
        if (authenticated) {
          const state = await teamApi<WorkspaceSnapshot>('/api/workspace', { signal: controller.signal });
          if (controller.signal.aborted) return;
          setWorkspace(state);
          setMode('shared');
        } else {
          setMode('signin');
        }
      } catch (problem) {
        if (controller.signal.aborted) return;
        if (problem instanceof TeamApiError && problem.status === 401) {
          setMode('signin');
          return;
        }
        setError('Could not connect to the studio workspace.');
        setMode('error');
      }
    }
    void open();
    return () => controller.abort();
  }, []);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      await teamApi('/api/session', { method: 'POST', body: { key } });
      setWorkspace(await teamApi<WorkspaceSnapshot>('/api/workspace'));
      setKey('');
      setMode('shared');
    } catch (problem) {
      setError(problem instanceof TeamApiError && problem.status === 401
        ? 'Check your access key and use the studio HTTPS address.' : 'Could not sign in. Try again shortly.');
    } finally {
      setPending(false);
    }
  }

  async function signOut() {
    await teamApi('/api/session', { method: 'DELETE' });
    setWorkspace(undefined);
    setMode('signin');
  }

  if (mode === 'local') return children(undefined);
  if (mode === 'shared' && workspace) return children(workspace, signOut);
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <section className="w-full max-w-md space-y-5 rounded-2xl border border-slate-800 bg-[#111317] p-6 sm:p-8">
        <img src="/logo/RYUZY_Logo_Horizontal.png" alt="Ryuzy Studio" className="h-9 w-auto" />
        <h1 className="text-2xl font-semibold">Studio workspace</h1>
        {mode === 'loading' && <p role="status" className="text-sm text-slate-400">Connecting to the studio…</p>}
        {mode === 'signin' && <form className="space-y-4" onSubmit={signIn}>
          <label className="block space-y-1 text-sm text-slate-300">
            <span>Studio access key</span>
            <input className={field} type="password" autoComplete="current-password" maxLength={512}
              value={key} onChange={event => setKey(event.target.value)} autoFocus required />
          </label>
          <button className={primary} disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
        </form>}
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        {mode === 'error' && <button className={button} onClick={() => window.location.reload()}>Retry connection</button>}
      </section>
    </main>
  );
}
