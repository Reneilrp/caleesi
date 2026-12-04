module.exports = {
  async up(db) {
    await db.query(`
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
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS payment_methods CASCADE');
  },
};
