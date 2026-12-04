const funds = ['College Fund', '2nd Birthday Fund', 'Clothing & Daily Care'];

module.exports = {
  async run({ db }) {
    for (const name of funds) {
      await db.query(
        `INSERT INTO funds (name, current_balance, created_at, updated_at)
         SELECT $1::varchar, 0.00, NOW(), NOW()
         WHERE NOT EXISTS (SELECT 1 FROM funds WHERE name = $1::varchar)`,
        [name]
      );
    }
  },
};
