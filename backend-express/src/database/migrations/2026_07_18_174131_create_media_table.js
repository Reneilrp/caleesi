module.exports = {
  async up(db) {
    await db.query(`
      CREATE TABLE IF NOT EXISTS media (
        id BIGSERIAL PRIMARY KEY,
        uploader_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        file_path VARCHAR(255) NOT NULL,
        file_type VARCHAR(255) NOT NULL,
        caption VARCHAR(255) NULL,
        file_size BIGINT NOT NULL,
        taken_at DATE NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS media CASCADE');
  },
};
