module.exports = {
  async up(db) {
    await db.query(`
      CREATE TABLE IF NOT EXISTS conversations (
        id BIGSERIAL PRIMARY KEY,
        type VARCHAR(255) NOT NULL,
        name VARCHAR(255) NULL,
        pinned_note TEXT NULL,
        highlighted_user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
        created_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Older databases created before group notes existed
      ALTER TABLE conversations ADD COLUMN IF NOT EXISTS pinned_note TEXT NULL;
      ALTER TABLE conversations ADD COLUMN IF NOT EXISTS highlighted_user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL;

      CREATE TABLE IF NOT EXISTS conversation_members (
        conversation_id BIGINT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
        user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (conversation_id, user_id)
      );
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS conversation_members CASCADE');
    await db.query('DROP TABLE IF EXISTS conversations CASCADE');
  },
};
