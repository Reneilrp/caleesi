const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { pool, poolConfig, getDatabaseName, getMaintenanceConfig } = require('../db');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const SEEDERS_DIR = path.join(__dirname, 'seeders');
const STUBS_DIR = path.join(__dirname, 'stubs');
const MIGRATIONS_TABLE = 'migrations';

// Arbitrary constant: only one process may run migrations at a time.
const MIGRATION_LOCK_KEY = 7240501;

const quoteIdent = (name) => `"${String(name).replace(/"/g, '""')}"`;

function elapsed(start) {
  return `${(Number(process.hrtime.bigint() - start) / 1e6).toFixed(2)}ms`;
}

// ---------------------------------------------------------------------------
// Database
// ---------------------------------------------------------------------------

/**
 * Creates the configured database if it does not exist yet.
 * Connects to the target first, so managed hosts where the database already
 * exists never need access to the maintenance database.
 * @returns {Promise<boolean>} true when the database was created.
 */
async function ensureDatabaseExists() {
  const probe = new Client(poolConfig);
  try {
    await probe.connect();
    return false;
  } catch (err) {
    if (err.code !== '3D000') throw err; // 3D000 = invalid_catalog_name (database missing)
  } finally {
    await probe.end().catch(() => {});
  }

  const name = getDatabaseName();
  const admin = new Client(getMaintenanceConfig());
  try {
    await admin.connect();
    await admin.query(`CREATE DATABASE ${quoteIdent(name)}`);
    console.log(`✅ Created database "${name}".`);
    return true;
  } catch (err) {
    if (err.code === '42P04') return false; // created concurrently by another process
    throw new Error(`Could not create database "${name}": ${err.message}`);
  } finally {
    await admin.end().catch(() => {});
  }
}

/** Drops every table, view, sequence and custom type in the current schema. */
async function wipe() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const views = await client.query(
      'SELECT viewname AS name FROM pg_views WHERE schemaname = current_schema()'
    );
    if (views.rowCount) {
      await client.query(`DROP VIEW IF EXISTS ${views.rows.map((r) => quoteIdent(r.name)).join(', ')} CASCADE`);
    }

    const tables = await client.query(
      'SELECT tablename AS name FROM pg_tables WHERE schemaname = current_schema()'
    );
    if (tables.rowCount) {
      await client.query(`DROP TABLE IF EXISTS ${tables.rows.map((r) => quoteIdent(r.name)).join(', ')} CASCADE`);
    }

    const sequences = await client.query(
      'SELECT sequencename AS name FROM pg_sequences WHERE schemaname = current_schema()'
    );
    if (sequences.rowCount) {
      await client.query(
        `DROP SEQUENCE IF EXISTS ${sequences.rows.map((r) => quoteIdent(r.name)).join(', ')} CASCADE`
      );
    }

    // enum, domain and range types
    const types = await client.query(
      `SELECT t.typname AS name
       FROM pg_type t
       JOIN pg_namespace n ON n.oid = t.typnamespace
       WHERE n.nspname = current_schema() AND t.typtype IN ('e', 'd', 'r')`
    );
    if (types.rowCount) {
      await client.query(`DROP TYPE IF EXISTS ${types.rows.map((r) => quoteIdent(r.name)).join(', ')} CASCADE`);
    }

    await client.query('COMMIT');
    console.log('🧹 Dropped all tables, views, sequences and types.');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

// ---------------------------------------------------------------------------
// Migrations
// ---------------------------------------------------------------------------

async function ensureMigrationsTable(db = pool) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
      id SERIAL PRIMARY KEY,
      migration VARCHAR(255) UNIQUE NOT NULL,
      batch INTEGER NOT NULL
    )
  `);
}

/** Migration names (file names without .js), oldest first. */
function getMigrationFiles() {
  if (!fs.existsSync(MIGRATIONS_DIR)) return [];
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => f.slice(0, -3))
    .sort();
}

function loadMigration(name) {
  const file = path.join(MIGRATIONS_DIR, `${name}.js`);
  if (!fs.existsSync(file)) return null;
  const migration = require(file);
  if (typeof migration.up !== 'function' || typeof migration.down !== 'function') {
    throw new Error(`Migration ${name} must export async up(db) and down(db).`);
  }
  return migration;
}

/** Runs fn with a dedicated client holding the migration lock. */
async function withMigrationLock(fn) {
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK_KEY]);
    await ensureMigrationsTable(client);
    return await fn(client);
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK_KEY]).catch(() => {});
    client.release();
  }
}

async function runInTransaction(client, fn) {
  await client.query('BEGIN');
  try {
    await fn();
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  }
}

/**
 * Runs every pending migration. Each migration runs in its own transaction.
 * @param {{ step?: boolean }} options step: give each migration its own batch,
 *   so they can be rolled back one at a time.
 * @returns {Promise<string[]>} names of the migrations that ran.
 */
async function migrate({ step = false } = {}) {
  return withMigrationLock(async (client) => {
    const ran = new Set((await client.query(`SELECT migration FROM ${MIGRATIONS_TABLE}`)).rows.map((r) => r.migration));
    const pending = getMigrationFiles().filter((name) => !ran.has(name));

    if (pending.length === 0) {
      console.log('Nothing to migrate.');
      return [];
    }

    const { rows } = await client.query(`SELECT COALESCE(MAX(batch), 0) AS batch FROM ${MIGRATIONS_TABLE}`);
    let batch = Number(rows[0].batch) + 1;

    for (const name of pending) {
      const migration = loadMigration(name);
      const start = process.hrtime.bigint();
      console.log(`  Migrating: ${name}`);
      await runInTransaction(client, async () => {
        await migration.up(client);
        await client.query(`INSERT INTO ${MIGRATIONS_TABLE} (migration, batch) VALUES ($1, $2)`, [name, batch]);
      });
      console.log(`  Migrated:  ${name} (${elapsed(start)})`);
      if (step) batch += 1;
    }
    return pending;
  });
}

/**
 * Rolls back migrations, newest first.
 * @param {{ step?: number, all?: boolean }} options
 *   step: roll back that many migrations; all: roll back everything;
 *   neither: roll back the last batch.
 */
async function rollback({ step = 0, all = false } = {}) {
  return withMigrationLock(async (client) => {
    let toRollback;
    if (all) {
      toRollback = (await client.query(`SELECT migration FROM ${MIGRATIONS_TABLE} ORDER BY id DESC`)).rows;
    } else if (step > 0) {
      toRollback = (
        await client.query(`SELECT migration FROM ${MIGRATIONS_TABLE} ORDER BY id DESC LIMIT $1`, [step])
      ).rows;
    } else {
      toRollback = (
        await client.query(
          `SELECT migration FROM ${MIGRATIONS_TABLE}
           WHERE batch = (SELECT MAX(batch) FROM ${MIGRATIONS_TABLE})
           ORDER BY id DESC`
        )
      ).rows;
    }

    if (toRollback.length === 0) {
      console.log('Nothing to rollback.');
      return [];
    }

    for (const { migration: name } of toRollback) {
      const migration = loadMigration(name);
      if (!migration) {
        console.warn(`  ⚠️  Migration not found: ${name} (skipped)`);
        continue;
      }
      const start = process.hrtime.bigint();
      console.log(`  Rolling back: ${name}`);
      await runInTransaction(client, async () => {
        await migration.down(client);
        await client.query(`DELETE FROM ${MIGRATIONS_TABLE} WHERE migration = $1`, [name]);
      });
      console.log(`  Rolled back:  ${name} (${elapsed(start)})`);
    }
    return toRollback.map((r) => r.migration);
  });
}

const reset = () => rollback({ all: true });

/** Drops everything, then runs all migrations from scratch. */
async function fresh() {
  await wipe();
  return migrate();
}

/** Rows of { migration, ran, batch } for every migration file and recorded migration. */
async function status() {
  await ensureMigrationsTable();
  const { rows } = await pool.query(`SELECT migration, batch FROM ${MIGRATIONS_TABLE}`);
  const batches = new Map(rows.map((r) => [r.migration, r.batch]));
  const files = getMigrationFiles();
  const names = [...new Set([...files, ...batches.keys()])].sort();
  return names.map((name) => ({
    migration: name,
    ran: batches.has(name),
    batch: batches.get(name) ?? null,
    missingFile: !files.includes(name),
  }));
}

// ---------------------------------------------------------------------------
// Seeders
// ---------------------------------------------------------------------------

function loadSeeder(name) {
  const file = path.join(SEEDERS_DIR, `${name}.js`);
  if (!fs.existsSync(file)) throw new Error(`Seeder not found: ${name} (looked for ${file})`);
  const seeder = require(file);
  if (typeof seeder.run !== 'function') throw new Error(`Seeder ${name} must export async run({ db, call }).`);
  return seeder;
}

/**
 * Runs a seeder (DatabaseSeeder by default) in a single transaction.
 * Seeders receive { db, call }, where call('OtherSeeder') runs another seeder.
 */
async function seed(className = 'DatabaseSeeder') {
  const client = await pool.connect();
  try {
    const call = async (name) => {
      const seeder = loadSeeder(name);
      const start = process.hrtime.bigint();
      console.log(`  Seeding: ${name}`);
      await seeder.run({ db: client, call });
      console.log(`  Seeded:  ${name} (${elapsed(start)})`);
    };
    await runInTransaction(client, () => call(className));
  } finally {
    client.release();
  }
}

// ---------------------------------------------------------------------------
// Generators
// ---------------------------------------------------------------------------

function timestamp(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}_${p(date.getMonth() + 1)}_${p(date.getDate())}_${p(date.getHours())}${p(date.getMinutes())}${p(date.getSeconds())}`;
}

function toSnakeCase(str) {
  return String(str)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

function writeFromStub(stubName, target, replacements = {}) {
  if (fs.existsSync(target)) throw new Error(`File already exists: ${target}`);
  let content = fs.readFileSync(path.join(STUBS_DIR, stubName), 'utf8');
  for (const [key, value] of Object.entries(replacements)) {
    content = content.split(`{{${key}}}`).join(value);
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
  return target;
}

/** make:migration create_posts_table | add_avatar_to_users_table | anything_else */
function makeMigration(rawName, { table, create } = {}) {
  const name = toSnakeCase(rawName);
  if (!name) throw new Error('Migration name is required, e.g. create_posts_table');

  const createMatch = name.match(/^create_(\w+?)_table$/);
  const alterMatch = name.match(/_(?:to|from|in|on)_(\w+?)_table$/);
  const isCreate = Boolean(create || (createMatch && !table));
  const tableName = create || table || (createMatch && createMatch[1]) || (alterMatch && alterMatch[1]) || 'table_name';

  const target = path.join(MIGRATIONS_DIR, `${timestamp()}_${name}.js`);
  return writeFromStub(isCreate ? 'migration.create.stub' : 'migration.stub', target, { table: tableName });
}

/** make:seeder Posts -> PostsSeeder.js */
function makeSeeder(rawName) {
  const base = String(rawName || '')
    .replace(/[^a-zA-Z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^./, (c) => c.toUpperCase());
  if (!base) throw new Error('Seeder name is required, e.g. PostSeeder');
  const name = base.endsWith('Seeder') ? base : `${base}Seeder`;
  return writeFromStub('seeder.stub', path.join(SEEDERS_DIR, `${name}.js`));
}

module.exports = {
  ensureDatabaseExists,
  wipe,
  migrate,
  rollback,
  reset,
  fresh,
  status,
  seed,
  ensureMigrationsTable,
  makeMigration,
  makeSeeder,
};
