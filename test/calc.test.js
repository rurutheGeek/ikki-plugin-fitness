const test = require("node:test");
const assert = require("node:assert/strict");

const workout = (id, day, ...weights) => ({
  id, end_time: `2026-01-${day}T10:00:00Z`,
  information: { exercises: [{ id: "Bench Press", lot: "reps_and_weight", unit_system: "metric", sets: weights.map((weight) => ({ statistic: { weight, reps: "5" } })) }] },
});

test("records and totals are those of Ryot", async () => {
  const { best, complete, history } = await import("../calc.js");
  assert.equal(best("one_rm", { weight: 100, reps: 5 }), 112.5);
  assert.equal(best("pace", { distance: 5, duration: 0 }), null);
  const first = workout("a", "01", "60", "80"), second = workout("b", "02", "70"), third = workout("c", "03", "90");
  const { records } = history([third, first, second]);
  assert.deepEqual([...records.keys()].sort(), ["a/0/0", "a/0/1", "c/0/0"]);
  const { summary, information } = complete(first, records);
  assert.equal(summary.total.weight, "700");
  assert.equal(summary.total.personal_bests_achieved, 4);
  assert.deepEqual(information.exercises[0].sets[1].personal_bests, ["weight", "one_rm", "volume"]);
});

test("pounds count as pounds", async () => {
  const { metric } = await import("../calc.js");
  assert.equal(metric("Imperial", "weight", 100), 45.359237);
  assert.equal(metric("Metric", "weight", 100), 100);
});

test("the page loads", async () => {
  const pages = [];
  const { default: start } = await import("../main.js");
  start({ lang: "en", t: (x) => x.en, page: (id) => pages.push(id) });
  assert.deepEqual(pages, ["log"]);
});
