/**
 * Entry point for `db:seed` and `migrate --seed`.
 * Add new seeders to the list below, in the order they should run.
 */
module.exports = {
  async run({ call }) {
    await call('UserSeeder');
    await call('FundSeeder');
    await call('ConversationSeeder');
  },
};
