import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const M = require("../lib.js");

const sample = [
  M.entry({ topic: "كهربية", question: "قانون أوم", right: "V = I R", mine: "V = I/R", when: 1 }),
  M.entry({ topic: "كهربية", question: "المقاومة المكافئة", right: "المجموع", mine: "المقلوب", when: 2 }),
  M.entry({ topic: "مثلثات", question: "sin 30", right: "1/2", mine: "√3/2", fixed: true, when: 3 })
];

test("an entry keeps the topic, the question, the right answer and what was written", () => {
  const e = M.entry({ topic: "كهربية", question: "قانون أوم", right: "V = I R", mine: "V = I/R" });
  assert.equal(e.topic, "كهربية");
  assert.equal(e.fixed, false);
  assert.equal(e.mine, "V = I/R");
  assert.throws(() => M.entry({ topic: "", question: "x", right: "y" }), /اسم الموضوع/);
  assert.throws(() => M.entry({ topic: "x", question: " ", right: "y" }), /السؤال/);
  assert.throws(() => M.entry({ topic: "x", question: "q" }), /الإجابة الصحيحة/);
});

test("adding and marking fixed keep the log consistent", () => {
  let log = [];
  log = M.add(log, { topic: "كهربية", question: "أوم", right: "V = I R" });
  assert.equal(log.length, 1);
  log = M.markFixed(log, 0);
  assert.equal(log[0].fixed, true);
  assert.throws(() => M.markFixed(log, 5), /مفيش خطأ بالرقم ده/);
});

test("the topics are counted and the weakest come first", () => {
  const byTopic = M.byTopic(sample);
  assert.equal(byTopic[0].topic, "كهربية", "the topic with two open items leads");
  assert.equal(byTopic[0].total, 2);
  assert.equal(byTopic[0].open, 2);
  assert.equal(byTopic[1].topic, "مثلثات");
  assert.equal(byTopic[1].fixed, 1);
  const weak = M.weakTopics(sample, 1);
  assert.equal(weak.length, 1);
  assert.equal(weak[0].topic, "كهربية");
  assert.throws(() => M.weakTopics(sample, 0), /1 على الأقل/);
});

test("the open items are the ones still not understood", () => {
  assert.equal(M.openItems(sample).length, 2);
  assert.ok(M.openItems(sample).every(e => !e.fixed));
});

test("the stats show how much of the log is closed", () => {
  const s = M.stats(sample);
  assert.equal(s.total, 3);
  assert.equal(s.fixed, 1);
  assert.equal(s.open, 2);
  assert.ok(Math.abs(s.rate - 1 / 3) < 1e-12);
  assert.equal(s.topics, 2);
  const empty = M.stats([]);
  assert.equal(empty.rate, null, "an empty log has no rate");
});

test("the log survives a CSV round trip with commas and quotes", () => {
  const log = [M.entry({ topic: "كهربية", question: 'سؤال فيه "اقتباس"', right: "جواب, فيه فاصلة", mine: "غلط", fixed: true })];
  const csv = M.toCsv(log);
  assert.ok(csv.startsWith("topic,question,right,mine,fixed"));
  const back = M.parseCsv(csv);
  assert.equal(back.length, 1);
  assert.equal(back[0].question, 'سؤال فيه "اقتباس"');
  assert.equal(back[0].right, "جواب, فيه فاصلة");
  assert.equal(back[0].fixed, true);
});

test("bad input is refused with a clear message", () => {
  assert.throws(() => M.parseCsv(""), /فاضي/);
  assert.throws(() => M.parseCsv("topic,question,right\nonly,two"), /ناقص/);
  assert.throws(() => M.byTopic("x"), /لازم تدخل سجل/);
  assert.throws(() => M.entry(null), /بيانات الخطأ/);
});