import React, { useState } from 'react';
import { Check, Upload } from 'lucide-react';
import { useProduction } from '../context/ProductionContext';
import { saveReviewVideo } from '../services/reviewMedia';
import { teamApi } from '../services/teamApi';
import { ReviewPlayer, field, button, primary } from './ReviewPlayer';
import { ReviewLinkControl } from './ReviewLinkControl';
import type { ProductionCut } from '../types';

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
  const { uploadVideoToCut, moveCut, addTimecodeAnnotation, resolveTimecodeAnnotation, isShared, teamSync } = useProduction();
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
        videoUrl = isShared ? (await teamApi<{ url: string }>('/api/media', { method: 'POST', body: file })).url
          : await saveReviewVideo(file);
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
        <p className="text-sm text-slate-400">{isShared ? 'Files up to 100 MB are stored in the team workspace.' : 'Files and feedback are saved in this browser.'}</p>
        <button className={primary + ' justify-self-end'} disabled={submitting}>{submitting ? 'Saving…' : 'Send to review queue'}</button>
        {attachmentError && <p role="alert" className="text-sm text-red-300 sm:col-span-2">{attachmentError}</p>}
      </form>}
      {isShared && source && <ReviewLinkControl key={version} cutId={cut.id} version={version} synced={teamSync.status === 'synced'} />}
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
