const base =
  process.env.TOOLSHOP_API || "https://api.practicesoftwaretesting.com";
const api = (path) => new URL(path, base).href;
function customer() {
  return {
    ...require("../test-data/registration.json"),
    email: "qa" + crypto.randomUUID() + "@example.com",
    password: "A!8b" + crypto.randomUUID().slice(0, 12),
  };
}
module.exports = { api, customer };
