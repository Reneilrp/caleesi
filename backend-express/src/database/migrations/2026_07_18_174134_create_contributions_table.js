module.exports = {
  async up(db) {
    await db.query(`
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
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS contributions CASCADE');
  },
};
