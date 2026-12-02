import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/* Loads the date helpers, repeats and the quick-add parser from index.html, with no DOM. */
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const cut = (a, b) => html.slice(html.indexOf(a), html.indexOf(b));
const src = cut("/* ---------- Dates", "/* ---------- Store") + cut("/* ---------- Repeating", "/* ---------- Pay and hours");
const ctx = { db: { projects: [{ id: "p1", name: "Work" }], tasks: [] } };
vm.createContext(ctx);
vm.runInContext(src + "\nthis.readQuickAdd = readQuickAdd; this.today = today; this.addDays = addDays; this.toDate = toDate;", ctx);
const { readQuickAdd, today, addDays, toDate } = ctx;
const nextWeekday = (wd) => { for (let i = 0; i < 7; i++) { const d = addDays(today(), i); if (toDate(d).getDay() === wd) return d; } };

test("call dentist Thursday 2pm", () => {
  const r = readQuickAdd("call dentist Thursday 2pm");
  assert.equal(r.title, "Call dentist");
  assert.equal(r.dueDate, nextWeekday(4));
  assert.equal(r.dueTime, "14:00");
});

test("no date means today; someday leaves it undated", () => {
  assert.equal(readQuickAdd("buy milk").dueDate, today());
  const r = readQuickAdd("learn guitar someday");
  assert.equal(r.dueDate, null);
  assert.equal(r.title, "Learn guitar");
});

test("time ranges, repeats, labels and priority", () => {
  const r = readQuickAdd("standup weekdays 9-9:15am @work high");
  assert.equal(r.title, "Standup");
  assert.deepEqual([...r.repeatDays], [1, 2, 3, 4, 5]);
  assert.equal(r.dueTime, "09:00");
  assert.equal(r.endTime, "09:15");
  assert.equal(r.projectHint, "work");
  assert.equal(r.priority, "HIGH");
  assert.equal(readQuickAdd("rent tomorrow").dueDate, addDays(today(), 1));
});
