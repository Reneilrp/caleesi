module.exports = {
  async up(db) {
    await db.query(`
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
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS expenses CASCADE');
  },
};
