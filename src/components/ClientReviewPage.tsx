import { useEffect, useState } from 'react';
import { Film } from 'lucide-react';
import type { SharedReview } from '../types';
import { TeamApiError, teamApi } from '../services/teamApi';
import { ReviewPlayer } from './ReviewPlayer';

export function ClientReviewPage({ token }: { token: string }) {
  const [review, setReview] = useState<SharedReview>();
  const [error, setError] = useState('');
  const route = `/api/review/${token}`;

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const result = await teamApi<SharedReview>(route, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setReview(result);
        setError('');
      } catch (problem) {
        if (controller.signal.aborted) return;
        if (problem instanceof TeamApiError && problem.status === 404) setReview(undefined);
        setError(problem instanceof Error ? problem.message : 'Could not load this review.');
      }
    }
    void refresh();
    return () => controller.abort();
  }, [route]);

  async function send(body: { author: string; action: string; seconds?: number; text?: string; expectedApproval?: SharedReview['approvalStatus'] }) {
    try {
      setReview(await teamApi<SharedReview>(route, { method: 'POST', body }));
    } catch (problem) {
      if (problem instanceof TeamApiError && problem.status === 409) {
        setReview(await teamApi<SharedReview>(route));
      }
      throw problem;
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-6 px-4 py-8 sm:px-8">
      <header className="border-b border-slate-800 pb-5">
        <p className="flex items-center gap-2 text-sm text-[#00dce5]"><Film size={18} /> Ryuzy Studio</p>
        <h1 className="mt-2 text-2xl font-semibold">{review ? `${review.cutCode} · ${review.version}` : 'Client video review'}</h1>
        {review && <p className="mt-1 text-sm text-slate-400">{review.approvalStatus === null ? 'Previous version · Feedback only' : `Approval · ${review.approvalStatus}`}</p>}
      </header>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {!review && !error && <p role="status" className="text-sm text-slate-400">Loading video review…</p>}
      {review && <ReviewPlayer source={review.videoUrl} fps={review.fps} annotations={review.annotations}
        approval={review.approvalStatus ?? undefined}
        onComment={(seconds, _frame, _timecode, author, text) => send({ action: 'comment', seconds, author, text })}
        onDecision={review.approvalStatus === null ? undefined : (action, author) => send({ action, author, expectedApproval: review.approvalStatus })} />}
    </main>
  );
}
