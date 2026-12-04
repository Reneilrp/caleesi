module.exports = {
  async up(db) {
    await db.query(`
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
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS personal_access_tokens CASCADE');
  },
};
