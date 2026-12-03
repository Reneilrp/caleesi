module.exports = {
  async up(db) {
    await db.query(`
      CREATE TABLE IF NOT EXISTS media_tag (
        media_id BIGINT NOT NULL REFERENCES media(id) ON DELETE CASCADE,
        tag_id BIGINT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (media_id, tag_id)
      );
    `);
  },

  async down(db) {
    await db.query('DROP TABLE IF EXISTS media_tag CASCADE');
  },
};
