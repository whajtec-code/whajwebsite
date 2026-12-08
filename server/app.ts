import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import type {
  InquiryItem,
  InquiryStatus,
  ServiceItem,
  SiteSettings,
} from '../src/types';
import { createSeedDatabase, readDatabase, writeDatabase } from './store';

dotenv.config();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'wahj2026';
const TOKEN_SECRET =
  process.env.ADMIN_TOKEN_SECRET ||
  crypto.createHash('sha256').update(`${ADMIN_PASSWORD}:wahj-session-v1`).digest('hex');

const revokedTokens = new Set<string>();

function createSignedToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
      nonce: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifySignedToken(token: string): boolean {
  if (!token || revokedTokens.has(token)) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      exp?: number;
    };
    return typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!verifySignedToken(token)) {
    res.status(401).json({ error: 'غير مصرح. يرجى تسجيل الدخول للوحة التحكم.' });
    return;
  }
  next();
}

export function createApiApp(): Express {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Public site essentials
  app.get('/api/public', (req, res) => {
    const db = readDatabase();
    if (req.query.track === '1') {
      db.analytics.totalViews += 1;
      writeDatabase(db);
    }
    res.json({
      settings: db.settings,
      services: db.services.filter((s) => s.visible),
      sectors: db.sectors,
      methodology: db.methodology,
      whyWahj: db.whyWahj,
    });
  });

  // Public quote request submission
  app.post('/api/inquiries', (req, res) => {
    const {
      clientName,
      phone,
      email,
      company = '',
      serviceType = 'استشارة تقنية وتوريد متكامل',
      details,
    } = req.body ?? {};

    if (!clientName || typeof clientName !== 'string' || clientName.trim().length < 2) {
      res.status(400).json({ error: 'يرجى إدخال الاسم الكامل بشكل صحيح.' });
      return;
    }

    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';

    if (!cleanEmail && !cleanPhone) {
      res.status(400).json({ error: 'يرجى إدخال رقم الجوال أو البريد الإلكتروني للتواصل.' });
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'صيغة البريد الإلكتروني غير صحيحة.' });
      return;
    }

    if (!details || typeof details !== 'string' || details.trim().length < 8) {
      res.status(400).json({ error: 'يرجى كتابة تفاصيل الطلب (8 أحرف على الأقل).' });
      return;
    }

    const db = readDatabase();
    const nextCodeNum = 1042 + db.inquiries.length;
    const newInquiry: InquiryItem = {
      id: createId('inq'),
      code: `WHJ-${nextCodeNum}`,
      clientName: clientName.trim(),
      phone: cleanPhone,
      email: cleanEmail,
      company: typeof company === 'string' ? company.trim() : '',
      serviceType:
        typeof serviceType === 'string'
          ? serviceType.trim()
          : 'استشارة تقنية وتوريد متكامل',
      details: details.trim(),
      status: 'جديد',
      notes: '',
      createdAt: new Date().toISOString(),
    };

    db.inquiries.unshift(newInquiry);
    writeDatabase(db);

    res.status(201).json({
      message: 'تم استلام طلبك بنجاح، سيتواصل معك فريق وهج التقنية الحديثة قريباً.',
      inquiry: newInquiry,
    });
  });

  // Admin auth
  app.post('/api/admin/login', (req, res) => {
    const { password } = req.body ?? {};
    if (typeof password !== 'string' || password !== ADMIN_PASSWORD) {
      res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
      return;
    }
    const token = createSignedToken();
    res.json({ token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (token) {
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/verify', requireAdmin, (_req, res) => {
    res.json({ valid: true });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = readDatabase();
    res.json(db);
  });

  // Admin settings
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const db = readDatabase();
    const payload = req.body as Partial<SiteSettings>;
    db.settings = {
      ...db.settings,
      ...payload,
      stats: {
        ...db.settings.stats,
        ...(payload.stats || {}),
      },
    };
    writeDatabase(db);
    res.json(db.settings);
  });

  // Admin Services CRUD
  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const {
      title,
      englishTitle = 'Technical Service',
      group = 'الشبكات والبنية التحتية',
      summary,
      visible = true,
    } = req.body ?? {};
    if (!title || !summary) {
      res.status(400).json({ error: 'اسم الخدمة والوصف مطلوبان.' });
      return;
    }
    const db = readDatabase();
    const orderNum = String(db.services.length + 1).padStart(2, '0');
    const item: ServiceItem = {
      id: createId('srv'),
      order: orderNum,
      title: String(title).trim(),
      englishTitle: String(englishTitle).trim(),
      group,
      summary: String(summary).trim(),
      visible: Boolean(visible),
    };
    db.services.push(item);
    writeDatabase(db);
    res.status(201).json(item);
  });

  app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
    const db = readDatabase();
    const idx = db.services.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'الخدمة غير موجودة.' });
      return;
    }
    db.services[idx] = { ...db.services[idx], ...req.body, id: db.services[idx].id };
    writeDatabase(db);
    res.json(db.services[idx]);
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    const db = readDatabase();
    db.services = db.services
      .filter((s) => s.id !== req.params.id)
      .map((s, i) => ({ ...s, order: String(i + 1).padStart(2, '0') }));
    writeDatabase(db);
    res.json({ ok: true });
  });

  // Admin Inquiries
  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const db = readDatabase();
    const idx = db.inquiries.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'الطلب غير موجود.' });
      return;
    }
    const allowedStatuses: InquiryStatus[] = ['جديد', 'قيد المراجعة', 'تم التواصل', 'مكتمل'];
    const { status, notes } = req.body ?? {};
    if (status && allowedStatuses.includes(status)) {
      db.inquiries[idx].status = status;
    }
    if (typeof notes === 'string') {
      db.inquiries[idx].notes = notes;
    }
    writeDatabase(db);
    res.json(db.inquiries[idx]);
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const db = readDatabase();
    db.inquiries = db.inquiries.filter((i) => i.id !== req.params.id);
    writeDatabase(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/reset', requireAdmin, (_req, res) => {
    const seed = createSeedDatabase();
    writeDatabase(seed);
    res.json(seed);
  });

  return app;
}
