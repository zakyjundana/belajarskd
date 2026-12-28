const el = id=>document.getElementById(id);
const labels = {all:'Semua',direct:'Langsung / tidak diketahui',other:'Lainnya',whatsapp:'WhatsApp',youtube:'YouTube',tiktok:'TikTok',linkedin:'LinkedIn'};
const number = n=>n.toLocaleString('id-ID');
const ratio = r=>r.viewers ? (r.clickers/r.viewers).toLocaleString('id-ID',{style:'percent',maximumFractionDigits:1}) : '—';
async function loadReport() {
  el('refresh').disabled=el('days').disabled=true;
  el('report').hidden=true;
  el('status').textContent='Memuat laporan…';
  try {
    const response=await fetch('/api/admin/analytics?days='+el('days').value,{cache:'no-store'});
    if (!response.ok) {
      el('status').textContent=response.status===403?'Akun ini tidak memiliki akses analitik.':response.status===401?'Silakan masuk kembali.':'Laporan tidak tersedia. Coba lagi nanti.';
      return;
    }
    const {results}=await response.json();
    const total=results.find(r=>r.channel==='all')||{};
    for (const id of ['visits','viewers','clickers','all_clickers']) el(id).textContent=number(total[id]||0);
    el('ctr').textContent=ratio(total);
    const body=document.querySelector('tbody');
    body.replaceChildren();
    for (const r of results) {
      const row=body.insertRow();
      const name=labels[r.channel]||r.channel[0].toUpperCase()+r.channel.slice(1);
      for (const v of [name,r.visits,r.viewers,r.clickers,ratio(r),r.clicks,r.home_clickers]) {
        row.insertCell().textContent=typeof v==='number'?number(v):v;
      }
    }
    el('status').textContent=results.length?'Termasuk hari ini · Diperbarui '+new Date().toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB':'Belum ada data untuk periode ini.';
    el('report').hidden=false;
  } catch {
    el('status').textContent='Gagal memuat laporan. Coba lagi nanti.';
  } finally { el('refresh').disabled=el('days').disabled=false; }
}
el('days').onchange=el('refresh').onclick=loadReport;
loadReport();
