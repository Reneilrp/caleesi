const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const connectionString = (process.env.DATABASE_URL || '').trim();

const needsSsl =
  process.env.DB_SSL === 'true' ||
  connectionString.includes('sslmode=require') ||
  connectionString.includes('.render.com') ||
  connectionString.includes('.supabase.com') ||
  connectionString.includes('.neon.tech');

const poolConfig = connectionString
  ? {
      connectionString,
      ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    }
  : {
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_DATABASE || 'caleesi',
      user: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    };

const pool = new Pool(poolConfig);

async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id BIGSERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        email_verified_at TIMESTAMP NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(255) NOT NULL DEFAULT 'godparent',
        relationship_role VARCHAR(255) NULL,
        avatar_url VARCHAR(255) NULL,
        remember_token VARCHAR(100) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      ALTER TABLE users ADD COLUMN IF NOT EXISTS relationship_role VARCHAR(255) NULL;

      CREATE TABLE IF NOT EXISTS personal_access_tokens (
        id BIGSERIAL PRIMARY KEY,
        tokenable_type VARCHAR(255) NOT NULL DEFAULT 'App\\Models\\User',
        tokenable_id BIGINT NOT NULL,
        name TEXT NOT NULL,
        token VARCHAR(64) UNIQUE NOT NULL,
        abilities TEXT NULL,
        last_used_at TIMESTAMP NULL,
        expires_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS media (
        id BIGSERIAL PRIMARY KEY,
        uploader_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        file_path VARCHAR(255) NOT NULL,
        file_type VARCHAR(255) NOT NULL,
        caption VARCHAR(255) NULL,
        file_size BIGINT NOT NULL,
        taken_at DATE NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS tags (
        id BIGSERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS funds (
        id BIGSERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT NULL,
        current_balance NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS contributions (
        id BIGSERIAL PRIMARY KEY,
        fund_id BIGINT NOT NULL REFERENCES funds(id) ON DELETE CASCADE,
        contributor_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount NUMERIC(15, 2) NOT NULL,
        notes VARCHAR(255) NULL,
        contributed_at DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS expenses (
        id BIGSERIAL PRIMARY KEY,
        fund_id BIGINT NOT NULL REFERENCES funds(id) ON DELETE CASCADE,
        logged_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount NUMERIC(15, 2) NOT NULL,
        description VARCHAR(255) NOT NULL,
        receipt_path VARCHAR(255) NULL,
        expended_at DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS events (
        id BIGSERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        recurring VARCHAR(255) NOT NULL DEFAULT 'once',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS gifts (
        id BIGSERIAL PRIMARY KEY,
        event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        gifter_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
        item_name VARCHAR(255) NOT NULL,
        registry_url VARCHAR(2048) NULL,
        price NUMERIC(15, 2) NULL,
        status VARCHAR(255) NOT NULL DEFAULT 'unassigned',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS media_tag (
        media_id BIGINT NOT NULL REFERENCES media(id) ON DELETE CASCADE,
        tag_id BIGINT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (media_id, tag_id)
      );

      CREATE TABLE IF NOT EXISTS growth_measurements (
        id BIGSERIAL PRIMARY KEY,
        recorded_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        measured_at DATE NOT NULL,
        height_cm NUMERIC(5, 2) NULL,
        weight_kg NUMERIC(5, 2) NULL,
        notes TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS conversations (
        id BIGSERIAL PRIMARY KEY,
        type VARCHAR(255) NOT NULL,
        name VARCHAR(255) NULL,
        pinned_note TEXT NULL,
        highlighted_user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
        created_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      ALTER TABLE conversations ADD COLUMN IF NOT EXISTS pinned_note TEXT NULL;
      ALTER TABLE conversations ADD COLUMN IF NOT EXISTS highlighted_user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL;

      CREATE TABLE IF NOT EXISTS conversation_members (
        conversation_id BIGINT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
        user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (conversation_id, user_id)
      );

      CREATE TABLE IF NOT EXISTS messages (
        id BIGSERIAL PRIMARY KEY,
        conversation_id BIGINT NULL REFERENCES conversations(id) ON DELETE SET NULL,
        sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_id BIGINT NULL REFERENCES users(id) ON DELETE CASCADE,
        body TEXT NOT NULL,
        read_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      ALTER TABLE messages ADD COLUMN IF NOT EXISTS conversation_id BIGINT NULL REFERENCES conversations(id) ON DELETE SET NULL;
      ALTER TABLE messages ALTER COLUMN recipient_id DROP NOT NULL;

      CREATE TABLE IF NOT EXISTS payment_methods (
        id BIGSERIAL PRIMARY KEY,
        owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        identifier VARCHAR(255) NOT NULL,
        detail VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed Default Users (matching Laravel DatabaseSeeder)
    const defaultPasswordHash = await bcrypt.hash('password', 10);
    const seedUsers = [
      {
        name: 'Daenerys Targaryen',
        email: 'daenerys@dragonstone.com',
        role: 'parent',
        relationship_role: null,
      },
      {
        name: 'James Lannister',
        email: 'james@casterly.com',
        role: 'godparent',
        relationship_role: 'Godfather',
      },
      {
        name: 'Lyanna Stark',
        email: 'lyanna@winterfell.com',
        role: 'godparent',
        relationship_role: 'Godmother',
      },
    ];

    for (const u of seedUsers) {
      await client.query(
        `INSERT INTO users (name, email, password, role, relationship_role, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
         ON CONFLICT (email) DO NOTHING`,
        [u.name, u.email, defaultPasswordHash, u.role, u.relationship_role]
      );
    }

    // Seed Default Funds
    const defaultFunds = ['College Fund', '2nd Birthday Fund', 'Clothing & Daily Care'];
    for (const fundName of defaultFunds) {
      const existingFund = await client.query('SELECT id FROM funds WHERE name = $1 LIMIT 1', [fundName]);
      if (existingFund.rowCount === 0) {
        await client.query(
          'INSERT INTO funds (name, current_balance, created_at, updated_at) VALUES ($1, 0.00, NOW(), NOW())',
          [fundName]
        );
      }
    }

    // Ensure Family Circle & Direct Conversations exist
    await ensureConversationsForAll(client);

    await client.query('COMMIT');
    console.log('✅ PostgreSQL schema & seed data verified.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function ensureConversationsForAll(clientOrPool = pool) {
  const usersRes = await clientOrPool.query(
    "SELECT id, role FROM users WHERE role IN ('parent', 'godparent') ORDER BY id ASC"
  );
  const users = usersRes.rows;
  const parent = users.find((u) => u.role === 'parent');
  if (!parent) return;

  // 1. Ensure Family Circle group conversation
  let fcRes = await clientOrPool.query(
    "SELECT id FROM conversations WHERE type = 'group' AND name = 'Family Circle' LIMIT 1"
  );
  let familyCircleId;
  if (fcRes.rowCount === 0) {
    const ins = await clientOrPool.query(
      "INSERT INTO conversations (type, name, created_by, created_at, updated_at) VALUES ('group', 'Family Circle', $1, NOW(), NOW()) RETURNING id",
      [parent.id]
    );
    familyCircleId = ins.rows[0].id;
  } else {
    familyCircleId = fcRes.rows[0].id;
  }

  for (const u of users) {
    await clientOrPool.query(
      `INSERT INTO conversation_members (conversation_id, user_id, created_at, updated_at)
       VALUES ($1, $2, NOW(), NOW())
       ON CONFLICT (conversation_id, user_id) DO NOTHING`,
      [familyCircleId, u.id]
    );
  }

  // 2. Ensure Direct Conversations between parent and each godparent
  const godparents = users.filter((u) => u.role === 'godparent');
  for (const gp of godparents) {
    const dirRes = await clientOrPool.query(
      `SELECT c.id
       FROM conversations c
       WHERE c.type = 'direct'
         AND EXISTS (SELECT 1 FROM conversation_members cm1 WHERE cm1.conversation_id = c.id AND cm1.user_id = $1)
         AND EXISTS (SELECT 1 FROM conversation_members cm2 WHERE cm2.conversation_id = c.id AND cm2.user_id = $2)
       LIMIT 1`,
      [parent.id, gp.id]
    );

    let convId;
    if (dirRes.rowCount === 0) {
      const ins = await clientOrPool.query(
        "INSERT INTO conversations (type, name, created_by, created_at, updated_at) VALUES ('direct', NULL, $1, NOW(), NOW()) RETURNING id",
        [parent.id]
      );
      convId = ins.rows[0].id;
    } else {
      convId = dirRes.rows[0].id;
    }

    await clientOrPool.query(
      `INSERT INTO conversation_members (conversation_id, user_id, created_at, updated_at)
       VALUES ($1, $2, NOW(), NOW()), ($1, $3, NOW(), NOW())
       ON CONFLICT (conversation_id, user_id) DO NOTHING`,
      [convId, parent.id, gp.id]
    );
  }
}

module.exports = {
  pool,
  initDatabase,
  ensureConversationsForAll,
};
