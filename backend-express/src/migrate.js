const { initDatabase, pool } = require('./db');

(async () => {
  try {
    console.log('🚀 Running PostgreSQL migrations & seeders...');
    await initDatabase();
    console.log('🎉 Database migration & seeding complete!');
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
})();
