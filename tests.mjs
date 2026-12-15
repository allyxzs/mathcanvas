import test from "node:test";
import assert from "node:assert/strict";
import { formula, check, lesson } from "./math.ts";
test("reject unsafe or unsupported operations", () => {
  for (const s of ["x=1", "import(1)", "x[2]", "a", "2;3"])
    assert.throws(() => formula(s));
});
test("partials", () => {
  const steps = lesson(0, "1.6*sin(x)*cos(y)", 20, 0);
  assert.notEqual(check("1.6*cos(x)*cos(y)", steps[0][3]), "no");
  assert.equal(check("1", steps[1][3]), "no");
});
test("paths", () =>
  assert.notEqual(check("1", lesson(3, "2*x*y/(x^2+y^2)", 20, 0)[1][3]), "no"));
test("sum", () => assert.equal(lesson(2, "1/n^2", 4, 0)[1][3], "1.25"));
