import express from 'express';
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { createWriteStream, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pipeline } from 'node:stream/promises';
import { initialArtists, initialAuditLogs, initialCuts, initialEpisodes, initialProjects, initialTimelineData } from '../src/data/initialData';
import { reviewTimecode } from '../src/utils/reviewTimecode';
import type { ProductionCut, SharedReview, TimecodeAnnotation, WorkspaceData, WorkspaceSnapshot } from '../src/types';

const secret = process.env.RYUZY_TEAM_KEY ?? '';
if (secret.length < 32 || secret.length > 512) throw new Error('Set RYUZY_TEAM_KEY to a random value between 32 and 512 characters.');

const app = express();
app.disable('x-powered-by');

const frontend = resolve('dist');
const dataDirectory = resolve(process.env.RYUZY_DATA_DIR || '.ryuzy-data');
const relativeData = relative(frontend, dataDirectory);
if (relativeData !== '..' && !relativeData.startsWith(`..${sep}`)) {
  throw new Error('RYUZY_DATA_DIR must be outside the public dist directory.');
}
const mediaDirectory = resolve(dataDirectory, 'media');
mkdirSync(mediaDirectory, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(resolve(dataDirectory, 'workspace.sqlite'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, data TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, content_type TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS review_links (
    token TEXT PRIMARY KEY, cut_id TEXT NOT NULL, version TEXT NOT NULL, source TEXT NOT NULL, expires INTEGER NOT NULL,
    UNIQUE (cut_id, version)
  );
`);

const seed: WorkspaceData = {
  projects: initialProjects, episodes: initialEpisodes, cuts: initialCuts, artists: initialArtists,
  timeline: initialTimelineData, auditLogs: initialAuditLogs,
};
db.prepare('INSERT OR IGNORE INTO workspace VALUES (1, 0, ?)').run(JSON.stringify(seed));
const selectRevision = db.prepare('SELECT revision FROM workspace WHERE id = 1');
const selectWorkspace = db.prepare('SELECT revision, data FROM workspace WHERE id = 1');
const saveWorkspace = db.prepare('UPDATE workspace SET revision = revision + 1, data = ? WHERE id = 1 AND revision = ?');
const findSession = db.prepare('SELECT 1 FROM sessions WHERE hash = ? AND expires > ?');
const findMedia = db.prepare('SELECT content_type FROM media WHERE id = ?');
const findLink = db.prepare('SELECT * FROM review_links WHERE token = ? AND expires > ?');
const currentLink = db.prepare('SELECT token, expires, source FROM review_links WHERE cut_id = ? AND version = ? AND expires > ?');

const week = 7 * 24 * 60 * 60 * 1000;
const cookieName = 'ryuzy_session';
const digest = (value: string) => createHash('sha256').update(value).digest();
const secretDigest = digest(secret);
const hashSession = (token: string) => createHmac('sha256', secret).update(token).digest('hex');
const secureCookie = process.env.RYUZY_INSECURE_COOKIE !== '1';
const cookieOptions = { httpOnly: true, sameSite: 'strict' as const, secure: secureCookie, path: '/' };
const videoTypes = new Set(['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']);
const uploadLimit = 100 * 1024 * 1024;
const mediaPrefix = '/api/media/';
const opaqueToken = () => randomBytes(32).toString('base64url');

function snapshot(): WorkspaceSnapshot {
  const row = selectWorkspace.get() as {revision: number; data: string};
  return { revision: row.revision, data: JSON.parse(row.data) };
}

function sessionHash(req: express.Request) {
  const token = req.headers.cookie?.split(/;\s*/).find(cookie => cookie.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? hashSession(token) : '';
}

function requireTeam(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!findSession.get(sessionHash(req), Date.now())) {
    res.status(401).json({ error: 'Sign in to the studio to continue.' });
    return;
  }
  next();
}

function mediaId(source: string) {
  const id = source.startsWith(mediaPrefix) ? source.slice(mediaPrefix.length) : '';
  return /^[a-f0-9-]{36}$/.test(id) ? id : null;
}

function playableSource(source: string) {
  const id = mediaId(source);
  if (id) return findMedia.get(id) ? source : null;
  const url = URL.canParse(source) ? new URL(source) : null;
  return url?.protocol === 'https:' && !url.username && !url.password ? url.href : null;
}

function versionSource(cut: ProductionCut, version: string) {
  const source = version === cut.version ? cut.videoUrl : cut.versions?.find(item => item.version === version)?.previewUrl;
  return typeof source === 'string' ? playableSource(source) : null;
}

function streamMedia(id: string | null, res: express.Response, next: express.NextFunction) {
  const media = id && findMedia.get(id) as { content_type: string } | undefined;
  if (!id || !media) return res.status(404).json({ error: 'Video unavailable.' });
  res.type(media.content_type).sendFile(id, { root: mediaDirectory, cacheControl: false }, error => {
    if (error) next(error);
  });
}

type LinkRow = { cut_id: string; version: string; source: string; expires: number };

function review(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const link = findLink.get(token, Date.now()) as LinkRow | undefined;
  if (!link) return null;
  const state = snapshot();
  const cut = state.data.cuts.find(item => item.id === link.cut_id);
  const source = cut && versionSource(cut, link.version);
  if (!cut || !source || source !== link.source) return null;
  const fps = state.data.projects.find(project => project.id === cut.projectId)?.fps ?? 24;
  return { link, state, cut, source, fps: Number.isFinite(fps) && fps > 0 && fps <= 240 ? fps : 24 };
}

function reviewResponse(result: NonNullable<ReturnType<typeof review>>, token: string): SharedReview {
  const { link, cut, source, fps } = result;
  return {
    cutCode: cut.code,
    version: link.version,
    videoUrl: mediaId(source) ? `/api/review/${token}/video` : source,
    fps,
    annotations: (cut.timecodeAnnotations ?? [])
      .filter(item => (item.version ?? cut.version) === link.version && item.role === 'Client')
      .sort((first, second) => first.seconds - second.seconds),
    approvalStatus: link.version === cut.version ? cut.approvalStatus : null,
  };
}

app.use((_req, res, next) => {
  res.set({ 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' });
  next();
});

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.get('X-Ryuzy-Request') !== '1') {
    res.status(403).json({ error: 'Request must come from the studio.' });
    return;
  }
  next();
});
app.use('/api', express.json({ limit: '8mb' }));

// Keep a bounded global login budget. The studio key is a generated secret, not a human password.
let loginWindow = 0;
let failedLogins = 0;
app.get('/api/session', (req, res) => {
  res.json({ authenticated: Boolean(findSession.get(sessionHash(req), Date.now())) });
});
app.post('/api/session', (req, res) => {
  const now = Date.now();
  if (now >= loginWindow) {
    loginWindow = now + 60_000;
    failedLogins = 0;
  }
  if (failedLogins >= 20) return res.status(429).json({ error: 'Too many attempts. Try again in a minute.' });
  const key = req.body?.key;
  if (typeof key !== 'string' || key.length > 512 || !timingSafeEqual(digest(key), secretDigest)) {
    failedLogins++;
    return res.status(401).json({ error: 'Invalid studio access key.' });
  }
  const token = opaqueToken();
  db.prepare('DELETE FROM sessions WHERE expires <= ?').run(now);
  db.prepare('INSERT INTO sessions VALUES (?, ?)').run(hashSession(token), now + week);
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: week }).json({ authenticated: true });
});
app.delete('/api/session', (req, res) => {
  db.prepare('DELETE FROM sessions WHERE hash = ?').run(sessionHash(req));
  res.clearCookie(cookieName, cookieOptions).json({ authenticated: false });
});

app.get('/api/workspace', requireTeam, (req, res) => {
  if (typeof req.query.revision === 'string') {
    const row = selectRevision.get();
    if (String(row?.revision) === req.query.revision) return res.json({ unchanged: true });
  }
  res.json(snapshot());
});
app.put('/api/workspace', requireTeam, (req, res) => {
  const { revision, data } = req.body ?? {};
  const collections = ['projects', 'episodes', 'cuts', 'artists', 'timeline', 'auditLogs'] as const;
  if (!Number.isSafeInteger(revision) || !data?.projects?.length ||
      !collections.every(key => Array.isArray(data[key]) &&
        data[key].every((entry: { id?: unknown } | null) => typeof entry?.id === 'string'))) {
    return res.status(400).json({ error: 'Invalid workspace data.' });
  }
  const result = saveWorkspace.run(JSON.stringify(data), revision);
  res.status(result.changes ? 200 : 409).json(snapshot());
});

app.post('/api/media', requireTeam, async (req, res, next) => {
  const type = req.get('content-type') ?? '';
  const length = Number(req.get('content-length'));
  if (!videoTypes.has(type)) return res.status(415).json({ error: 'Choose an MP4, WebM, Ogg, or MOV video.' });
  if (!Number.isSafeInteger(length) || length < 1 || length > uploadLimit) {
    return res.status(413).json({ error: 'Use a video file up to 100 MB.' });
  }
  const id = randomUUID();
  const temporary = resolve(mediaDirectory, `${id}.upload`);
  const destination = resolve(mediaDirectory, id);
  try {
    await pipeline(req, createWriteStream(temporary, { flags: 'wx', mode: 0o600 }));
    renameSync(temporary, destination);
    db.prepare('INSERT INTO media VALUES (?, ?)').run(id, type);
    res.status(201).json({ url: `${mediaPrefix}${id}` });
  } catch (error) {
    rmSync(temporary, { force: true });
    rmSync(destination, { force: true });
    next(error);
  }
});
app.get('/api/media/:id', requireTeam, (req, res, next) => streamMedia(mediaId(`${mediaPrefix}${req.params.id}`), res, next));

const teamLinkRoute = '/api/cuts/:id/versions/:version/link';
app.get(teamLinkRoute, requireTeam, (req, res) => {
  const link = currentLink.get(req.params.id, req.params.version, Date.now()) as { token: string; expires: number; source: string } | undefined;
  const cut = snapshot().data.cuts.find(item => item.id === req.params.id);
  res.json({ link: link && cut && link.source === versionSource(cut, req.params.version) ? { token: link.token, expiresAt: new Date(link.expires).toISOString() } : null });
});
app.post(teamLinkRoute, requireTeam, (req, res) => {
  const { id, version } = req.params;
  const cut = snapshot().data.cuts.find(item => item.id === id);
  const source = cut && versionSource(cut, version);
  if (!source) return res.status(409).json({ error: 'Wait for team sync or submit a shared video first.' });
  const existing = currentLink.get(id, version, Date.now()) as { token: string; expires: number; source: string } | undefined;
  if (existing?.source === source) return res.json({ link: { token: existing.token, expiresAt: new Date(existing.expires).toISOString() } });
  const token = opaqueToken();
  const expires = Date.now() + week;
  db.prepare('INSERT OR REPLACE INTO review_links VALUES (?, ?, ?, ?, ?)').run(token, id, version, source, expires);
  res.status(201).json({ link: { token, expiresAt: new Date(expires).toISOString() } });
});
app.delete(teamLinkRoute, requireTeam, (req, res) => {
  db.prepare('DELETE FROM review_links WHERE cut_id = ? AND version = ?').run(req.params.id, req.params.version);
  res.json({ link: null });
});

app.get('/api/review/:token', (req, res) => {
  const result = review(req.params.token);
  if (!result) return res.status(404).json({ error: 'This review link is unavailable or has expired.' });
  res.json(reviewResponse(result, req.params.token));
});
app.get('/api/review/:token/video', (req, res, next) => {
  const result = review(req.params.token);
  return streamMedia(result ? mediaId(result.source) : null, res, next);
});
app.post('/api/review/:token', (req, res) => {
  const result = review(req.params.token);
  if (!result) return res.status(404).json({ error: 'This review link is unavailable or has expired.' });
  const { state, cut, link, fps } = result;
  const author = typeof req.body?.author === 'string' ? req.body.author.trim() : '';
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const { action, seconds } = req.body ?? {};
  if (!author || author.length > 80) return res.status(400).json({ error: 'Enter a reviewer name up to 80 characters.' });

  const timestamp = new Date().toISOString();
  let updated: ProductionCut;
  if (action === 'comment') {
    if (!text || text.length > 1500 || !Number.isFinite(seconds) || seconds < 0 || seconds > 86400) {
      return res.status(400).json({ error: 'Enter a valid timestamp and note up to 1,500 characters.' });
    }
    const { frame, timecode } = reviewTimecode(seconds, fps);
    const annotation: TimecodeAnnotation = {
      id: randomUUID(), version: link.version, seconds, frameNumber: frame, timecode,
      author, role: 'Client', text, resolved: false, createdAt: timestamp,
    };
    updated = { ...cut, timecodeAnnotations: [...(cut.timecodeAnnotations ?? []), annotation] };
  } else if (action === 'approve' || action === 'revise') {
    if (link.version !== cut.version) return res.status(409).json({ error: 'Ask the studio for the latest version before making a decision.' });
    if (req.body.expectedApproval !== cut.approvalStatus) return res.status(409).json({ error: 'The approval status changed. Review the current status before deciding.' });
    const approvalStatus = action === 'approve' ? 'Approved' : 'Revision';
    updated = { ...cut, approvalStatus, reviewStatus: approvalStatus, workflowStatus: action === 'approve' ? 'Done' : 'Revision' };
  } else {
    return res.status(400).json({ error: 'Invalid review action.' });
  }

  updated.updatedAt = timestamp;
  updated.lastModifiedBy = author;
  state.data.cuts = state.data.cuts.map(item => item.id === cut.id ? updated : item);
  const log: WorkspaceData['auditLogs'][number] = {
    id: randomUUID(), timestamp, timeAgo: 'Just now', user: author, target: cut.code,
    action: action === 'comment' ? 'Client added a frame note' : action === 'approve' ? 'Client approved video' : 'Client requested changes',
    detail: link.version, type: action === 'comment' ? 'comment' : 'approval',
  };
  state.data.auditLogs = [log, ...state.data.auditLogs].slice(0, 250);
  const saved = saveWorkspace.run(JSON.stringify(state.data), state.revision);
  if (!saved.changes) return res.status(409).json({ error: 'The workspace changed. Try again.' });
  res.json(reviewResponse({ ...result, cut: updated }, req.params.token));
});
app.use('/api', (_req, res) => { res.status(404).json({ error: 'API route unavailable.' }); });

app.use(express.static(frontend, { index: false }));
app.get(['/', '/review/:token'], (_req, res) => {
  res.set('Cache-Control', 'no-store').sendFile(resolve(frontend, 'index.html'));
});
app.use((error: { status?: number }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) return next(error);
  const status = error.status && error.status >= 400 && error.status <= 599 ? error.status : 500;
  res.status(status).json({ error: status === 500 ? 'Could not complete the request.' : 'The request could not be accepted.' });
});

if (!existsSync(resolve(frontend, 'index.html'))) throw new Error('Run npm run build before starting the server.');
const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`Ryuzy Studio listening on port ${port}`));
