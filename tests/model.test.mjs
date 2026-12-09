import test from "node:test";
import assert from "node:assert/strict";
import { series, quiz } from "../web/model.mjs";
import { coins } from "../web/coins.mjs";
test("separate missing and zero, including new coins", () => {
  const a = series({ ...coins, 50: { years: {} } }, "25", "1997", true);
  assert.equal(a.find((x) => x.kind === "25").n, 0);
  assert.equal(a.at(-1).n, undefined);
  assert.equal(coins[25].years[1991], 459000);
  assert.deepEqual(quiz({ 1: 0, 2: 3, 3: 4, 4: 5 }), ["2", "3", "4"]);
});
