import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Film, Upload } from 'lucide-react';
import { useProduction } from '../context/ProductionContext';
import { readReviewVideo, saveReviewVideo } from '../services/reviewMedia';
import type { ProductionCut } from '../types';

const field = 'w-full rounded-lg border border-slate-700 bg-[#1A1D23] px-3 py-2 text-sm';
const button = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800 disabled:opacity-40';
const primary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-[#00dce5] px-4 py-2 text-sm font-semibold text-[#003739] hover:bg-[#63f7ff] disabled:opacity-40';

export function VideoApprovalView() {
  const { cuts, currentProject, currentEpisode, selectedApprovalCutId, setSelectedApprovalCutId } = useProduction();
  const cut = cuts.find(item => item.id === selectedApprovalCutId) ?? cuts[0];
  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">{currentProject.name} / {currentEpisode}</p>
          <h1 className="mt-1 text-2xl font-semibold">Video Review</h1>
        </div>
        {cut && <label className="w-full text-sm text-slate-300 sm:w-80">
          Cut
          <select className={field} value={cut.id} onChange={event => setSelectedApprovalCutId(event.target.value)}>
            {cuts.map(item => <option key={item.id} value={item.id}>{item.code} · {item.animatorName || 'Unassigned'}</option>)}
          </select>
        </label>}
      </header>
      {cut ? <CutReview key={cut.id} cut={cut} fps={currentProject.fps || 24} /> :
        <p className="rounded-xl border border-slate-800 p-8 text-slate-400">Add a cut to this episode to start a video review.</p>}
    </section>
  );
}

function CutReview({ cut, fps }: { cut: ProductionCut; fps: number }) {
  const { uploadVideoToCut, moveCut, addTimecodeAnnotation, resolveTimecodeAnnotation } = useProduction();
  const [historyVersion, setHistoryVersion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [attachmentError, setAttachmentError] = useState('');
  const [showSubmission, setShowSubmission] = useState(false);
  const history = cut.versions?.find(version => version.version === historyVersion);
  const version = history?.version ?? cut.version;
  const source = history?.previewUrl ?? cut.videoUrl;
  const annotations = (cut.timecodeAnnotations ?? [])
    .filter(annotation => (annotation.version ?? cut.version) === version)
    .sort((first, second) => first.seconds - second.seconds);

  async function submitVersion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get('video');
    const link = String(data.get('link') ?? '').trim();
    setAttachmentError('');
    setSubmitting(true);
    try {
      let videoUrl: string;
      const hasFile = file instanceof File && file.size > 0;
      if (hasFile && link) throw new Error('Choose a video file or enter a link.');
      if (hasFile) {
        if (!file.type.startsWith('video/')) throw new Error('Choose a video file supported by your browser.');
        videoUrl = await saveReviewVideo(file);
      } else {
        const url = URL.canParse(link) ? new URL(link) : null;
        if (!url || url.protocol !== 'https:' || url.username || url.password) {
          throw new Error('Enter an HTTPS link to a playable video file.');
        }
        videoUrl = url.href;
      }
      uploadVideoToCut(cut.id, {
        videoUrl,
        title: hasFile ? file.name : cut.code,
        notes: String(data.get('notes') ?? '').trim(),
        fileSize: hasFile ? `${(file.size / 1048576).toFixed(1)} MB` : '',
      });
      setHistoryVersion('');
      setShowSubmission(false);
    } catch (error) {
      setAttachmentError(error instanceof Error ? error.message : 'Could not save this video.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#111317] p-4">
        <div>
          <p className="font-semibold">{cut.code} <span className="text-sm font-normal text-slate-400">· {cut.sequenceName}</span></p>
          <p className="mt-1 text-sm text-slate-300">Approval · {cut.approvalStatus}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="flex items-center gap-2 text-sm">
            Version
            <select aria-label="Version" className={field} value={historyVersion} onChange={event => setHistoryVersion(event.target.value)}>
              <option value="">{cut.version} · Latest</option>
              {cut.versions?.filter(item => item.version !== cut.version).map(item =>
                <option key={item.version} value={item.version}>{item.version}</option>)}
            </select>
          </label>
          <button className={primary} onClick={() => { setShowSubmission(!showSubmission); setAttachmentError(''); }} disabled={submitting}>
            <Upload size={16} /> Submit version
          </button>
        </div>
      </div>
      {showSubmission && <form onSubmit={submitVersion} className="grid gap-3 rounded-xl border border-slate-800 p-4 sm:grid-cols-2">
        <label className="text-sm">Video file<input className={field} type="file" name="video" accept="video/*" disabled={submitting} /></label>
        <label className="text-sm">Or direct video URL<input className={field} type="url" name="link" placeholder="https://…/review.mp4" disabled={submitting} /></label>
        <label className="text-sm sm:col-span-2">Version notes<textarea className={field} rows={2} name="notes" disabled={submitting} /></label>
        <p className="text-sm text-slate-400">Files and feedback are saved in this browser.</p>
        <button className={primary + ' justify-self-end'} disabled={submitting}>{submitting ? 'Saving…' : 'Send to review queue'}</button>
        {attachmentError && <p role="alert" className="text-sm text-red-300 sm:col-span-2">{attachmentError}</p>}
      </form>}
      {history?.notes && <p className="text-sm text-slate-300">{history.notes}</p>}
      <ReviewPlayer key={`${version}:${source}`} source={source} fps={fps} annotations={annotations}
        onResolve={id => resolveTimecodeAnnotation(cut.id, id)}
        onComment={(seconds, frameNumber, timecode, author, text) => addTimecodeAnnotation(cut.id, {
          version, seconds, frameNumber, timecode, author, text, role: 'Reviewer', resolved: false,
        })}>
        {!historyVersion && source && <div className="flex flex-wrap gap-2">
          <button className={button} disabled={cut.approvalStatus === 'Revision'} onClick={() => moveCut(cut.id, 'Revision', `Requested changes on ${version}`)}>Request changes</button>
          <button className={primary} disabled={cut.approvalStatus === 'Approved'} onClick={() => moveCut(cut.id, 'Done', `Approved ${version}`)}><Check size={16} /> Approve {version}</button>
        </div>}
      </ReviewPlayer>
    </div>
  );
}

type Annotation = NonNullable<ProductionCut['timecodeAnnotations']>[number];

function ReviewPlayer({ source, fps, annotations, onResolve, onComment, children }: {
  source?: string;
  fps: number;
  annotations: Annotation[];
  onResolve: (id: string) => void;
  onComment: (seconds: number, frame: number, timecode: string, author: string, text: string) => void;
  children: React.ReactNode;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [url, setUrl] = useState(source?.startsWith('https://') ? source : '');
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [time, setTime] = useState(0);
  const [text, setText] = useState('');
  const frame = Math.floor(time * fps + 0.0001);
  const pad = (value: number) => String(value).padStart(2, '0');
  const timecode = `${pad(Math.floor(time / 60))}:${pad(Math.floor(time % 60))}.${pad(frame % fps)}`;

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
          if (!ready || !text.trim()) return;
          const name = String(new FormData(event.currentTarget).get('author') ?? '').trim();
          if (!name) return;
          onComment(time, frame, timecode, name, text.trim());
          setText('');
        }}>
          <input className={field} name="author" aria-label="Reviewer name" placeholder="Reviewer name" maxLength={80} required />
          <textarea className={field} aria-label="Frame note" placeholder={`Add a note at ${timecode}`} rows={3} value={text} onChange={event => setText(event.target.value)} onFocus={() => video.current?.pause()} maxLength={1500} required />
          <button className={primary} disabled={!ready || !text.trim()}>Add frame note</button>
        </form>
        <ul className="max-h-[25rem] space-y-2 overflow-y-auto">
          {annotations.map(note => <li key={note.id} className="space-y-2 rounded-lg border border-slate-800 p-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <button className="font-mono text-[#00dce5] disabled:text-slate-400" disabled={!ready} onClick={() => seek(note.seconds)}>{note.timecode}</button>
              <button className="text-xs text-slate-300 underline" onClick={() => onResolve(note.id)}>{note.resolved ? 'Reopen' : 'Resolve'}</button>
            </div>
            <p className={`whitespace-pre-wrap break-words ${note.resolved ? 'text-slate-400 line-through' : ''}`}>{note.text}</p>
            <p className="break-words text-xs text-slate-400">{note.author}</p>
          </li>)}
        </ul>
      </aside>
    </div>
  );
}
