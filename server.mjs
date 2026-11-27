import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieSession from 'cookie-session';
import rateLimit from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 3000);
const sessionSecret = process.env.SESSION_SECRET || '';
const birthdayPassword = process.env.BIRTHDAY_PASSWORD || '';
const secureCookie = process.env.SESSION_COOKIE_SECURE === 'true';
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY || '';
const bucket = 'birthday-world';
const signedUrlSeconds = 900;

// Only these fixed object names may ever be signed; callers cannot choose a path.
const APPROVED_MEDIA = Object.freeze({
  photos: Object.freeze([
    'photos/birthday-girl.jpeg',
    'photos/memory-2.jpeg',
    'photos/memory-3.jpeg',
    'photos/memory-4.jpeg',
    'photos/memory-5.jpeg',
    'photos/memory-6.jpeg'
  ]),
  audio: Object.freeze([
    'audio/vijay-wish.mp3',
    'audio/birthday-song.mp3'
  ])
});

// Local assets mapped to protected keys so personal media stays behind the gate session.
const LOCAL_ASSETS = Object.freeze({
  'birthday-girl.jpeg': { mediaKey: 'photos/birthday-girl.jpeg', file: 'assets/1.jpeg' },
  'memory-2.jpeg': { mediaKey: 'photos/memory-2.jpeg', file: 'assets/2.jpeg' },
  'memory-3.jpeg': { mediaKey: 'photos/memory-3.jpeg', file: 'assets/3.jpeg' },
  'memory-4.jpeg': { mediaKey: 'photos/memory-4.jpeg', file: 'assets/4.jpeg' },
  'memory-5.jpeg': { mediaKey: 'photos/memory-5.jpeg', file: 'assets/5.jpeg' },
  'memory-6.jpeg': { mediaKey: 'photos/memory-6.jpeg', file: 'assets/6.jpeg' },
  'vijay-hello.webp': { mediaKey: 'vijay/hello.webp', file: 'assets/hello.webp' },
  'vijay-you.webp': { mediaKey: 'vijay/you1.webp', file: 'assets/you1.webp' },
  'birthday-song.mp3': { mediaKey: 'audio/birthday-song.mp3', file: 'assets/song.mpeg', contentType: 'audio/mpeg' }
});

const supabase = supabaseUrl && supabaseSecretKey
  ? createClient(supabaseUrl, supabaseSecretKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    })
  : null;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '4kb', type: 'application/json' }));

if (sessionSecret) {
  app.use(cookieSession({
    name: 'indhu_birthday_session',
    keys: [sessionSecret],
    maxAge: 12 * 60 * 60 * 1000,
    httpOnly: true,
    secure: secureCookie,
    sameSite: secureCookie ? 'none' : 'lax',
    path: '/'
  }));
}

const unlockLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many tries just now. Please wait a little and try again.' }
});

function noStore(res) {
  res.set('Cache-Control', 'private, no-store, no-cache, must-revalidate');
  res.set('Pragma', 'no-cache');
}

function safePasswordMatch(candidate, expected) {
  const supplied = Buffer.from(String(candidate ?? '').trim(), 'utf8');
  const configured = Buffer.from(expected, 'utf8');
  return supplied.length === configured.length && crypto.timingSafeEqual(supplied, configured);
}

function mediaUnavailable(res) {
  noStore(res);
  return res.status(503).json({ error: 'Private birthday media is not configured yet.' });
}

app.get('/healthz', (_req, res) => res.status(200).type('text/plain').send('ok'));

app.get('/', (req, res) => {
  noStore(res);
  const page = req.session?.unlocked && req.session?.journeyComplete ? 'index.html' : 'gate.html';
  res.sendFile(path.join(__dirname, page));
});

app.post('/api/unlock', unlockLimiter, (req, res) => {
  noStore(res);
  if (!birthdayPassword || !sessionSecret) {
    return res.status(503).json({ error: 'The birthday unlock is not configured yet.' });
  }

  const candidate = req.body?.password;
  if (typeof candidate !== 'string' || candidate.length > 128 || !safePasswordMatch(candidate, birthdayPassword)) {
    return res.status(401).json({ error: 'That is not the right password. Try again.' });
  }

  req.session = { unlocked: true, journeyComplete: false, unlockedAt: Date.now() };
  return res.status(200).json({ ok: true });
});

app.post('/api/complete', (req, res) => {
  noStore(res);
  if (!req.session?.unlocked) {
    return res.status(401).json({ error: 'Unlock the birthday experience first.' });
  }
  req.session = { ...req.session, journeyComplete: true, journeyCompletedAt: Date.now() };
  return res.status(200).json({ ok: true });
});

app.post('/api/restart', (req, res) => {
  noStore(res);
  req.session = null;
  return res.status(200).json({ ok: true });
});

function hasAuthorizedSession(req) {
  return Boolean(req.session?.unlocked && req.session?.journeyComplete);
}

app.get('/api/asset/:slug', (req, res) => {
  noStore(res);
  if (!hasAuthorizedSession(req)) {
    return res.status(401).json({ error: 'Unlock the birthday experience to access its media.' });
  }
  const slug = req.params.slug;
  const entry = Object.hasOwn(LOCAL_ASSETS, slug) ? LOCAL_ASSETS[slug] : null;
  if (!entry) return res.status(404).json({ error: 'Not found.' });
  const filePath = path.join(__dirname, entry.file);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Not found.' });
  if (entry.contentType) res.type(entry.contentType);
  return res.sendFile(filePath);
});

app.get('/api/media', async (req, res) => {
  noStore(res);
  if (!hasAuthorizedSession(req)) {
    return res.status(401).json({ error: 'Unlock the birthday experience to access its media.' });
  }

  const result = { photos: {}, audio: {}, vijay: {}, expiresIn: signedUrlSeconds };

  if (supabase) {
    const allAssets = [
      ...APPROVED_MEDIA.photos.map((name) => ['photos', name]),
      ...APPROVED_MEDIA.audio.map((name) => ['audio', name])
    ];

    await Promise.all(allAssets.map(async ([kind, name]) => {
      try {
        const { data, error } = await supabase.storage.from(bucket).createSignedUrl(name, signedUrlSeconds);
        result[kind][name] = error ? null : data?.signedUrl || null;
      } catch {
        result[kind][name] = null;
      }
    }));
  }

  for (const [slug, entry] of Object.entries(LOCAL_ASSETS)) {
    const filePath = path.join(__dirname, entry.file);
    if (!fs.existsSync(filePath)) continue;
    if (entry.mediaKey.startsWith('photos/') && !result.photos[entry.mediaKey]) {
      result.photos[entry.mediaKey] = `/api/asset/${slug}`;
    } else if (entry.mediaKey.startsWith('vijay/') && !result.vijay[entry.mediaKey]) {
      result.vijay[entry.mediaKey] = `/api/asset/${slug}`;
    } else if (entry.mediaKey.startsWith('audio/') && !result.audio[entry.mediaKey]) {
      result.audio[entry.mediaKey] = `/api/asset/${slug}`;
    }
  }

  const available = [
    ...Object.values(result.photos),
    ...Object.values(result.audio),
    ...Object.values(result.vijay)
  ].some(Boolean);
  if (!available) return mediaUnavailable(res);
  return res.status(200).json(result);
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.use((error, _req, res, _next) => {
  if (res.headersSent) return;
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'Invalid request.' });
  }
  return res.status(500).json({ error: 'Something went wrong.' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Birthday website listening on ${port}`);
  const missing = [
    ['BIRTHDAY_PASSWORD', birthdayPassword],
    ['SESSION_SECRET', sessionSecret],
    ['SUPABASE_URL', supabaseUrl],
    ['SUPABASE_SECRET_KEY', supabaseSecretKey]
  ].filter(([, value]) => !value).map(([key]) => key);
  if (missing.length) console.warn(`Protected features need Render environment values: ${missing.join(', ')}`);
});
