// server.ts
import express from 'express';
import session from 'express-session';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import multer from 'multer';
import fs from 'fs';
import { readContent, writeContent, mergeContent } from './contentStoreSql.js';
import { getDb } from './db';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-this-secret';
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS_HASH = process.env.ADMIN_PASS_HASH || '';

// compute fallback hash once (dev only)
const FALLBACK_HASH = ADMIN_PASS_HASH || bcrypt.hashSync('123456', 10);
if (!process.env.ADMIN_PASS_HASH) {
  console.warn('[WARN] ADMIN_PASS_HASH is empty. using fallback bcrypt hash of "123456" for dev only.');
}

// trust proxy if behind proxy (e.g. vercel/other)
app.set('trust proxy', 1);

// middlewares
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" } // untuk uploads
}));
app.use(express.json({ limit: '256kb' }));

// cors - allow origin(s) from env or default dev origin
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map(o => o.trim());
app.use(cors({
  origin: (origin, cb) => {
    // allow non-browser requests like curl (origin === undefined)
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(
  session({
    name: 'sid',
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 2, // 2 hours
    },
  })
);

// rate limiters
const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { error: 'Too many login attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const updateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Too many upload attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// auth middleware
function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  try {
    if (req.session && (req.session as any).user === ADMIN_USER) return next();
    return res.status(401).json({ error: 'Unauthorized' });
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

// validation helper
function sanitizeString(str: any): string {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, 1000); // max 1000 chars
}

function validateContentUpdate(data: any): { valid: boolean; error?: string } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid data format' };
  }

  // validate hero if present
  if (data.hero) {
    if (typeof data.hero !== 'object') {
      return { valid: false, error: 'Invalid hero format' };
    }
  }

  // validate arrays if present
  const arrayFields = ['benefits', 'teachingFields', 'studentLevels', 'testimonials'];
  for (const field of arrayFields) {
    if (data[field] && !Array.isArray(data[field])) {
      return { valid: false, error: `Invalid ${field} format - must be array` };
    }
    // limit array size
    if (data[field] && data[field].length > 50) {
      return { valid: false, error: `Too many items in ${field} (max 50)` };
    }
  }

  // validate testimonials specifically
  if (data.testimonials) {
    for (const t of data.testimonials) {
      if (!t.name || !t.text) {
        return { valid: false, error: 'Testimonials must have name and text' };
      }
      if (typeof t.name !== 'string' || typeof t.text !== 'string') {
        return { valid: false, error: 'Testimonial name and text must be strings' };
      }
    }
  }

  // validate studentLevels specifically
  if (data.studentLevels) {
    for (const sl of data.studentLevels) {
      if (!sl.level) {
        return { valid: false, error: 'Student levels must have level field' };
      }
      if (typeof sl.level !== 'string') {
        return { valid: false, error: 'Student level must be string' };
      }
    }
  }

  return { valid: true };
}

// --- auth routes ---
app.post('/api/login', loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body as { username?: string; password?: string };
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Invalid credentials format' });
    }

    if (username.length > 100 || password.length > 100) {
      return res.status(400).json({ error: 'Credentials too long' });
    }

    if (username !== ADMIN_USER) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const ok = await bcrypt.compare(password, FALLBACK_HASH);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    (req.session as any).user = ADMIN_USER;
    res.json({ ok: true, user: ADMIN_USER });
  } catch (e) {
    console.error('login error', e);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/logout', (req, res) => {
  if (req.session) {
    req.session.destroy((err) => {
      res.clearCookie('sid');
      if (err) {
        console.error('session destroy error', err);
        return res.status(500).json({ error: 'Logout failed' });
      }
      return res.json({ ok: true });
    });
  } else {
    res.json({ ok: true });
  }
});

app.get('/api/me', (req, res) => {
  const user = req.session && (req.session as any).user;
  if (!user) return res.status(401).json({ user: null });
  res.json({ user });
});

app.get('/api/admin-only', requireAuth, (_req, res) => {
  res.json({ secret: 'This is protected admin data.' });
});

// --- content APIs ---
app.get('/api/content', async (_req, res) => {
  try {
    const content = await readContent();
    res.json(content);
  } catch (e) {
    console.error('readContent error', e);
    res.status(500).json({ error: 'Failed to read content' });
  }
});

app.post('/api/content', requireAuth, updateLimiter, async (req, res) => {
  try {
    const incoming = req.body as Record<string, any>;
    
    // validate incoming data
    const validation = validateContentUpdate(incoming);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    // whitelist top-level keys
    const allowedKeys = new Set([
      'hero',
      'benefits',
      'teachingFields',
      'studentLevels',
      'howToJoin',
      'testimonials',
      'registration',
      'footer'
    ]);
    
    const filtered: Record<string, any> = {};
    Object.keys(incoming).forEach((k) => {
      if (allowedKeys.has(k)) filtered[k] = incoming[k];
    });

    // check if there's anything to update
    if (Object.keys(filtered).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const current = await readContent();
    const merged = mergeContent(current, filtered);
    await writeContent(merged);
    
    res.json({ ok: true, updated: Object.keys(filtered) });
  } catch (e) {
    console.error('writeContent error', e);
    res.status(500).json({ error: 'Failed to save content' });
  }
});

// --- uploads (avatars) ---
const UPLOAD_DIR = path.resolve(process.cwd(), 'server', 'data', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ts = Date.now();
    const ext = path.extname(file.originalname).toLowerCase();
    const basename = path.basename(file.originalname, ext);
    const safe = basename.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 50);
    cb(null, `${ts}-${safe}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { 
    fileSize: 2 * 1024 * 1024, // 2MB
    files: 1 
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
    
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(file.mimetype) && allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, and WebP are allowed.'));
    }
  },
});

// serve uploaded files with cache headers
app.use('/uploads', express.static(UPLOAD_DIR, {
  maxAge: '7d',
  etag: true
}));

app.post('/api/upload-avatar', requireAuth, uploadLimiter, upload.single('avatar'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const url = `/uploads/${req.file.filename}`;
    res.json({ url, filename: req.file.filename, size: req.file.size });
  } catch (e) {
    console.error('upload-avatar error', e);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// optional: delete avatar endpoint
app.delete('/api/upload-avatar/:filename', requireAuth, (req, res) => {
  try {
    const filename = req.params.filename;
    
    // security: prevent path traversal
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    
    const filepath = path.join(UPLOAD_DIR, filename);
    
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    fs.unlinkSync(filepath);
    res.json({ ok: true, deleted: filename });
  } catch (e) {
    console.error('delete-avatar error', e);
    res.status(500).json({ error: 'Delete failed' });
  }
});

// --- registration APIs ---
// Multer setup for CV uploads
const cvUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
      const ts = Date.now();
      const ext = path.extname(file.originalname).toLowerCase();
      const basename = path.basename(file.originalname, ext);
      const safe = basename.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 50);
      cb(null, `cv-${ts}-${safe}${ext}`);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max for CV
    files: 1
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const allowedExts = ['.pdf', '.doc', '.docx'];

    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.includes(file.mimetype) && allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, and DOCX files are allowed for CV.'));
    }
  },
});

app.post('/api/registration', cvUpload.single('cv'), async (req, res) => {
  try {
    const { name, whatsapp, province, city, district, field, levels, experience } = req.body;

    // Validasi input
    if (!name || !whatsapp || !field || !levels || !experience) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (typeof name !== 'string' || typeof whatsapp !== 'string' || typeof field !== 'string' || typeof experience !== 'string') {
      return res.status(400).json({ error: 'Invalid field types' });
    }

    // Parse levels if it's a string (from FormData)
    let parsedLevels = levels;
    if (typeof levels === 'string') {
      try {
        parsedLevels = JSON.parse(levels);
      } catch (e) {
        return res.status(400).json({ error: 'Invalid levels format' });
      }
    }
    if (!Array.isArray(parsedLevels)) {
      return res.status(400).json({ error: 'Levels must be an array' });
    }

    // Get CV path if uploaded
    const cvPath = req.file ? `/uploads/${req.file.filename}` : null;

    // Simpan ke database
    const db = await getDb();
    await db.run(
      `INSERT INTO registrations (name, whatsapp, province, city, district, field, levels, experience, cv_path, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, whatsapp, province || null, city || null, district || null, field, JSON.stringify(parsedLevels), experience, cvPath, 'baru']
    );

    res.json({ ok: true, message: 'Registration saved successfully' });
  } catch (e) {
    console.error('registration error', e);
    res.status(500).json({ error: 'Failed to save registration' });
  }
});

app.get('/api/registrations', requireAuth, async (_req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM registrations ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) {
    console.error('get registrations error', e);
    res.status(500).json({ error: 'Failed to fetch registrations' });
  }
});

app.put('/api/registrations/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, whatsapp, province, city, district, field, levels, experience } = req.body;

    console.log('Received edit data:', { id, name, whatsapp, province, city, district, field, levels, experience });

    if (!id) {
      return res.status(400).json({ error: 'Missing id' });
    }

    // Validasi input
    if (!name || !whatsapp || !field || !levels || !experience) {
      console.log('Missing required fields:', { name: !!name, whatsapp: !!whatsapp, field: !!field, levels: !!levels, experience: !!experience });
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (typeof name !== 'string' || typeof whatsapp !== 'string' || typeof field !== 'string' || typeof experience !== 'string') {
      console.log('Invalid field types:', { name: typeof name, whatsapp: typeof whatsapp, field: typeof field, experience: typeof experience });
      return res.status(400).json({ error: 'Invalid field types' });
    }

    if (!Array.isArray(levels)) {
      console.log('Levels is not an array:', levels);
      return res.status(400).json({ error: 'Levels must be an array' });
    }

    const db = await getDb();
    const result = await db.run(
      `UPDATE registrations SET
        name = ?, whatsapp = ?, province = ?, city = ?, district = ?,
        field = ?, levels = ?, experience = ?
       WHERE id = ?`,
      [name, whatsapp, province || null, city || null, district || null, field, JSON.stringify(levels), experience, id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    res.json({ ok: true, message: 'Registration updated successfully' });
  } catch (e) {
    console.error('update registration error', e);
    res.status(500).json({ error: 'Failed to update registration' });
  }
});

app.put('/api/registrations/:id/status', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id || !status) {
      return res.status(400).json({ error: 'Missing id or status' });
    }

    if (!['baru', 'aktif', 'tidak aktif'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be baru, aktif, or tidak aktif' });
    }

    const db = await getDb();
    const result = await db.run(
      'UPDATE registrations SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    res.json({ ok: true, message: 'Status updated successfully' });
  } catch (e) {
    console.error('update registration status error', e);
    res.status(500).json({ error: 'Failed to update registration status' });
  }
});

app.delete('/api/registrations/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Missing id' });
    }

    const db = await getDb();
    const result = await db.run(
      'DELETE FROM registrations WHERE id = ?',
      [id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    res.json({ ok: true, message: 'Registration deleted successfully' });
  } catch (e) {
    console.error('delete registration error', e);
    res.status(500).json({ error: 'Failed to delete registration' });
  }
});

// health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// fallback error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err);
  
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 2MB.' });
    }
    return res.status(400).json({ error: err.message });
  }
  
  if (err?.message?.includes('Invalid file type')) {
    return res.status(400).json({ error: err.message });
  }
  
  if (err?.message?.includes('CORS')) {
    return res.status(403).json({ error: 'CORS policy violation' });
  }
  
  return res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Upload directory: ${UPLOAD_DIR}`);
});