// Pages currently builds with Wrangler 3. Use its JSON loader without
// import attributes while keeping the same canonical inputs in Node tests.
const catalog = require("./formasi.json");
const bank = require("./bank.json");
const nationalIds = require("./cpns-ids.json");
module.exports = { catalog, bank, nationalIds };
