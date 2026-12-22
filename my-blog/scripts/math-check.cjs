const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const source = fs
  .readFileSync("blog/.vuepress/theme/components/MathPlanet.vue", "utf8")
  .split("<script>")[1]
  .split("</script>")[0];
const store = new Map();
const component = vm.runInNewContext(
  source.replace("export default", "module.exports =") + ";module.exports",
  {
    module: { exports: {} },
    localStorage: {
      getItem: (k) => store.get(k),
      setItem: (k, v) => store.set(k, v),
    },
  }
);
function game() {
  const g = component.data();
  g.$parent = { lang: "zh" };
  g.$nextTick = () => {};
  for (const [k, v] of Object.entries(component.methods)) g[k] = v.bind(g);
  for (const [k, v] of Object.entries(component.computed))
    Object.defineProperty(g, k, { get: v.bind(g) });
  component.mounted.call(g);
  return g;
}
for (const limit of [5, 10, 20])
  for (const mode of ["mixed", "add", "sub"])
    for (let run = 0; run < 50; run++) {
      const g = game();
      g.limit = limit;
      g.mode = mode;
      g.start();
      assert.equal(g.questions.length, 10);
      assert.equal(
        new Set(g.questions.map((q) => `${q.a}${q.op}${q.b}`)).size,
        10
      );
      for (const q of g.questions) {
        assert(q.a >= 0 && q.a <= limit && q.b >= 0 && q.b <= limit);
        assert(q.answer >= 0 && q.answer <= limit);
        assert.equal(q.answer, q.op === "+" ? q.a + q.b : q.a - q.b);
        assert.equal(new Set(q.options).size, 4);
        assert(q.options.includes(q.answer));
        assert(q.options.every((n) => n >= 0 && n <= limit));
        if (mode === "add") assert.equal(q.op, "+");
        if (mode === "sub") assert.equal(q.op, "−");
      }
      for (let i = 0; i < 10; i++) {
        g.answer(g.question.answer);
        const score = g.score;
        g.answer(g.question.answer);
        assert.equal(g.score, score);
        g.next();
      }
      assert.equal(g.phase, "done");
      assert.equal(g.score, 140);
      assert.equal(g.grade, "S");
      assert.equal(g.firstCorrect, 10);
      const xp = g.xp;
      g.next();
      assert.equal(g.xp, xp);
      assert(game().xp === xp);
    }
const g = game();
g.start();
for (let i = 0; i < 10; i++) {
  g.answer(g.question.options.find((n) => n !== g.question.answer));
  assert(g.hint);
  assert(!g.solved);
  g.answer(g.question.answer);
  g.next();
}
assert.equal(g.score, 100);
assert.equal(g.firstCorrect, 0);
assert.equal(g.grade, "C");
assert.equal(g.best, 0);
const h = game();
h.start();
h.answer(h.question.answer);
h.phase = "ready";
assert.equal(game().xp, h.xp);
console.log(
  "PASS: 450 rounds; all bounds, operators, distinct questions/options, correct answers, retry scoring, input lock, grades, persistence, and incomplete-round handling"
);
