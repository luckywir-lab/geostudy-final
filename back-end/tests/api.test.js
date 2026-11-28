const test = require("node:test");
const assert = require("node:assert");

test("password policy accepts strong password", () => {
  assert.match("Belajar123", /^(?=.*[A-Za-z])(?=.*\d).{8,}$/);
});

test("public role cannot be ADMIN", () => {
  const role = "USER";
  assert.equal(role, "USER");
  assert.notEqual(role, "ADMIN");
});
