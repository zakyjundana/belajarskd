(async () => {
const response = await fetch('/data/BelajarSKD_QuestionBank_v3_draft.json', {cache:'no-store'});
if (!response.ok) throw new Error('Bank unavailable');
const bank = await response.json();
const data = bank.sets.flatMap(set => set.questions)
  .filter(q => q.section === 'TIU' && q.topic.startsWith('Figural'));
if (data.length !== 40) throw new Error('Unexpected figural inventory');
const root=document.getElementById('questions'),group=document.getElementById('group'),count=document.getElementById('count'),expand=document.getElementById('expand');let allOpen=false;
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
function render(){root.replaceChildren();let list=data;if(group.value==='set')list=data.filter(x=>x.set===1);else if(group.value!=='all')list=data.filter(x=>x.number===Number(group.value));count.textContent=list.length+' soal ditampilkan';
list.forEach(q=>{const card=el('article','card'),head=el('div','card-head'),left=el('span','',q.id),pill=el('span','pill',q.topic);head.append(left,pill);const stem=el('div','stem',q.question);if(q.number===35)stem.classList.add('matrix');const opts=el('div','options');q.options.forEach(o=>{const b=el('button','option');b.type='button';b.setAttribute('aria-pressed','false');b.append(el('span','key',o.key),el('span','opttext',o.text));b.addEventListener('click',()=>{opts.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')});opts.append(b)});
const detail=el('div','explain');detail.hidden=!allOpen;detail.append(el('strong','', 'Kunci: '+q.answer),el('span','',q.explanation));card.append(head,stem,opts,detail);root.append(card)});expand.textContent=allOpen?'Tutup semua pembahasan':'Buka semua pembahasan'}
group.addEventListener('change',render);expand.addEventListener('click',()=>{allOpen=!allOpen;render()});render();
const status=document.getElementById('viewportStatus'),w=document.documentElement.clientWidth,overflow=document.documentElement.scrollWidth>w+1;status.textContent='Viewport '+w+' px · '+(overflow?'PERLU CEK: ada overflow horizontal':'OK: tidak ada overflow horizontal')+' · '+data.length+' item fixture';if(overflow)status.classList.add('warn');
})().catch(() => {
  document.getElementById('viewportStatus').textContent = 'Bank figural tidak tersedia. Periksa sesi akun uji dan versi bank.';
});
