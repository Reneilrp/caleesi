module.exports = {
  async up(db) {
    await db.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id BIGSERIAL PRIMARY KEY,
        conversation_id BIGINT NULL REFERENCES conversations(id) ON DELETE SET NULL,
        sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_id BIGINT NULL REFERENCES users(id) ON DELETE CASCADE,
        body TEXT NOT NULL,
        read_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Older databases created before group conversations existed
      ALTER TABLE messages ADD COLUMN IF NOT EXISTS conversation_id BIGINT NULL REFERENCES conversations(id) ON DELETE SET NULL;
      ALTER TABLE messages ALTER COLUMN recipient_id DROP NOT NULL;
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS messages CASCADE');
  },
};
