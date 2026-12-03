module.exports = {
  async up(db) {
    await db.query(`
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
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS growth_measurements CASCADE');
  },
};
