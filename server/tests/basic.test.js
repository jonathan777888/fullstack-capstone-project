const test = require("node:test");
const assert = require("node:assert");
const app = require("../app");

test("GiftLink Express app exists", () => {
  assert.equal(typeof app, "function");
});

test("Basic CI/CD test passes", () => {
  assert.ok(true);
});
