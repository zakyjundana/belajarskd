"""Ubah bank soal (skema BelajarSKD v3) ke format ringkas website: data/bank.json.
Pakai: python3 tools/convert_bank.py data/BelajarSKD_QuestionBank_v3_draft.json data/bank.json"""
import sys, json, html, re
SRC, DST = sys.argv[1], sys.argv[2]
L = 'ABCDE'
def twk(t):
    t = t.lower()
    for k, ws in [('bhs', ['bahasa']), ('bel', ['bela negara', 'ketahanan', 'wawasan nusantara']),
                  ('int', ['integritas', 'antikorupsi', 'akuntabilitas', 'pemerintahan bersih', 'etika', 'netralitas', 'profesionalisme', 'kolaborasi', 'pelayanan', 'kebijakan', 'lingkungan']),
                  ('nas', ['nasionalisme', 'anti-radikalisme', 'keadilan', 'demokrasi', 'hak berpendapat'])]:
        if any(w in t for w in ws): return k
    return 'kon'  # Pancasila, UUD, NKRI, Bhinneka, Empat Konsensus, Konstitusi
def tiu(t):
    t = t.lower()
    if 'silogisme' in t: return 'sil'
    if 'induktif' in t: return 'ind'
    if 'analitis' in t or 'kecukupan' in t: return 'ana'
    if 'perbandingan' in t: return 'kec'
    if any(w in t for w in ('persentase', 'kecepatan', 'interpretasi')): return 'cer'
    return None  # deret & figural: website memakai generator sendiri (SVG), jadi dilewati
def tkp(t):
    t = t.lower()
    for k, ws in [('rad', ['radikal', 'radikalisme']), ('tik', ['teknologi', 'informasi', 'ai', 'data', 'digital']),
                  ('sos', ['sosial', 'empati', 'inklusif', 'perspektif', 'keadilan']),
                  ('jej', ['jejaring', 'kerja sama', 'lintas unit', 'komunikasi', 'negosiasi', 'konflik']),
                  ('pel', ['pelayanan', 'antrean', 'pengaduan', 'masyarakat', 'pengguna', 'darurat'])]:
        if any(re.search(r'\b'+re.escape(w)+r'\b', t) for w in ws): return k
    return 'pro'
def txt(s): return html.escape(s).replace('\n', '<br>')
B = json.load(open(SRC)); out = []; skip = 0
for s in B['sets']:
    for q in s['questions']:
        sec = q['section']
        k = twk(q['topic']) if sec == 'TWK' else tiu(q['topic']) if sec == 'TIU' else tkp(q['topic'])
        if not k: skip += 1; continue
        it = dict(k=k, q=txt(q['question']), id=q['id'])
        if sec == 'TKP':
            order = sorted(L, key=lambda x: -q['scoring'][x])
            it.update(o=[txt(next(o['text'] for o in q['options'] if o['key'] == x)) for x in order], tkp=1)
        else:
            it.update(o=[txt(o['text']) for o in q['options']], a=L.index(q['answer']))
            if 'kecukupan' in q['topic'].lower(): it['fixed'] = 1
        it['p'] = txt(q['explanation'])
        out.append(it)
json.dump(dict(version=B.get('question_bank_version'), status=B.get('release_status'), items=out),
          open(DST, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'{len(out)} soal ditulis ke {DST}, {skip} dilewati (deret/figural memakai generator website)')
