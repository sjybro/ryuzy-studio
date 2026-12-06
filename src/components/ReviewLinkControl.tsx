import { useEffect, useState } from 'react';
import { Link2 } from 'lucide-react';
import type { ReviewLink } from '../types';
import { teamApi } from '../services/teamApi';
import { button, field } from './ReviewPlayer';

export function ReviewLinkControl({ cutId, version, synced }: { cutId: string; version: string; synced: boolean }) {
  const [link, setLink] = useState<ReviewLink | null>(null);
  const [pending, setPending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState('');
  const route = `/api/cuts/${encodeURIComponent(cutId)}/versions/${encodeURIComponent(version)}/link`;
  const url = link ? new URL(`/review/${link.token}`, window.location.origin).href : '';

  useEffect(() => {
    const controller = new AbortController();
    teamApi<{ link: ReviewLink | null }>(route, { signal: controller.signal }).then(result => {
      setLink(result.link);
    }).catch(error => {
      if (!controller.signal.aborted) setMessage(error.message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoaded(true);
    });
    return () => controller.abort();
  }, [route]);

  async function update(method: 'POST' | 'DELETE') {
    setPending(true);
    setMessage('');
    try {
      const result = await teamApi<{ link: ReviewLink | null }>(route, { method });
      setLink(result.link);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not update the review link.');
    } finally {
      setPending(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Link copied.');
    } catch {
      setMessage('Select the review URL to copy it.');
    }
  }

  return (
    <section className="space-y-2 rounded-xl border border-slate-800 bg-[#111317] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">Client review link · {version}</h2>
          <p className="text-xs text-slate-400">Anyone with the link can view this version and leave feedback for seven days.</p>
        </div>
        {link ? <div className="flex gap-2">
          <button className={button} onClick={copy}>Copy link</button>
          <button className={button} onClick={() => void update('DELETE')} disabled={pending}>Revoke link</button>
        </div> : <button className={button} disabled={!synced || !loaded || pending} onClick={() => void update('POST')}>
          <Link2 size={16} /> Create client link
        </button>}
      </div>
      {link && <div className="space-y-1">
        <input aria-label="Client review URL" className={field} readOnly value={url} onFocus={event => event.currentTarget.select()} />
        <p className="text-xs text-slate-400">Expires {new Date(link.expiresAt).toLocaleString()}</p>
      </div>}
      {!synced && !link && <p className="text-xs text-slate-400">The link can be created after team sync.</p>}
      {message && <p role="status" className="text-xs text-slate-300">{message}</p>}
    </section>
  );
}
