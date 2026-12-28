import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const app = readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const keySource = app.match(/const goalKeyFor=[^\n]+;/)[0] + '\ngoalKeyFor;';
const goalKeyFor = vm.runInNewContext(keySource, {});
const planSource = app.match(/const PG=.*?;/)[0] +
  app.slice(app.indexOf('function scorePlan('), app.indexOf('function scoreCoach(')) +
  ';scorePlan;';
const scorePlan = vm.runInNewContext(planSource, {});

test('guest and account target keys share one source, survive reload and remain isolated', () => {
  assert.equal(goalKeyFor(null), 'skd26.goal.guest');
  assert.equal(goalKeyFor(undefined), 'skd26.goal.guest');
  assert.equal(goalKeyFor('account-a'), 'skd26.goal.account-a');
  assert.notEqual(goalKeyFor(null), goalKeyFor('account-a'));

  const stored = new Map();
  stored.set(goalKeyFor(null), 400);
  stored.set(goalKeyFor('account-a'), 450);
  stored.set(goalKeyFor('account-b'), 475);
  const afterReload = new Map(stored);
  assert.equal(afterReload.get(goalKeyFor(null)), 400);
  assert.equal(afterReload.get(goalKeyFor('account-a')), 450);
  assert.equal(afterReload.get(goalKeyFor('account-b')), 475);
});

test('Daon and tryout result use the guest-aware target key', () => {
  assert.match(app, /uid:accessState\.userId\s*\|\|\s*'guest'/);
  const coach = app.slice(app.indexOf('function scoreCoach('), app.indexOf('let focusPractice=false'));
  assert.match(coach, /const key=goalKeyFor\(accessState\.userId\)/);
  assert.doesNotMatch(coach, /skd26\.goal\.'\+accessState\.userId/);
});

test('396 against target 400 reports a 4-point gap and one TIU answer', () => {
  const plan = scorePlan({ TWK: 95, TIU: 110, TKP: 191 }, [], 400);
  assert.equal(plan.total, 396);
  assert.equal(plan.gap, 4);
  assert.deepEqual(Array.from(plan.gains, r => r.s + r.gain), ['TIU5']);
  assert.equal(plan.projected, 401);
});

test('mobile practice keeps a compact topic picker, start action, and 44px tryout targets', () => {
  assert.match(html, /id="tlistSelect"/);
  assert.match(html, /\.nums\{grid-template-columns:repeat\(auto-fill,minmax\(44px,1fr\)\)/);
  assert.match(html, /\.qcard\.intro>\.row\{order:3/);
  assert.match(html, /#daily-home \.study-settings\{order:4/);
});

test('saved practice counters classify a returning learner before a history entry exists', () => {
  const source = app.slice(app.indexOf('function hasLearningProgress(){'), app.indexOf('function arrangeHome(){'));
  const classify = (store, userId = null) => vm.runInNewContext(source + ';hasLearningProgress;', {
    LS: { get: (key, fallback) => store.has(key) ? store.get(key) : fallback },
    accessState: { userId }
  })();
  const store = new Map();
  assert.equal(classify(store), false);
  store.set('skd26.practiceStats', { der: { n: 5, c: 3 } });
  assert.equal(classify(store), true);
  assert.equal(classify(new Map([['skd26.practiceStats', { der: { n: 0, c: 0 } }]])), false);
});

test('mobile number jump scrolls below the sticky timer and focuses the active question', () => {
  const jump = app.slice(app.indexOf('function gotoQuestion('), app.indexOf('function clock(){'));
  assert.match(app, /gotoQuestion\(\+b\.dataset\.n\)/);
  assert.ok(jump.includes("window.matchMedia?.('(max-width:880px)')"));
  assert.match(jump, /bar\?bar\.getBoundingClientRect\(\)\.height/);
  assert.match(jump, /card\.focus\(\{preventScroll:true\}\)/);
});
