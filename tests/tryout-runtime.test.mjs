import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../assets/app.js', import.meta.url), 'utf8');
const start = source.indexOf('function clock(){');
const end = source.indexOf('function evaluationDashboard(){', start);
assert.notEqual(start, -1, 'clock() must exist in the application');
assert.notEqual(end, -1, 'evaluationDashboard() must follow the tryout runtime');
const runtime = `const $ = selector => document.querySelector(selector);\n` + source.slice(start, end);

function harness({ now = 1_000_000, history = [] } = {}) {
  let intervalCallback;
  let cleared = false;
  let syncCalls = 0;
  const store = new Map([['skd26.hist', history]]);
  const elements = {
    '#timer': { textContent: '', classList: { toggle() {} } },
    '#tcount': { textContent: '' }
  };
  class FakeDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  const context = {
    Date: FakeDate, Math, String, Object, Number,
    clearInterval() { cleared = true; },
    setInterval(fn, ms) { intervalCallback = fn; assert.equal(ms, 1000); return 7; },
    document: { querySelector(selector) { return elements[selector] || null; } },
    location: { hash: '#beranda' },
    LS: {
      get(key, fallback) { return store.has(key) ? store.get(key) : fallback; },
      set(key, value) { store.set(key, value); }
    },
    progressId: () => 'qa-tryout-id',
    scheduleProgressSync() {},
    TO: null, tick: null
  };
  vm.createContext(context);
  vm.runInContext(runtime + '\nglobalThis.__test = { clock, startTick, finish };', context);
  return {
    context, elements, store,
    advance(ms) { now += ms; },
    tick() { intervalCallback?.(); },
    get cleared() { return cleared; }
  };
}

function sampleAttempt() {
  return {
    items: [
      { s: 'TWK', a: 1 },
      { s: 'TIU', a: 0 },
      { s: 'TKP', tkp: true, w: [1, 2, 4, 3, 5] },
      { s: 'TWK', a: 2 }
    ],
    ans: { 0: 1, 1: 3, 2: 2 },
    flag: {},
    end: 1_000_000 + 60_000,
    done: false
  };
}

test('clock renders remaining time and answered count', () => {
  const h = harness();
  h.context.TO = { end: 1_000_000 + 65_000, ans: { 0: 1, 3: 2 } };
  h.context.__test.clock();
  assert.equal(h.elements['#timer'].textContent, '01:05');
  assert.equal(h.elements['#tcount'].textContent, '2 dari 110 terjawab');
});

test('timer interval invokes finish when deadline has passed', () => {
  const h = harness();
  h.context.TO = sampleAttempt();
  h.context.__test.startTick();
  h.advance(61_000);
  h.tick();
  assert.equal(h.context.TO.done, true);
  assert.equal(h.cleared, true);
  assert.equal(h.store.get('skd26.hist').length, 1);
});

test('finish scores TWK, TIU, TKP and unanswered items correctly', () => {
  const h = harness();
  h.context.TO = sampleAttempt();
  h.context.__test.finish();
  assert.deepEqual(JSON.parse(JSON.stringify(h.context.TO.sc)), {
    TWK: 5, TIU: 0, TKP: 4
  });
  const [record] = h.store.get('skd26.hist');
  assert.equal(record.TWK, 5);
  assert.equal(record.TIU, 0);
  assert.equal(record.TKP, 4);
  assert.equal(record.ok, false);
  assert.equal(record.r, 'bs4k');
});

test('finish is idempotent and does not duplicate history', () => {
  const h = harness();
  h.context.TO = sampleAttempt();
  h.context.__test.finish();
  h.context.__test.finish();
  assert.equal(h.store.get('skd26.hist').length, 1);
});

test('history is capped at the latest ten records', () => {
  const previous = Array.from({ length: 10 }, (_, i) => ({ id: 'old-' + i }));
  const h = harness({ history: previous });
  h.context.TO = sampleAttempt();
  h.context.__test.finish();
  const saved = h.store.get('skd26.hist');
  assert.equal(saved.length, 10);
  assert.equal(saved[0].id, 'qa-tryout-id');
  assert.equal(saved[9].id, 'old-8');
});
