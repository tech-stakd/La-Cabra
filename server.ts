import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  formatReferenceCode,
  sanitizeText,
  validateInquiry,
  type BakeryInquiryInput,
} from './src/utils/inquiryLogic';

interface StoredInquiry extends BakeryInquiryInput {
  id: string;
  referenceCode: string;
  createdAt: string;
}

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'inquiries.json');

async function readInquiries(): Promise<StoredInquiry[]> {
  try {
    if (!DATA_FILE.startsWith(DATA_DIR + path.sep)) return [];
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveInquiry(entry: StoredInquiry): Promise<void> {
  if (!DATA_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const existing = await readInquiries();
  existing.unshift(entry);
  await fs.writeFile(DATA_FILE, JSON.stringify(existing.slice(0, 500), null, 2), 'utf8');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '24kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', cafe: 'La Cabra East Village' });
  });

  app.post('/api/inquiries', async (req, res) => {
    const body = req.body as Partial<BakeryInquiryInput> | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const candidate: BakeryInquiryInput = {
      name: typeof body.name === 'string' ? sanitizeText(body.name, 100) : '',
      email: typeof body.email === 'string' ? sanitizeText(body.email, 160) : '',
      phone: typeof body.phone === 'string' ? sanitizeText(body.phone, 32) : '',
      inquiryType: (typeof body.inquiryType === 'string'
        ? body.inquiryType
        : 'bakery-preorder') as BakeryInquiryInput['inquiryType'],
      pickupDate: typeof body.pickupDate === 'string' ? sanitizeText(body.pickupDate, 20) : '',
      quantityNote:
        typeof body.quantityNote === 'string' ? sanitizeText(body.quantityNote, 160) : '',
      message: typeof body.message === 'string' ? sanitizeText(body.message, 1000) : '',
    };

    const validation = validateInquiry(candidate);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please check the highlighted fields.',
        errors: validation.errors,
      });
      return;
    }

    const id = crypto.randomUUID();
    const referenceCode = formatReferenceCode(id);
    const createdAt = new Date().toISOString();

    const record: StoredInquiry = {
      id,
      referenceCode,
      createdAt,
      ...candidate,
    };

    try {
      await saveInquiry(record);
      res.status(201).json({
        referenceCode,
        name: record.name,
        inquiryType: record.inquiryType,
        pickupDate: record.pickupDate,
        createdAt,
      });
    } catch {
      res.status(500).json({
        error: 'Unable to save your inquiry. Please email bakery@lacabrany.com.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`La Cabra East Village server running at http://localhost:${PORT}`);
  });
}

startServer();
