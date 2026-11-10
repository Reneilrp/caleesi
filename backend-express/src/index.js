const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const { pool, initDatabase, ensureConversationsForAll } = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 8000);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'media');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
});

// CORS Configuration (Allows Vercel Frontend, custom FRONTEND_URL, and local dev)
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const allowedFrontend = process.env.FRONTEND_URL;
      if (
        origin.includes('localhost') ||
        origin.includes('127.0.0.1') ||
        origin.endsWith('.vercel.app') ||
        origin.endsWith('.netlify.app') ||
        origin.endsWith('.onrender.com') ||
        (allowedFrontend && origin === allowedFrontend)
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json());

// Helper: Verify bcrypt password (supports both PHP $2y$ and Node $2a$/$2b$ hashes)
async function verifyPassword(plainPassword, hashedPassword) {
  if (!hashedPassword) return false;
  const normalizedHash = hashedPassword.replace(/^\$2y\$/, '$2a$');
  return bcrypt.compare(plainPassword, normalizedHash);
}

// Helper: Format User object
function formatUser(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    role: row.role,
    relationship_role: row.relationship_role || null,
    avatar_url: row.avatar_url || null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// Middleware: Authenticate Bearer Token (Sanctum-compatible)
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthenticated.' });
    }

    const rawToken = authHeader.slice(7).trim();
    if (!rawToken) {
      return res.status(401).json({ message: 'Unauthenticated.' });
    }

    // Sanctum format: "tokenId|plainText" or plain token
    const parts = rawToken.split('|');
    const plainPart = parts.length > 1 ? parts[1] : rawToken;
    const hashedToken = crypto.createHash('sha256').update(plainPart).digest('hex');

    const tokenRes = await pool.query(
      `SELECT pat.id AS token_id, u.*
       FROM personal_access_tokens pat
       JOIN users u ON u.id = pat.tokenable_id
       WHERE pat.token = $1 OR pat.token = $2
       LIMIT 1`,
      [hashedToken, rawToken]
    );

    if (tokenRes.rowCount === 0) {
      return res.status(401).json({ message: 'Unauthenticated.' });
    }

    req.user = formatUser(tokenRes.rows[0]);
    req.tokenId = tokenRes.rows[0].token_id;
    next();
  } catch (err) {
    console.error('Auth error:', err);
    return res.status(500).json({ message: 'Authentication error.' });
  }
}

// ============================================================================
// HEALTH CHECK (Render Cold-Start Wake-Up Endpoint)
// ============================================================================
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      engine: 'Express + PostgreSQL',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// ============================================================================
// AUTH ROUTES
// ============================================================================
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(422).json({ message: 'Email and password are required.' });
    }

    const userRes = await pool.query('SELECT * FROM users WHERE email = $1 LIMIT 1', [
      String(email).trim(),
    ]);
    const userRow = userRes.rows[0];

    if (!userRow || !(await verifyPassword(String(password), userRow.password))) {
      return res.status(422).json({ message: 'The provided credentials are incorrect.' });
    }

    await pool.query('DELETE FROM personal_access_tokens WHERE tokenable_id = $1', [userRow.id]);

    const plainRandom = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(plainRandom).digest('hex');

    const insertToken = await pool.query(
      `INSERT INTO personal_access_tokens (tokenable_type, tokenable_id, name, token, abilities, created_at, updated_at)
       VALUES ('App\\Models\\User', $1, 'caleesi-web', $2, '["*"]', NOW(), NOW())
       RETURNING id`,
      [userRow.id, hashedToken]
    );

    const tokenId = insertToken.rows[0].id;
    return res.json({
      user: formatUser(userRow),
      token: `${tokenId}|${plainRandom}`,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Unable to sign in right now.' });
  }
});

app.post('/api/logout', requireAuth, async (req, res) => {
  try {
    await pool.query('DELETE FROM personal_access_tokens WHERE id = $1', [req.tokenId]);
    return res.json({ message: 'Logged out successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Logout failed.' });
  }
});

app.get('/api/user', requireAuth, (req, res) => {
  return res.json(req.user);
});

// ============================================================================
// ACCOUNT & PAYMENT METHODS ROUTES
// ============================================================================
app.put('/api/account', requireAuth, async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) {
      return res.status(422).json({ message: 'Name is required.' });
    }
    const updated = await pool.query(
      'UPDATE users SET name = $1, updated_at = NOW() WHERE id = $2 RETURNING id, name, email, role',
      [name, req.user.id]
    );
    const row = updated.rows[0];
    return res.json({
      id: Number(row.id),
      name: row.name,
      email: row.email,
      role: row.role,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update account.' });
  }
});

app.put('/api/account/password', requireAuth, async (req, res) => {
  try {
    const { current_password, password, password_confirmation } = req.body || {};
    const userRes = await pool.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
    const validCurrent = await verifyPassword(String(current_password || ''), userRes.rows[0]?.password);

    if (!validCurrent) {
      return res.status(422).json({ message: 'The current password is incorrect.' });
    }
    if (!password || String(password).length < 8 || password !== password_confirmation) {
      return res.status(422).json({ message: 'Password must be at least 8 characters and match confirmation.' });
    }

    const newHash = await bcrypt.hash(String(password), 10);
    await pool.query('UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2', [
      newHash,
      req.user.id,
    ]);
    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update password.' });
  }
});

app.get('/api/payment-methods', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM payment_methods WHERE owner_id = $1 ORDER BY created_at DESC, id DESC',
      [req.user.id]
    );
    return res.json(
      result.rows.map((r) => ({
        ...r,
        id: Number(r.id),
        owner_id: Number(r.owner_id),
      }))
    );
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch payment methods.' });
  }
});

app.post('/api/payment-methods', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    const { type, name, identifier, detail } = req.body || {};
    if (!['GCash', 'Bank'].includes(type) || !name || !identifier) {
      return res.status(422).json({ message: 'Valid type, name, and identifier are required.' });
    }
    const inserted = await pool.query(
      `INSERT INTO payment_methods (owner_id, type, name, identifier, detail, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [req.user.id, type, String(name).trim(), String(identifier).trim(), detail || null]
    );
    const r = inserted.rows[0];
    return res.status(201).json({ ...r, id: Number(r.id), owner_id: Number(r.owner_id) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to save payment method.' });
  }
});

app.delete('/api/payment-methods/:id', requireAuth, async (req, res) => {
  try {
    const methodId = Number(req.params.id);
    const check = await pool.query('SELECT owner_id FROM payment_methods WHERE id = $1', [methodId]);
    if (check.rowCount === 0) {
      return res.status(404).json({ message: 'Not found.' });
    }
    if (Number(check.rows[0].owner_id) !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    await pool.query('DELETE FROM payment_methods WHERE id = $1', [methodId]);
    return res.json({ message: 'Payment method removed.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to remove payment method.' });
  }
});

// ============================================================================
// GODPARENTS ROUTES
// ============================================================================
app.get('/api/godparents', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    const result = await pool.query(
      "SELECT id, name, email, role, relationship_role FROM users WHERE role = 'godparent' ORDER BY name ASC"
    );
    const list = result.rows.map((u) => {
      const avatar = String(u.name || '')
        .split(' ')
        .map((part) => (part[0] || '').toUpperCase())
        .join('');
      return {
        id: Number(u.id),
        name: u.name,
        email: u.email,
        role: u.relationship_role || 'Godparent',
        avatar,
        contributions: '₱0',
      };
    });
    return res.json(list);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load godparents.' });
  }
});

app.post('/api/godparents', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Unauthorized. Only parents can register godparents.' });
    }
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password || String(password).length < 8) {
      return res.status(422).json({ message: 'Name, valid email, and password (min 8 chars) are required.' });
    }

    const exists = await pool.query('SELECT id FROM users WHERE email = $1', [String(email).trim()]);
    if (exists.rowCount > 0) {
      return res.status(422).json({ message: 'The email has already been taken.' });
    }

    const hashed = await bcrypt.hash(String(password), 10);
    const relationshipRole = role === 'Godmother' ? 'Godmother' : 'Godfather';

    const inserted = await pool.query(
      `INSERT INTO users (name, email, password, role, relationship_role, created_at, updated_at)
       VALUES ($1, $2, $3, 'godparent', $4, NOW(), NOW())
       RETURNING id, name, email, role, created_at`,
      [String(name).trim(), String(email).trim(), hashed, relationshipRole]
    );

    await ensureConversationsForAll();

    const gp = inserted.rows[0];
    return res.status(201).json({
      message: 'Godparent account created successfully.',
      user: {
        id: Number(gp.id),
        name: gp.name,
        email: gp.email,
        role: gp.role,
        created_at: gp.created_at,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create godparent.' });
  }
});

// ============================================================================
// GIFTS REGISTRY ROUTES
// ============================================================================
app.get('/api/gifts', requireAuth, async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT g.*, e.name AS event_name, u.name AS gifter_name
       FROM gifts g
       LEFT JOIN events e ON e.id = g.event_id
       LEFT JOIN users u ON u.id = g.gifter_id
       ORDER BY g.created_at DESC, g.id DESC`
    );
    return res.json(
      result.rows.map((g) => ({
        id: Number(g.id),
        name: g.item_name,
        price: Number(g.price || 0),
        link: g.registry_url,
        event: g.event_name || 'Unscheduled',
        status: g.status === 'unassigned' ? 'Unassigned' : 'Claimed',
        claimedBy: g.gifter_name || null,
      }))
    );
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load gifts.' });
  }
});

app.post('/api/gifts', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    const { name, price, link, event } = req.body || {};
    if (!name || price === undefined || !event) {
      return res.status(422).json({ message: 'Name, price, and event are required.' });
    }

    let evRes = await pool.query('SELECT id, name FROM events WHERE name = $1 LIMIT 1', [
      String(event).trim(),
    ]);
    let eventRow;
    if (evRes.rowCount === 0) {
      const insEv = await pool.query(
        "INSERT INTO events (name, date, recurring, created_at, updated_at) VALUES ($1, CURRENT_DATE, 'once', NOW(), NOW()) RETURNING id, name",
        [String(event).trim()]
      );
      eventRow = insEv.rows[0];
    } else {
      eventRow = evRes.rows[0];
    }

    const insGift = await pool.query(
      `INSERT INTO gifts (event_id, item_name, registry_url, price, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'unassigned', NOW(), NOW())
       RETURNING *`,
      [eventRow.id, String(name).trim(), link || null, Number(price)]
    );
    const g = insGift.rows[0];
    return res.status(201).json({
      id: Number(g.id),
      name: g.item_name,
      price: Number(g.price || 0),
      link: g.registry_url,
      event: eventRow.name,
      status: 'Unassigned',
      claimedBy: null,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create gift.' });
  }
});

app.post('/api/gifts/:id/claim', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'godparent') {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    const giftId = Number(req.params.id);
    const gRes = await pool.query('SELECT * FROM gifts WHERE id = $1 LIMIT 1', [giftId]);
    if (gRes.rowCount === 0) {
      return res.status(404).json({ message: 'Gift not found.' });
    }
    if (gRes.rows[0].status !== 'unassigned') {
      return res.status(409).json({ message: 'This gift has already been claimed.' });
    }

    await pool.query(
      "UPDATE gifts SET gifter_id = $1, status = 'assigned', updated_at = NOW() WHERE id = $2",
      [req.user.id, giftId]
    );

    const updated = await pool.query(
      `SELECT g.*, e.name AS event_name, u.name AS gifter_name
       FROM gifts g
       LEFT JOIN events e ON e.id = g.event_id
       LEFT JOIN users u ON u.id = g.gifter_id
       WHERE g.id = $1`,
      [giftId]
    );
    const g = updated.rows[0];
    return res.json({
      id: Number(g.id),
      name: g.item_name,
      price: Number(g.price || 0),
      link: g.registry_url,
      event: g.event_name || 'Unscheduled',
      status: 'Claimed',
      claimedBy: g.gifter_name || req.user.name,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to claim gift.' });
  }
});

// ============================================================================
// FUNDS & TRANSPARENT LEDGER ROUTES
// ============================================================================
async function getOrCreateFund(client, fundName) {
  const existing = await client.query('SELECT * FROM funds WHERE name = $1 LIMIT 1', [fundName]);
  if (existing.rowCount > 0) return existing.rows[0];
  const created = await client.query(
    'INSERT INTO funds (name, current_balance, created_at, updated_at) VALUES ($1, 0.00, NOW(), NOW()) RETURNING *',
    [fundName]
  );
  return created.rows[0];
}

app.get('/api/funds', requireAuth, async (_req, res) => {
  try {
    const defaultNames = ['College Fund', '2nd Birthday Fund', 'Clothing & Daily Care'];
    const funds = [];
    for (const name of defaultNames) {
      const f = await getOrCreateFund(pool, name);
      funds.push({ name: f.name, balance: Number(f.current_balance) });
    }

    const contribs = await pool.query(
      `SELECT c.id, c.amount, c.notes, TO_CHAR(c.contributed_at, 'YYYY-MM-DD') AS date_str,
              f.name AS fund_name, u.name AS user_name
       FROM contributions c
       JOIN funds f ON f.id = c.fund_id
       LEFT JOIN users u ON u.id = c.contributor_id
       ORDER BY c.contributed_at DESC, c.id DESC`
    );

    const expenses = await pool.query(
      `SELECT e.id, e.amount, e.description, TO_CHAR(e.expended_at, 'YYYY-MM-DD') AS date_str,
              f.name AS fund_name, u.name AS user_name
       FROM expenses e
       JOIN funds f ON f.id = e.fund_id
       LEFT JOIN users u ON u.id = e.logged_by
       ORDER BY e.expended_at DESC, e.id DESC`
    );

    const transactions = [
      ...contribs.rows.map((c) => ({
        id: Number(c.id),
        type: 'contribution',
        user: c.user_name || 'Family member',
        amount: Number(c.amount),
        fund: c.fund_name,
        date: c.date_str,
        description: c.notes || 'Family contribution',
      })),
      ...expenses.rows.map((e) => ({
        id: Number(e.id),
        type: 'expense',
        user: e.user_name || 'Parent',
        amount: -Number(e.amount),
        fund: e.fund_name,
        date: e.date_str,
        description: e.description,
      })),
    ].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

    return res.json({ funds, transactions });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load funds.' });
  }
});

app.post('/api/funds/expenses', requireAuth, async (req, res) => {
  const client = await pool.connect();
  try {
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    const { fund, amount, description, date } = req.body || {};
    if (!fund || !amount || Number(amount) <= 0 || !description || !date) {
      return res.status(422).json({ message: 'Fund, amount, description, and date are required.' });
    }

    await client.query('BEGIN');
    const fundRow = await getOrCreateFund(client, String(fund).trim());
    const ins = await client.query(
      `INSERT INTO expenses (fund_id, logged_by, amount, description, expended_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING id, amount, description, TO_CHAR(expended_at, 'YYYY-MM-DD') AS date_str`,
      [fundRow.id, req.user.id, Number(amount), String(description).trim(), date]
    );
    await client.query(
      'UPDATE funds SET current_balance = current_balance - $1, updated_at = NOW() WHERE id = $2',
      [Number(amount), fundRow.id]
    );
    await client.query('COMMIT');

    const row = ins.rows[0];
    return res.status(201).json({
      id: Number(row.id),
      type: 'expense',
      user: req.user.name,
      amount: -Number(row.amount),
      fund: fundRow.name,
      date: row.date_str,
      description: row.description,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(500).json({ message: 'Failed to record expense.' });
  } finally {
    client.release();
  }
});

app.post('/api/funds/contributions', requireAuth, async (req, res) => {
  const client = await pool.connect();
  try {
    const { fund, amount, notes, date } = req.body || {};
    if (!fund || !amount || Number(amount) <= 0 || !date) {
      return res.status(422).json({ message: 'Fund, amount, and date are required.' });
    }

    await client.query('BEGIN');
    const fundRow = await getOrCreateFund(client, String(fund).trim());
    const ins = await client.query(
      `INSERT INTO contributions (fund_id, contributor_id, amount, notes, contributed_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING id, amount, notes, TO_CHAR(contributed_at, 'YYYY-MM-DD') AS date_str`,
      [fundRow.id, req.user.id, Number(amount), notes || null, date]
    );
    await client.query(
      'UPDATE funds SET current_balance = current_balance + $1, updated_at = NOW() WHERE id = $2',
      [Number(amount), fundRow.id]
    );
    await client.query('COMMIT');

    const row = ins.rows[0];
    return res.status(201).json({
      id: Number(row.id),
      type: 'contribution',
      user: req.user.name,
      amount: Number(row.amount),
      fund: fundRow.name,
      date: row.date_str,
      description: row.notes || 'Family contribution',
    });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(500).json({ message: 'Failed to record contribution.' });
  } finally {
    client.release();
  }
});

// ============================================================================
// GROWTH MEASUREMENTS ROUTES
// ============================================================================
app.get('/api/growth-measurements', requireAuth, async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT gm.*, TO_CHAR(gm.measured_at, 'YYYY-MM-DD') AS measured_date,
              u.id AS recorder_id, u.name AS recorder_name
       FROM growth_measurements gm
       LEFT JOIN users u ON u.id = gm.recorded_by
       ORDER BY gm.measured_at DESC, gm.id DESC`
    );
    return res.json(
      result.rows.map((r) => ({
        id: Number(r.id),
        recorded_by: Number(r.recorded_by),
        measured_at: r.measured_date,
        height_cm: r.height_cm !== null ? Number(r.height_cm) : null,
        weight_kg: r.weight_kg !== null ? Number(r.weight_kg) : null,
        notes: r.notes,
        created_at: r.created_at,
        updated_at: r.updated_at,
        recorder: r.recorder_id ? { id: Number(r.recorder_id), name: r.recorder_name } : null,
      }))
    );
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load growth measurements.' });
  }
});

app.post('/api/growth-measurements', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    const { measured_at, height_cm, weight_kg, notes } = req.body || {};
    if (!measured_at) {
      return res.status(422).json({ message: 'Measurement date is required.' });
    }
    if (height_cm === undefined && weight_kg === undefined) {
      return res.status(422).json({ message: 'Height or weight is required.' });
    }

    const ins = await pool.query(
      `INSERT INTO growth_measurements (recorded_by, measured_at, height_cm, weight_kg, notes, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *, TO_CHAR(measured_at, 'YYYY-MM-DD') AS measured_date`,
      [
        req.user.id,
        measured_at,
        height_cm !== undefined && height_cm !== '' ? Number(height_cm) : null,
        weight_kg !== undefined && weight_kg !== '' ? Number(weight_kg) : null,
        notes || null,
      ]
    );
    const r = ins.rows[0];
    return res.status(201).json({
      id: Number(r.id),
      recorded_by: req.user.id,
      measured_at: r.measured_date,
      height_cm: r.height_cm !== null ? Number(r.height_cm) : null,
      weight_kg: r.weight_kg !== null ? Number(r.weight_kg) : null,
      notes: r.notes,
      created_at: r.created_at,
      updated_at: r.updated_at,
      recorder: { id: req.user.id, name: req.user.name },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to save growth measurement.' });
  }
});

// ============================================================================
// MEDIA TIME CAPSULE ROUTES
// ============================================================================
app.get('/api/media', requireAuth, async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.*, TO_CHAR(m.taken_at, 'YYYY-MM-DD') AS taken_date,
              u.id AS uploader_uid, u.name AS uploader_name
       FROM media m
       LEFT JOIN users u ON u.id = m.uploader_id
       ORDER BY m.created_at DESC, m.id DESC`
    );
    return res.json(
      result.rows.map((m) => ({
        id: Number(m.id),
        uploader_id: Number(m.uploader_id),
        file_path: m.file_path,
        file_type: m.file_type,
        caption: m.caption,
        file_size: Number(m.file_size),
        taken_at: m.taken_date || null,
        created_at: m.created_at,
        updated_at: m.updated_at,
        uploader: m.uploader_uid ? { id: Number(m.uploader_uid), name: m.uploader_name } : null,
      }))
    );
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load media.' });
  }
});

app.post('/api/media', requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (req.user.role !== 'parent') {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    if (!req.file) {
      return res.status(422).json({ message: 'A media file is required.' });
    }
    const fileType = req.file.mimetype && req.file.mimetype.startsWith('video/') ? 'video' : 'image';
    const relativePath = `media/${req.file.filename}`;

    const ins = await pool.query(
      `INSERT INTO media (uploader_id, file_path, file_type, caption, file_size, taken_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING *, TO_CHAR(taken_at, 'YYYY-MM-DD') AS taken_date`,
      [
        req.user.id,
        relativePath,
        fileType,
        req.body?.caption || null,
        req.file.size,
        req.body?.taken_at || null,
      ]
    );
    const m = ins.rows[0];
    return res.status(201).json({
      id: Number(m.id),
      uploader_id: req.user.id,
      file_path: m.file_path,
      file_type: m.file_type,
      caption: m.caption,
      file_size: Number(m.file_size),
      taken_at: m.taken_date || null,
      created_at: m.created_at,
      updated_at: m.updated_at,
      uploader: { id: req.user.id, name: req.user.name },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to upload media.' });
  }
});

function resolveMediaFilePath(filePath) {
  const expressPath = path.join(__dirname, '..', 'uploads', filePath);
  if (fs.existsSync(expressPath)) return expressPath;
  const laravelPrivatePath = path.join(__dirname, '..', '..', 'backend', 'storage', 'app', 'private', filePath);
  if (fs.existsSync(laravelPrivatePath)) return laravelPrivatePath;
  const laravelAppPath = path.join(__dirname, '..', '..', 'backend', 'storage', 'app', filePath);
  if (fs.existsSync(laravelAppPath)) return laravelAppPath;
  return null;
}

app.get('/api/media/:id/content', requireAuth, async (req, res) => {
  try {
    const mRes = await pool.query('SELECT * FROM media WHERE id = $1 LIMIT 1', [Number(req.params.id)]);
    if (mRes.rowCount === 0) return res.status(404).json({ message: 'Media not found.' });
    const fullPath = resolveMediaFilePath(mRes.rows[0].file_path);
    if (!fullPath) return res.status(404).json({ message: 'File not found on disk.' });
    return res.sendFile(fullPath);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load media content.' });
  }
});

app.get('/api/media/:id/download', requireAuth, async (req, res) => {
  try {
    const mRes = await pool.query('SELECT * FROM media WHERE id = $1 LIMIT 1', [Number(req.params.id)]);
    if (mRes.rowCount === 0) return res.status(404).json({ message: 'Media not found.' });
    const fullPath = resolveMediaFilePath(mRes.rows[0].file_path);
    if (!fullPath) return res.status(404).json({ message: 'File not found on disk.' });
    return res.download(fullPath);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to download media.' });
  }
});

// ============================================================================
// CONVERSATIONS & MESSAGES ROUTES
// ============================================================================
async function loadConversationDetails(conversationRow) {
  const membersRes = await pool.query(
    `SELECT u.id, u.name, u.role
     FROM conversation_members cm
     JOIN users u ON u.id = cm.user_id
     WHERE cm.conversation_id = $1
     ORDER BY u.id ASC`,
    [conversationRow.id]
  );

  let highlightedUser = null;
  if (conversationRow.highlighted_user_id) {
    const huRes = await pool.query('SELECT id, name, role FROM users WHERE id = $1 LIMIT 1', [
      conversationRow.highlighted_user_id,
    ]);
    if (huRes.rowCount > 0) {
      const h = huRes.rows[0];
      highlightedUser = { id: Number(h.id), name: h.name, role: h.role };
    }
  }

  const latestMsgRes = await pool.query(
    `SELECT m.*, s.name AS sender_name, r.name AS recipient_name
     FROM messages m
     LEFT JOIN users s ON s.id = m.sender_id
     LEFT JOIN users r ON r.id = m.recipient_id
     WHERE m.conversation_id = $1
     ORDER BY m.created_at DESC, m.id DESC
     LIMIT 1`,
    [conversationRow.id]
  );

  const messages = latestMsgRes.rows.map(formatMessage);

  return {
    id: Number(conversationRow.id),
    type: conversationRow.type,
    name: conversationRow.name,
    pinned_note: conversationRow.pinned_note || null,
    highlighted_user_id: conversationRow.highlighted_user_id
      ? Number(conversationRow.highlighted_user_id)
      : null,
    created_by: Number(conversationRow.created_by),
    created_at: conversationRow.created_at,
    updated_at: conversationRow.updated_at,
    members: membersRes.rows.map((m) => ({
      id: Number(m.id),
      name: m.name,
      role: m.role,
    })),
    highlighted_user: highlightedUser,
    messages,
  };
}

function formatMessage(m) {
  return {
    id: Number(m.id),
    conversation_id: m.conversation_id ? Number(m.conversation_id) : null,
    sender_id: Number(m.sender_id),
    recipient_id: m.recipient_id ? Number(m.recipient_id) : null,
    body: m.body,
    read_at: m.read_at,
    created_at: m.created_at,
    updated_at: m.updated_at,
    sender: m.sender_name ? { id: Number(m.sender_id), name: m.sender_name } : null,
    recipient:
      m.recipient_id && m.recipient_name
        ? { id: Number(m.recipient_id), name: m.recipient_name }
        : null,
  };
}

app.get('/api/conversations', requireAuth, async (req, res) => {
  try {
    await ensureConversationsForAll();

    const convRes = await pool.query(
      `SELECT c.*
       FROM conversations c
       JOIN conversation_members cm ON cm.conversation_id = c.id
       WHERE cm.user_id = $1
       ORDER BY CASE WHEN c.type = 'group' THEN 0 ELSE 1 END, c.updated_at DESC, c.id ASC`,
      [req.user.id]
    );

    const detailed = [];
    for (const row of convRes.rows) {
      const item = await loadConversationDetails(row);
      if (req.user.role === 'parent') {
        const isFamilyCircle = item.type === 'group' && item.name === 'Family Circle';
        const isDirectWithMessages = item.type === 'direct' && item.messages.length > 0;
        if (!isFamilyCircle && !isDirectWithMessages) continue;
      }
      detailed.push(item);
    }

    return res.json(detailed);
  } catch (err) {
    console.error('Conversations index error:', err);
    return res.status(500).json({ message: 'Failed to load conversations.' });
  }
});

app.post('/api/conversations', requireAuth, async (req, res) => {
  const client = await pool.connect();
  try {
    if (req.user.role !== 'godparent') {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    const { name, pinned_note, member_ids, highlighted_user_id } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(422).json({ message: 'Group name is required.' });
    }

    const memberSet = new Set(
      Array.isArray(member_ids) ? member_ids.map((id) => Number(id)).filter(Boolean) : []
    );
    memberSet.add(req.user.id);
    const allMemberIds = Array.from(memberSet);

    if (highlighted_user_id && !allMemberIds.includes(Number(highlighted_user_id))) {
      return res.status(422).json({
        message: 'The highlighted godparent must be a member of the group.',
      });
    }

    await client.query('BEGIN');
    const ins = await client.query(
      `INSERT INTO conversations (type, name, pinned_note, highlighted_user_id, created_by, created_at, updated_at)
       VALUES ('group', $1, $2, $3, $4, NOW(), NOW())
       RETURNING *`,
      [
        String(name).trim(),
        pinned_note ? String(pinned_note).trim() : null,
        highlighted_user_id ? Number(highlighted_user_id) : null,
        req.user.id,
      ]
    );
    const conv = ins.rows[0];

    for (const uid of allMemberIds) {
      await client.query(
        `INSERT INTO conversation_members (conversation_id, user_id, created_at, updated_at)
         VALUES ($1, $2, NOW(), NOW())
         ON CONFLICT (conversation_id, user_id) DO NOTHING`,
        [conv.id, uid]
      );
    }
    await client.query('COMMIT');

    const full = await loadConversationDetails(conv);
    return res.status(201).json(full);
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(500).json({ message: 'Failed to create conversation.' });
  } finally {
    client.release();
  }
});

app.get('/api/conversations/:id/messages', requireAuth, async (req, res) => {
  try {
    const convId = Number(req.params.id);
    const memberCheck = await pool.query(
      'SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2',
      [convId, req.user.id]
    );
    if (memberCheck.rowCount === 0) {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    await pool.query(
      'UPDATE messages SET read_at = NOW() WHERE conversation_id = $1 AND sender_id != $2 AND read_at IS NULL',
      [convId, req.user.id]
    );

    const msgs = await pool.query(
      `SELECT m.*, s.name AS sender_name, r.name AS recipient_name
       FROM messages m
       LEFT JOIN users s ON s.id = m.sender_id
       LEFT JOIN users r ON r.id = m.recipient_id
       WHERE m.conversation_id = $1
       ORDER BY m.created_at ASC, m.id ASC`,
      [convId]
    );

    return res.json(msgs.rows.map(formatMessage));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load messages.' });
  }
});

app.post('/api/conversations/:id/messages', requireAuth, async (req, res) => {
  try {
    const convId = Number(req.params.id);
    const body = String(req.body?.body || '').trim();
    if (!body) {
      return res.status(422).json({ message: 'Message body is required.' });
    }

    const convRes = await pool.query('SELECT * FROM conversations WHERE id = $1 LIMIT 1', [convId]);
    if (convRes.rowCount === 0) {
      return res.status(404).json({ message: 'Conversation not found.' });
    }
    const memberCheck = await pool.query(
      'SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2',
      [convId, req.user.id]
    );
    if (memberCheck.rowCount === 0) {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    let recipientId = null;
    if (convRes.rows[0].type === 'direct') {
      const otherMember = await pool.query(
        'SELECT user_id FROM conversation_members WHERE conversation_id = $1 AND user_id != $2 LIMIT 1',
        [convId, req.user.id]
      );
      recipientId = otherMember.rows[0]?.user_id || null;
    }

    const ins = await pool.query(
      `INSERT INTO messages (conversation_id, sender_id, recipient_id, body, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       RETURNING *`,
      [convId, req.user.id, recipientId, body]
    );
    await pool.query('UPDATE conversations SET updated_at = NOW() WHERE id = $1', [convId]);

    const msgRes = await pool.query(
      `SELECT m.*, s.name AS sender_name, r.name AS recipient_name
       FROM messages m
       LEFT JOIN users s ON s.id = m.sender_id
       LEFT JOIN users r ON r.id = m.recipient_id
       WHERE m.id = $1`,
      [ins.rows[0].id]
    );

    return res.status(201).json(formatMessage(msgRes.rows[0]));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to send message.' });
  }
});

app.get('/api/messages/:userId', requireAuth, async (req, res) => {
  try {
    const otherId = Number(req.params.userId);
    if (otherId === req.user.id) {
      return res.status(404).json({ message: 'Not found.' });
    }

    await pool.query(
      'UPDATE messages SET read_at = NOW() WHERE sender_id = $1 AND recipient_id = $2 AND read_at IS NULL',
      [otherId, req.user.id]
    );

    const msgs = await pool.query(
      `SELECT m.*, s.name AS sender_name, r.name AS recipient_name
       FROM messages m
       LEFT JOIN users s ON s.id = m.sender_id
       LEFT JOIN users r ON r.id = m.recipient_id
       WHERE (m.sender_id = $1 AND m.recipient_id = $2)
          OR (m.sender_id = $2 AND m.recipient_id = $1)
       ORDER BY m.created_at ASC, m.id ASC`,
      [req.user.id, otherId]
    );

    return res.json(msgs.rows.map(formatMessage));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load messages.' });
  }
});

app.post('/api/messages', requireAuth, async (req, res) => {
  try {
    const recipientId = Number(req.body?.recipient_id);
    const body = String(req.body?.body || '').trim();
    if (!recipientId || recipientId === req.user.id || !body) {
      return res.status(422).json({ message: 'Valid recipient and body are required.' });
    }

    const ins = await pool.query(
      `INSERT INTO messages (sender_id, recipient_id, body, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING id`,
      [req.user.id, recipientId, body]
    );

    const msgRes = await pool.query(
      `SELECT m.*, s.name AS sender_name, r.name AS recipient_name
       FROM messages m
       LEFT JOIN users s ON s.id = m.sender_id
       LEFT JOIN users r ON r.id = m.recipient_id
       WHERE m.id = $1`,
      [ins.rows[0].id]
    );

    return res.status(201).json(formatMessage(msgRes.rows[0]));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to send message.' });
  }
});

// ============================================================================
// BOOT SERVER & AUTO-INITIALIZE POSTGRESQL
// ============================================================================
(async () => {
  try {
    await initDatabase();
  } catch (err) {
    console.warn(
      '⚠️ Database auto-init skipped on boot (check DATABASE_URL or local Postgres):',
      err.message
    );
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Caleesi Express Backend listening on http://0.0.0.0:${PORT}`);
  });
})();
