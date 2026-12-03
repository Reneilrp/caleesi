const bcrypt = require('bcryptjs');

const users = [
  { name: 'Earl Kian', email: 'earlkianbancayrin8@gmail.com', role: 'godparent', relationship_role: null },
];

module.exports = {
  async run({ db }) {
    const passwordHash = await bcrypt.hash('password', 10);
    for (const u of users) {
      await db.query(
        `INSERT INTO users (name, email, password, role, relationship_role, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
         ON CONFLICT (email) DO NOTHING`,
        [u.name, u.email, passwordHash, u.role, u.relationship_role]
      );
    }
  },
};
