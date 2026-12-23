import assert from "node:assert/strict";
import test from "node:test";
import { calculateTdee, convertMeasurements } from "../public/calculator.js";

const input = { age: 30, height: 175, weight: 75, sex: "male", units: "metric", activity: "moderate" };

test("calculates a reference Mifflin-St Jeor estimate and independent macro ranges", () => {
  const result = calculateTdee(input);
  assert.equal(result.resting, 1698.75);
  assert.equal(result.maintenance, 2633.0625);
  assert.equal(result.activityEnergy, 934.3125);
  for (const [index, expected] of [65.8265625, 230.39296875].entries()) {
    assert.ok(Math.abs(result.macroRanges.protein[index] - expected) < 1e-9);
  }
  assert.equal(calculateTdee({ ...input, sex: "female" }).resting, 1532.75);
});

test("imperial and metric inputs give the same estimate", () => {
  const imperial = convertMeasurements(input, "metric", "imperial");
  const result = calculateTdee({ ...input, ...imperial, units: "imperial" });
  assert.ok(Math.abs(result.maintenance - calculateTdee(input).maintenance) < 1e-9);
});

test("rejects unsupported, missing, non-finite, and infeasible inputs explicitly", () => {
  for (const changes of [
    { age: 17 }, { age: 121 }, { age: 30.5 }, { height: 0 }, { weight: -1 },
    { weight: NaN }, { height: Infinity }, { height: 301 }, { weight: 1001 },
    { units: "unknown" }, { sex: "unknown" }, { activity: "toString" },
    { activity: "unknown" }, { age: 120, height: 1, weight: 1, sex: "female" },
  ]) {
    assert.throws(() => calculateTdee({ ...input, ...changes }), Error);
  }
});
