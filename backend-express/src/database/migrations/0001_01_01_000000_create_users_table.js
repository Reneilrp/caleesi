module.exports = {
  async up(db) {
    await db.query(`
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

      -- Older databases created before relationship_role existed
      ALTER TABLE users ADD COLUMN IF NOT EXISTS relationship_role VARCHAR(255) NULL;
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS users CASCADE');
  },
};
