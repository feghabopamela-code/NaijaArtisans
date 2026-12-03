import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT = path.basename(__dirname) === 'dist' ? path.resolve(__dirname, '..') : __dirname;

const PORT = Number(process.env.PORT) || 3000;
const UPLOAD_ROOT = path.resolve(APP_ROOT, 'public', 'uploads');
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB

if (!fs.existsSync(UPLOAD_ROOT)) {
  fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
}

interface FirebaseAppletConfig {
  apiKey?: string;
  projectId?: string;
}

function getFirebaseApiKey(): string | null {
  try {
    const configPath = path.resolve(APP_ROOT, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as FirebaseAppletConfig;
      if (parsed.apiKey) return parsed.apiKey;
    }
  } catch {
    // ignore
  }
  return process.env.VITE_FIREBASE_API_KEY || null;
}

async function verifyFirebaseUser(idToken: string): Promise<{ uid: string; emailVerified: boolean } | null> {
  const apiKey = getFirebaseApiKey();
  if (!apiKey || !idToken || idToken.length > 4096) return null;

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId) return null;
    return { uid: user.localId, emailVerified: Boolean(user.emailVerified) };
  } catch {
    return null;
  }
}

function hasValidImageSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'naijaartisans', timestamp: new Date().toISOString() });
  });

  // Authenticated fallback upload route (used when Firebase Storage bucket is not yet enabled in console)
  app.post('/api/uploads', async (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verifiedUser = await verifyFirebaseUser(token);

    if (!verifiedUser) {
      res.status(401).json({ error: 'Authentication required to upload images.' });
      return;
    }
    if (!verifiedUser.emailVerified) {
      res.status(403).json({ error: 'Please verify your email address before uploading images.' });
      return;
    }

    const { mimeType, dataBase64, folder } = req.body as {
      mimeType?: unknown;
      dataBase64?: unknown;
      folder?: unknown;
    };

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (typeof mimeType !== 'string' || !allowedMimes.includes(mimeType)) {
      res.status(400).json({ error: 'Unsupported image type. Use JPEG, PNG, or WebP.' });
      return;
    }
    if (typeof dataBase64 !== 'string' || dataBase64.length === 0) {
      res.status(400).json({ error: 'Missing image payload.' });
      return;
    }

    const safeFolder =
      folder === 'profiles' || folder === 'portfolios' || folder === 'categories'
        ? folder
        : 'portfolios';

    const cleanBase64 = dataBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');

    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image size must be under 3 MB.' });
      return;
    }

    if (!hasValidImageSignature(buffer, mimeType)) {
      res.status(400).json({ error: 'Invalid image file signature.' });
      return;
    }

    const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
    const safeUserDir = path.resolve(UPLOAD_ROOT, safeFolder, verifiedUser.uid.replace(/[^a-zA-Z0-9_-]/g, ''));
    if (!safeUserDir.startsWith(UPLOAD_ROOT + path.sep)) {
      res.status(400).json({ error: 'Invalid upload directory.' });
      return;
    }

    fs.mkdirSync(safeUserDir, { recursive: true });
    const filename = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const targetPath = path.resolve(safeUserDir, filename);

    if (!targetPath.startsWith(safeUserDir + path.sep)) {
      res.status(400).json({ error: 'Invalid target path.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    const relativeUrl = `/uploads/${safeFolder}/${verifiedUser.uid.replace(/[^a-zA-Z0-9_-]/g, '')}/${filename}`;
    res.status(201).json({ url: relativeUrl, storageMode: 'server-fallback' });
  });

  app.use('/uploads', express.static(UPLOAD_ROOT, { maxAge: '7d' }));

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(APP_ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NaijaArtisans server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
