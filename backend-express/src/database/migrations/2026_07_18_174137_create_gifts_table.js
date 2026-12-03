module.exports = {
  async up(db) {
    await db.query(`
      CREATE TABLE IF NOT EXISTS gifts (
        id BIGSERIAL PRIMARY KEY,
        event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        gifter_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
        item_name VARCHAR(255) NOT NULL,
        registry_url VARCHAR(2048) NULL,
        price NUMERIC(15, 2) NULL,
        status VARCHAR(255) NOT NULL DEFAULT 'unassigned',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS gifts CASCADE');
  },
};
