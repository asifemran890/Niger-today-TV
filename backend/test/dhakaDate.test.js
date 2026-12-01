const test = require("node:test");
const assert = require("node:assert/strict");
const { getDhakaDateKey, getDhakaDayRange } = require("../src/utils/dhakaDate");

test("gets a target day using Bangladesh local calendar time", () => {
  const now = new Date("2026-12-01T04:00:00.000Z");
  const { start, end } = getDhakaDayRange(now, 3);

  assert.equal(start.toISOString(), "2026-12-03T18:00:00.000Z");
  assert.equal(end.toISOString(), "2026-12-04T18:00:00.000Z");
});

test("builds reminder keys from the Bangladesh calendar date", () => {
  assert.equal(
    getDhakaDateKey(new Date("2026-12-03T19:00:00.000Z")),
    "2026-12-04",
  );
});
