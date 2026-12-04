const { Pool } = require('pg');
require('dotenv').config();

const connectionString = (process.env.DATABASE_URL || '').trim();

const needsSsl =
  process.env.DB_SSL === 'true' ||
  connectionString.includes('sslmode=require') ||
  connectionString.includes('.render.com') ||
  connectionString.includes('.supabase.com') ||
  connectionString.includes('.neon.tech');

const sslConfig = needsSsl ? { ssl: { rejectUnauthorized: false } } : {};

const poolConfig = connectionString
  ? { connectionString, ...sslConfig }
  : {
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_DATABASE || 'caleesi',
      user: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      ...sslConfig,
    };

const pool = new Pool(poolConfig);

/** Name of the database the app is configured to use. */
function getDatabaseName() {
  if (connectionString) {
    const name = decodeURIComponent(new URL(connectionString).pathname.replace(/^\//, ''));
    return name || process.env.PGDATABASE || 'postgres';
  }
  return poolConfig.database;
}

/**
 * Connection config for the server's maintenance database (default "postgres"),
 * used to create or drop the app database itself.
 */
function getMaintenanceConfig() {
  const maintenanceDb = process.env.DB_MAINTENANCE_DATABASE || 'postgres';
  if (connectionString) {
    const url = new URL(connectionString);
    url.pathname = `/${encodeURIComponent(maintenanceDb)}`;
    return { connectionString: url.toString(), ...sslConfig };
  }
  return { ...poolConfig, database: maintenanceDb };
}

/**
 * Runs pending migrations and the (idempotent) DatabaseSeeder.
 * Used on server boot so a fresh deploy comes up ready to use.
 */
async function initDatabase() {
  const migrator = require('./database/migrator');
  await migrator.ensureDatabaseExists();
  await migrator.migrate();
  await migrator.seed();
  console.log('✅ PostgreSQL schema & seed data verified.');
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
  poolConfig,
  getDatabaseName,
  getMaintenanceConfig,
  initDatabase,
  ensureConversationsForAll,
};
