import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
const daily = readFileSync(new URL('../assets/daon-daily.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../assets/revamp.css', import.meta.url), 'utf8');

test('desktop rail and mobile labeled bottom navigation expose every existing learning menu', () => {
  const rail = html.slice(html.indexOf('<nav id="nav"'), html.indexOf('</nav>', html.indexOf('<nav id="nav"')));
  for (const href of ['#beranda', '#materi', '#latihan', '#tryout', '#riwayat', '#formasi', '#leaderboard', '#perjalanan', '/blog/', '#sumber']) {
    assert.ok(rail.includes('href="' + href + '"'), href + ' should stay reachable from the desktop rail');
  }
  const bottom = html.slice(html.indexOf('<nav class="bottom-nav"'), html.indexOf('</nav>', html.indexOf('<nav class="bottom-nav"')));
  for (const label of ['Beranda', 'Latihan', 'Tryout', 'Progres', 'Menu']) assert.ok(bottom.includes('>' + label + '<') || bottom.includes(' ' + label + '<') || bottom.includes(label + '</span>'), label + ' should stay labeled on mobile');
  const competition = readFileSync(new URL('../assets/competition.js', import.meta.url), 'utf8');
  assert.match(competition, /!document\.querySelector\('#nav a\[href="#leaderboard"\]'\)/, 'competition menu injection should not duplicate the rail');
  assert.match(html, /id="mobileMenuSheet"/);
  for (const label of ['Materi', 'Formasi', 'Peringkat', 'Perjalanan seleksi', 'Artikel', 'Sumber', 'Dashboard', 'Riwayat Belajar']) {
    assert.ok(html.includes(label), label + ' should be listed in the mobile menu');
  }
});

test('mobile navigation is pinned with safe area padding and does not overlap content', () => {
  assert.match(css, /\.bottom-nav\{[^}]*position:fixed/);
  assert.match(css, /\.bottom-nav\{[^}]*env\(safe-area-inset-bottom\)/);
  assert.match(css, /\.app-shell\{[^}]*padding-bottom:calc\(74px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(css, /\.bottom-nav a,\.bottom-nav button\{[^}]*min-height:56px/);
});

test('home keeps one Daon and offers real mission, streak, bank, agenda, and target surfaces', () => {
  assert.equal((html.match(/id="support-home"/g) || []).length, 1, 'one secondary support link in the shell');
  const homeSummary = daily.slice(daily.indexOf('function summary()'), daily.indexOf('function journey()'));
  assert.equal((homeSummary.match(/<img src="\/assets\/daon.png"/g) || []).length, 1, 'daily home renders one Daon image');
  assert.match(daily, /Rencana Belajar Daon/);
  assert.match(daily, /Learning streak/);
  assert.match(daily, /Bank Kesalahan/);
  assert.match(daily, /Daily Mission Daon/);
  assert.match(daily, /Agenda hari ini/);
  assert.match(daily, /data-go="misi"/);
  assert.match(daily, /Lanjutkan misi/);
  assert.match(daily, /snapshot\(\)/);
  assert.match(app, /function renderHomeSide\(/);
  assert.match(app, /daily\?\.snapshot\?\.\(\)/);
});

test('support stays secondary and is never duplicated when an optional result card is visible', () => {
  assert.match(app, /classList\?\.remove\('support-global'\)/);
  assert.match(app, /has-result-support/);
  assert.match(app, /function resultSupport\(/);
  assert.match(app, /window\.trackSupport\?\.\("card_view"\)/);
  assert.match(html, /https:\/\/trakteer\.id\/zaky_jundana\/support/);
});

test('exam mode hides chrome and promotions while keeping confirmation, timer, flags, and all 110 numbers', () => {
  assert.match(app, /function syncExamMode\(\)/);
  assert.match(css, /body\.exam-mode \.app-rail,body\.exam-mode \.topbar,body\.exam-mode \.bottom-nav/);
  assert.match(css, /body\.exam-mode \.support-global/);
  assert.match(app, /ask\('Akhiri tryout\?'/);
  assert.match(app, /id="tflag"/);
  assert.match(app, /TO\.i==109/);
  assert.match(app, /sec=\(a,b\)=>TO\.items\.slice\(a,b\)/);
});

test('progress and result show real score and target markers with separate subtest thresholds and one primary topic recommendation', () => {
  assert.match(app, /const latestTotal=latest\?latest\.TWK\+latest\.TIU\+latest\.TKP:null;/);
  assert.match(app, /class="rank-meter"/);
  assert.match(app, /class="rank-subtests"/);
  assert.match(app, /Ambang \$\{p\}/);
  assert.match(app, /data-history-practice/);
  assert.match(app, /function recommendTopic\(latest,goal\)/);
  assert.match(app, /primaryPractice/);
  assert.match(app, /class="result-hero"/);
  assert.match(app, /id="resultMeter"/);
  assert.match(app, /id="resultTarget"/);
  assert.match(css, /\.result-meter s\{[^}]*width:2px/);
});
