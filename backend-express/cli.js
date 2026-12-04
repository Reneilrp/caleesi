#!/usr/bin/env node
/**
 * Laravel-style database commands.
 *
 *   node cli migrate                     Create the database if missing, run pending migrations
 *   node cli migrate --seed              ...then run DatabaseSeeder
 *   node cli migrate:fresh --seed        Drop everything, migrate from scratch, seed
 *   node cli db:seed --class=UserSeeder  Run one seeder
 *
 * Run `node cli` (or `npm run cli`) for the full list.
 */
const path = require('path');
const { pool, getDatabaseName } = require('./src/db');
const migrator = require('./src/database/migrator');

const COMMANDS = {
  migrate: 'Create the database if missing and run pending migrations [--seed] [--step]',
  'migrate:fresh': 'Drop all tables and re-run every migration [--seed] [--seeder=Name] [--force]',
  'migrate:refresh': 'Roll back and re-run migrations [--step=N] [--seed] [--seeder=Name] [--force]',
  'migrate:rollback': 'Roll back the last batch [--step=N] [--force]',
  'migrate:reset': 'Roll back every migration [--force]',
  'migrate:status': 'Show which migrations have run',
  'migrate:install': 'Create the migrations table',
  'db:seed': 'Run DatabaseSeeder [--class=Name]',
  'db:create': 'Create the database if it does not exist',
  'db:wipe': 'Drop all tables, views, sequences and types [--force]',
  'make:migration': 'Create a migration file: make:migration create_posts_table [--table=x] [--create=x]',
  'make:seeder': 'Create a seeder file: make:seeder PostSeeder',
};

const DESTRUCTIVE = new Set(['migrate:fresh', 'migrate:refresh', 'migrate:rollback', 'migrate:reset', 'db:wipe']);

/** Parses `--flag`, `--key=value` and `--key value` options plus positionals. */
function parseArgs(argv) {
  const options = {};
  const positionals = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positionals.push(arg);
      continue;
    }
    const [key, inline] = arg.slice(2).split(/=(.*)/s);
    if (inline !== undefined) options[key] = inline;
    else if (argv[i + 1] && !argv[i + 1].startsWith('--') && ['step', 'class', 'seeder', 'table', 'create'].includes(key)) {
      options[key] = argv[(i += 1)];
    } else options[key] = true;
  }
  return { options, positionals };
}

function printHelp() {
  console.log('Usage: node cli <command> [options]\n');
  console.log('Commands:');
  const width = Math.max(...Object.keys(COMMANDS).map((c) => c.length));
  for (const [name, desc] of Object.entries(COMMANDS)) console.log(`  ${name.padEnd(width)}  ${desc}`);
  console.log('\nGlobal options:\n  --force  Allow destructive commands when NODE_ENV=production');
}

function stepOption(options) {
  if (options.step === undefined || options.step === true) return 0;
  const n = Number(options.step);
  if (!Number.isInteger(n) || n < 1) throw new Error('--step must be a positive integer');
  return n;
}

async function seedIfRequested(options) {
  if (options.seed || options.seeder) {
    console.log('\n🌱 Seeding database...');
    await migrator.seed(typeof options.seeder === 'string' ? options.seeder : 'DatabaseSeeder');
  }
}

async function run(command, options, positionals) {
  if (DESTRUCTIVE.has(command) && process.env.NODE_ENV === 'production' && !options.force) {
    throw new Error(`NODE_ENV is production. Re-run with --force to confirm "${command}".`);
  }

  switch (command) {
    case 'migrate':
      await migrator.ensureDatabaseExists();
      // `migrate --step` gives each migration its own batch (Laravel behaviour)
      await migrator.migrate({ step: Boolean(options.step) });
      await seedIfRequested(options);
      break;

    case 'migrate:fresh':
      await migrator.ensureDatabaseExists();
      await migrator.fresh();
      await seedIfRequested(options);
      break;

    case 'migrate:refresh': {
      await migrator.ensureDatabaseExists();
      const step = stepOption(options);
      if (step) await migrator.rollback({ step });
      else await migrator.reset();
      await migrator.migrate();
      await seedIfRequested(options);
      break;
    }

    case 'migrate:rollback':
      await migrator.rollback({ step: stepOption(options) });
      break;

    case 'migrate:reset':
      await migrator.reset();
      break;

    case 'migrate:status': {
      const rows = await migrator.status();
      if (rows.length === 0) {
        console.log('No migrations found.');
        break;
      }
      const width = Math.max(...rows.map((r) => r.migration.length));
      console.log(`  ${'Migration'.padEnd(width)}  Status`);
      for (const r of rows) {
        const state = r.ran ? `Ran (batch ${r.batch})` : 'Pending';
        console.log(`  ${r.migration.padEnd(width)}  ${state}${r.missingFile ? '  ⚠️ file missing' : ''}`);
      }
      break;
    }

    case 'migrate:install':
      await migrator.ensureDatabaseExists();
      await migrator.ensureMigrationsTable();
      console.log('Migrations table ready.');
      break;

    case 'db:seed':
      await migrator.seed(typeof options.class === 'string' ? options.class : 'DatabaseSeeder');
      break;

    case 'db:create': {
      const created = await migrator.ensureDatabaseExists();
      if (!created) console.log(`Database "${getDatabaseName()}" already exists.`);
      break;
    }

    case 'db:wipe':
      await migrator.wipe();
      break;

    case 'make:migration': {
      const file = migrator.makeMigration(positionals[0], {
        table: typeof options.table === 'string' ? options.table : undefined,
        create: typeof options.create === 'string' ? options.create : undefined,
      });
      console.log(`Created migration: ${path.relative(process.cwd(), file)}`);
      break;
    }

    case 'make:seeder': {
      const file = migrator.makeSeeder(positionals[0]);
      console.log(`Created seeder: ${path.relative(process.cwd(), file)}`);
      break;
    }

    default:
      if (command) console.error(`Unknown command "${command}".\n`);
      printHelp();
      return command ? 1 : 0;
  }
  return 0;
}

(async () => {
  const [command, ...rest] = process.argv.slice(2);
  const { options, positionals } = parseArgs(rest);
  let code = 0;
  try {
    code = await run(command, options, positionals);
    if (code === 0 && command && !command.startsWith('make:')) console.log('\n🎉 Done.');
  } catch (err) {
    console.error(`❌ ${command} failed: ${err.message}`);
    code = 1;
  } finally {
    await pool.end().catch(() => {});
  }
  process.exit(code);
})();
