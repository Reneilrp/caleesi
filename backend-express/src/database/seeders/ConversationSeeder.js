const { ensureConversationsForAll } = require('../../db');

/** Family Circle group chat plus a direct chat between the parent and each godparent. */
module.exports = {
  async run({ db }) {
    await ensureConversationsForAll(db);
  },
};
