import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  extractGeminiErrorMessage,
  generateAppBrief,
  polishReviewNote,
  recommendStoreItems,
  transcribeAudioBuffer,
} from './src/server/gemini';
import {
  createPublishedApp,
  incrementPublishedInstallCount,
  loadPublishedApps,
} from './src/server/publishedApps';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/apps', (_req, res) => {
    res.json({ items: loadPublishedApps() });
  });

  app.post('/api/apps', (req, res) => {
    const result = createPublishedApp(req.body ?? {});
    if (result.error || !result.item) {
      res.status(400).json({ error: result.error || 'Invalid app submission.' });
      return;
    }
    res.status(201).json({ item: result.item });
  });

  app.post('/api/apps/:id/install', (req, res) => {
    const updated = incrementPublishedInstallCount(req.params.id);
    if (!updated) {
      res.status(200).json({ item: null });
      return;
    }
    res.json({ item: updated });
  });

  app.post('/api/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType } = req.body ?? {};
      if (typeof audioBase64 !== 'string' || audioBase64.trim().length === 0) {
        res.status(400).json({ error: 'Missing audioBase64 payload.' });
        return;
      }
      const safeMime =
        typeof mimeType === 'string' && mimeType.trim().length > 0
          ? mimeType.trim()
          : 'audio/webm';

      const text = await transcribeAudioBuffer({
        audioBase64: audioBase64.trim(),
        mimeType: safeMime,
      });

      res.json({ text });
    } catch (err) {
      const mapped = extractGeminiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/recommend', async (req, res) => {
    try {
      const { query, installedIds, activeTab } = req.body ?? {};
      if (typeof query !== 'string' || query.trim().length === 0) {
        res.status(400).json({ error: 'Please enter or speak a question or preference.' });
        return;
      }

      const result = await recommendStoreItems({
        query: query.trim(),
        installedIds: Array.isArray(installedIds) ? installedIds : [],
        activeTab: typeof activeTab === 'string' ? activeTab : 'Home',
      });

      res.json(result);
    } catch (err) {
      const mapped = extractGeminiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/app-brief', async (req, res) => {
    try {
      const { appId, question } = req.body ?? {};
      if (typeof appId !== 'string' || appId.trim().length === 0) {
        res.status(400).json({ error: 'Missing appId.' });
        return;
      }

      const summary = await generateAppBrief({
        appId: appId.trim(),
        question: typeof question === 'string' ? question : undefined,
      });

      res.json({ summary });
    } catch (err) {
      const mapped = extractGeminiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/polish-review', async (req, res) => {
    try {
      const { appId, rawTranscript } = req.body ?? {};
      if (typeof appId !== 'string' || typeof rawTranscript !== 'string' || !rawTranscript.trim()) {
        res.status(400).json({ error: 'Both appId and rawTranscript are required.' });
        return;
      }

      const polished = await polishReviewNote({
        appId: appId.trim(),
        rawTranscript: rawTranscript.trim(),
      });

      res.json({ polished });
    } catch (err) {
      const mapped = extractGeminiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`RGT Store server listening on http://localhost:${port}`);
  });
}

startServer();
