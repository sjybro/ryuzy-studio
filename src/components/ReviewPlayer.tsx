import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Film } from 'lucide-react';
import { reviewTimecode } from '../utils/reviewTimecode';
import { readReviewVideo } from '../services/reviewMedia';
import type { ProductionCut } from '../types';

export const field = 'w-full rounded-lg border border-slate-700 bg-[#1A1D23] px-3 py-2 text-sm';
export const button = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800 disabled:opacity-40';
export const primary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-[#00dce5] px-4 py-2 text-sm font-semibold text-[#003739] hover:bg-[#63f7ff] disabled:opacity-40';

type Annotation = NonNullable<ProductionCut['timecodeAnnotations']>[number];

export function ReviewPlayer({ source, fps, annotations, onResolve, onComment, onDecision, approval, children }: {
  source?: string;
  fps: number;
  annotations: Annotation[];
  onResolve?: (id: string) => void;
  onComment: (seconds: number, frame: number, timecode: string, author: string, text: string) => void | Promise<void>;
  onDecision?: (action: 'approve' | 'revise', author: string) => Promise<void>;
  approval?: ProductionCut['approvalStatus'];
  children?: React.ReactNode;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [url, setUrl] = useState(source?.startsWith('https://') || source?.startsWith('/api/') ? source : '');
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [time, setTime] = useState(0);
  const [author, setAuthor] = useState('');
  const [pending, setPending] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [text, setText] = useState('');
  const { frame, timecode } = reviewTimecode(time, fps);

  useEffect(() => {
    if (!source?.startsWith('local-video:')) return;
    let live = true;
    let objectUrl = '';
    readReviewVideo(source).then(blob => {
      if (!live) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }).catch(() => {
      if (live) setError('This video could not be loaded from browser storage.');
    });
    return () => {
      live = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [source]);

  async function submit(action: () => void | Promise<void>) {
    setPending(true);
    setRequestError('');
    try {
      await action();
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Could not save your feedback.');
    } finally {
      setPending(false);
    }
  }

  function seek(seconds: number) {
    const player = video.current;
    if (!player || !ready) return;
    player.pause();
    player.currentTime = Math.min(player.duration, Math.max(0, seconds));
    setTime(player.currentTime);
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-3">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-black">
          {url ? <video ref={video} src={url} controls preload="metadata" playsInline
            className="aspect-video w-full"
            onLoadedMetadata={() => setReady(true)}
            onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
            onError={() => { setReady(false); setError('Video unavailable. Check the link or submit a playable MP4 or WebM.'); }} /> :
            <div className="flex aspect-video flex-col items-center justify-center gap-3 text-slate-400">
              <Film size={32} /> {source?.startsWith('local-video:') && !error ? 'Loading video…' : 'No playable video for this version'}
            </div>}
          {error && <p role="alert" className="p-3 text-sm text-red-300">{error}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button className={button} disabled={!ready} aria-label="Previous frame" onClick={() => seek((frame - 1) / fps)}><ChevronLeft size={16} /></button>
            <output className="font-mono text-sm text-[#00dce5]">{timecode}</output>
            <button className={button} disabled={!ready} aria-label="Next frame" onClick={() => seek((frame + 1) / fps)}><ChevronRight size={16} /></button>
          </div>
          {ready && children}
        </div>
      </div>
      <aside className="space-y-4 rounded-xl border border-slate-800 bg-[#111317] p-4">
        <h2 className="font-semibold">Frame notes <span className="text-sm font-normal text-slate-400">· {annotations.filter(note => !note.resolved).length} open</span></h2>
        <form className="space-y-2" onSubmit={event => {
          event.preventDefault();
          if (!ready || !author.trim() || !text.trim() || pending) return;
          void submit(async () => {
            const seconds = video.current?.currentTime ?? time;
            const position = reviewTimecode(seconds, fps);
            await onComment(seconds, position.frame, position.timecode, author.trim(), text.trim());
            setText('');
          });
        }}>
          <input className={field} aria-label="Reviewer name" placeholder="Reviewer name" maxLength={80}
            value={author} onChange={event => setAuthor(event.target.value)} required />
          <textarea className={field} aria-label="Frame note" placeholder={`Add a note at ${timecode}`} rows={3} value={text} onChange={event => setText(event.target.value)} onFocus={() => video.current?.pause()} maxLength={1500} required />
          <button className={primary} disabled={!ready || !author.trim() || !text.trim() || pending}>Add frame note</button>
        </form>
        {onDecision && <div className="flex flex-wrap gap-2">
          <button type="button" className={button} disabled={!ready || !author.trim() || pending || approval === 'Revision'}
            onClick={() => void submit(() => onDecision('revise', author.trim()))}>Request changes</button>
          <button type="button" className={primary} disabled={!ready || !author.trim() || pending || approval === 'Approved'}
            onClick={() => void submit(() => onDecision('approve', author.trim()))}>Approve version</button>
        </div>}
        {requestError && <p role="alert" className="text-sm text-red-300">{requestError}</p>}
        <ul className="max-h-[25rem] space-y-2 overflow-y-auto">
          {annotations.map(note => <li key={note.id} className="space-y-2 rounded-lg border border-slate-800 p-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <button className="font-mono text-[#00dce5] disabled:text-slate-400" disabled={!ready} onClick={() => seek(note.seconds)}>{note.timecode}</button>
              {onResolve ? <button className="text-xs text-slate-300 underline" onClick={() => onResolve(note.id)}>{note.resolved ? 'Reopen' : 'Resolve'}</button>
                : note.resolved && <span className="text-xs text-slate-300">Resolved</span>}
            </div>
            <p className={`whitespace-pre-wrap break-words ${note.resolved ? 'text-slate-400 line-through' : ''}`}>{note.text}</p>
            <p className="break-words text-xs text-slate-400">{note.author}</p>
          </li>)}
        </ul>
      </aside>
    </div>
  );
}
