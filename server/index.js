import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { ensureDatabaseReady, hashPassword, pool, verifyPassword } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const PORT = Number(process.env.PORT || 3001);
const DEFAULT_IMAGE = '/artworks/art-bpl-birds.png';
const AUTH_SECRET = process.env.AUTH_SECRET || 'nandra-gallery-local-secret-key';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

function signToken(payload, ttlSeconds) {
  const body = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(body)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function extractBearerUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return verifyToken(header.slice(7).trim());
}

function requireAdmin(req, res, next) {
  const user = extractBearerUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized. Please login as admin.' });
  }
  req.adminUser = user;
  next();
}

function formatTimestamps(dateValue) {
  const dt = dateValue ? new Date(dateValue) : new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(dt.getDate()).padStart(2, '0');
  const month = months[dt.getMonth()];
  const year = dt.getFullYear();
  const hours = String(dt.getHours()).padStart(2, '0');
  const mins = String(dt.getMinutes()).padStart(2, '0');

  return {
    updatedDate: `${month} ${day}, ${year}`,
    updatedTime: `${hours}:${mins}`,
    updatedDisplay: `${day} ${month} ${year} · ${hours}.${mins}`,
  };
}

function serializeArtwork(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    price: Number(row.price),
    availability: row.availability,
    status: row.status,
    featured: Boolean(row.featured),
    description: row.description,
    image: row.image_url,
    updatedBy: row.updated_by || 'Admin',
    ...formatTimestamps(row.updated_at),
  };
}

function serializeContact(row) {
  return {
    whatsappNumber: row?.whatsapp_number || '',
    instagramUrl: row?.instagram_url || '',
    instagramHandle: row?.instagram_handle || '@instagram',
    xUrl: row?.x_url || '',
    aboutUs: row?.about_us || '',
  };
}

function toBooleanFlag(val) {
  return val === true || val === 'true' || val === '1' || val === 1 ? 1 : 0;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: process.env.DB_NAME || 'nandra_gallery' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    const rememberMe = Boolean(req.body?.rememberMe);

    if (!username || !password) {
      return res.status(400).json({ error: 'Username dan password wajib diisi.' });
    }

    const [rows] = await pool.query(
      'SELECT id, username, password_hash FROM admins WHERE username = ?',
      [username]
    );

    if (rows.length === 0 || !verifyPassword(password, rows[0].password_hash)) {
      return res.status(401).json({ error: 'Username atau password salah.' });
    }

    const admin = rows[0];
    const ttlSeconds = rememberMe ? 30 * 24 * 60 * 60 : 12 * 60 * 60;
    const token = signToken({ id: admin.id, username: admin.username }, ttlSeconds);

    res.json({
      token,
      user: { id: admin.id, username: admin.username },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({
    user: {
      id: req.adminUser.id,
      username: req.adminUser.username,
    },
  });
});

app.get('/api/admins', requireAdmin, async (_req, res) => {
  try {
    const [admins] = await pool.query(
      'SELECT id, username, created_at FROM admins ORDER BY created_at ASC, id ASC'
    );
    res.json(admins);
  } catch (err) {
    console.error('Failed to load admins:', err);
    res.status(500).json({ error: 'Gagal memuat daftar admin.' });
  }
});

app.post('/api/admins', async (req, res) => {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (username.length < 3 || username.length > 100) {
    return res.status(400).json({ error: 'Username harus terdiri dari 3–100 karakter.' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Password harus terdiri dari 8–128 karakter.' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO admins (username, password_hash) VALUES (?, ?)',
      [username, hashPassword(password)]
    );
    const [admins] = await pool.query(
      'SELECT id, username, created_at FROM admins WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json(admins[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Username tersebut sudah digunakan.' });
    }
    console.error('Failed to register admin:', err);
    res.status(500).json({ error: 'Gagal mendaftarkan admin.' });
  }
});

app.get('/api/artworks', async (req, res) => {
  try {
    const isAdmin = Boolean(extractBearerUser(req));
    const sql = isAdmin
      ? 'SELECT * FROM artworks ORDER BY updated_at DESC, id ASC'
      : "SELECT * FROM artworks WHERE status = 'Published' ORDER BY updated_at DESC, id ASC";
    const [rows] = await pool.query(sql);
    res.json(rows.map(serializeArtwork));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/artworks/:id', async (req, res) => {
  try {
    const isAdmin = Boolean(extractBearerUser(req));
    const [rows] = await pool.query('SELECT * FROM artworks WHERE id = ?', [req.params.id]);
    if (rows.length === 0 || (!isAdmin && rows[0].status !== 'Published')) {
      return res.status(404).json({ error: 'Artwork not found' });
    }
    res.json(serializeArtwork(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/artworks', requireAdmin, upload.single('imageFile'), async (req, res) => {
  try {
    const {
      title,
      category,
      price = 0,
      availability = 'Available',
      status = 'Draft',
      featured = false,
      description = 'Original artwork created in the studio collection.',
      image = DEFAULT_IMAGE,
    } = req.body;

    if (!title || !category) {
      return res.status(400).json({ error: 'Title and category are required' });
    }

    const [idRows] = await pool.query('SELECT id FROM artworks');
    const nextNumber =
      idRows.reduce((max, r) => {
        const match = /^ART-(\d+)$/.exec(r.id);
        return match ? Math.max(max, Number(match[1])) : max;
      }, 0) + 1;
    const newId = `ART-${String(nextNumber).padStart(3, '0')}`;

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : image || DEFAULT_IMAGE;

    await pool.query(
      `INSERT INTO artworks
        (id, title, category, price, availability, status, featured, description, image_url, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newId,
        String(title).trim(),
        category,
        Number(price) || 0,
        availability === 'Closed' ? 'Closed' : 'Available',
        status === 'Published' ? 'Published' : 'Draft',
        toBooleanFlag(featured),
        String(description).trim() || 'Original artwork created in the studio collection.',
        imageUrl,
        req.adminUser.username || 'Admin',
      ]
    );

    const [created] = await pool.query('SELECT * FROM artworks WHERE id = ?', [newId]);
    res.status(201).json(serializeArtwork(created[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/artworks/:id', requireAdmin, upload.single('imageFile'), async (req, res) => {
  try {
    const [existingRows] = await pool.query('SELECT * FROM artworks WHERE id = ?', [req.params.id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Artwork not found' });
    }
    const existing = existingRows[0];

    const {
      title = existing.title,
      category = existing.category,
      price = existing.price,
      availability = existing.availability,
      status = existing.status,
      featured = existing.featured,
      description = existing.description,
      image = existing.image_url,
    } = req.body;

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : image || existing.image_url;

    await pool.query(
      `UPDATE artworks
       SET title = ?, category = ?, price = ?, availability = ?, status = ?, featured = ?, description = ?, image_url = ?, updated_by = ?
       WHERE id = ?`,
      [
        String(title).trim(),
        category,
        Number(price) || 0,
        availability === 'Closed' ? 'Closed' : 'Available',
        status === 'Published' ? 'Published' : 'Draft',
        toBooleanFlag(featured),
        String(description).trim() || existing.description,
        imageUrl,
        req.adminUser.username || 'Admin',
        req.params.id,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM artworks WHERE id = ?', [req.params.id]);
    res.json(serializeArtwork(updated[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/artworks/:id', requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT image_url FROM artworks WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Artwork not found' });
    }

    await pool.query('DELETE FROM artworks WHERE id = ?', [req.params.id]);

    const imgUrl = rows[0].image_url || '';
    if (imgUrl.startsWith('/uploads/')) {
      const filePath = path.join(UPLOADS_DIR, path.basename(imgUrl));
      fs.promises.unlink(filePath).catch(() => {});
    }

    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/contact', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM contact_settings WHERE id = 1');
    res.json(serializeContact(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/contact', requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM contact_settings WHERE id = 1');
    const current = rows[0] || {};

    const whatsappNumber = req.body.whatsappNumber ?? current.whatsapp_number ?? '';
    const instagramUrl = req.body.instagramUrl ?? current.instagram_url ?? '';
    const instagramHandle = req.body.instagramHandle ?? current.instagram_handle ?? '@instagram';
    const xUrl = req.body.xUrl ?? current.x_url ?? '';
    const aboutUs = req.body.aboutUs ?? current.about_us ?? '';

    await pool.query(
      `UPDATE contact_settings
       SET whatsapp_number = ?, instagram_url = ?, instagram_handle = ?, x_url = ?, about_us = ?
       WHERE id = 1`,
      [whatsappNumber, instagramUrl, instagramHandle, xUrl, aboutUs]
    );

    const [updated] = await pool.query('SELECT * FROM contact_settings WHERE id = 1');
    res.json(serializeContact(updated[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

ensureDatabaseReady()
  .then(() => {
    app.listen(PORT, '127.0.0.1', () => {
      console.log(`API server running on http://127.0.0.1:${PORT} (MySQL: ${process.env.DB_NAME || 'nandra_gallery'})`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize MySQL database:', err);
    process.exit(1);
  });
