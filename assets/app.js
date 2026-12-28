
{
/* ---------- util ---------- */
const $=s=>document.querySelector(s);
// Replay generated exercises from a seed, never from saved question markup.
let randomValue=()=>Math.random();
function generatedItem(raw,seed){
 const previous=randomValue;
 let x=seed;
 randomValue=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
 try{return raw.gen()}finally{randomValue=previous}
}
const R=(a,b)=>a+Math.floor(randomValue()*(b-a+1));
const pick=a=>a[Math.floor(randomValue()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(randomValue()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escExplanation=s=>esc(s).replace(/&lt;br\s*\/?&gt;/gi,'<br>');
const fmt=n=>Number(n).toLocaleString('id-ID');
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const L='ABCDE';

/* ---------- topik ---------- */
const TOP={
 TWK:[{k:'nas',n:'Nasionalisme'},{k:'int',n:'Integritas'},{k:'bel',n:'Bela Negara'},{k:'kon',n:'Empat Konsensus Kebangsaan',b:1},{k:'bhs',n:'Bahasa Indonesia',b:1}],
 TIU:[{k:'sil',n:'Silogisme',g:'Verbal',b:1},{k:'ind',n:'Penalaran Induktif',g:'Verbal',b:1},{k:'ana',n:'Analitis',g:'Verbal',b:1},
      {k:'hit',n:'Berhitung',g:'Numerik',b:1},{k:'der',n:'Deret Angka',g:'Numerik',b:1},{k:'kec',n:'Perbandingan Kuantitatif',g:'Numerik',b:1},{k:'cer',n:'Soal Cerita',g:'Numerik',b:1},
      {k:'fse',n:'Serial',g:'Figural'},{k:'fan',n:'Analogi',g:'Figural'},{k:'fma',n:'Penalaran Matriks',g:'Figural',b:1}],
 TKP:[{k:'pel',n:'Pelayanan Publik'},{k:'jej',n:'Jejaring Kerja'},{k:'sos',n:'Sosial Budaya'},{k:'tik',n:'Adaptasi terhadap Perkembangan TIK',b:1},{k:'pro',n:'Profesionalisme'},{k:'rad',n:'Anti Radikalisme'}]
};
const T={};for(const s in TOP)for(const t of TOP[s])T[t.k]={...t,s};

/* ---------- dashboard riwayat belajar ---------- */
let historyFilter='all';
function historyDashboard(){
 const practice=LS.get('skd26.practiceHist',[]).slice().sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
 const tryouts=LS.get('skd26.hist',[]).slice().sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
 const totalTryout=tryouts.length;
 const totalPractice=practice.length;
 const latest=tryouts[0];
 const average=totalTryout?Math.round(tryouts.reduce((sum,h)=>sum+h.TWK+h.TIU+h.TKP,0)/totalTryout):0;
 const best=totalTryout?Math.max(...tryouts.map(h=>h.TWK+h.TIU+h.TKP)):0;
 const latestTotal=latest?latest.TWK+latest.TIU+latest.TKP:null;
 const goal=homeGoalFor();
 const rec=latest?recommendTopic(latest,goal):null;
 const latestBox=$('#history-latest');
 if(latestBox)latestBox.innerHTML=latest?`<section class="history-latest" aria-label="Ringkasan skor terbaru"><div class="rank-latest">
  <div class="rank-score"><div class="eyebrow">Skor terakhir</div><div class="rank-big">${latestTotal}<span>/ 550</span></div><p class="rank-meta">${esc(latest.d||'')} · ${latest.ok?'Semua ambang terpenuhi':'Ada ambang yang belum terpenuhi'}</p><div class="rank-meter" aria-label="Skor ${latestTotal} dari 550, target ${goal}"><i style="width:${Math.min(100,latestTotal/550*100)}%"></i><s style="left:${Math.max(0,Math.min(100,goal/550*100))}%"></s></div><div class="rank-scale"><span>0</span><span>Target ${goal}</span><span>550</span></div><div class="rank-target-row"><span>Target pribadi <b>${goal}</b></span><span>${latestTotal>=goal?'Tercapai':'Kurang '+(goal-latestTotal)+' poin'}</span></div></div>
  <div class="rank-targetcard"><div class="eyebrow">Ambang tiap subtes</div><div class="rank-subtests">${PG.map(([s,p,m])=>`<div class="rank-sub"><div class="subtop"><span>${s}</span><b>${latest[s]}/${m}</b></div><div class="bar"><i style="width:${Math.min(100,latest[s]/m*100)}%"></i><s style="left:${p/m*100}%"></s></div><div class="threshold">Ambang ${p}${latest[s]<p?' · kurang '+(p-latest[s]):''}</div></div>`).join('')}</div></div>
  <div class="rank-rec"><div class="eyebrow">Rekomendasi utama</div>${rec?`<h3>Latih ${esc(rec.n)}</h3><p>${scorePlan(latest,[],goal).below.length?'Prioritaskan ambang '+(scorePlan(latest,[],goal).below[0].s)+' sambil menemukan pola soal yang sering terlewat.':'Perkuat '+rec.s+' untuk mengejar target '+goal+' dengan langkah yang terukur.'}</p><button class="pri pill" type="button" data-history-practice="${esc(rec.k)}">Latih ${esc(rec.n)}</button><p class="rank-basis">${esc(rec.note||'')}</p>`:''}</div>
 </div></section>`:'<section class="history-latest"><div class="history-empty">Belum ada skor tryout. Selesaikan satu simulasi untuk melihat skor nyata, target, dan ambang tiap subtes di sini.</div></section>';
 if(latestBox)latestBox.onclick=e=>{const b=e.target.closest('[data-history-practice]');if(b)practiceTopic(b.dataset.historyPractice)};
 $('#history-stats').innerHTML=[
  ['Total latihan',totalPractice,'sesi latihan'],
  ['Total tryout',totalTryout,'simulasi selesai'],
  ['Rata-rata tryout',totalTryout?average:'—',totalTryout?'dari 550 poin':'belum ada hasil'],
  ['Skor terbaik',totalTryout?best:'—','maksimal 550 poin']
 ].map(([label,value,caption])=>'<div class="history-stat"><small>'+label+'</small><strong>'+value+'</strong><small>'+caption+'</small></div>').join('');
 const trend=tryouts.slice(0,7).reverse();
 $('#history-trend-caption').textContent=latest?'Terakhir: '+esc(latest.d):'Belum ada tryout';
 $('#history-trend').innerHTML=trend.length?trend.map((h,i)=>{
  const score=h.TWK+h.TIU+h.TKP, height=Math.max(3,Math.round(score/550*100));
  return '<div class="history-trend-item" title="Tryout '+esc(h.d)+': '+score+'/550"><span class="sm mut">'+score+'</span><div class="history-trend-bar" style="height:'+height+'%"></div><small>'+esc(h.d).slice(0,5)+'</small></div>';
 }).join(''):'<div class="history-empty" style="width:100%;align-self:center">Grafik akan muncul setelah kamu menyelesaikan tryout pertama.</div>';
 const items=[
  ...practice.map(h=>({kind:'practice',date:h.createdAt||'',displayDate:h.d||'',data:h})),
  ...tryouts.map(h=>({kind:'tryout',date:h.createdAt||'',displayDate:h.d||'',data:h}))
 ].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const shown=historyFilter==='all'?items:items.filter(x=>x.kind===historyFilter);
 $('#history-tabs').querySelectorAll('button').forEach(b=>{
  const active=b.dataset.filter===historyFilter;
  b.classList.toggle('on',active);b.setAttribute('aria-selected',String(active));
 });
 $('#history-list').innerHTML=shown.length?shown.map(item=>{
  const h=item.data;
  if(item.kind==='practice'){
   const result=h.tkp?(h.bestScores+' skor 5'):((h.correct||0)+' benar dari '+h.total);
   return '<article class="history-item"><div><h3>Latihan · '+esc(h.subtest||'')+' — '+esc(h.title||'Topik')+'</h3><div class="history-meta">'+esc(item.displayDate)+' · '+result+'</div><div class="history-chips"><span class="history-chip">'+(h.tkp?'Penilaian TKP':'Latihan topik')+'</span><span class="history-chip">'+(h.pct||0)+'% capaian</span></div></div><div class="history-score">'+(h.score||0)+'<small>maks. '+(h.max||0)+'</small></div></article>';
  }
  const total=h.TWK+h.TIU+h.TKP,passed=!!h.ok;
  return '<article class="history-item"><div><h3>Tryout SKD · '+esc(item.displayDate)+'</h3><div class="history-meta">'+(passed?'Lolos seluruh ambang batas':'Belum memenuhi seluruh ambang batas')+'</div><div class="history-chips"><span class="history-chip">TWK '+h.TWK+'/150</span><span class="history-chip">TIU '+h.TIU+'/175</span><span class="history-chip">TKP '+h.TKP+'/225</span></div></div><div class="history-score">'+total+'<small>/ 550 poin</small></div></article>';
 }).join(''):'<div class="history-empty">'+(historyFilter==='practice'?'Belum ada riwayat latihan. Mulai latihan per topik untuk mencatat progresmu.':historyFilter==='tryout'?'Belum ada hasil tryout. Selesaikan simulasi pertama untuk melihat hasilnya di sini.':'Belum ada aktivitas belajar yang tercatat. Mulai latihan atau tryout untuk membangun riwayatmu.')+'</div>';
}
$('#history-tabs')?.addEventListener('click',event=>{
 const button=event.target.closest('button[data-filter]');
 if(!button)return;
 historyFilter=button.dataset.filter;
 historyDashboard();
});

/* ---------- materi ---------- */
const M={
nas:{r:['Nasionalisme Indonesia: cinta tanah air yang tidak chauvinis, menghargai bangsa lain.','Tonggak: Budi Utomo 20 Mei 1908 (Hari Kebangkitan Nasional), Sumpah Pemuda 28 Oktober 1928, Proklamasi 17 Agustus 1945, Deklarasi Djuanda 13 Desember 1957 (wawasan nusantara).','Soal berbentuk kasus: pilih sikap yang menjaga persatuan, menghargai keberagaman, dan mengutamakan kepentingan nasional.'],t:'Hindari jawaban ekstrem (chauvinisme atau sikap acuh). Jawaban terbaik biasanya aktif tapi tetap santun dan sesuai hukum.'},
int:{r:['Integritas: keselarasan pikiran, perkataan, sikap, dan perbuatan berdasarkan kejujuran dan tanggung jawab.','Gratifikasi terkait jabatan wajib dilaporkan ke KPK paling lambat 30 hari kerja sejak diterima (UU 20/2001 Pasal 12C).','Nilai dasar ASN BerAKHLAK: Berorientasi Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif.','Kasus umum: konflik kepentingan, titip absen, markup anggaran, penyalahgunaan fasilitas kantor.'],t:'Pilih tindakan yang jujur sekaligus menempuh jalur resmi (melapor ke atasan, inspektorat, atau KPK), bukan main hakim sendiri.'},
bel:{r:['UUD 1945 Pasal 27 ayat (3): setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara. Pasal 30 ayat (1): hak dan wajib ikut dalam usaha pertahanan dan keamanan negara.','UU 23/2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara. Nilai dasar bela negara: cinta tanah air, sadar berbangsa dan bernegara, setia pada Pancasila, rela berkorban, kemampuan awal bela negara.','Hari Bela Negara 19 Desember, memperingati Pemerintahan Darurat Republik Indonesia (PDRI) 1948.','Bela negara non-fisik: belajar dan bekerja sungguh-sungguh, membayar pajak, menangkal hoaks.'],t:'Bela negara tidak selalu militer. Di soal kasus, pilih kontribusi nyata sesuai peran (pegawai, pelajar, warga).'},
kon:{r:['Empat konsensus kebangsaan: Pancasila, UUD NRI 1945, NKRI, dan Bhinneka Tunggal Ika. Ini menggantikan istilah "Pilar Negara" di kisi-kisi 2024.','Rumusan Pancasila yang sah ada di Pembukaan UUD 1945 alinea keempat. Hari Lahir Pancasila 1 Juni.','UUD 1945 diamandemen empat kali (1999–2002). Pasal penting: 1 ayat (1) negara kesatuan berbentuk republik; 1 ayat (2) kedaulatan di tangan rakyat; 1 ayat (3) negara hukum; 37 ayat (5) bentuk NKRI tidak dapat diubah.','Bhinneka Tunggal Ika berasal dari Kakawin Sutasoma karya Mpu Tantular; tercantum pada lambang negara (Pasal 36A).','Lambang sila: bintang, rantai, pohon beringin, kepala banteng, padi dan kapas.'],t:'Hafalkan nomor pasal kunci, tapi latih juga soal kasus: sikap yang setia pada keempat konsensus sekaligus.'},
bhs:{r:['Bahasa Indonesia sebagai bahasa negara: UUD 1945 Pasal 36 dan UU 24/2009. Pedoman ejaan yang berlaku: EYD Edisi V (2022).','Kata baku yang sering keluar: analisis, aktivitas, apotek, praktik, jadwal, izin, risiko, kualitas, nasihat, sistem, efektif, objek.','Huruf kapital: nama geografi dipakai sebagai nama jenis ditulis kecil (gula jawa, pisang ambon). Jabatan diikuti nama orang/instansi/tempat ditulis kapital.','Koma dipakai bila anak kalimat mendahului induk kalimat ("Jika hujan, ..."), tidak dipakai bila induk kalimat di depan.','Kalimat efektif: hindari pleonasme (naik ke atas, sangat ... sekali, para hadirin-hadirin), pastikan ada subjek dan predikat.','Unsur terikat ditulis serangkai: antarkota, pascasarjana, nonaktif, subbagian.'],t:'Kalau ragu soal kata baku, cek KBBI daring. Soal Bahasa Indonesia biasanya menjebak lewat satu huruf.'},
sil:{r:['Format baru: <b>3 premis</b>, <b>2 premis bentuk narasi</b>, dan <b>3 premis bentuk narasi</b> (2024 hanya 2 premis).','Kaidah: "Semua A adalah B; Sebagian C adalah A" → "Sebagian C adalah B". Modus ponens (p→q, p ∴ q), modus tollens (p→q, ¬q ∴ ¬p), silogisme hipotetis (p→q, q→r ∴ p→r), disjungtif (p∨q, ¬p ∴ q).','Narasi: ubah dulu kalimat panjang menjadi bentuk p→q atau "semua/sebagian" sebelum menyimpulkan.'],t:'Jangan menambah informasi di luar premis. Jawaban "mungkin benar" bukan kesimpulan yang pasti.'},
ana:{r:['Baru: <b>memperkuat/memperlemah argumen</b>. Cari pernyataan yang menutup (atau membuka) celah antara bukti dan kesimpulan.','Tetap ada: susunan dan posisi, urutan dan peringkat, jadwal, logika pernyataan (negasi, kontraposisi, ekuivalensi), distribusi dan kategori, rute dan jalur.','Negasi "semua A adalah B" = "ada A yang bukan B". p→q setara dengan ¬q→¬p dan ¬p∨q.'],t:'Untuk memperlemah, cari faktor lain yang menjelaskan hasil yang sama (penyebab alternatif). Untuk soal posisi, gambar kotak-kotak dulu.'},
ind:{r:['Penalaran induktif dimulai dari pengamatan atau data khusus untuk mengenali pola, hubungan, atau tren, lalu menyusun generalisasi yang didukung informasi tersebut.','Kesimpulan induktif menunjukkan kecenderungan berdasarkan data yang tersedia; kesimpulan tidak boleh lebih luas daripada cakupan pengamatan.','Periksa konsistensi pola, variasi data, dan kemungkinan penjelasan lain. Hubungan yang terlihat belum otomatis membuktikan sebab-akibat.'],t:'Nyatakan pola yang benar-benar terlihat, uji pada seluruh data, lalu buat prediksi atau generalisasi secara proporsional. Hindari klaim "selalu" atau sebab-akibat tanpa bukti.'},
hit:{r:['Operasi hitung, pecahan sederhana, plus yang baru: <b>perkalian setara</b> (a×b = c×?) dan <b>pembagian setara</b> (a:b = c:?).','Trik: 25% = 1/4, 12,5% = 1/8, 75% = 3/4. Faktorkan bilangan sebelum mengalikan.'],t:'Pada perkalian setara, bagi kedua sisi dengan faktor yang sama. Contoh 36×25 = 18×? → ? = 2×25 = 50.'},
der:{r:['1, 2, dan 3 towew (loncat), hijab, template, campuran, Fibonacci.','Baru: <b>matriks deret</b> dan <b>pola bilangan tabel</b>. Cari aturan yang sama untuk tiap baris (misalnya kolom ketiga = kolom1 × kolom2 − k).','Cek selisih tingkat 1, lalu tingkat 2. Jika tidak cocok, coba pola loncat atau perkalian.'],t:'Tulis selisih di bawah deret. Kalau selisih naik-turun, kemungkinan besar pola loncat dua atau tiga.'},
kec:{r:['Perbandingan kuantitatif mengukur kemampuan menarik kesimpulan berdasarkan dua atau tiga data kuantitatif.','Dalam latihan ini, peserta membandingkan informasi kuantitatif yang diberikan, menentukan hubungan antarangka, lalu memilih kesimpulan yang didukung data.','Format latihan pada situs ini merupakan contoh buatan pengelola; bentuk dan tingkat kesulitan soal resmi mengikuti ketentuan serta pelaksanaan CAT BKN.'],t:'Pisahkan data yang diketahui, tentukan hubungan kuantitatifnya, lalu uji apakah kesimpulan benar-benar didukung oleh seluruh data yang diberikan.'},
cer:{r:['Soal cerita mengukur kemampuan melakukan analisis kuantitatif dari informasi yang diberikan.','Latihan pada situs ini dapat memakai tabel, narasi, atau data ringkas sebagai media latihan; format tersebut adalah rancangan editorial situs, bukan klaim tentang naskah soal resmi.'],t:'Tandai informasi yang relevan, tentukan operasi yang dibutuhkan, hitung dengan satuan yang konsisten, lalu periksa apakah jawaban menjawab pertanyaan.'},
fan:{r:['Analogi gambar: temukan perubahan dari gambar 1 ke gambar 2 (rotasi, isi, jumlah titik), lalu terapkan ke gambar 3.'],t:'Periksa tiap atribut terpisah: bentuk, arah, isi warna, jumlah elemen.'},
fse:{r:['Serial gambar: urutan gambar dengan pola tetap. Cari gambar berikutnya.','Pola umum: rotasi tetap (45°, 90°), jumlah elemen bertambah, warna bergantian.'],t:'Tentukan dulu besar putaran per langkah, lalu cek atribut kedua.'},
fma:{r:['Matriks figural 3×3 memiliki satu sel kosong. Pola dapat dibaca melalui perubahan bentuk, arah, jumlah unsur, pengisian, atau hubungan antarbaris dan antarkolom.','Satu matriks dapat memakai siklus bentuk, rotasi arah, pertambahan jumlah, atau gabungan aturan baris dan kolom. Jangan memilih jawaban hanya karena mirip secara visual; uji aturan pada seluruh sel yang tersedia.'],t:'Temukan aturan pada satu baris, lalu pastikan aturan yang sama juga cocok pada kolom atau baris lainnya sebelum memilih simbol.'},
pel:{r:['Sikap terbaik: ramah, cepat, tepat, adil tanpa diskriminasi, dan sesuai prosedur.','Hadapi keluhan dengan mendengar, mencari solusi, dan menindaklanjuti.'],t:'Skor 5 biasanya tindakan aktif yang menyelesaikan masalah warga tetapi tetap sesuai aturan.'},
jej:{r:['Membangun dan memelihara relasi kerja, berbagi informasi, kolaborasi lintas unit.'],t:'Pilih yang proaktif membangun kerja sama dan saling menguntungkan, bukan sekadar menunggu.'},
sos:{r:['Menghargai keberagaman, mudah beradaptasi dengan lingkungan baru, tidak diskriminatif.'],t:'Skor tertinggi: aktif berbaur dan menghormati perbedaan, bukan sekadar toleran pasif.'},
tik:{r:['Fokus 2026: <b>adaptasi terhadap perkembangan</b> TIK, misalnya aplikasi baru, layanan digital, AI, keamanan data.','Sikap ideal: mau belajar cepat, menjaga kerahasiaan data, memakai teknologi untuk meningkatkan layanan.'],t:'Pilih respons yang antusias belajar dan juga memperhatikan keamanan data dan aturan.'},
pro:{r:['Bekerja sesuai standar, tanggung jawab, tuntas, terus mengembangkan diri, memisahkan urusan pribadi dan pekerjaan.'],t:'Skor 5: menyelesaikan tugas dengan kualitas terbaik tanpa melanggar aturan atau mengorbankan tim.'},
rad:{r:[
 'Kerangka kompetensi resmi SKD (KepmenPANRB Nomor 674 Tahun 2026, Lampiran II) menempatkan Anti Radikalisme sebagai kemampuan berpikir dan bertindak bijak, menolak kekerasan atau pemaksaan kehendak, serta menghormati perbedaan yang tidak bertentangan dengan ideologi bangsa.',
 'Fokus pada perilaku dan tindakan: ajakan kekerasan, intimidasi, pengucilan, diskriminasi, perekrutan untuk melakukan kekerasan, atau fasilitasi serangan. Periksa bukti dan konteks sebelum menyimpulkan adanya ancaman.',
 'Kritik terhadap kebijakan, perbedaan pendapat, aksi damai, keyakinan agama, etnis, pakaian, atau identitas pribadi bukan indikator otomatis radikalisme. Hindari profiling dan jangan memberi label berdasarkan identitas atau pendapat semata.',
 'Respons yang aman: hentikan atau jangan perluas penyebaran konten berbahaya, simpan bukti seperlunya, verifikasi informasi melalui sumber tepercaya, dukung pihak terdampak, dan laporkan ancaman konkret melalui kanal yang berwenang.',
 'Jangan melakukan main hakim sendiri, ancaman balasan, penyebaran ulang materi kebencian, doxing, pengawasan tanpa dasar, atau konfrontasi berisiko. Utamakan keselamatan, privasi, dialog setara, dan tindakan sesuai kewenangan.',
 'Untuk soal TKP, tindakan paling kuat biasanya aktif mencegah bahaya, berbasis fakta, menghormati hak semua pihak, proporsional, dan memastikan tindak lanjut. Skor 1–5 pada soal latihan ini adalah rubrik editorial internal, bukan kunci skor resmi BKN/PANRB.'
 ],t:'Bedakan kritik damai dari ajakan kekerasan. Pilih tindakan yang melindungi keselamatan dan hak, berbasis bukti, tidak diskriminatif, serta melalui jalur yang berwenang. Rujukan kompetensi: KepmenPANRB No. 674/2026; bukan kunci resmi per opsi.'}
};
const OLD={kon:'Pilar Negara',bhs:'Bahasa Negara',ind:'Analogi: 2 Kata, Kalimat',fma:'Ketidaksamaan',tik:'Teknologi Informasi dan Komunikasi'};

/* ---------- bank soal ---------- */
const Q=[];
const q=(k,text,o,a,p,fixed)=>Q.push({k,q:text,o,a,p,fixed});
const tk=(k,text,o,p)=>Q.push({k,q:text,o,tkp:1,p:p||'Urutan terbaik: tindakan paling proaktif, solutif, dan sesuai aturan mendapat 5.'});

// TWK
q('nas','Organisasi yang tanggal berdirinya diperingati sebagai Hari Kebangkitan Nasional adalah ...',['Budi Utomo','Sarekat Islam','Indische Partij','Perhimpunan Indonesia','Jong Java'],0,'Budi Utomo berdiri 20 Mei 1908; tanggal itu diperingati sebagai Hari Kebangkitan Nasional.');
q('nas','Sumpah Pemuda diikrarkan pada tanggal ...',['28 Oktober 1928','20 Mei 1908','17 Agustus 1945','1 Juni 1945','10 November 1945'],0,'Sumpah Pemuda dibacakan pada Kongres Pemuda II, 28 Oktober 1928.');
q('nas','Paham kebangsaan yang berlebihan sehingga merendahkan bangsa lain disebut ...',['Chauvinisme','Patriotisme','Kosmopolitanisme','Primordialisme','Etnosentrisme'],0,'Chauvinisme adalah nasionalisme sempit yang mengagungkan bangsa sendiri dan merendahkan bangsa lain. Primordialisme dan etnosentrisme menyangkut kelompok/suku, bukan bangsa.');
q('nas','Deklarasi Djuanda 13 Desember 1957 penting bagi wawasan nusantara karena ...',['Menyatakan laut di antara pulau-pulau Indonesia sebagai bagian wilayah NKRI','Menetapkan batas ZEE 200 mil','Menyatukan seluruh suku dalam satu bahasa','Menetapkan Pancasila sebagai dasar negara','Membentuk TNI Angkatan Laut'],0,'Deklarasi Djuanda menegaskan prinsip negara kepulauan: laut di antara dan di sekitar pulau adalah wilayah Indonesia.');
q('nas','Di grup percakapan kantor, seorang rekan membagikan video yang mengolok-olok suku tertentu. Sikap yang paling mencerminkan nasionalisme adalah ...',['Mengingatkan rekan secara santun bahwa konten itu dapat memecah belah dan tidak ikut menyebarkannya','Ikut tertawa agar suasana tetap akrab','Membalas dengan video yang mengolok suku rekan tersebut','Keluar dari grup tanpa berkata apa pun','Menyebarkan video ke grup lain untuk didiskusikan'],0,'Menjaga persatuan secara aktif dan santun, tanpa memperkeruh suasana.');
q('nas','Contoh perilaku cinta tanah air dalam kegiatan ekonomi sehari-hari adalah ...',['Mengutamakan produk dalam negeri yang mutunya setara','Menolak semua barang impor tanpa kecuali','Membeli barang termurah tanpa melihat asalnya','Menyimpan uang dalam mata uang asing','Menghindari pajak agar usaha cepat besar'],0,'Mengutamakan produk dalam negeri adalah wujud nyata nasionalisme ekonomi; menolak semua impor adalah sikap ekstrem.');
q('int','Seorang ASN menerima parsel dari rekanan proyek yang sedang ia awasi. Menurut UU Tipikor, gratifikasi itu wajib dilaporkan ke KPK paling lambat ...',['30 hari kerja sejak diterima','7 hari kerja sejak diterima','14 hari kalender','3 bulan','Saat proyek selesai'],0,'UU 20/2001 Pasal 12C: penerima gratifikasi wajib melapor ke KPK paling lambat 30 hari kerja sejak tanggal diterima.');
q('int','Yang BUKAN termasuk nilai dasar ASN BerAKHLAK adalah ...',['Religius','Akuntabel','Harmonis','Adaptif','Kolaboratif'],0,'BerAKHLAK: Berorientasi Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif.');
q('int','Integritas paling tepat diartikan sebagai ...',['Keselarasan pikiran, perkataan, dan perbuatan yang dilandasi kejujuran','Kemampuan menyelesaikan pekerjaan dengan cepat','Kepatuhan penuh pada perintah atasan apa pun isinya','Kecerdasan dalam mengambil keputusan','Kemauan bekerja lembur tanpa dibayar'],0,'Integritas menekankan konsistensi antara nilai, ucapan, dan tindakan.');
q('int','Rekan satu tim meminta Anda mengisi daftar hadir elektroniknya karena ia akan datang terlambat. Sikap yang menunjukkan integritas adalah ...',['Menolak dengan sopan dan menyarankannya melapor keterlambatan ke atasan','Mengisikan karena hanya sekali','Mengisikan dengan syarat ia membalas budi','Menolak lalu menyebarkan hal itu ke grup kantor','Pura-pura tidak membaca pesannya'],0,'Menolak kecurangan sekaligus memberi jalan keluar yang jujur.');
q('int','Anda menjadi panitia pengadaan, dan salah satu peserta tender adalah perusahaan milik saudara kandung Anda. Tindakan yang tepat adalah ...',['Menyatakan konflik kepentingan dan mengundurkan diri dari penilaian tender itu','Tetap menilai karena yakin bisa objektif','Memberi tahu saudara agar menurunkan harga','Diam saja asal saudara tidak menang','Meminta saudara mundur dari tender'],0,'Konflik kepentingan harus diungkapkan dan pihak yang berkepentingan tidak ikut memutuskan.');
q('int','Lembaga yang berwenang memeriksa pengelolaan dan tanggung jawab keuangan negara menurut UUD 1945 adalah ...',['Badan Pemeriksa Keuangan','Komisi Pemberantasan Korupsi','Ombudsman RI','Badan Pengawasan Keuangan dan Pembangunan','Kejaksaan Agung'],0,'Pasal 23E UUD 1945: BPK dibentuk untuk memeriksa pengelolaan dan tanggung jawab keuangan negara.');
q('bel','Pasal UUD 1945 yang menyatakan setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara adalah ...',['Pasal 27 ayat (3)','Pasal 28 ayat (1)','Pasal 29 ayat (2)','Pasal 31 ayat (1)','Pasal 33 ayat (3)'],0,'Pasal 27 ayat (3). Pasal 30 ayat (1) mengatur hak dan kewajiban dalam usaha pertahanan dan keamanan negara.');
q('bel','Hari Bela Negara diperingati setiap tanggal ...',['19 Desember','10 November','1 Oktober','5 Oktober','22 Desember'],0,'19 Desember memperingati deklarasi Pemerintahan Darurat Republik Indonesia (PDRI) tahun 1948.');
q('bel','Undang-undang yang mengatur pengelolaan sumber daya nasional untuk pertahanan negara, termasuk pembinaan kesadaran bela negara, adalah ...',['UU Nomor 23 Tahun 2019','UU Nomor 3 Tahun 2002','UU Nomor 34 Tahun 2004','UU Nomor 24 Tahun 2009','UU Nomor 5 Tahun 2014'],0,'UU 23/2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara.');
q('bel','Yang termasuk nilai dasar bela negara menurut UU 23/2019 adalah ...',['Rela berkorban untuk bangsa dan negara','Mengutamakan kepentingan golongan','Wajib mengikuti wajib militer','Menguasai senjata api','Menjadi anggota organisasi massa'],0,'Lima nilai dasar: cinta tanah air, sadar berbangsa dan bernegara, setia pada Pancasila, rela berkorban, kemampuan awal bela negara.');
q('bel','Contoh bela negara non-fisik yang dapat dilakukan seorang ASN adalah ...',['Melaksanakan tugas pelayanan dengan jujur dan profesional','Mengikuti latihan menembak setiap pekan','Menolak semua kebijakan pemerintah','Mendirikan pos ronda di kantor','Menghindari pajak penghasilan'],0,'Bela negara non-fisik diwujudkan melalui pengabdian sesuai profesi.');
q('bel','Maraknya hoaks yang memecah belah di media sosial adalah ancaman ...',['Nonmiliter','Militer','Hibrida bersenjata','Agresi terbuka','Separatis bersenjata'],0,'Ancaman nonmiliter meliputi ideologi, politik, ekonomi, sosial budaya, dan teknologi informasi.');
q('kon','Rumusan Pancasila yang sah dan resmi tercantum dalam ...',['Pembukaan UUD 1945 alinea keempat','Piagam Jakarta 22 Juni 1945','Pidato Ir. Soekarno 1 Juni 1945','Batang tubuh UUD 1945 Pasal 1','Dekret Presiden 5 Juli 1959'],0,'Rumusan resmi Pancasila ada di alinea keempat Pembukaan UUD 1945 yang disahkan 18 Agustus 1945.');
q('kon','Semboyan Bhinneka Tunggal Ika berasal dari kitab ...',['Sutasoma karya Mpu Tantular','Negarakertagama karya Mpu Prapanca','Arjunawiwaha karya Mpu Kanwa','Pararaton','Bharatayuddha karya Mpu Sedah'],0,'Bhinneka Tunggal Ika dikutip dari Kakawin Sutasoma karya Mpu Tantular (era Majapahit).');
q('kon','Ketentuan UUD 1945 yang menyatakan bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan terdapat pada ...',['Pasal 37 ayat (5)','Pasal 1 ayat (1)','Pasal 18 ayat (1)','Pasal 25A','Pasal 36A'],0,'Pasal 37 ayat (5): khusus mengenai bentuk NKRI tidak dapat dilakukan perubahan.');
q('kon','"Kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar" adalah bunyi ...',['Pasal 1 ayat (2)','Pasal 1 ayat (3)','Pasal 2 ayat (1)','Pasal 6A ayat (1)','Pasal 22E ayat (1)'],0,'Pasal 1 ayat (2) UUD 1945 hasil amandemen ketiga.');
q('kon','UUD 1945 telah diamandemen sebanyak ...',['Empat kali, pada 1999–2002','Tiga kali, pada 1999–2001','Lima kali, pada 1999–2003','Dua kali, pada 1999–2000','Satu kali, pada 2002'],0,'Amandemen pertama 1999, kedua 2000, ketiga 2001, keempat 2002.');
q('kon','Lambang kepala banteng pada Garuda Pancasila melambangkan sila ...',['Keempat','Ketiga','Kedua','Kelima','Pertama'],0,'Sila 1 bintang, sila 2 rantai, sila 3 pohon beringin, sila 4 kepala banteng, sila 5 padi dan kapas.');
q('kon','Lembaga negara yang berwenang menguji undang-undang terhadap UUD 1945 adalah ...',['Mahkamah Konstitusi','Mahkamah Agung','Dewan Perwakilan Rakyat','Majelis Permusyawaratan Rakyat','Komisi Yudisial'],0,'Pasal 24C ayat (1) UUD 1945.');
q('kon','Sikap yang paling sesuai dengan prinsip Bhinneka Tunggal Ika dalam kehidupan kantor adalah ...',['Membentuk tim kerja dari pegawai berbagai latar belakang berdasarkan kompetensi','Menempatkan pegawai sesuai kesamaan suku agar kompak','Melarang penggunaan bahasa daerah di luar jam kerja','Merayakan hanya hari besar agama mayoritas','Menghindari diskusi dengan rekan berbeda agama'],0,'Persatuan dalam keberagaman: perbedaan tidak menjadi dasar pembedaan perlakuan.');
q('bhs','Kelompok kata berikut yang seluruhnya baku adalah ...',['analisis, praktik, apotek, jadwal','analisa, praktek, apotik, jadual','analisis, praktek, apotek, jadwal','analisa, praktik, apotek, jadual','analisis, praktik, apotik, jadwal'],0,'Bentuk baku menurut KBBI: analisis, praktik, apotek, jadwal.');
q('bhs','Kalimat yang penggunaan tanda komanya tepat adalah ...',['Jika hujan turun, upacara dipindahkan ke aula.','Upacara dipindahkan ke aula, jika hujan turun.','Jika hujan turun upacara, dipindahkan ke aula.','Upacara, dipindahkan ke aula jika hujan turun.','Jika, hujan turun upacara dipindahkan ke aula.'],0,'Koma dipakai di belakang anak kalimat yang mendahului induk kalimat, dan tidak dipakai jika induk kalimat di depan.');
q('bhs','Penulisan huruf kapital yang tepat terdapat pada kalimat ...',['Ibu membeli gula jawa di pasar.','Ibu membeli Gula Jawa di pasar.','Kami menyusuri sungai Musi.','Dia bertemu gubernur Jawa Barat kemarin.','Saya suka makan Pisang Ambon.'],0,'Nama geografi yang dipakai sebagai nama jenis ditulis huruf kecil (gula jawa, pisang ambon). "Sungai Musi" dan "Gubernur Jawa Barat" seharusnya kapital.');
q('bhs','Kalimat berikut yang efektif adalah ...',['Para peserta diharapkan hadir tepat waktu.','Para peserta-peserta diharapkan hadir tepat waktu.','Pemandangan di puncak itu sangat indah sekali.','Mereka naik ke atas panggung bersama-sama.','Bagi semua peserta harap hadir tepat waktu.'],0,'Pilihan lain mengandung pleonasme atau kehilangan subjek ("Bagi semua peserta ...").');
q('bhs','Penulisan unsur terikat yang benar menurut EYD V adalah ...',['antarkota, pascasarjana, nonaktif','antar kota, pasca sarjana, non aktif','antar-kota, pasca-sarjana, non-aktif','antarkota, pasca sarjana, nonaktif','antar kota, pascasarjana, non-aktif'],0,'Unsur terikat seperti antar-, pasca-, non- ditulis serangkai dengan kata yang mengikutinya.');
q('bhs','Bahasa Indonesia ditetapkan sebagai bahasa negara dalam UUD 1945 Pasal ...',['36','35','36A','36B','32'],0,'Pasal 36: Bahasa Negara ialah Bahasa Indonesia. Pasal 35 tentang bendera, 36A lambang, 36B lagu kebangsaan.');
q('bhs','Penulisan kata depan "di" yang benar terdapat pada kalimat ...',['Berkas itu diletakkan di atas meja.','Berkas itu di letakkan diatas meja.','Berkas itu diletakkan diatas meja.','Berkas itu di letakkan di atas meja.','Berkas itu di-letakkan di atas meja.'],0,'"di" sebagai kata depan dipisah (di atas); sebagai awalan disambung (diletakkan).');

// TIU verbal
q('sil','Semua pegawai yang disiplin mendapat tunjangan kinerja penuh. Sebagian pegawai bagian keuangan disiplin.<br>Simpulan yang tepat adalah ...',['Sebagian pegawai bagian keuangan mendapat tunjangan kinerja penuh','Semua pegawai bagian keuangan mendapat tunjangan kinerja penuh','Sebagian pegawai bagian keuangan tidak disiplin','Semua yang mendapat tunjangan penuh adalah pegawai keuangan','Tidak dapat disimpulkan'],0,'Semua A → B; sebagian C adalah A ∴ sebagian C adalah B.');
q('sil','Jika hujan, jalan menjadi licin. Jika jalan licin, Dodi naik bus. Hari ini Dodi tidak naik bus.<br>Simpulan yang tepat adalah ...',['Hari ini tidak hujan','Hari ini hujan','Jalan licin tetapi tidak hujan','Dodi naik motor','Jalan licin'],0,'p→q, q→r ≡ p→r. Karena ¬r, maka ¬p (modus tollens): tidak hujan.');
q('sil','Tidak ada atlet yang merokok. Sebagian mahasiswa adalah atlet.<br>Simpulan yang tepat adalah ...',['Sebagian mahasiswa tidak merokok','Semua mahasiswa tidak merokok','Sebagian mahasiswa merokok','Semua atlet adalah mahasiswa','Sebagian perokok adalah atlet'],0,'Semua atlet tidak merokok; mahasiswa yang atlet pasti tidak merokok ∴ sebagian mahasiswa tidak merokok.');
q('sil','Setiap peserta pelatihan yang lulus ujian akhir memperoleh sertifikat. Peserta yang tidak lulus ujian akhir wajib mengikuti remedial. Rani adalah peserta pelatihan, tetapi ia tidak memperoleh sertifikat.<br>Simpulan yang tepat tentang Rani adalah ...',['Rani wajib mengikuti remedial','Rani lulus ujian akhir','Rani tidak mengikuti ujian akhir','Rani akan memperoleh sertifikat setelah remedial','Rani bukan peserta pelatihan'],0,'Lulus→sertifikat; Rani tidak bersertifikat ∴ tidak lulus (tollens) ∴ wajib remedial (ponens). Pilihan D menambah informasi di luar premis.');
q('sil','Semua pengelola arsip mengikuti bimbingan teknis. Sebagian pegawai baru adalah pengelola arsip. Semua peserta bimbingan teknis memperoleh akun sistem arsip digital.<br>Simpulan yang tepat adalah ...',['Sebagian pegawai baru memperoleh akun sistem arsip digital','Semua pegawai baru memperoleh akun sistem arsip digital','Semua pemilik akun adalah pegawai baru','Sebagian pengelola arsip tidak memperoleh akun','Tidak ada pegawai baru yang mengikuti bimbingan teknis'],0,'Pegawai baru (sebagian) → pengelola arsip → bimtek → akun.');
q('sil','Pak Budi berangkat ke kantor dengan kereta atau ojek daring. Jika naik ojek daring, ia tiba sebelum pukul 07.30. Hari ini Pak Budi tidak naik kereta.<br>Simpulan yang tepat adalah ...',['Pak Budi tiba sebelum pukul 07.30','Pak Budi terlambat','Pak Budi naik kereta','Pak Budi tidak ke kantor','Pak Budi tiba setelah pukul 07.30'],0,'p∨q, ¬p ∴ q (naik ojek); q→r ∴ r.');
q('ana','Sebuah kantor menyatakan bahwa penerapan kerja hibrida meningkatkan produktivitas pegawai. Pernyataan yang paling MEMPERKUAT klaim itu adalah ...',['Setelah kerja hibrida diterapkan, jumlah dokumen yang selesai per pegawai naik 20%, sementara kantor serupa tanpa kerja hibrida tidak berubah','Pegawai lebih senang bekerja dari rumah','Biaya listrik kantor turun setelah kerja hibrida','Beberapa negara maju juga menerapkan kerja hibrida','Pegawai menghemat waktu perjalanan'],0,'Bukti terkuat adalah data hasil kerja yang dibandingkan dengan kelompok pembanding.');
q('ana','Pemerintah kota mengklaim kemacetan turun 30% karena aturan ganjil-genap yang berlaku sejak Juli. Pernyataan yang paling MEMPERLEMAH klaim itu adalah ...',['Sejak Juli juga berlangsung libur sekolah panjang sehingga jumlah kendaraan menurun','Aturan ganjil-genap sudah diterapkan di kota lain','Banyak warga mengeluhkan aturan ganjil-genap','Petugas lalu lintas ditambah di beberapa titik','Jumlah pelanggar aturan relatif kecil'],0,'Penyebab alternatif (libur sekolah) dapat menjelaskan penurunan kemacetan tanpa peran aturan.');
q('ana','Lima pegawai P, Q, R, S, dan T duduk berjajar dari kiri ke kanan. Q duduk paling kiri. R tepat di sebelah kanan Q. T duduk tepat di tengah. S tidak bersebelahan dengan T.<br>Siapa yang duduk di kursi keempat dari kiri?',['P','S','T','R','Q'],0,'Q1, R2, T3. S tidak di 4 (bersebelahan dengan T), jadi S di 5, P di 4.');
q('ana','Nilai ujian: Ani lebih tinggi dari Budi. Cici lebih rendah dari Dodi. Budi lebih tinggi dari Dodi. Eka paling tinggi.<br>Siapa yang berada di peringkat ketiga?',['Budi','Ani','Dodi','Cici','Eka'],0,'Urutan: Eka > Ani > Budi > Dodi > Cici.');
q('ana','Lima pelatihan K, L, M, N, dan O diadakan Senin sampai Jumat, satu per hari. M diadakan hari Rabu. L diadakan tepat sehari setelah K. N tidak diadakan hari Senin ataupun Jumat.<br>Jika O diadakan hari Jumat, N diadakan hari ...',['Kamis','Selasa','Senin','Rabu','Jumat'],0,'K–L hanya bisa Senin–Selasa atau Kamis–Jumat. Karena O hari Jumat, K–L Senin–Selasa, maka N hari Kamis.');
q('ana','Pernyataan yang setara dengan "Jika pegawai terlambat, tunjangannya dipotong" adalah ...',['Jika tunjangan tidak dipotong, pegawai tidak terlambat','Jika tunjangan dipotong, pegawai terlambat','Jika pegawai tidak terlambat, tunjangan tidak dipotong','Pegawai terlambat dan tunjangan tidak dipotong','Pegawai terlambat atau tunjangan dipotong'],0,'p→q setara dengan kontraposisinya ¬q→¬p (juga ¬p∨q).');
q('ana','Negasi dari "Semua pegawai menghadiri rapat" adalah ...',['Ada pegawai yang tidak menghadiri rapat','Semua pegawai tidak menghadiri rapat','Tidak ada pegawai yang menghadiri rapat','Sebagian pegawai menghadiri rapat','Pegawai tidak menghadiri rapat'],0,'Negasi "semua A adalah B" adalah "ada A yang bukan B".');
q('ana','Dari kota A ke kota B ada 3 jalur, dari B ke C ada 2 jalur, dan dari A langsung ke C ada 2 jalur. Banyak rute berbeda dari A ke C tanpa melewati kota yang sama dua kali adalah ...',['8','7','6','5','12'],0,'Lewat B: 3×2 = 6; langsung: 2. Total 8.');
q('ana','Enam berkas (1–6) dibagi ke dua map, X dan Y, masing-masing 3 berkas. Berkas 1 dan 2 harus di map yang berbeda. Berkas 3 harus satu map dengan berkas 1. Berkas 4 di map Y. Jika berkas 2 di map X, isi map Y pasti memuat ...',['Berkas 1, 3, dan 4','Berkas 2, 4, dan 5','Berkas 1, 4, dan 6','Berkas 3, 5, dan 6','Berkas 1, 2, dan 4'],0,'Berkas 2 di X → berkas 1 di Y → berkas 3 di Y. Ditambah berkas 4, map Y penuh: 1, 3, 4.');
q('ind','Di empat kecamatan yang membuka layanan administrasi kependudukan secara daring, antrean di kantor turun 30–40% dalam tiga bulan. Simpulan induktif yang paling tepat adalah ...',['Layanan daring cenderung menurunkan antrean layanan tatap muka','Semua kecamatan di Indonesia pasti bebas antrean jika membuka layanan daring','Antrean turun karena pegawai bekerja lebih keras','Layanan tatap muka sebaiknya dihapus','Warga tidak lagi membutuhkan kantor kecamatan'],0,'Generalisasi yang hati-hati ("cenderung") dan sesuai data. Pilihan B terlalu luas, sedangkan C dan D tidak didukung data.');
q('ind','Logam besi, tembaga, aluminium, dan perak yang diuji semuanya memuai ketika dipanaskan. Simpulan yang paling kuat adalah ...',['Logam pada umumnya memuai ketika dipanaskan','Hanya empat logam itu yang memuai','Semua benda padat pasti memuai dengan besar yang sama','Logam memuai karena warnanya','Logam tidak dapat menyusut'],0,'Generalisasi dari sampel yang beragam, tanpa klaim berlebihan.');
q('ind','Kota P dan kota Q memiliki jumlah penduduk, iklim, dan pola transportasi yang mirip. Setelah membangun jalur sepeda terproteksi, polusi udara di kota P turun. Simpulan analogi induktif yang paling wajar adalah ...',['Kota Q kemungkinan juga mengalami penurunan polusi jika membangun jalur serupa','Kota Q pasti bebas polusi','Kota Q tidak perlu membangun jalur sepeda','Polusi kota P turun karena iklimnya','Semua kota di dunia akan bebas polusi'],0,'Analogi induktif menghasilkan kesimpulan berupa kemungkinan, berdasarkan kesamaan yang relevan.');
q('ind','Data lima tahun menunjukkan pengajuan izin usaha selalu meningkat pada bulan setelah sosialisasi daring dilakukan. Pernyataan yang paling tepat adalah ...',['Sosialisasi daring kemungkinan berkaitan dengan kenaikan pengajuan izin','Sosialisasi daring adalah satu-satunya penyebab kenaikan','Pengajuan izin tidak akan naik tanpa sosialisasi','Sosialisasi tatap muka tidak ada gunanya','Kenaikan pengajuan terjadi secara kebetulan setiap tahun'],0,'Pola berulang menunjukkan hubungan, tetapi tidak membuktikan penyebab tunggal.');

// TIU numerik: perbandingan kuantitatif mengikuti deskripsi KepmenPANRB 674/2026.
// Soal kuantitatif editorial berada pada bank latihan; dipetakan ke kompetensi perbandingan kuantitatif.

// TIU numerik: soal cerita tabel pernyataan
const tb=(h,rows)=>'<table><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table>';
q('cer','Tiga paket internet:'+tb(['Paket','Kuota','Harga','Masa aktif'],[['A','10 GB','Rp50.000','30 hari'],['B','25 GB','Rp100.000','30 hari'],['C','5 GB','Rp20.000','7 hari']])+'Pernyataan:<br>(1) Biaya per GB paket B lebih murah daripada paket A.<br>(2) Paket C paling mahal per GB.<br>(3) Dua paket A lebih mahal daripada satu paket B.<br>(4) Biaya per GB paket B sama dengan paket C.<br>Pernyataan yang benar adalah ...',['(1) dan (4)','(1) dan (2)','(1), (3), dan (4)','(2) dan (3)','(4) saja'],0,'Per GB: A Rp5.000, B Rp4.000, C Rp4.000. Dua paket A = Rp100.000, sama dengan B.');
q('cer','Penjualan unit sebuah koperasi:'+tb(['Bulan','Jan','Feb','Mar','Apr'],[['Unit','120','150','135','180']])+'Pernyataan:<br>(1) Kenaikan terbesar terjadi dari Maret ke April.<br>(2) Rata-rata penjualan empat bulan adalah 146,25 unit.<br>(3) Penjualan Maret turun 10% dari Februari.<br>(4) Penjualan April naik 60% dari Januari.<br>Pernyataan yang benar adalah ...',['(1), (2), dan (3)','(1) dan (4)','(2) dan (3)','Semua benar','(1), (3), dan (4)'],0,'Kenaikan Mar→Apr 45 (terbesar); 585/4 = 146,25; 15/150 = 10%; April naik 60/120 = 50%, bukan 60%.');
q('cer','Kantor harus mencetak 1.000 lembar. Mesin P mencetak 20 lembar/menit, mesin Q 30 lembar/menit. Jika keduanya bekerja bersamaan sejak awal, waktu minimum yang dibutuhkan adalah ...',['20 menit','25 menit','30 menit','33 menit','50 menit'],0,'Laju gabungan 50 lembar/menit; 1.000 / 50 = 20 menit.');
q('cer','Anggaran Rp1.000.000 untuk membeli kursi (Rp150.000/unit) dan meja (Rp250.000/unit). Minimal harus ada 1 meja. Kombinasi yang menghasilkan jumlah barang terbanyak tanpa melebihi anggaran adalah ...',['1 meja dan 5 kursi','2 meja dan 3 kursi','1 meja dan 4 kursi','3 meja dan 1 kursi','2 meja dan 2 kursi'],0,'1 meja + 5 kursi = Rp1.000.000 (6 barang). 2 meja + 3 kursi = Rp950.000 (5 barang).');
q('cer','Tarif tiga jasa kirim untuk paket 4 kg:'+tb(['Jasa','Biaya per kg','Biaya tetap','Lama kirim'],[['X','Rp8.000','Rp5.000','2 hari'],['Y','Rp6.000','Rp12.000','3 hari'],['Z','Rp9.000','Rp0','1 hari']])+'Pengirim ingin biaya termurah dengan lama kirim paling lama 2 hari. Pilihan terbaik adalah ...',['X, Rp37.000','Y, Rp36.000','Z, Rp36.000','X, Rp32.000','Z, Rp32.000'],0,'X = 32.000 + 5.000 = 37.000; Y = 36.000 tetapi 3 hari; Z = 36.000 dan 1 hari. Termurah yang ≤ 2 hari adalah Z Rp36.000.');
Q[Q.length-1].a=2;

// TKP (opsi urut skor 5→1)
tk('pel','Seorang warga marah karena berkasnya dinyatakan kurang lengkap padahal sudah datang dua kali. Sikap saya ...',['Menenangkan warga, menjelaskan kekurangan secara rinci, lalu membantu mencari cara melengkapinya hari itu juga','Meminta maaf dan menjelaskan persyaratan yang kurang','Menjelaskan bahwa aturan memang demikian','Meminta warga datang lagi lain hari','Membiarkan warga marah sampai reda sendiri']);
tk('pel','Antrean layanan panjang, sementara rekan di loket sebelah sedang istirahat makan siang. Saya ...',['Mengatur antrean dan membantu memeriksa kelengkapan berkas agar layanan lebih cepat','Mempercepat pelayanan di loket saya','Melayani sesuai urutan seperti biasa','Meminta rekan segera kembali dari istirahat','Membiarkan karena itu bukan tanggung jawab saya']);
tk('pel','Kerabat saya meminta didahulukan dalam antrean layanan yang saya tangani. Saya ...',['Menjelaskan dengan sopan bahwa semua warga dilayani sesuai urutan, lalu melayaninya saat tiba gilirannya','Memintanya mengambil nomor antrean','Melayaninya setelah jam layanan selesai','Mendahulukannya karena hanya sebentar','Mendahulukannya karena ia keluarga']);
tk('pel','Seorang lansia kesulitan mengisi formulir daring di ruang layanan. Saya ...',['Mendampinginya mengisi formulir langkah demi langkah sampai selesai','Menjelaskan cara mengisi formulir','Memberikan buku panduan pengisian','Memintanya membawa keluarga untuk membantu','Memintanya mengisi sendiri di rumah']);
tk('pel','Atasan meminta saya menangani pengaduan warga yang sebenarnya merupakan kewenangan unit lain. Saya ...',['Menerima pengaduan, mencatatnya, lalu berkoordinasi dengan unit terkait sampai ada tindak lanjut','Meneruskan pengaduan ke unit terkait','Memberi tahu warga unit mana yang berwenang','Menyarankan warga mengadu ulang di unit lain','Menolak karena bukan kewenangan saya']);
tk('pel','Ada masukan dari warga bahwa informasi persyaratan di situs kantor membingungkan. Saya ...',['Mengusulkan perbaikan teks dan alur informasi, lalu membantu mengujinya ke beberapa warga','Melaporkan masukan itu ke pengelola situs','Mencatat masukan dalam buku saran','Menganggapnya pendapat satu orang saja','Mengabaikannya karena situs dikelola unit lain']);
tk('pel','Menjelang jam tutup, masih ada warga yang datang dari jauh dengan berkas lengkap. Saya ...',['Tetap melayani sampai selesai sesuai ketentuan layanan','Melayani bila atasan mengizinkan','Mengecek berkasnya lalu memintanya kembali besok pagi','Memintanya datang lagi besok','Menolak karena sudah hampir tutup']);
tk('pel','Warga memberi saya amplop sebagai ucapan terima kasih setelah urusannya selesai. Saya ...',['Menolak dengan sopan dan menjelaskan bahwa layanan tidak dipungut biaya','Menolak dan menyarankannya memberi rating layanan','Menerima lalu melaporkannya sebagai gratifikasi','Menerima karena urusan sudah selesai','Menerima dan membaginya dengan rekan']);
tk('jej','Unit saya akan menjalankan program yang membutuhkan data dari instansi lain. Saya ...',['Menghubungi instansi tersebut, menjelaskan kebutuhan, dan menyepakati mekanisme berbagi data resmi','Mengirim surat permintaan data','Meminta atasan yang menghubungi','Mencari data serupa di internet','Menunda program sampai data datang sendiri']);
tk('jej','Saya ditempatkan di tim proyek bersama orang-orang yang belum saya kenal. Saya ...',['Memperkenalkan diri, mengenali keahlian tiap anggota, dan mengusulkan pembagian peran','Berkenalan dengan anggota tim','Mengerjakan bagian saya dengan baik','Menunggu ketua tim membagi tugas','Bekerja sendiri agar tidak repot']);
tk('jej','Rekan dari unit lain meminta bantuan saat saya juga sedang punya tenggat. Saya ...',['Menjadwalkan waktu bantuan yang tidak mengganggu tenggat, atau menghubungkannya dengan orang yang lebih tepat','Membantu setelah pekerjaan saya selesai','Memberi saran singkat saja','Meminta ia mencari orang lain','Menolak karena saya sibuk']);
tk('jej','Dalam rapat koordinasi antarinstansi, terjadi perbedaan pendapat tentang pembagian tugas. Saya ...',['Mengusulkan jalan tengah berdasarkan kewenangan masing-masing dan data beban kerja','Menyampaikan pendapat unit saya dengan jelas','Mengikuti keputusan mayoritas','Menunggu pimpinan rapat memutuskan','Diam agar tidak memperpanjang rapat']);
tk('jej','Saya punya kenalan di komunitas yang bisa membantu sosialisasi program kantor. Saya ...',['Mengusulkan kerja sama resmi kepada atasan dan menyiapkan bahan sosialisasinya','Memberi tahu atasan tentang kenalan itu','Meminta kenalan membagikan informasi secara pribadi','Menunggu diminta oleh atasan','Tidak melibatkan pihak luar']);
tk('jej','Tim saya berhasil membuat metode kerja yang efektif. Unit lain menanyakannya. Saya ...',['Membagikan metode itu lengkap dengan panduan dan bersedia mendampingi penerapannya','Membagikan dokumen metode itu','Menjelaskan secara singkat lewat pesan','Memintanya bertanya ke ketua tim','Merahasiakannya agar tim kami tetap unggul']);
tk('jej','Hubungan kerja dengan mitra instansi lain merenggang karena keterlambatan dari pihak kami. Saya ...',['Mengakui keterlambatan, menyampaikan rencana perbaikan, dan menjaga komunikasi rutin','Meminta maaf atas keterlambatan','Menjelaskan penyebab keterlambatan','Menunggu mitra menghubungi lebih dulu','Menyalahkan pihak lain']);
tk('sos','Saya ditugaskan ke daerah dengan bahasa dan adat yang berbeda dari daerah asal saya. Saya ...',['Mempelajari bahasa dan adat setempat serta aktif ikut kegiatan warga','Mempelajari adat setempat','Bergaul seperlunya dengan warga','Bergaul hanya dengan sesama pendatang','Meminta dipindahkan ke daerah asal']);
tk('sos','Rekan kerja beragama lain sedang merayakan hari besar. Saya ...',['Mengucapkan selamat dan membantu mengatur pekerjaannya agar ia dapat merayakan dengan tenang','Mengucapkan selamat','Bersikap biasa saja','Tidak peduli','Menyindir perayaan itu']);
tk('sos','Dalam tim, ada anggota yang sering diejek karena logat daerahnya. Saya ...',['Menegur yang mengejek dengan santun dan mengajak tim saling menghargai','Mengajak anggota itu bergabung dalam obrolan','Tidak ikut mengejek','Membiarkan karena hanya bercanda','Ikut tertawa']);
tk('sos','Warga desa tempat saya bertugas mengadakan kerja bakti hari Minggu. Saya ...',['Ikut serta dan membantu mengoordinasikan kebutuhan kerja bakti','Ikut serta','Menyumbang konsumsi tanpa hadir','Hadir sebentar','Tidak ikut karena hari libur']);
tk('sos','Ada usulan agar jabatan ketua panitia acara kantor hanya diberikan kepada pegawai dari suku mayoritas. Saya ...',['Menolak dan mengusulkan pemilihan berdasarkan kemampuan','Menyampaikan keberatan kepada atasan','Diam tetapi tidak setuju','Mengikuti saja','Setuju agar acara lancar']);
tk('sos','Pegawai baru dari daerah lain terlihat kesulitan beradaptasi. Saya ...',['Menyapanya, mengenalkannya ke rekan-rekan, dan membantu memahami kebiasaan kerja','Mengenalkannya ke beberapa rekan','Menjawab bila ia bertanya','Menunggu ia menyesuaikan diri','Mengabaikannya']);
tk('sos','Pendapat saya ditolak dalam musyawarah RT karena berbeda dengan pandangan sebagian besar warga. Saya ...',['Menerima hasil musyawarah dan ikut melaksanakannya dengan sungguh-sungguh','Menerima hasil musyawarah','Menerima tetapi kurang bersemangat','Menggerutu di belakang','Menolak hasil dan tidak ikut kegiatan']);
tk('tik','Kantor mulai memakai aplikasi persuratan elektronik baru yang belum saya kuasai. Saya ...',['Mempelajari panduan, ikut pelatihan, dan membantu rekan yang masih kesulitan','Mempelajari panduan aplikasi','Belajar saat ada surat yang harus diproses','Meminta rekan memproseskan surat saya','Tetap memakai cara manual']);
tk('tik','Atasan menyarankan memakai alat bantu AI untuk merangkum laporan. Saya ...',['Mencobanya, memeriksa ulang hasilnya, dan tidak memasukkan data rahasia ke layanan yang tidak resmi','Mencobanya dan memeriksa hasilnya','Memakai hasil AI apa adanya','Menunggu rekan lain mencoba lebih dulu','Menolak karena tidak percaya teknologi']);
tk('tik','Saya menerima pesan berisi tautan yang meminta kata sandi akun kantor. Saya ...',['Tidak membuka tautan, melapor ke tim TI, dan mengingatkan rekan tentang modus itu','Tidak membuka tautan dan melapor ke tim TI','Menghapus pesan','Bertanya ke rekan apakah tautan itu aman','Mengisi kata sandi karena terlihat resmi']);
tk('tik','Layanan kantor akan dipindah ke sistem daring, tetapi sebagian rekan senior menolak. Saya ...',['Menawarkan diri mendampingi rekan senior sampai mereka nyaman memakai sistem baru','Menjelaskan manfaat sistem baru','Menyerahkan urusan itu kepada tim TI','Membiarkan mereka tetap manual','Ikut menolak agar tidak berselisih']);
tk('tik','Saya menemukan cara mengotomatiskan rekap data mingguan memakai spreadsheet. Saya ...',['Menerapkannya, menguji keakuratannya, lalu membagikan caranya kepada tim','Menerapkannya untuk pekerjaan saya','Menyimpan caranya untuk nanti','Tetap merekap manual agar aman','Tidak memakainya karena belum diperintahkan']);
tk('tik','Rekan meminta saya mengirimkan data pribadi warga melalui aplikasi pesan pribadi agar cepat. Saya ...',['Menolak dan mengirim lewat kanal resmi yang terlindungi','Mengirim setelah menyamarkan sebagian data','Meminta izin atasan lebih dulu','Mengirim karena untuk kepentingan kantor','Mengirim dan meneruskannya ke grup']);
tk('tik','Terdapat pelatihan daring gratis tentang keamanan siber untuk ASN. Saya ...',['Mengikutinya hingga tuntas dan menerapkan materinya di unit kerja','Mengikutinya','Mendaftar tetapi menonton sebagian','Menunggu diwajibkan','Tidak tertarik']);
tk('tik','Sistem informasi kantor mengalami gangguan saat pelayanan ramai. Saya ...',['Melaporkan ke tim TI, menjalankan prosedur cadangan, dan memberi tahu warga perkiraan waktu layanan','Melaporkan ke tim TI','Meminta warga menunggu','Menghentikan pelayanan','Menyalahkan sistem di depan warga']);
tk('pro','Saya menemukan kesalahan pada laporan yang sudah saya serahkan kepada atasan. Saya ...',['Segera memberi tahu atasan dan menyerahkan versi yang sudah diperbaiki','Memperbaiki dan menyerahkan ulang','Menunggu atasan menyadarinya','Memperbaikinya jika diminta','Membiarkannya']);
tk('pro','Saya ditugasi pekerjaan di luar keahlian saya dengan tenggat dua minggu. Saya ...',['Mempelajari materi dengan cepat, berkonsultasi dengan ahli, dan menyelesaikannya tepat waktu','Menerima dan belajar sambil mengerjakan','Mengerjakan semampunya','Meminta tugas diberikan kepada orang lain','Menolak tugas']);
tk('pro','Pekerjaan saya selesai lebih cepat dari jadwal. Saya ...',['Memeriksa ulang kualitasnya lalu menawarkan bantuan kepada tim','Memeriksa ulang pekerjaan','Melaporkan bahwa pekerjaan selesai','Bersantai sambil menunggu jam pulang','Pulang lebih awal']);
tk('pro','Atasan meminta saya memalsukan tanggal dokumen agar sesuai jadwal. Saya ...',['Menolak dengan sopan dan mengusulkan cara resmi, misalnya membuat berita acara keterlambatan','Menolak dengan sopan','Meminta perintah itu tertulis','Melakukannya kali ini saja','Langsung melakukannya']);
tk('pro','Kritik tajam disampaikan rekan terhadap hasil kerja saya dalam rapat. Saya ...',['Menerima, meminta penjelasan detail, dan memperbaiki hasil kerja','Menerima kritik itu','Menjelaskan alasan pekerjaan saya','Diam tetapi kesal','Membalas mengkritik pekerjaannya']);
tk('pro','Ada urusan pribadi mendesak di jam kerja. Saya ...',['Meminta izin resmi, menyerahkan pekerjaan penting kepada rekan, dan menggantinya kemudian','Meminta izin kepada atasan','Menitipkan pekerjaan kepada rekan','Pergi sebentar tanpa izin','Mengurus urusan pribadi memakai fasilitas kantor']);
tk('pro','Tugas tim tertinggal karena satu anggota sering absen. Saya ...',['Berbicara dengannya untuk mencari penyebab, lalu bersama tim menata ulang pembagian kerja','Membantu mengerjakan bagiannya','Melaporkannya kepada atasan','Mengerjakan bagian saya saja','Membicarakannya di belakang']);
tk('pro','Kantor menawarkan beasiswa pelatihan yang menuntut belajar di luar jam kerja. Saya ...',['Mendaftar, mengatur waktu belajar, dan menerapkan hasilnya di pekerjaan','Mendaftar','Mempertimbangkan dulu','Menunggu tahun depan','Tidak tertarik karena menyita waktu']);
tk('rad','Teman membagikan ajakan bergabung dengan kelompok yang ingin mengganti dasar negara. Saya ...',['Menolak, menjelaskan bahayanya, dan melaporkan kepada pihak berwenang','Menolak dan menjelaskan bahayanya','Menolak','Mengabaikan pesan itu','Ikut membaca materinya karena penasaran']);
tk('rad','Di grup daring muncul ceramah yang mengafirkan kelompok lain dan menghasut kekerasan. Saya ...',['Melaporkan konten ke platform dan pihak berwenang serta mengingatkan anggota grup','Melaporkan konten ke platform','Keluar dari grup','Diam saja','Meneruskan ke grup lain']);
tk('rad','Rekan kerja berubah sikap menjadi sangat tertutup dan mulai menyebarkan paham intoleran. Saya ...',['Mengajaknya berdialog secara personal dan melibatkan atasan atau tokoh agama bila perlu','Mengajaknya berdialog','Menjaga jarak','Membiarkannya','Ikut mendukung pendapatnya']);
tk('rad','Ada ajakan demonstrasi yang berpotensi anarkis dengan dalih membela agama. Saya ...',['Tidak ikut dan mengajak orang lain menyampaikan aspirasi lewat jalur damai dan sah','Tidak ikut','Ikut tetapi tidak berbuat anarkis','Menonton dari jauh','Ikut serta']);
tk('rad','Di kampung, ada warga yang menolak tetangga berbeda keyakinan beribadah di rumahnya. Saya ...',['Mengajak tokoh masyarakat memediasi agar hak beribadah tetap dihormati sesuai hukum','Menyarankan dialog antarwarga','Tidak ikut campur tetapi tidak setuju','Mengikuti suara terbanyak','Ikut menolak']);
tk('rad','Saya menemukan buku berisi ajaran radikal di perpustakaan kantor. Saya ...',['Melaporkannya kepada pengelola perpustakaan dan atasan untuk ditindaklanjuti','Menyerahkan buku itu kepada pengelola','Memindahkannya ke rak lain','Membiarkannya','Membacanya lalu menyebarkan isinya']);
tk('rad','Seorang pemengaruh di media sosial menyebut Pancasila tidak lagi relevan. Saya ...',['Memberi tanggapan berbasis data dan menyebarkan konten positif tentang Pancasila','Menulis tanggapan yang santun','Tidak menanggapi tetapi tidak setuju','Mengabaikan','Ikut membagikan unggahannya']);

/* ---------- generator numerik ---------- */
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function mcNum(ans,extra,show=fmt){const set=new Set([ans]);for(const e of extra||[])if(set.size<5)set.add(e);for(const d of shuf([1,2,3,4,5,6,10,12,20]))if(set.size<5){const v=ans+(randomValue()<.5?d:-d);set.add(v)}const o=shuf([...set]);return{o:o.map(show),a:o.indexOf(ans)}}
function gHit(){const t=R(0,3);
 if(t==0){const p=pick([10,20,25,40,50,75]),b=20*R(2,20),d=pick([3,4,5,8]),n=R(1,d-1),m=R(3,15),e=d*m,ans=p*b/100+n*m;return{...mcNum(ans,[p*b/100+n*e/10|0]),q:`${p}% dari ${fmt(b)} + ${n}/${d} dari ${fmt(e)} = ...`,p:`${p}% × ${fmt(b)} = ${fmt(p*b/100)}; ${n}/${d} × ${e} = ${n*m}. Jumlah ${fmt(ans)}.`}}
 if(t==1){let a,b,P,cs;do{a=R(12,48);b=R(6,36);P=a*b;cs=[];for(let c=4;c<100;c++)if(P%c==0&&c!=a&&c!=b&&P/c!=a&&P/c!=b)cs.push(c)}while(!cs.length);const c=pick(cs),v=P/c;return{...mcNum(v,[v*2,Math.round(v/2)]),q:`Perkalian setara: ${a} × ${b} = ${c} × ...`,p:`${a} × ${b} = ${fmt(P)}; ${fmt(P)} : ${c} = ${v}.`}}
 if(t==2){const k=R(2,9),b=R(3,40),a=b*k,c=k*R(5,60),v=c/k;return{...mcNum(v,[c*k,v+k]),q:`Pembagian setara: ${a} : ${b} = ${c} : ...`,p:`${a} : ${b} = ${k}, jadi ${c} : ? = ${k} → ? = ${v}.`}}
 const D=[2,3,4,5,6,8,10,12],fr=()=>{const d=pick(D);return[R(1,d-1),d]};let A,B,C,num,den;
 do{A=fr();B=fr();C=fr();den=A[1]*B[1]*C[1];num=A[0]*B[1]*C[1]+B[0]*A[1]*C[1]-C[0]*A[1]*B[1]}while(num<=0);
 const g=gcd(num,den);num/=g;den/=g;const s=(n,d)=>{const g2=gcd(n,d);n/=g2;d/=g2;return d==1?String(n):n+'/'+d};
 const ans=s(num,den),set=new Set([ans]);for(const [x,y] of shuf([[num+1,den],[num-1,den],[num+2,den],[num,den+1],[num+den,den],[num*2,den],[num+3,den]]))if(set.size<5&&x>0)set.add(s(x,y));
 const o=shuf([...set]);return{o,a:o.indexOf(ans),q:`${A[0]}/${A[1]} + ${B[0]}/${B[1]} − ${C[0]}/${C[1]} = ...`,p:`Samakan penyebut lalu sederhanakan: hasilnya ${ans}.`}}
function gDer(){const t=R(0,6);let s=[],nm,ex,show=7;
 if(t==0){let a=R(2,20),d=R(1,6),e=R(1,4);for(let i=0;i<8;i++){s.push(a);a+=d;d+=e}nm='1 towew bertingkat';ex=`Selisih naik ${e} setiap langkah.`}
 else if(t==1){let a=R(1,6);const m=R(2,3),c=R(0,3);for(let i=0;i<7;i++){s.push(a);a=a*m+c}show=6;nm='1 towew (kali lalu tambah)';ex=`Setiap suku = suku sebelumnya × ${m} ${c<0?'−':'+'} ${Math.abs(c)}.`}
 else if(t==2){let a=R(2,15),b=R(20,60);const d1=R(2,7),d2=R(1,6)*(randomValue()<.5?1:-1);for(let i=0;i<8;i++){s.push(i%2?b:a);if(i%2)b+=d2;else a+=d1}nm='2 towew';ex=`Suku ganjil +${d1}, suku genap ${d2>0?'+':''}${d2}.`}
 else if(t==3){let a=[R(1,9),R(10,30),R(31,60)];const d=[R(1,5),R(2,6),-R(1,5)];for(let i=0;i<9;i++){s.push(a[i%3]);a[i%3]+=d[i%3]}show=8;nm='3 towew';ex=`Tiga deret selang-seling dengan beda ${d.join(', ')}.`}
 else if(t==4){let a=R(1,6),b=R(2,8);for(let i=0;i<8;i++){s.push(a);[a,b]=[b,a+b]}nm='Fibonacci';ex='Setiap suku = jumlah dua suku sebelumnya.'}
 else if(t==5){let a=R(2,9);const p=R(2,9),m=R(2,3);for(let i=0;i<8;i++){s.push(a);a=i%2?a*m:a+p}nm='Campuran (bergantian)';ex=`Operasi bergantian: +${p}, ×${m}.`}
 else{const k=R(1,9),rule=R(0,1),rows=[];for(let i=0;i<3;i++){const a=R(2,9),b=R(2,9);rows.push([a,b,rule?a*b-k:(a+b)*k])}const ans=rows[2][2];
  const html='<table style="width:auto">'+rows.map((r,i)=>'<tr>'+r.map((c,j)=>`<td class="n" style="min-width:52px">${i==2&&j==2?'?':c}</td>`).join('')+'</tr>').join('')+'</table>';
  return{...mcNum(ans,[rule?rows[2][0]*rows[2][1]:rows[2][0]+rows[2][1]]),q:'Matriks deret / pola bilangan tabel. Tentukan bilangan pengganti tanda tanya:'+html,p:rule?`Kolom 3 = kolom 1 × kolom 2 − ${k}.`:`Kolom 3 = (kolom 1 + kolom 2) × ${k}.`}}
 const ans=s[show];return{...mcNum(ans),q:`Bilangan berikutnya dari deret: ${s.slice(0,show).join(', ')}, ...`,p:`Pola ${nm}. ${ex} Jawaban ${ans}.`}}

/* ---------- generator figural ---------- */
const SH={arrow:'<polygon points="-18,6 2,6 2,14 18,0 2,-14 2,-6 -18,-6"/>',rtri:'<polygon points="-16,16 16,16 -16,-16"/>',half:'<path d="M-17,5 A17,17 0 0 1 17,5 Z"/>',flag:'<polygon points="-14,-16 16,-6 -4,0 -4,16 -14,16"/>',sq:'<rect x="-15" y="-15" width="30" height="30"/>',cir:'<circle r="16"/>',dia:'<polygon points="0,-19 15,0 0,19 -15,0"/>',hex:'<polygon points="-16,0 -8,-14 8,-14 16,0 8,14 -8,14"/>'};
const ASYM=['arrow','rtri','half','flag'],SYM=['sq','cir','dia','hex','rtri','arrow'];
function tile(t){const c='currentColor';let d='';for(let i=0;i<t.n;i++)d+=`<circle cx="${-27+i*11}" cy="-29" r="3.6" fill="${c}"/>`;
 return `<svg viewBox="-40 -40 80 80" style="color:var(--ink)"><g transform="translate(0,6) rotate(${t.r})" fill="${t.f?c:'none'}" stroke="${c}" stroke-width="2.6" stroke-linejoin="round">${SH[t.s]}</g>${d}</svg>`}
const qm='<svg viewBox="-40 -40 80 80"><text x="0" y="12" text-anchor="middle" font-size="34" font-weight="800" fill="var(--red)">?</text></svg>';
const key=t=>[t.s,((t.r%360)+360)%360,t.f,t.n].join('|');
function figOpts(ans,muts){const m=new Map([[key(ans),ans]]);for(const f of shuf(muts)){if(m.size>=5)break;const t=f({...ans});m.set(key(t),t)}
 let guard=0;while(m.size<5&&guard++<50){const t={...ans,n:R(0,4),f:R(0,1),r:ans.r+pick([0,90,180,270])};m.set(key(t),t)}
 const states=shuf([...m.values()]),o=states.map(tile),a=states.findIndex(x=>key(x)==key(ans));
 const option_explanations=Object.fromEntries(states.map((t,i)=>{const dif=[];if(t.s!==ans.s)dif.push('bentuk');if(((t.r%360)+360)%360!==((ans.r%360)+360)%360)dif.push('arah rotasi');if(t.f!==ans.f)dif.push('arsiran');if(t.n!==ans.n)dif.push('jumlah titik');return[L[i],key(t)===key(ans)?'Benar. Opsi ini sesuai dengan seluruh perubahan bentuk, arah, arsiran, dan jumlah titik pada pola gambar.':'Opsi ini tidak sesuai pada atribut '+dif.join(', ')+'. Periksa atribut tersebut terhadap pola perubahan pada gambar.']}));
 return{o,a,option_explanations}}
function gSer(){const s=pick(ASYM),st=pick([45,90,-90,135]),r0=pick([0,45,90]),fm=R(0,1),seq=[];
 for(let i=0;i<5;i++)seq.push({s,r:r0+st*i,f:fm?i%2:1,n:i});
 const ans=seq[4];return{...figOpts(ans,[t=>({...t,r:t.r-st}),t=>({...t,r:t.r+st}),t=>({...t,n:(t.n+1)%5}),t=>({...t,f:1-t.f}),t=>({...t,r:t.r+180}),t=>({...t,n:Math.max(0,t.n-1)})]),
  q:'Gambar berikutnya dari serial ini adalah ...<div class="figrow">'+seq.slice(0,4).map(tile).join('')+qm+'</div>',p:`Setiap langkah berputar ${Math.abs(st)}° ${st>0?'searah':'berlawanan arah'} jarum jam dan titik bertambah satu${fm?', isi berganti kosong/penuh':''}.`}}
function gAna(){const tr=shuf([{d:'diputar 90° searah jarum jam',f:t=>({...t,r:t.r+90})},{d:'diputar 180°',f:t=>({...t,r:t.r+180})},{d:'isi warnanya dibalik',f:t=>({...t,f:1-t.f})},{d:'jumlah titik bertambah 1',f:t=>({...t,n:t.n+1})}]).slice(0,2);
 const ap=x=>tr.reduce((t,o)=>o.f(t),x),sh=shuf(ASYM),A={s:sh[0],r:pick([0,45,90]),f:R(0,1),n:R(0,2)},C={s:sh[1],r:pick([0,90,180]),f:R(0,1),n:R(0,2)},ans=ap(C);
 return{...figOpts(ans,[t=>tr[0].f(C),t=>tr[1].f(C),t=>({...t,r:t.r+90}),t=>({...t,n:t.n+1}),t=>({...t,f:1-t.f}),t=>({...t,r:t.r-90})]),
  q:'Gambar 1 berhubungan dengan gambar 2. Gambar 3 berhubungan dengan ...<div class="figrow">'+tile(A)+'<b>→</b>'+tile(ap(A))+'<b style="margin:0 8px">=</b>'+tile(C)+'<b>→</b>'+qm+'</div>',p:`Perubahannya: ${tr.map(x=>x.d).join(' dan ')}.`}}
function gMat(){const sh=shuf(SYM).slice(0,3),fc=shuf([0,1,R(0,1)]),rule=R(0,1),cells=[];
 for(let r=0;r<3;r++)for(let c=0;c<3;c++)cells.push(rule?{s:sh[(r+c)%3],r:0,f:fc[c],n:r+1}:{s:sh[r],r:0,f:(r+c)%2,n:c+1});
 const ans=cells[8];return{...figOpts(ans,[t=>({...t,s:sh[0]}),t=>({...t,s:sh[1]}),t=>({...t,s:sh[2]}),t=>({...t,f:1-t.f}),t=>({...t,n:t.n-1}),t=>({...t,n:t.n+1})]),
  q:'Tentukan gambar yang tepat untuk kotak kosong pada matriks berikut.<div class="mx">'+cells.map((c,i)=>i==8?qm:tile(c)).join('')+'</div>',p:rule?'Setiap bentuk muncul sekali di tiap baris dan kolom (pola Latin), warna isi ditentukan oleh kolom, dan jumlah titik ditentukan oleh baris.':'Bentuk ditentukan baris, jumlah titik sama dengan nomor kolom, dan isi berselang-seling seperti papan catur.'}}
const GEN={hit:gHit,der:gDer,fan:gAna,fse:gSer,fma:gMat};

/* ---------- bank soal orisinal Batch 01 ---------- */
if (Array.isArray(window.SKD_BATCH_01?.questions)) {
 window.SKD_BATCH_01.questions.forEach(item=>Q.push({...item}));
}
if (Array.isArray(window.SKD_BATCH_02?.questions)) {
 window.SKD_BATCH_02.questions.forEach(item=>Q.push({...item}));
}
if (Array.isArray(window.SKD_ANTI_RAD_PRACTICE?.questions)) {
 window.SKD_ANTI_RAD_PRACTICE.questions.forEach(item=>Q.push({...item}));
}
const rationaleApplied=[],rationaleUnmatched=[];
for(const spec of (window.SKD_LEGACY_RATIONALES||[])){
 const item=Q.find(x=>x.k===spec.k&&x.q.includes(spec.needle)&&!x[spec.field]);
 if(!item){rationaleUnmatched.push(spec.needle);continue}
 item[spec.field]=Object.fromEntries(spec.why.map((why,i)=>[L[i],why]));
 rationaleApplied.push(spec.k+":"+spec.needle);
}
window.SKD_LEGACY_RATIONALES_APPLIED=rationaleApplied.length;
window.SKD_LEGACY_RATIONALES_UNMATCHED=rationaleUnmatched;

/* Bank v3 import: matching IDs replace Batch 02 items; source remains draft pending SME review. */
const BANK=[];
// Legacy Batch 02 encodes weights by position, even when the v3 fetch fails.
const legacySet08=new WeakSet(Q.filter(x=>x.id?.startsWith("SKD26-SET08-TKP-")));
function validSet08Scores(item){
 if(!item.id?.startsWith('SKD26-SET08-TKP-'))return true;
 const scores=item.scores,notes=item.score_rationales;
 return item.tkp===1&&Array.isArray(scores)&&scores.length===5&&
  new Set(scores).size===5&&scores.every(s=>Number.isInteger(s)&&s>=1&&s<=5)&&
  [...L].every((letter,i)=>{
   const note=notes?.[letter],prefix='Skor '+scores[i]+' — ';
   return typeof note==='string'&&note.startsWith(prefix)&&note.slice(prefix.length).trim().length>0;
  });
}
let daily;
const pool=k=>Q.concat(BANK).filter(x=>x.k==k);
window.SKD_BANK_V3_STATUS={loaded:false,status:'loading',count:0,replaced:0};
function transferBankNotes(oldItem,newItem,field){
 const existing=newItem&&newItem[field];
 if(existing&&[...L].every(letter=>typeof existing[letter]==='string'&&existing[letter].trim()))return;
 const notes=oldItem&&oldItem[field];
 if(!notes||newItem[field]||oldItem.q!==newItem.q||!Array.isArray(oldItem.o)||!Array.isArray(newItem.o))return;
 const used=new Set(),mapped={};
 for(let i=0;i<newItem.o.length;i++){
  const j=oldItem.o.findIndex((option,n)=>!used.has(n)&&option===newItem.o[i]);
  if(j<0)return;
  used.add(j);
  const note=notes[L[j]];
  if(typeof note==='string')mapped[L[i]]=note;
 }
 if(Object.keys(mapped).length===5)newItem[field]=mapped;
}
fetch('/data/bank.json',{cache:'no-cache'})
 .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
 .then(d=>{
  if(!d||!Array.isArray(d.items))throw new Error('Format bank soal tidak valid');
  const ids=new Set(),items=[];
  for(const x of d.items){
   if(!x||!T[x.k]||!Array.isArray(x.o)||x.o.length!==5||typeof x.id!=='string'||ids.has(x.id))continue;
   if(x.tkp!==1&&(!Number.isInteger(x.a)||x.a<0||x.a>4))continue;
   if(!validSet08Scores(x))continue;
   ids.add(x.id);items.push(x);
  }
  if(items.length!==d.items.length)throw new Error('Sebagian item bank tidak lolos validasi');
  const incoming=new Map(items.map(x=>[x.id,x]));
  const existingIds=new Set(Q.map(x=>x.id).filter(Boolean));
  const missing=items.filter(x=>!existingIds.has(x.id));
  if(missing.length)throw new Error('ID bank tidak cocok dengan Batch 02: '+missing.length+' item tidak ditemukan');
  const matched=new Set(Q.map(x=>x.id).filter(id=>id&&incoming.has(id)));
  if(matched.size!==items.length)throw new Error('Jumlah ID pengganti tidak sesuai; membatalkan import');
  const removed=new Set();
  for(let i=Q.length-1;i>=0;i--){
   const old=Q[i],fresh=old.id?incoming.get(old.id):null;
   if(!fresh)continue;
   if(!removed.has(old.id)){
    transferBankNotes(old,fresh,'option_explanations');
    transferBankNotes(old,fresh,'score_rationales');
    if(old.topic&&!fresh.topic)fresh.topic=old.topic;
    if(old.difficulty&&!fresh.difficulty)fresh.difficulty=old.difficulty;
    removed.add(old.id);
   }
   Q.splice(i,1);
  }
  BANK.push(...items);
  window.SKD_BANK_V3_STATUS={loaded:true,status:d.status||'unknown',version:d.version||null,count:BANK.length,replaced:removed.size};
  if(['#misi','#kesalahan'].includes(location.hash))daily?.render();
  else daily?.summary();
  if(location.hash==='#latihan'&&$('#v-latihan')?.classList.contains('on')){tlist();if(!LSess)latihan(1);}
 })
 .catch(error=>{
  window.SKD_BANK_V3_STATUS={loaded:false,status:'unavailable',count:0};
  if(['#misi','#kesalahan'].includes(location.hash))daily?.render();
  else daily?.summary();
  console.warn('Bank v3 tidak dimuat; bank bawaan tetap digunakan.',error);
 });
function inst(raw){if(!raw)return null;
 if(raw.gen){const seed=raw.seed??Math.floor(Math.random()*4294967296);const item={...generatedItem(raw,seed),seed,k:raw.k,gen:1};if(!item.option_explanations&&!item.tkp&&!String(item.o?.[0]||'').startsWith('<svg'))item.option_explanations=Object.fromEntries(item.o.map((v,i)=>[L[i],i===item.a?'Benar. Opsi ini sesuai dengan hasil perhitungan atau pola yang dijelaskan: '+(item.p||''):generatedNumericRationale(item,v)]));return item}
 const base={k:raw.k,q:raw.q,p:raw.p||'',raw,id:raw.id||null,difficulty:raw.difficulty||null,topic:raw.topic||null};
 if(raw.tkp){
  if(raw.id?.startsWith("SKD26-SET08-TKP-")&&!legacySet08.has(raw)&&!validSet08Scores(raw))throw new Error('Invalid Set 08 scores or rationales: '+raw.id);
  const idx=shuf([0,1,2,3,4]);
  return{...base,tkp:1,o:idx.map(i=>raw.o[i]),w:idx.map(i=>Array.isArray(raw.scores)?raw.scores[i]:5-i),optionIndexes:idx};
 }
 if(raw.fixed)return{...base,o:raw.o.slice(),a:raw.a,optionIndexes:raw.o.map((_,i)=>i)};
 const idx=shuf(raw.o.map((_,i)=>i));
 return{...base,o:idx.map(i=>raw.o[i]),a:idx.indexOf(raw.a),optionIndexes:idx};
}
const draw=(k,n)=>{
 const fixed=shuf(pool(k));
 if(!GEN[k])return fixed.slice(0,n).map(inst);
 // Prefer the expanded editorial bank while retaining a small generated share when available.
 const fixedCount=Math.min(fixed.length,Math.ceil(n*0.8));
 const out=fixed.slice(0,fixedCount).map(inst);
 while(out.length<n)out.push(inst({gen:GEN[k],k}));
 return shuf(out);
};

/* ---------- render soal ---------- */
function qHTML(it,sel,reveal){const isFig=String(it.o[0]||'').startsWith('<svg');
 const ops=it.o.map((o,i)=>{const optionContent=isFig?o:esc(o);let c='opt',mark='';if(sel===i)c+=' sel';
  if(reveal){if(it.tkp){if(it.w[i]==5)c+=' ok'}else if(i===it.a){c+=' ok';mark='<svg class="ico" aria-label="Jawaban benar"><use href="#i-check"/></svg>'}else if(sel===i){c+=' no';mark='<svg class="ico" aria-label="Jawabanmu"><use href="#i-x"/></svg>'}}
  return `<button class="${c}" data-i="${i}" ${reveal?'tabindex="-1"':''}><span class="l">${L[i]}</span><span class="x">${optionContent}</span>${mark}${reveal&&it.tkp?`<span class="w">${it.w[i]}</span>`:''}</button>`}).join('');
 const sourceNotes=reveal?(it.option_explanations||(it.raw?(it.tkp?it.raw.score_rationales:it.raw.option_explanations):null)):null;
 const optionNotes=sourceNotes?(it.optionIndexes?it.optionIndexes.map((original,display)=>({letter:L[display],text:sourceNotes[L[original]]})):[...L].map(letter=>({letter,text:sourceNotes[letter]})).filter(x=>x.text)):[];
 const notesHtml=optionNotes.length?`<details class="pemb option-review"><summary>Analisis setiap pilihan</summary><ol>${optionNotes.map(x=>`<li><b>${x.letter}.</b> ${escExplanation(x.text)}</li>`).join('')}</ol></details>`:'';
 return `<div class="qtext">${it.q}</div><div class="opts${isFig?' fig':''}">${ops}</div>`+(reveal&&it.p?`<div class="pemb"><b>Pembahasan</b>${escExplanation(it.p)}</div>`:'')+notesHtml}


function generatedNumericRationale(it,value){
 const correct=String(it.o[it.a]),candidate=String(value),q=String(it.q||''),p=it.p||'';
 const number=s=>Number(String(s).replace(/\./g,'').replace(',','.'));
 const v=number(candidate);
 let m=q.match(/Perkalian setara: (\d+) × (\d+) = (\d+) × \.\.\./);
 if(m&&Number.isFinite(v)){
  const left=Number(m[1])*Number(m[2]),right=Number(m[3])*v;
  return 'Jika '+candidate+' dipilih, sisi kanan menjadi '+m[3]+' × '+candidate+' = '+right+', sedangkan sisi kiri '+m[1]+' × '+m[2]+' = '+left+'. Kedua sisi tidak sama. Nilai yang memenuhi adalah '+correct+'.';
 }
 m=q.match(/Pembagian setara: (\d+) : (\d+) = (\d+) : \.\.\./);
 if(m&&Number.isFinite(v)&&v!==0){
  const left=Number(m[1])/Number(m[2]),right=Number(m[3])/v;
  return 'Jika '+candidate+' dipilih, ruas kanan menjadi '+m[3]+' : '+candidate+' = '+right.toLocaleString('id-ID',{maximumFractionDigits:4})+', sedangkan rasio ruas kiri adalah '+m[1]+' : '+m[2]+' = '+left+'. Kedua rasio tidak sama. Nilai yang memenuhi adalah '+correct+'.';
 }
 if(q.startsWith('Bilangan berikutnya dari deret:')){
  return 'Pola yang dijelaskan pada soal adalah '+p+' Nilai '+candidate+' tidak cocok sebagai suku berikutnya; pola menghasilkan '+correct+'.';
 }
 if(q.startsWith('Matriks deret / pola bilangan tabel.')){
  return 'Kolom atau baris harus mengikuti aturan yang dijelaskan: '+p+' Jika '+candidate+' ditempatkan pada sel kosong, aturan tersebut tidak terpenuhi. Hasil yang sesuai adalah '+correct+'.';
 }
 if(q.includes('% dari')||q.includes(' / ')||q.includes('/')){
  return 'Nilai '+candidate+' bukan hasil akhir setelah operasi dan penyederhanaan dilakukan. Perhitungannya: '+p+' Hasil yang sesuai adalah '+correct+'.';
 }
 return 'Nilai '+candidate+' tidak sesuai dengan aturan hitung pada soal. '+p+' Hasil yang memenuhi adalah '+correct+'.';
}

function practiceFeedback(it,sel){
 const tkp=!!it.tkp,score=tkp?Number(it.w[sel]):(sel===it.a?5:0),passed=tkp?score===5:sel===it.a;
 const order=it.optionIndexes||it.o.map((_,i)=>i);
 const storedNotes=it.option_explanations||(it.raw?(tkp?it.raw.score_rationales:it.raw.option_explanations):null);
 const generatedNotes=it.gen&&!storedNotes&&!tkp&&!String(it.o[0]||'').startsWith('<svg')?Object.fromEntries(it.o.map((value,i)=>[L[i],i===it.a?'Benar. Opsi ini sesuai dengan hasil perhitungan atau pola yang dijelaskan.':generatedNumericRationale(it,value)])):null;
 const notes=storedNotes||generatedNotes;
 const hasDetailedNotes=!!(notes&&Object.keys(notes).length);
 const scales={
  5:'Respons paling efektif: proaktif, menyelesaikan kebutuhan utama, dan tetap sesuai prinsip serta prosedur.',
  4:'Respons cukup kuat, tetapi belum selengkap atau seefektif pilihan dengan skor tertinggi.',
  3:'Respons menunjukkan upaya awal, tetapi masih menyisakan kekurangan pada solusi atau tindak lanjut.',
  2:'Respons kurang efektif karena belum menangani kebutuhan utama atau mengabaikan aspek penting.',
  1:'Respons paling lemah karena tidak menyelesaikan masalah atau berisiko bertentangan dengan prinsip kerja.'
 };
 const main=it.p||'Perhatikan kembali inti pertanyaan dan alasan pemilihan jawaban.';
 const selectedDetail=notes&&notes[L[order[sel]]];
 const genericTkp=tkp&&!hasDetailedNotes;
 const selectedNote=selectedDetail|| (tkp?'Gambaran umum skor '+score+': '+scales[score]+' Alasan khusus untuk pilihan ini belum tersedia.':(sel===it.a?'Pilihan ini merupakan kunci jawaban. ':'Pilihan ini belum tepat. Kunci jawaban: '+String(it.o[it.a])+'. ')+main);
 const options=(hasDetailedNotes||tkp)?it.o.map((option,i)=>{
  const original=order[i],detail=notes&&notes[L[original]];
  const why=detail||(tkp?'Gambaran umum skor '+it.w[i]+': '+scales[Number(it.w[i])]:'');
  const isBest=tkp?Number(it.w[i])===5:i===it.a;
  const value=String(option).startsWith('<svg')?String(option):esc(option);
  const scoreLabel=tkp?'Skor '+it.w[i]+'/5':(isBest?'Kunci jawaban':'Bukan kunci');
  return '<article class="pf-option"><b>'+L[i]+'. '+value+(isBest?'<span class="pf-tag">'+(tkp?'Skor tertinggi':'Kunci')+'</span>':'')+'</b><small>'+scoreLabel+'</small><p>'+escExplanation(why)+'</p></article>';
 }).join(''):'';
 const optionPanel=hasDetailedNotes?'<details class="pf-options" open><summary>Analisis setiap pilihan</summary><div>'+options+'</div></details>':tkp?'<details class="pf-options" open><summary>Skor tiap pilihan</summary><p class="sm mut">Skor editorial, bukan kunci resmi BKN. Alasan khusus per pilihan untuk soal ini belum tersedia; keterangan di bawah adalah gambaran umum tiap tingkat skor.</p><div>'+options+'</div></details>':'';
 const answerText=tkp?'Pilihanmu memperoleh skor '+score+' dari 5.':(passed?'Jawabanmu tepat.':'Jawabanmu belum tepat. Kunci jawaban: '+String(it.o[it.a])+'.');
 return '<section class="practice-feedback"><div class="pf-result '+(tkp?'':(passed?'ok':'no'))+'">'+(tkp?'':(passed?ico('check'):ico('x')))+(tkp?'Skor '+score+' dari 5':(passed?'Benar':'Belum tepat'))+'</div>'
  +'<p class="pf-answer">'+esc(answerText)+'</p>'
  +'<div class="pf-selected"><b>Alasan untuk jawabanmu</b><p>'+escExplanation(selectedNote)+'</p></div>'
  +'<div class="pf-main"><b>Pembahasan konsep</b><p>'+escExplanation(main)+'</p></div>'+optionPanel+'</section>';
}

/* ---------- statistik dan sinkronisasi progres akun ---------- */
const DEVICE_KEY='skd26.deviceId';
function createDeviceId(){
 let id=LS.get(DEVICE_KEY,'');
 if(typeof id==='string'&&/^[A-Za-z0-9_-]{8,64}$/.test(id))return id;
 id='d-'+(globalThis.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12));
 LS.set(DEVICE_KEY,id);return id;
}
const DEVICE_ID=createDeviceId();
function createTabDeviceId(){
 const key='skd26.tabDeviceId';
 try{
  const existing=sessionStorage.getItem(key);
  if(typeof existing==='string'&&/^[A-Za-z0-9_-]{8,64}$/.test(existing))return existing;
 }catch(e){}
 const id='tab-'+(globalThis.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12));
 try{sessionStorage.setItem(key,id)}catch(e){}
 return id;
}
const TAB_DEVICE_ID=createTabDeviceId();
const HAS_WEB_LOCKS=typeof navigator!=='undefined'&&navigator.locks&&typeof navigator.locks.request==='function';
function isPlainObject(value){return value!==null&&typeof value==='object'&&!Array.isArray(value)}
function stableProgressHash(value){
 let hash=2166136261;
 for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619)}
 return (hash>>>0).toString(36);
}
function progressId(prefix){return prefix+'-'+(globalThis.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12))}
function normalizeHistory(items,type,limit){
 if(!Array.isArray(items))return [];
 return items.filter(isPlainObject).slice(0,limit).map((item,index)=>{
  const createdAt=typeof item.createdAt==='string'&&Number.isFinite(Date.parse(item.createdAt))
   ?item.createdAt:new Date(Date.now()-index*1000).toISOString();
  const validId=typeof item.id==='string'&&/^[A-Za-z0-9._:-]{1,96}$/.test(item.id);
  const id=validId?item.id:DEVICE_ID+'-legacy-'+type+'-'+stableProgressHash(JSON.stringify(item)+'|'+index);
  return {...item,id,createdAt};
 });
}
function cleanDeviceStats(value){
 if(!isPlainObject(value))return {};
 const out={};
 for(const [device,topics] of Object.entries(value).slice(-16)){
  if(!/^[A-Za-z0-9_-]{8,64}$/.test(device)||!isPlainObject(topics))continue;
  const clean={};
  for(const [key,counter] of Object.entries(topics)){
   if(!T[key]||!isPlainObject(counter))continue;
   if(!Number.isSafeInteger(counter.n)||counter.n<0||counter.n>100000000||counter.n%5!==0||
      !Number.isSafeInteger(counter.c)||counter.c<0||counter.c>counter.n)continue;
   clean[key]={n:counter.n,c:counter.c};
  }
  if(Object.keys(clean).length)out[device]=clean;
 }
 return out;
}
function aggregateDeviceStats(value){
 const total={};
 for(const topics of Object.values(value)){
  for(const [key,counter] of Object.entries(topics)){
   const current=total[key]||{n:0,c:0};
   current.n+=counter.n;current.c+=counter.c;total[key]=current;
  }
 }
 return total;
}
let ST=LS.get('skd26.practiceStats',{});
if(!isPlainObject(ST))ST={};
let ST_BY_DEVICE=cleanDeviceStats(LS.get('skd26.practiceStatsByDevice',{}));
if(!Object.keys(ST_BY_DEVICE).length&&Object.keys(ST).length){
 const legacy={};
 for(const [key,value] of Object.entries(ST)){
  if(T[key]&&isPlainObject(value)&&Number.isSafeInteger(value.n)&&value.n>=0&&value.n%5===0&&
     Number.isSafeInteger(value.c)&&value.c>=0&&value.c<=value.n)legacy[key]={n:value.n,c:value.c};
 }
 if(Object.keys(legacy).length)ST_BY_DEVICE[DEVICE_ID]=legacy;
}
ST=aggregateDeviceStats(ST_BY_DEVICE);
LS.set('skd26.practiceStatsByDevice',ST_BY_DEVICE);
LS.set('skd26.practiceStats',ST);
function clearLocalLearningProgress(){
 ST={};ST_BY_DEVICE={};
 LS.set('skd26.practiceStats',{});
 LS.set('skd26.practiceStatsByDevice',{});
 LS.set('skd26.practiceHist',[]);
 LS.set('skd26.hist',[]);
}
function setProgressSyncStatus(message,failed){
 const el=$('#progress-sync-status');
 if(el){el.textContent=message;el.classList.toggle('fail',!!failed)}
}
let progressSyncEnabled=false,progressSyncBusy=false,progressSyncAgain=false,progressSyncTimer=null;
function normalizeLocalProgress(){
 ST_BY_DEVICE=cleanDeviceStats(ST_BY_DEVICE);
 const practiceHistory=normalizeHistory(LS.get('skd26.practiceHist',[]),'practice',30);
 const tryoutHistory=normalizeHistory(LS.get('skd26.hist',[]),'tryout',10);
 LS.set('skd26.practiceHist',practiceHistory);
 LS.set('skd26.hist',tryoutHistory);
 ST=aggregateDeviceStats(ST_BY_DEVICE);
 LS.set('skd26.practiceStatsByDevice',ST_BY_DEVICE);
 LS.set('skd26.practiceStats',ST);
 return {version:1,stats:ST_BY_DEVICE,practiceHistory,tryoutHistory};
}
function mergeProgress(left,right){
 const stats={};
 for(const source of [left&&left.stats,right&&right.stats]){
  for(const [device,topics] of Object.entries(cleanDeviceStats(source||{}))){
   if(!stats[device])stats[device]={};
   for(const [key,counter] of Object.entries(topics)){
    const previous=stats[device][key]||{n:0,c:0};
    stats[device][key]={n:Math.max(previous.n,counter.n),c:Math.max(previous.c,counter.c)};
   }
  }
 }
 const mergeHistory=(a,b,limit)=>{
  const map=new Map();
  for(const item of [...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])])if(item&&item.id)map.set(item.id,item);
  return [...map.values()].sort((x,y)=>Date.parse(y.createdAt)-Date.parse(x.createdAt)).slice(0,limit);
 };
 return {
  version:1,
  stats:cleanDeviceStats(stats),
  practiceHistory:mergeHistory(left&&left.practiceHistory,right&&right.practiceHistory,30),
  tryoutHistory:mergeHistory(left&&left.tryoutHistory,right&&right.tryoutHistory,10)
 };
}
function applyProgressSnapshot(progress){
 const latestLocal=LS.get('skd26.practiceStatsByDevice',{});
 ST_BY_DEVICE=mergeProgress({stats:latestLocal},progress).stats;
 ST=aggregateDeviceStats(ST_BY_DEVICE);
 LS.set('skd26.practiceStatsByDevice',ST_BY_DEVICE);
 LS.set('skd26.practiceStats',ST);
 LS.set('skd26.practiceHist',progress.practiceHistory||[]);
 LS.set('skd26.hist',progress.tryoutHistory||[]);
}
async function syncProgressNow(){
 if(!progressSyncEnabled)return;
 if(progressSyncBusy){progressSyncAgain=true;return}
 progressSyncBusy=true;
 let synced=false;
 setProgressSyncStatus('Menyinkronkan progres dengan akun…',false);
 try{
  for(let attempt=0;attempt<3;attempt++){
   const getResponse=await fetch('/api/progress',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout?.(10000)});
   const remote=await getResponse.json().catch(()=>({}));
   if(getResponse.status===401){
    progressSyncEnabled=false;
    setProgressSyncStatus('Masuk kembali untuk menyinkronkan progres. Data lokal tetap aman.',true);
    return;
   }
   if(!getResponse.ok||!remote.ok||typeof remote.userId!=='string')throw new Error('Progress read failed');
   if(remote.userId!==accessState.userId){
    progressSyncEnabled=false;
    setProgressSyncStatus('Akun berubah. Muat ulang sebelum melanjutkan.',true);
    return;
   }
   const owner=LS.get('skd26.progressOwnerId',null);
   if(owner&&owner!==remote.userId)clearLocalLearningProgress();
   LS.set('skd26.progressOwnerId',remote.userId);
   const local=normalizeLocalProgress();
   const server=remote.progress||{version:1,stats:{},practiceHistory:[],tryoutHistory:[]};
   const merged=mergeProgress(server,local);
   applyProgressSnapshot(merged);
   if(daily && daily.uid===remote.userId)merged.daily=daily.reconcile(server.daily);
   const requestBody=buildProgressRequestBody(remote.userId,remote.revision,merged);
   const requestProgress=JSON.parse(requestBody).progress;
   if(JSON.stringify(requestProgress)!==JSON.stringify(server)){
    const putResponse=await fetch('/api/progress',{
     method:'PUT',credentials:'same-origin',signal:AbortSignal.timeout?.(15000),
     headers:{'Content-Type':'application/json'},
     body:requestBody
    });
    const saved=await putResponse.json().catch(()=>({}));
    if(putResponse.status===409)continue;
    if(!putResponse.ok||!saved.ok)throw new Error('Progress save failed');
    const when=saved.updatedAt?new Date(saved.updatedAt).toLocaleString('id-ID'):'baru saja';
    setProgressSyncStatus('Tersinkron ke akun · '+when,false);
   }else{
    const when=remote.updatedAt?new Date(remote.updatedAt).toLocaleString('id-ID'):'belum ada perubahan';
    setProgressSyncStatus('Progres akun sudah terbaru · '+when,false);
   }
   synced=true;
   if(!location.hash||location.hash==='#beranda')home();else if(location.hash==='#riwayat')historyDashboard();
   return;
  }
  throw new Error('Progress changed on another device');
 }catch(error){
  setProgressSyncStatus('Sinkronisasi belum berhasil. Progres lokal tetap tersimpan dan akan dicoba lagi saat online.',true);
 }finally{
  progressSyncBusy=false;
  daily?.settled(synced,progressSyncEnabled);
  if(progressSyncAgain){progressSyncAgain=false;scheduleProgressSync(300)}
 }
}
const MAX_PROGRESS_REQUEST_BYTES=15*1024;
function buildProgressRequestBody(expectedUserId,expectedRevision,progress){
 const candidate={
  version:1,
  stats:cleanDeviceStats(progress.stats||{}),
  practiceHistory:Array.isArray(progress.practiceHistory)?progress.practiceHistory.slice():[],
  tryoutHistory:Array.isArray(progress.tryoutHistory)?progress.tryoutHistory.slice():[]
 };
 const makeBody=()=>JSON.stringify({expectedUserId,expectedRevision,progress:candidate});
 let body=makeBody();
 while(new TextEncoder().encode(body).byteLength>MAX_PROGRESS_REQUEST_BYTES){
  const oldestPractice=candidate.practiceHistory[candidate.practiceHistory.length-1];
  const oldestTryout=candidate.tryoutHistory[candidate.tryoutHistory.length-1];
  if(!oldestPractice&&!oldestTryout)break;
  if(!oldestTryout||(oldestPractice&&Date.parse(oldestPractice.createdAt)<=Date.parse(oldestTryout.createdAt))){
   candidate.practiceHistory.pop();
  }else{
   candidate.tryoutHistory.pop();
  }
  body=makeBody();
 }
 // Bank references have their own capacity; never trim histories to fit them.
 if(progress.daily){candidate.daily=progress.daily;body=makeBody()}
 return body;
}
function scheduleProgressSync(delay){
 if(!progressSyncEnabled)return;
 clearTimeout(progressSyncTimer);
 progressSyncTimer=setTimeout(()=>syncProgressNow(),Number.isFinite(delay)?delay:1200);
}
addEventListener('online',()=>scheduleProgressSync(300));
// Refresh account progress when a user returns to this device or restores a tab.
// This lets another device's latest saved work appear without requiring logout/login.
addEventListener('focus',()=>scheduleProgressSync(350));
addEventListener('pageshow',()=>scheduleProgressSync(350));
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible')scheduleProgressSync(350);
});
// Keep an active session reasonably fresh when the same account is learning elsewhere.
setInterval(()=>{
 if(document.visibilityState==='visible')scheduleProgressSync(0);
},60000);
async function rec(k,score,max){
 const increment=deviceId=>{
  ST_BY_DEVICE=cleanDeviceStats(LS.get('skd26.practiceStatsByDevice',{}));
  const device=ST_BY_DEVICE[deviceId]||(ST_BY_DEVICE[deviceId]={});
  const counter=device[k]||(device[k]={n:0,c:0});
  counter.n+=max;counter.c+=score;
  ST=aggregateDeviceStats(ST_BY_DEVICE);
  LS.set('skd26.practiceStatsByDevice',ST_BY_DEVICE);
  LS.set('skd26.practiceStats',ST);
 };
 if(HAS_WEB_LOCKS){
  try{
   await navigator.locks.request('skd26-progress-'+DEVICE_ID,()=>increment(DEVICE_ID));
  }catch(error){
   increment(TAB_DEVICE_ID);
  }
 }else{
  increment(TAB_DEVICE_ID);
 }
 scheduleProgressSync();
}

/* ---------- beranda ---------- */
const PG=[['TWK',65,150],['TIU',80,175],['TKP',166,225]];
const NEW='<span class="new">baru 2026</span>';
const ico=(n,c='')=>`<svg class="ico ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const acc=k=>{const s=ST[k];return s&&s.n?s.c/s.n:null};
const goalKeyFor=userId=>'skd26.goal.'+(userId||'guest');
function hasLearningProgress(){
 const hist=LS.get('skd26.hist',[]),practice=LS.get('skd26.practiceHist',[]),stats=LS.get('skd26.practiceStats',{});
 const daily=LS.get('skd26.daily.v1.'+(accessState.userId||'guest'),null);
 return hist.length>0||practice.length>0||Object.values(stats).some(s=>Number(s?.n)>0)||Boolean(daily&&((daily.plan&&Array.isArray(daily.plan.scores)&&daily.plan.scores.length)||(Array.isArray(daily.days)&&daily.days.length)||Object.keys(daily.bank||{}).length));
}
function arrangeHome(){
 const view=$('#v-beranda'),hero=view?.querySelector('.hero'),daily=$('#daily-home');
 if(!view||!hero||!daily)return false;
 const returning=hasLearningProgress();
 view.classList.toggle('returning',returning);
 view.classList.toggle('beginner',!returning);
 const planBody=$('#beginnerPlanBody'),planDetails=$('#beginnerPlan'),homeMain=view.querySelector('.home-main');
 if(returning){
  if(planDetails)planDetails.hidden=true;
  if(homeMain&&daily.parentElement!==homeMain)hero.before(daily);
 } else {
  if(planDetails)planDetails.hidden=false;
  if(planBody&&daily.parentElement!==planBody)planBody.append(daily);
 }
 const dateText=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'});
 const kicker=$('#homeKicker'),title=$('#homeTitle'),lead=$('#homeLead');
 if(kicker)kicker.textContent=dateText+' · CPNS 2026';
 if(title)title.textContent=returning?'Lanjutkan langkah kecil hari ini.':'Persiapan SKD yang tenang dan terarah.';
 if(lead)lead.textContent=returning?'Misi, agenda, dan targetmu sudah disiapkan. Mulai dari yang paling dekat, lalu jaga ritme.':'Mulai latihan per topik atau coba tryout untuk melihat posisimu. Tidak perlu sempurna untuk memulai.';
 return returning;
}
function homeGoalFor(){
 const saved=Number(LS.get(goalKeyFor(accessState.userId),null));
 return Number.isInteger(saved)&&saved>=1&&saved<=550?saved:(daily?.snapshot?.().goal||425);
}
function renderHomeSide(){
 const host=$('#homeSnapshot');if(!host)return;
 if(accessState.checking||accessState.error){host.innerHTML='';return}
 const snap=daily?.snapshot?.();
 const hist=LS.get('skd26.hist',[]),last=hist[0];
 const total=last?last.TWK+last.TIU+last.TKP:null;
 const goal=homeGoalFor();
 const streak=snap?.streak??0,best=snap?.best??0;
 const week=snap?.week||[];
 const weekHtml=week.map(d=>'<span class="'+(d.done?'on':'')+'" title="'+(d.done?'Selesai':'Belum selesai')+'">'+esc(d.label)+'</span>').join('');
 const pct=total!=null?Math.min(100,total/550*100):0;
 const targetPct=Math.max(0,Math.min(100,goal/550*100));
 const lastSub=last?'<div class="side-substats"><div><span>TWK</span><b>'+last.TWK+'/150</b></div><div><span>TIU</span><b>'+last.TIU+'/175</b></div><div><span>TKP</span><b>'+last.TKP+'/225</b></div></div>':'';
 host.innerHTML='<section class="side-card"><div class="side-head"><span class="side-eyebrow">Learning streak</span><span class="side-meta">Rekor '+best+' hari</span></div><div class="side-big">'+streak+'<span>hari</span></div>'+(weekHtml?'<div class="side-week" aria-label="Tujuh hari terakhir">'+weekHtml+'</div>':'')+'<p class="side-note">'+(streak?'Satu sesi kecil hari ini menjaga ritme.':'Selesaikan Daily Mission untuk memulai streak.')+'</p></section>'
 +'<section class="side-card"><div class="side-head"><span class="side-eyebrow">Skor terakhir</span><span class="side-meta">'+(last?esc(last.d):'Belum ada tryout')+'</span></div>'
 +(last?'<div class="side-big">'+total+'<span>/ 550</span></div><div class="side-meter" aria-label="Skor '+total+' dari 550, target '+goal+'"><i style="width:'+pct+'%"></i><s style="left:'+targetPct+'%"></s></div><div class="side-head" style="margin-top:8px"><span class="side-meta">Target '+goal+'</span><span class="side-meta">'+(total>=goal?'Tercapai':'Kurang '+(goal-total)+' poin')+'</span></div>'+lastSub+'<a class="side-link" href="#riwayat">Lihat progres →</a>':'<p class="side-empty">Tryout pertamamu akan mengisi grafik skor dan target di sini.</p><a class="side-link" href="#tryout">Coba tryout →</a>')
 +'</section><section class="side-card"><div class="side-head"><span class="side-eyebrow">Bank Kesalahan</span><span class="side-meta">'+(snap?.due??0)+' jatuh tempo</span></div><div class="side-big">'+(snap?.bank??0)+'<span>soal</span></div><p class="side-note">Soal yang salah atau skor rendah diulang bertahap sampai tuntas.</p><div class="row"><button class="pill" type="button" data-side-go="kesalahan">Tinjau Bank Kesalahan</button></div></section>'
 +(snap?.focusName?'<section class="side-card side-focus"><div class="side-head"><span class="side-eyebrow">Prioritas Daon</span><span class="side-meta">'+esc(T[snap.focus]?.s||'')+'</span></div><div class="focus-topic">'+esc(snap.focusName)+'</div><p>'+esc(snap.reason||'Pilih topik ini untuk menjaga ritme belajar.')+'</p><button class="pill ghost" type="button" data-side-topic="'+snap.focus+'">Latih '+esc(snap.focusName)+'</button></section>':'');
}
function home(){if(accessState.checking||accessState.error){setProgressSyncStatus('Memeriksa akun…',false);$('#reco').innerHTML='';$('#pgmeters').innerHTML=PG.map(([s,p,m])=>'<div class="pgrow"><div class="top"><span>'+s+' <span class="mut">· ambang umum '+p+'</span></span><span>maks '+m+'</span></div><div class="bar"><i style="width:0%"></i><s style="left:'+p/m*100+'%"></s></div></div>').join('');$('#board').innerHTML=Array.from({length:110},(_,i)=>'<span class="'+(i<30?'t':i<65?'i':'k')+'">'+(i+1)+'</span>').join('');$('#legend').innerHTML='<span><i style="background:light-dark(#f7dde1,#3d2226)"></i>TWK 1–30</span><span><i style="background:light-dark(#f6e7cc,#3a3020)"></i>TIU 31–65</span><span><i style="background:light-dark(#dfe5ec,#232a33)"></i>TKP 66–110</span>';$('#prog').innerHTML='<p class="sec">Memeriksa progres akun…</p>';$('#practice-hist').innerHTML='<p class="sec">Memeriksa riwayat latihan…</p>';$('#hist').innerHTML='<p class="sec">Memeriksa riwayat tryout…</p>';return}$('#cd').textContent='Jan–Mar';
 arrangeHome();renderHomeSide();
 const hist=LS.get('skd26.hist',[]),last=hist[0];
 $('#pgmeters').innerHTML=PG.map(([s,p,m])=>{const v=last?last[s]:0;return `<div class="pgrow"><div class="top"><span>${s} <span class="mut">· ambang ${p}</span></span><span>${last?v+' / '+m:'maks '+m}</span></div><div class="bar"><i style="width:${v/m*100}%"></i><s style="left:${p/m*100}%"></s></div></div>`}).join('');
 const r=last&&last.r;
 $('#board').innerHTML=Array.from({length:110},(_,i)=>{let c=i<30?'t':i<65?'i':'k';if(r){const x=r[i];c=x=='k'?'e':/\d/.test(x)?'k'+x:x}return `<span class="${c}">${i+1}</span>`}).join('');
 $('#legend').innerHTML=r?'<span><i style="background:light-dark(#cfe9d7,#1f3a29)"></i>Benar / TKP skor 5</span><span><i style="background:light-dark(#f6d0d0,#45201f)"></i>Salah / skor rendah</span><span><i style="border:1px dashed var(--line2)"></i>Kosong</span><span class="mut">Tryout terakhir</span>'
  :'<span><i style="background:light-dark(#f7dde1,#3d2226)"></i>TWK 1–30</span><span><i style="background:light-dark(#f6e7cc,#3a3020)"></i>TIU 31–65</span><span><i style="background:light-dark(#dfe5ec,#232a33)"></i>TKP 66–110</span>';
 const rec=Object.values(T).map(t=>({t,a:acc(t.k)})).sort((x,y)=>(x.a??-1)-(y.a??-1)||(y.t.b||0)-(x.t.b||0)).slice(0,4);
 $('#reco').innerHTML=rec.map(({t,a})=>`<button class="rrow" data-go="${t.k}"><span class="t">${t.n} ${t.b?NEW:''}<small>${t.s}${t.g?' · '+t.g:''} · ${a==null?'belum dicoba':'akurasi '+Math.round(a*100)+'%'}</small></span>${ico('arrow')}</button>`).join('');
 $('#prog').innerHTML=Object.keys(TOP).map(s=>`<div><h3>${s}</h3>${TOP[s].map(t=>{const a=acc(t.k),pc=a==null?0:Math.round(a*100);return `<div class="prow"><span>${t.n} ${t.b?NEW:''}</span><div class="bar"><i style="width:${pc}%"></i></div><span class="pc">${a==null?'–':pc+'%'}</span></div>`}).join('')}</div>`).join('');
 const practiceHist=LS.get('skd26.practiceHist',[]);
 $('#practice-hist').innerHTML=practiceHist.length?`<div style="overflow-x:auto"><table><tr><th>Tanggal</th><th>Topik</th><th class="n">Hasil</th><th class="n">Capaian</th></tr>${practiceHist.slice(0,8).map(h=>`<tr><td>${esc(h.d)}</td><td>${esc(h.subtest+' · '+h.title)}</td><td class="n">${h.tkp?h.bestScores+' skor 5':h.correct+' benar / '+h.total}</td><td class="n">${h.pct}%</td></tr>`).join('')}</table></div>`:'<p class="sec">Belum ada sesi latihan. Pilih topik dan mulai latihan untuk membangun progres di sini.</p>';
 $('#hist').innerHTML=hist.length?`<div style="overflow-x:auto"><table><tr><th>Tanggal</th><th class="n">TWK</th><th class="n">TIU</th><th class="n">TKP</th><th class="n">Total</th><th>Status</th></tr>${hist.map(h=>`<tr><td>${esc(h.d)}</td><td class="n">${h.TWK}</td><td class="n">${h.TIU}</td><td class="n">${h.TKP}</td><td class="n">${h.TWK+h.TIU+h.TKP}</td><td class="${h.ok?'pass':'fail'}">${h.ok?'Memenuhi ambang umum':'Belum memenuhi ambang umum'}</td></tr>`).join('')}</table></div>`:'<p class="sec">Belum ada tryout. Hasil tryout pertamamu akan tercatat di sini dan ditampilkan per nomor di papan soal.</p>'}
$('#reco').onclick=e=>{const b=e.target.closest('[data-go]');if(b){lk=b.dataset.go;LSess=null;location.hash='latihan'}};
$('#homeSnapshot')?.addEventListener('click',e=>{
 const go=e.target.closest('[data-side-go]');
 if(go){location.hash=go.dataset.sideGo;return}
 const topic=e.target.closest('[data-side-topic]');
 if(topic)practiceTopic(topic.dataset.sideTopic);
});

/* ---------- materi ---------- */
let mSel='TWK';
function materi(){$('#mchips').innerHTML=Object.keys(TOP).map(s=>`<button role="tab" aria-selected="${s==mSel}" class="${s==mSel?'on':''}" data-s="${s}">${s}</button>`).join('');
 const g={};for(const t of TOP[mSel])(g[t.g||mSel]=g[t.g||mSel]||[]).push(t);const many=Object.keys(g).length>1;
 $('#mbody').innerHTML=Object.entries(g).map(([gn,ts])=>`<div class="grp">${many?`<h2>${gn}</h2>`:''}<div class="mgrid">${ts.map(t=>`<article class="mart"><h3>${t.n} ${t.b?NEW:''}</h3>${OLD[t.k]?`<div class="old">2024: <s>${OLD[t.k]}</s></div>`:''}<ul>${M[t.k].r.map(x=>'<li>'+x+'</li>').join('')}</ul><p class="tip">${M[t.k].t}</p><button data-go="${t.k}">Latih topik ini ${ico('arrow')}</button></article>`).join('')}</div></div>`).join('')}
$('#mchips').onclick=e=>{const b=e.target.closest('button');if(b){mSel=b.dataset.s;materi()}};
$('#mbody').onclick=e=>{const b=e.target.closest('[data-go]');if(b){lk=b.dataset.go;LSess=null;location.hash='latihan'}};

/* ---------- latihan ---------- */
let lk='kon',LSess=null;
function tlist(){let h='',o='';for(const s in TOP){h+=`<h4>${s}</h4>`;o+=`<optgroup label="${s}">`;for(const t of TOP[s]){const n=GEN[t.k]?'∞':pool(t.k).length;h+=`<button class="${t.k==lk?'on':''}" data-k="${t.k}" aria-current="${t.k==lk}"><span>${t.n}${t.b?' <span class="new" title="Materi baru 2026"></span>':''}</span><span class="c">${n}</span></button>`;o+=`<option value="${t.k}" ${t.k==lk?'selected':''}>${t.n}${t.b?' · baru 2026':''} · ${n}</option>`}o+='</optgroup>'}$('#tlist').innerHTML=h;$('#tlistSelect').innerHTML=o}

function savePracticeSession(S,key){
 if(S.saved)return;
 const topic=T[key],isTkp=!!(S.items[0]&&S.items[0].tkp),now=new Date();
 const history=LS.get('skd26.practiceHist',[]);
 history.unshift({id:progressId('p'),createdAt:now.toISOString(),d:now.toLocaleDateString('id-ID')+' '+now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),k:key,subtest:topic.s,title:topic.n,total:S.items.length,score:S.score,max:S.max,pct:S.max?Math.round(S.score/S.max*100):0,correct:S.correct,incorrect:S.incorrect,bestScores:S.bestScores,tkp:isTkp});
 LS.set('skd26.practiceHist',history.slice(0,30));S.saved=true;scheduleProgressSync();
}
function latihan(anim){tlist();const t=T[lk];
 if(!LSess){const n=GEN[lk]?10:Math.min(10,pool(lk).length);$('#lbody').innerHTML='<div class="qcard intro enter"><div class="qhead"><span>'+t.s+(t.g?' · '+t.g:'')+'</span>'+(t.b?NEW:'')+'</div><h2>'+t.n+'</h2><ul>'+M[lk].r.slice(0,3).map(x=>'<li>'+x+'</li>').join('')+'</ul><p class="tip">'+M[lk].t+'</p><p class="sm mut">Setelah menjawab, pembahasan langsung muncul. Progres sesi ini tersimpan terpisah dari tryout. Soal dan pembahasan disusun mandiri oleh pengelola, bukan soal resmi BKN/PANRB; isi bank editorial masih ditinjau bertahap.</p><div class="row"><button class="pri" id="lstart">Mulai '+n+' soal</button><span class="sm mut">'+(GEN[lk]?'Soal dibuat otomatis, berbeda setiap sesi':'Urutan soal dan pilihan diacak')+'</span></div></div>';
  $('#lstart').onclick=()=>{LSess={items:draw(lk,n),i:0,sel:null,score:0,max:0,correct:0,incorrect:0,bestScores:0,saved:false};latihan(1)};return}
 const S=LSess;
 if(S.i>=S.items.length){
  savePracticeSession(S,lk);
  const pc=Math.round(S.score/S.max*100),isTkp=!!(S.items[0]&&S.items[0].tkp);
  const detail=isTkp?S.bestScores+' dari '+S.items.length+' pilihan mendapat skor 5':S.correct+' benar · '+S.incorrect+' belum tepat';
  $('#lbody').innerHTML='<div class="qcard enter"><div class="qhead"><span>'+t.n+'</span><span>Selesai · tersimpan</span></div><div class="big">'+pc+'%</div><p class="sec" style="margin-top:8px">Skor '+S.score+' dari '+S.max+' poin. '+detail+'. '+(pc>=70?'Pertahankan hasilnya, lalu coba topik lain atau tryout penuh.':'Baca ringkasan materi dan ulangi topik ini untuk memperkuat pemahaman.')+'</p><div class="row"><button class="pri" id="lagain">Ulangi topik</button><button id="lmat">Baca materi</button><a href="#beranda">Rencana belajar</a><a href="#kesalahan">Bank Kesalahan</a></div></div>';
  $('#lagain').onclick=()=>{LSess=null;latihan(1)};$('#lmat').onclick=()=>{mSel=t.s;location.hash='materi'};return
 }
 const it=S.items[S.i],rv=S.sel!==null;
 $('#lbody').innerHTML='<div class="qcard'+(anim?' enter':'')+'"><div class="qhead"><span>'+t.s+' · '+t.n+'</span><span>'+(S.i+1)+' / '+S.items.length+'</span></div>'+qHTML(it,S.sel,false)+(rv?practiceFeedback(it,S.sel):'')+(rv?'<div class="row"><button class="pri" id="lnext">'+(S.i+1<S.items.length?'Soal berikutnya':'Lihat hasil')+'</button></div>':'')+'</div>';
 if(rv){$('#lnext').focus({preventScroll:true});$('#lnext').onclick=()=>{S.i++;S.sel=null;latihan(1);$('#lbody').scrollIntoView({block:'nearest'})}}
}
$('#tlist').onclick=e=>{const b=e.target.closest('button');if(b){lk=b.dataset.k;LSess=null;latihan(1)}};
$('#tlistSelect').onchange=e=>{lk=e.target.value;LSess=null;latihan(1);$('#lbody').scrollIntoView({block:'start'})};
$('#lbody').addEventListener('click',async e=>{const b=e.target.closest('.opt');if(!b||!LSess||LSess.sel!==null)return;const S=LSess,it=S.items[S.i],i=+b.dataset.i;S.sel=i;
 const sc=it.tkp?it.w[i]:(i===it.a?5:0);S.score+=sc;S.max+=5;
 if(it.tkp){if(sc===5)S.bestScores++}else if(i===it.a)S.correct++;else S.incorrect++;
 daily?.capture([it],[i]);
 await rec(it.k,sc,5);latihan()});
/* ---------- tryout ---------- */
const COMP={TIU:{sil:4,ana:6,ind:3,hit:5,der:5,kec:2,cer:3,fan:2,fse:2,fma:3}};
let TO=null,tick=null;
function build(){const tw=shuf(TOP.TWK.flatMap(t=>pool(t.k))).slice(0,30).map(inst);
 const ti=[];for(const [k,n] of Object.entries(COMP.TIU))ti.push(...draw(k,n));
 const tp=shuf(TOP.TKP.flatMap(t=>pool(t.k))).slice(0,45).map(inst);
 return[...tw.map(x=>({...x,s:'TWK'})),...ti.map(x=>({...x,s:'TIU'})),...tp.map(x=>({...x,s:'TKP'}))]}
function buildPilot(){
 // Pilot forms are the ten canonical bank sets (TWK 30, TIU 35, TKP 45, all with stable IDs).
 // A participant always gets the same form, so each item collects enough responses for item analysis.
 const forms=new Map();
 for(const item of BANK){
  if(!item||typeof item.id!=='string')continue;
  const m=/^SKD26-SET(\d{2})-(TWK|TIU|TKP)-\d{3}$/.exec(item.id);if(!m)continue;
  const form=forms.get(m[1])||{TWK:[],TIU:[],TKP:[]};
  if(!form[m[2]].some(x=>x.id===item.id))form[m[2]].push(item);
  forms.set(m[1],form);
 }
 const complete=[...forms.keys()].sort().filter(key=>{const f=forms.get(key);return f.TWK.length===30&&f.TIU.length===35&&f.TKP.length===45});
 if(!complete.length)return null;
 const key=complete[window.SKD_PILOT_CAPTURE.assignForm(complete.length)],form=forms.get(key);
 const take=(items,s)=>shuf(items).map(item=>({...inst(item),s}));
 const items=[...take(form.TWK,'TWK'),...take(form.TIU,'TIU'),...take(form.TKP,'TKP')];
 items.form='SET'+key;
 return items;
}
function tryout(anim){syncExamMode();const B=$('#tbody');
 if(!TO){B.innerHTML=`<div class="head"><div><h1>Tryout SKD 2026</h1><p class="lead">Simulasi beta berisi 110 soal. Tryout biasa memakai soal acak. Timer dimulai saat kamu memilih mode dan sesi berakhir otomatis saat waktu habis.</p></div></div>
  <div class="qcard start"><dl><dt>Soal</dt><dd>110: TWK 30, TIU 35, TKP 45</dd><dt>Waktu</dt><dd>100 menit</dd><dt>Penilaian</dt><dd>TWK dan TIU: benar 5, salah atau kosong 0. TKP: 1–5 sesuai pilihan</dd><dt>Ambang simulasi</dt><dd>Kebutuhan umum: TWK minimal 65, TIU minimal 80, dan TKP minimal 166. Ketiganya merupakan syarat terpisah.</dd><dt>Durasi khusus</dt><dd>130 menit bagi pelamar penyandang disabilitas sensorik netra pada kebutuhan khusus penyandang disabilitas. Simulasi situs memakai 100 menit sebagai pengaturan standar.</dd><dt>Skor beta</dt><dd>Skor TKP mengikuti rubrik editorial Belajar SKD. Hasil simulasi tidak memprediksi kelulusan.</dd></dl>
  <p class="sm mut"><strong>Pilot bersifat sukarela.</strong> Kamu mendapat satu dari 10 paket tetap berdasarkan ID acak di browser ini. Ekspor CSV dibuat di perangkatmu hanya jika kamu memilih mengunduhnya. Tidak meminta nama atau email dan tidak mengirim jawaban otomatis. Seperti tryout biasa, skor dan ringkasan hasil per soal tetap disinkronkan ke riwayat akun.</p>
  <div class="row"><button class="pri" id="tstart">Mulai tryout biasa</button><button id="tpilot">Mode pilot anonim</button></div>
  <div class="rank-start"><h2>Tryout peringkat</h2><p>Jawab 110 soal dalam 100 menit. Server menghitung ulang jawabanmu. Nama samaran dan skor terbaik tampil di leaderboard nasional dan kelompok formasi yang kamu simpan. Skor terbaik tryout biasa dan pilot yang lengkap juga tampil di peringkat komunitas, anonim kecuali kamu memilih menampilkan username di profil leaderboard.</p>
  <button id="trank">Mulai tryout peringkat</button> <a href="#leaderboard">Lihat leaderboard</a> · <a href="#formasi">Cari formasi</a><p role="status" id="rankNote"></p></div></div>`;
  if(window.SKDCompetition) $('#trank').onclick=async e=>{
   if(BANK.length!==1100){$('#rankNote').textContent='Tunggu bank soal selesai dimuat, lalu coba lagi.';return}
   const b=e.currentTarget;b.disabled=true;
   try{
    const ticket=await window.SKDCompetition.post({action:'start'});
    if(TO||!b.isConnected)return;
    const byId=new Map(BANK.map(q=>[q.id,q]));
    const items=ticket.ids.map((id,i)=>({...inst(byId.get(id)),s:i<30?'TWK':i<65?'TIU':'TKP'}));
    TO={items,ans:{},flag:{},i:0,end:ticket.end,done:false,pilot:false,rankId:ticket.id};
    startTick();tryout(1);gotoQuestion(0);
   }catch(err){b.disabled=false;$('#rankNote').textContent=err.message}
  };
  $('#tstart').onclick=()=>{TO={items:build(),ans:{},flag:{},i:0,end:Date.now()+100*60000,done:false,pilot:false};startTick();tryout(1);gotoQuestion(0)};
  $('#tpilot').onclick=()=>{const items=buildPilot();if(!items){alert('Paket pilot memerlukan bank soal v3 yang sudah termuat lengkap. Muat ulang halaman lalu coba lagi.');return}TO={items,ans:{},flag:{},i:0,end:Date.now()+100*60000,done:false,pilot:true,pilotForm:items.form,pilotSessionId:progressId('pilot')+'-'+items.form};startTick();tryout(1);gotoQuestion(0)};return}
 if(TO.done)return result();
 const it=TO.items[TO.i],sec=(a,b)=>TO.items.slice(a,b).map((_,j)=>{const i=a+j;return `<button data-n="${i}" class="${TO.flag[i]?'f':TO.ans[i]!=null?'a':''}${i==TO.i?' c':''}" aria-label="Soal ${i+1}">${i+1}</button>`}).join('');
 B.innerHTML=`<div class="tbar"><span class="timer" id="timer" role="timer"></span><span class="sm mut" id="tcount"></span><span style="margin-left:auto"></span><button class="pri" id="tfin">Selesai</button></div>
 <div class="tgrid"><div class="qcard${anim?' enter':''}" id="tqcard" tabindex="-1" aria-label="Soal ${TO.i+1}"><div class="qhead"><span>${it.s}${T[it.k]?' · '+T[it.k].n:''}</span><span>${TO.i+1} / 110</span></div><div id="tq">${qHTML(it,TO.ans[TO.i]??null,false)}</div>
 <div class="row"><button id="tprev" ${TO.i==0?'disabled':''}>Sebelumnya</button><button id="tflag" aria-pressed="${!!TO.flag[TO.i]}">${ico('flag')} ${TO.flag[TO.i]?'Hapus tanda ragu':'Ragu-ragu'}</button><button class="pri" id="tnext" ${TO.i==109?'disabled':''}>Berikutnya</button></div></div>
 <div class="panel"><h2 style="font-size:16px">Nomor soal</h2><p class="sub">TWK</p><div class="nums">${sec(0,30)}</div><p class="sub">TIU</p><div class="nums">${sec(30,65)}</div><p class="sub">TKP</p><div class="nums">${sec(65,110)}</div><div class="legend"><span><i style="background:var(--ink)"></i>Dijawab</span><span><i style="background:light-dark(#f6e7cc,#3a3020)"></i>Ragu</span><span><i style="border:1px solid var(--line2)"></i>Kosong</span></div></div></div>`;
 clock();
 $('#tprev').onclick=()=>gotoQuestion(TO.i-1);$('#tnext').onclick=()=>gotoQuestion(TO.i+1);
 $('#tflag').onclick=()=>{TO.flag[TO.i]=!TO.flag[TO.i];tryout()};
 $('#tfin').onclick=()=>{const k=110-Object.keys(TO.ans).length;ask('Akhiri tryout?',k?`Masih ada ${k} soal belum dijawab. Soal kosong bernilai 0.`:'Semua soal sudah dijawab.',finish)};
 B.querySelector('.panel').onclick=e=>{const b=e.target.closest('[data-n]');if(b)gotoQuestion(+b.dataset.n)};
 $('#tq').onclick=e=>{const b=e.target.closest('.opt');if(b){TO.ans[TO.i]=+b.dataset.i;tryout()}}}
function gotoQuestion(index){
 if(!TO)return;
 TO.i=index;tryout(1);
 const card=$('#tqcard');if(!card)return;
 if(window.matchMedia?.('(max-width:880px)').matches){
  const bar=document.querySelector('.tbar');
  const top=card.getBoundingClientRect().top+window.scrollY-(bar?bar.getBoundingClientRect().height:0)-12;
  window.scrollTo(0,Math.max(0,top));
 }
 card.focus({preventScroll:true});
}
function clock(){const el=$('#timer');if(!el||!TO)return;const ms=Math.max(0,TO.end-Date.now()),m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000);el.textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;el.classList.toggle('low',ms<5*60000);const c=$('#tcount');if(c)c.textContent=`${Object.keys(TO.ans).length} dari 110 terjawab`}
function startTick(){clearInterval(tick);tick=setInterval(()=>{if(!TO||TO.done)return clearInterval(tick);if(Date.now()>=TO.end)return finish();clock()},1000)}
function finish(){if(!TO||TO.done)return;TO.done=true;clearInterval(tick);const sc={TWK:0,TIU:0,TKP:0},r=[];
 TO.items.forEach((it,i)=>{const a=TO.ans[i];if(a==null){r.push('k');return}const v=it.tkp?it.w[a]:(a===it.a?5:0);sc[it.s]+=v;r.push(it.tkp?String(it.w[a]):v?'b':'s')});
 if(TO.rankId){
  const answers=TO.items.map((q,i)=>q.optionIndexes[TO.ans[i]]??null);
  TO.ranking=answers.includes(null)?Promise.resolve('Peringkat hanya untuk 110 jawaban lengkap.'):
    window.SKDCompetition.post({action:'submit',id:TO.rankId,answers})
    .then(data=>'Skor peringkat terverifikasi server · '+data.scores.reduce((a,b)=>a+b,0)+'/550',err=>'Peringkat belum tercatat. '+err.message);
 }
 if(typeof daily!=='undefined')daily?.capture(TO.items,TO.ans);
 TO.sc=sc;const ok=sc.TWK>=65&&sc.TIU>=80&&sc.TKP>=166,now=new Date();
 const h=LS.get('skd26.hist',[]);h.unshift({id:progressId('t'),createdAt:now.toISOString(),d:now.toLocaleDateString('id-ID')+' '+now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),...sc,ok,r:r.join('')});LS.set('skd26.hist',h.slice(0,10));scheduleProgressSync();
 if(location.hash!='#tryout')location.hash='tryout';else tryout()}
function scorePlan(scores,topics,goal){
 const total=scores.TWK+scores.TIU+scores.TKP;
 const gap=Math.max(0,goal-total);
 const rows=PG.map(([s,min,max])=>({
  s,room:max-scores[s],need:Math.max(0,min-scores[s]),gain:0,
  topic:topics.filter(x=>x.s===s&&x.score<x.max)
   .sort((a,b)=>(b.max-b.score)-(a.max-a.score)||a.pct-b.pct)[0]
 })).filter(r=>r.room>0).sort((a,b)=>b.need-a.need||b.room-a.room);
 // Cover all unmet thresholds first. Keep objective gains in whole questions.
 for(const r of rows)r.gain=r.need;
 let remaining=gap-rows.reduce((n,r)=>n+r.gain,0);
 for(const [i,r] of rows.entries()){
  if(remaining<=0)break;
  const other=rows.slice(i+1).reduce((n,x)=>n+x.room-x.gain,0);
  const step=r.s==='TKP'?1:5;
  const share=i===0&&other?Math.ceil(remaining*2/3):remaining;
  const add=Math.min(r.room-r.gain,Math.ceil(Math.max(share,remaining-other)/step)*step);
  r.gain+=add;
  remaining-=add;
 }
 const gains=rows.filter(r=>r.gain);
 return {total,gap,gains,below:rows.filter(r=>r.need),focus:gains.length?gains:rows.slice(0,1),
  projected:total+gains.reduce((n,r)=>n+r.gain,0)};
}
function recommendTopic(latest,goal){
 const plan=scorePlan(latest,[],goal);
 const sub=plan.below[0]?.s||plan.focus?.[0]?.s||'TIU';
 const snap=daily?.snapshot?.();
 if(snap?.focus&&T[snap.focus]){
  return {k:snap.focus,n:T[snap.focus].n,s:T[snap.focus].s,basis:'agenda Daon',note:'Sejalan dengan agenda adaptif Daon hari ini.'};
 }
 const list=TOP[sub]||[];
 const practiced=list.filter(t=>acc(t.k)!=null).sort((x,y)=>acc(x.k)-acc(y.k));
 if(practiced.length){
  const pick=practiced[0];
  return {k:pick.k,n:pick.n,s:sub,basis:'statistik latihan',note:'Berdasarkan capaian latihan tersimpan; rincian per sesi tryout ada di halaman hasil.'};
 }
 const pick=list.find(t=>t.b)||list[0]||T.der;
 return {k:pick.k,n:pick.n,s:sub,basis:'urutan topik',note:'Belum ada data latihan; topik dipilih dari prioritas subtes.'};
}
function resultSupport(){
 const slot=$('#result-support');
 const key='skd26.support.'+(accessState.userId||'guest');
 const day=86400000;
 if(LS.get(key,0)>Date.now()||!window.IntersectionObserver)return ()=>{};
 const card=document.createElement('aside');
 card.className='panel result-support';
 card.setAttribute('aria-label','Dukungan sukarela');
 card.innerHTML=`<img src="/assets/daon-cendol.webp" width="120" height="120" loading="lazy" alt="Daon memegang es cendol">
  <h3></h3><p class="sm sec">Kalau latihan ini membantu, kamu bisa traktir Daon es cendol lewat Trakteer. Dukunganmu ikut menjaga akses belajar tetap gratis.</p>
  <div class="row"><button type="button">Nanti aja</button></div>`;
 const link=$('#support-home').cloneNode(true);
 link.removeAttribute('id');link.classList?.remove('support-global');
 const later=card.querySelector('button');
 later.before(link);
 let dismissed=false;
 function snooze(days){LS.set(key,Date.now()+days*day)}
 const observer=new IntersectionObserver(entries=>{
  if(!card.isConnected||!entries.some(e=>e.isIntersecting&&e.intersectionRatio>=0.5))return;
  observer.disconnect();
  if(LS.get(key,0)>Date.now()){dismissed=true;card.remove();document.body?.classList?.remove('has-result-support');return}
  snooze(7);
  window.trackSupport?.("card_view");
 },{threshold:0.5});
 link.onclick=()=>{observer.disconnect();snooze(7);window.trackSupport?.("card_click")};
 later.onclick=()=>{
  observer.disconnect();
  dismissed=true;
  snooze(30);
  card.remove();
  document.body?.classList?.remove('has-result-support');
  $('#tnew').focus({preventScroll:true});
 };
 return (goal,reached)=>{
  if(dismissed)return;
  card.querySelector('h3').textContent=reached?
   `Selamat, kamu mencapai target ${goal}!`:'Makasih sudah latihan bareng Daon!';
  if(!card.isConnected){slot.append(card);observer.observe(card)}
 };
}
function scoreCoach(topics,passed){
 const key=goalKeyFor(accessState.userId);
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=550;
 const saved=LS.get(key,null);
 const initial=valid(saved)?saved:425;
 const root=$('#score-coach');
 root.innerHTML=`<div class="coach-head"><img src="/assets/daon.png" width="102" height="68" alt="">
  <div><h2>Rekomendasi Daon</h2><p class="sm mut">Target pribadi untuk latihan, bukan prediksi kelulusan.</p></div></div>
  <div id="goal-summary" role="status"></div><div id="goal-practice" class="row"></div>
  <form class="goal-form">
   <label for="goal-value">Target skor</label>
   <input id="goal-value" type="number" inputmode="numeric" min="1" max="550" step="1" required value="${initial}">
   <button type="submit">Terapkan</button>
   <div class="goal-options">${[400,425,450,475].map(n=>`<button type="button" data-goal="${n}">${n}</button>`).join('')}</div>
  </form>`;
 const input=$('#goal-value');
 const showSupport=passed?resultSupport():null;
 function update(goal){
  const {total,gap,gains,below,focus,projected}=scorePlan(TO.sc,topics,goal);
  showSupport?.(goal,gap===0);
  input.value=goal;
  for(const b of root.querySelectorAll('[data-goal]'))b.setAttribute('aria-pressed',Number(b.dataset.goal)===goal);
  const heading=gap?`Kurang ${gap} poin ke target ${goal}`:`Target ${goal} tercapai!`;
  const first=below.length?`Prioritaskan ${below.map(r=>r.s+' (kurang '+r.need+' poin)').join(', ')} agar memenuhi ambang simulasi umum.`:
   total===550?'Skor maksimal! Pertahankan konsistensi dengan paket soal lain.':
   gap?'Semua subtes sudah memenuhi ambang simulasi umum.':'Semua ambang simulasi umum terpenuhi. Coba naikkan target atau perkuat topik berikut.';
  const changes=gains.map(r=>r.s==='TKP'?`${r.gain} poin TKP`:`${r.gain/5} jawaban benar di ${r.s}`);
  const example=changes.length?`<p>Dengan tambahan ${changes.join(' dan ')}, skormu bisa jadi <b>${projected}</b> jika nilai lain tetap.</p>`:'';
  const practice=focus.filter(r=>r.topic&&T[r.topic.k]&&M[r.topic.k]&&(GEN[r.topic.k]||pool(r.topic.k).length));
  const primaryPractice=practice[0];
  const notes=practice.map(({s,topic:x})=>`<li><b>${s} · ${esc(x.n)}</b><span class="sm mut" style="display:block">${x.tkp?x.score+' dari '+x.max+' poin':x.correct+' dari '+x.count+' benar'}${x.count>x.answered?' · '+(x.count-x.answered)+' kosong':''}</span></li>`).join('');
  $('#goal-summary').innerHTML=`<h3>${heading}</h3><p>${first}</p>${example}${notes?'<ul>'+notes+'</ul>':''}`;
  $('#goal-practice').innerHTML=primaryPractice?`<button class="pri" data-practice="${esc(primaryPractice.topic.k)}">Latih ${esc(primaryPractice.topic.n)}</button>`:'';
  const resultTarget=$('#resultTarget');
  if(resultTarget)resultTarget.innerHTML=`<span class="eyebrow">Target pribadi</span><strong>${gap?('Kurang '+gap+' poin'):'Tercapai'}</strong><small>Target ${goal}</small>`;
  const marker=$('#resultMeter s');
  if(marker)marker.style.left=Math.max(0,Math.min(100,goal/550*100))+'%';
  const meter=$('#resultMeter');
  if(meter)meter.setAttribute('aria-label','Skor '+total+' dari 550, target '+goal);
  const meterTarget=$('#resultMeterTarget');
  if(meterTarget)meterTarget.textContent='Target '+goal;
  document.body.classList.toggle('has-result-support',location.hash==='#tryout'&&Boolean($('#result-support .result-support')));
 }
 function save(goal){
  if(!valid(goal))return;
  LS.set(key,goal);
  daily?.setGoal(goal);
  update(goal);
 }
 root.querySelector('form').onsubmit=e=>{e.preventDefault();save(input.valueAsNumber)};
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.goal)save(Number(b.dataset.goal));
  if(b.dataset.practice){
   practiceTopic(b.dataset.practice);
  }
 };
 update(initial);
}
let focusPractice=false;
function practiceTopic(key){
 if(!Object.hasOwn(T,key))return;
 const pending=LSess&&LSess.i<LSess.items.length;
 const go=()=>{
  if(!pending||lk!==key)LSess=null;
  lk=key;focusPractice=true;location.hash='latihan';
 };
 if(pending&&lk!==key)ask('Ganti latihan?','Latihan yang belum selesai akan diganti dengan topik pilihanmu.',go);
 else go();
}
function evaluationDashboard(){
 const by={};
 TO.items.forEach((it,i)=>{
  const key=it.k||'lainnya',meta=T[key]||{n:'Topik lainnya',s:it.s||'Lainnya'};
  if(!by[key])by[key]={k:key,n:meta.n,s:meta.s,count:0,answered:0,correct:0,score:0,max:0,tkp:!!it.tkp};
  const x=by[key],a=TO.ans[i];
  x.count++;x.max+=5;
  if(a!==undefined&&a!==null){
   x.answered++;
   if(it.tkp)x.score+=Number(it.w?.[a]||0);
   else if(a===it.a){x.correct++;x.score+=5}
  }
 });
 const topics=Object.values(by).map(x=>({...x,pct:x.max?Math.round(x.score/x.max*100):0}))
  .sort((a,b)=>a.pct-b.pct||a.n.localeCompare(b.n,'id'));
 return topics;
}
function evaluationMarkup(topics){
 const weak=topics.filter(x=>x.score<x.max).slice(0,3);
 const fmtDelta=n=>n>0?`<span class="eval-delta up">+${n} poin</span>`:n<0?`<span class="eval-delta down">${n} poin</span>`:`<span class="eval-delta flat">0 poin</span>`;
 const current={TWK:TO.sc.TWK,TIU:TO.sc.TIU,TKP:TO.sc.TKP};
 const total=current.TWK+current.TIU+current.TKP;
 const history=LS.get('skd26.hist',[]),previous=history[1]||null;
 const previousTotal=previous?previous.TWK+previous.TIU+previous.TKP:0;
 const weakHtml=weak.map(x=>{
  const detail=x.tkp?`${x.score} dari ${x.max} poin · ${x.answered}/${x.count} dijawab`:`${x.correct} benar dari ${x.count} soal · ${x.answered}/${x.count} dijawab`;
  const rec=M[x.k];
  const notes=rec?rec.r.slice(0,2).map(y=>`<li>${y}</li>`).join(''):'';
  return `<div class="eval-rec"><div style="flex:1"><b>${x.s} · ${esc(x.n)}</b><div class="eval-muted">${x.tkp?'Pencapaian skor':'Akurasi'} ${x.pct}% · ${detail}</div>${notes?`<ul class="sm" style="margin:7px 0 0;padding-left:18px">${notes}</ul>`:''}</div><button data-eval-materi="${esc(x.k)}">Pelajari</button></div>`;
 }).join('');
 const groups=['TWK','TIU','TKP'].map(s=>{
  const rows=topics.filter(x=>x.s===s);
  if(!rows.length)return '';
  return `<details class="eval-group" ${s==='TWK'?'open':''}><summary>${s} · ${rows.length} subtopik</summary><div class="eval-topic-list">${rows.map(x=>{
   const metric=x.tkp?`${x.score}/${x.max} poin`:`${x.correct}/${x.count} benar`;
   return `<div class="eval-topic"><div><b>${esc(x.n)}</b><small>${metric} · ${x.answered}/${x.count} dijawab</small></div><span class="pct">${x.pct}%</span><div class="bar"><i style="width:${x.pct}%"></i></div></div>`;
  }).join('')}</div></details>`;
 }).join('');
 const compare=previous?`<div class="eval-grid">
  <div class="eval-card"><div class="eval-muted">Tryout sekarang</div><div class="big" style="font-size:38px;margin:8px 0">${total}</div><div class="eval-muted">Tryout sebelumnya: ${previousTotal}</div><div style="margin-top:7px">${fmtDelta(total-previousTotal)} dari sebelumnya</div></div>
  <div class="eval-card"><h3>Perubahan per subtes</h3><table class="eval-table"><thead><tr><th>Subtes</th><th class="n">Sekarang</th><th class="n">Sebelumnya</th><th class="n">Selisih</th></tr></thead><tbody>${['TWK','TIU','TKP'].map(k=>`<tr><td>${k}</td><td class="n">${current[k]}</td><td class="n">${previous[k]}</td><td class="n">${fmtDelta(current[k]-previous[k])}</td></tr>`).join('')}</tbody></table><p class="eval-muted" style="margin-top:8px">Dibandingkan tryout tersimpan sebelumnya (${esc(previous.d||'tanggal tidak tersedia')}).</p></div>
 </div>`:`<div class="eval-card"><b>Ini tryout pertama yang tercatat.</b><p class="eval-muted" style="margin-top:6px">Setelah tryout berikutnya selesai, bagian ini akan membandingkan perubahan nilai total dan setiap subtes.</p></div>`;
 return `<section class="eval-section" id="tryout-evaluation">
  <div class="eval-head"><div><div class="eyebrow">Evaluasi performa</div><h2>Analisis performa tryout</h2></div><span class="eval-muted">Berdasarkan ${TO.items.length} soal tryout ini</span></div>
  <div class="eval-grid">
   <div class="eval-card"><h3>Topik dengan capaian terendah</h3><p class="eval-muted">Hingga tiga subtopik dengan persentase terendah untuk analisis.</p>${weakHtml||'<p class="eval-muted">Semua topik sudah mencapai skor maksimal.</p>'}</div>
   <div class="eval-card"><h3>Ringkasan pengerjaan</h3>${['TWK','TIU','TKP'].map(k=>{const items=TO.items.filter(x=>x.s===k),answered=items.filter(x=>TO.ans[TO.items.indexOf(x)]!=null).length;return `<div class="eval-topic"><div><b>${k}</b><small>${answered} dari ${items.length} dijawab</small></div><span class="pct">${current[k]} poin</span><div class="bar"><i style="width:${Math.round(current[k]/({TWK:150,TIU:175,TKP:225}[k])*100)}%"></i></div></div>`}).join('')}<p class="eval-muted" style="margin-top:8px">Soal kosong bernilai 0. TKP memakai bobot 1–5.</p></div>
  </div>
  <div class="eval-card"><h3>Akurasi dan pencapaian skor per subtopik</h3><p class="eval-muted">TWK/TIU dihitung dari jawaban benar. TKP dihitung dari poin dibandingkan skor maksimal.</p>${groups}</div>
  <div style="margin-top:22px"><div class="eval-head"><div><div class="eyebrow">Perkembangan</div><h2>Perbandingan tryout</h2></div></div>${compare}</div>
 </section>`;
}
function result(){const sc=TO.sc,tot=sc.TWK+sc.TIU+sc.TKP,ok=sc.TWK>=65&&sc.TIU>=80&&sc.TKP>=166;
 const topics=evaluationDashboard();
 const savedGoal=Number(LS.get(goalKeyFor(accessState.userId),null));
 const goal=Number.isInteger(savedGoal)&&savedGoal>=1&&savedGoal<=550?savedGoal:(daily?.snapshot?.().goal||425);
 const pct=Math.min(100,tot/550*100),tpct=Math.max(0,Math.min(100,goal/550*100));
 $('#tbody').innerHTML=`<div class="head"><div><div class="eyebrow">Hasil tryout · ${TO.items.length} soal</div><h1 style="margin-top:6px">Hasil tryout</h1><p class="lead ${ok?'pass':'fail'}" style="font-weight:500">${ok?'Memenuhi indikator simulasi ambang batas kebutuhan umum':'Belum memenuhi indikator simulasi kebutuhan umum; periksa nilai tiap subtes'}</p></div></div>
 <section class="result-hero" aria-label="Ringkasan skor tryout">
  <div class="result-scoreline"><div><div class="eyebrow">Skor total</div><div class="result-score">${tot}<span>/ 550</span></div></div></div>
  <div class="result-target" id="resultTarget"><span class="eyebrow">Target pribadi</span><strong>${tot>=goal?'Tercapai':'Kurang '+(goal-tot)+' poin'}</strong><small>Target ${goal}</small></div>
  <div class="result-meter" id="resultMeter" aria-label="Skor ${tot} dari 550, target ${goal}"><i style="width:${pct}%"></i><s style="left:${tpct}%"></s></div>
  <div class="result-meter-labels"><span>0</span><span id="resultMeterTarget">Target ${goal}</span><span>550</span></div>
  <div class="result-verdict ${ok?'':'fail'}">${ok?'Semua ambang subtes terpenuhi.':'Ada ambang subtes yang belum terpenuhi.'}</div>
 </section>
 <p class="sm mut">Hasil beta ini tidak memprediksi kelulusan. Skor TKP mengikuti rubrik editorial Belajar SKD.</p>
 <section id="score-coach" class="panel"></section>
 <div class="res">${PG.map(([s,p,m])=>`<div class="panel"><div class="top"><span>${s}</span><span class="num ${sc[s]>=p?'pass':'fail'}">${sc[s]} / ${m}</span></div><div class="bar"><i style="width:${sc[s]/m*100}%"></i><s style="left:${p/m*100}%"></s></div><p class="sm mut" style="margin-top:8px">Ambang ${p}${sc[s]<p?` · kurang ${p-sc[s]} poin`:''}</p></div>`).join('')}</div>
 <div class="row" style="margin-top:0"><button id="tnew">Tryout baru</button><button id="thome">Lihat di papan soal</button><a href="#kesalahan">Bank Kesalahan</a><a href="#perjalanan">Perjalanan seleksi</a></div>
 <div id="result-support"></div>
 ${TO.pilot?'<section class="qcard" style="margin-top:18px"><h3>Ekspor respons untuk uji kualitas soal</h3><p class="sm mut">Opsional. File CSV berisi ID peserta acak, ID sesi, ID soal, dan indeks opsi asli (0–4); tidak berisi nama, email, atau teks jawaban. File dibuat di perangkat ini dan tidak dikirim ke server. Respons kosong tetap dicatat sebagai kolom kosong.</p><div class="row"><button class="pri" id="tpilot-export">Unduh CSV respons</button><button id="tpilot-reset">Ganti ID peserta anonim</button></div><p id="tpilot-export-status" class="sm mut" aria-live="polite"></p><p class="sm mut">ID peserta berupa kode acak yang disimpan lokal agar beberapa sesi dari browser yang sama dapat dihubungkan. Pada perangkat bersama, buat ID baru sebelum peserta berikutnya. Tidak ada nama/email dan tidak ada unggahan otomatis. Skor TKP memakai rubrik editorial internal, bukan kunci skor resmi BKN/PANRB.</p></section>':''}
 <div id="rankResult" role="status"></div><div id="targetResult"></div>
 ${evaluationMarkup(topics)}<h2 style="margin:48px 0 8px">Pembahasan</h2>${TO.items.map((it,i)=>{const a=TO.ans[i],st=a==null?'kosong':it.tkp?'skor '+it.w[a]:a===it.a?'benar':'salah',c=a==null?'mut':it.tkp?(it.w[a]>=4?'pass':'fail'):a===it.a?'pass':'fail';return `<details><summary><span class="num mut" style="width:32px">${i+1}</span><span>${it.s} · ${T[it.k]?T[it.k].n:''}</span><span class="st ${c}">${st}</span></summary><div class="qcard">${qHTML(it,a??null,true)}</div></details>`}).join('')}`;

 scoreCoach(topics,ok);
 if(window.SKDCompetition){
  const note=$('#rankResult');
  if(TO.ranking){note.textContent='Memeriksa skor…';TO.ranking.then(text=>note.textContent=text)}
  window.SKDCompetition.result($('#targetResult'),sc);
 }
 $('#tryout-evaluation').onclick=e=>{const b=e.target.closest('[data-eval-materi]');if(b){const key=b.dataset.evalMateri;mSel=T[key]?.s||'TWK';location.hash='materi'}};
 if(TO.pilot){const exportButton=$('#tpilot-export'),resetButton=$('#tpilot-reset');if(exportButton)exportButton.onclick=()=>{const status=$('#tpilot-export-status');try{const result=window.SKD_PILOT_CAPTURE.download({items:TO.items,answers:TO.ans,session:TO.pilotSessionId});if(status)status.textContent='Berhasil membuat '+result.filename+' dengan '+result.rowCount+' baris respons. File tidak dikirim otomatis; serahkan secara sukarela kepada pengelola pilot.'}catch(error){if(status)status.textContent='Ekspor belum berhasil: '+error.message}};if(resetButton)resetButton.onclick=()=>{const status=$('#tpilot-export-status');const id=window.SKD_PILOT_CAPTURE.resetParticipantId();if(status)status.textContent='ID peserta baru siap digunakan: '+id}}
 $('#tnew').onclick=()=>{TO=null;tryout(1)};$('#thome').onclick=()=>location.hash='beranda';
 window.scrollTo(0,0);}
function ask(t,x,fn){const d=$('#modal');$('#mtitle').textContent=t;$('#mtext').textContent=x;$('#myes').onclick=()=>{d.close();fn()};$('#mno').onclick=()=>d.close();try{d.showModal()}catch(e){d.setAttribute('open','')}}

/* ---------- sumber ---------- */
const SRC=[
 ['KepmenPANRB Nomor 674 Tahun 2026 — dokumen resmi (PDF)','https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf','Dasar resmi mekanisme seleksi, materi SKD, jumlah soal, durasi, pembobotan, serta ambang batas kebutuhan umum dan khusus.'],
 ['JDIH Kementerian PANRB — halaman dokumen','https://jdih.menpan.go.id/dokumen-hukum/keputusan-menteri-pendayagunaan-aparatur-negara-dan-reformasi-birokrasi-nomor-674-tahun-2026-tentang-2140','Status dan metadata dokumen hukum KepmenPANRB Nomor 674 Tahun 2026.'],
 ['BKN — informasi rangkaian CASN 2026–2027','https://www.bkn.go.id/dimulai-27-november-bkn-siapkan-proses-pendaftaran-casn-2026-2027-yang-lebih-sederhana-mudah-dan-transparan/','BKN menyebut SKD dan SKB direncanakan pada Januari–Maret 2027; bukan tanggal sesi ujian individual.'],
 ['Kementerian PANRB — siaran pers CPNS 2026','https://menpan.go.id/posts/seleksi-cpns-2026-segera-dibuka-total-kebutuhan-sebesar-154052','Informasi pemerintah tentang pembukaan seleksi dan rencana jadwal SKD/SKB Januari–Maret 2027.'],
 ['SSCASN — portal resmi seleksi CASN','https://sscasn.bkn.go.id/','Portal pemerintah untuk informasi formasi, persyaratan, dan tahapan seleksi sesuai pengumuman yang berlaku.'],
 ['JDIH BPK RI — basis data peraturan','https://peraturan.bpk.go.id/','Penelusuran peraturan perundang-undangan untuk materi konstitusi dan hukum yang menjadi konteks belajar.']]
$('#srclist').innerHTML=SRC.map(([n,u,d])=>`<a href="${u}"><span class="t">${n}<small>${d}</small></span>${ico('ext')}</a>`).join('');
$('#srclist').innerHTML=SRC.map(([n,u,d])=>`<a href="${u}"><span class="t">${n}<small>${d}</small></span>${ico('ext')}</a>`).join('');

/* Jadwal SKD/SKB ditampilkan sebagai rentang rencana resmi BKN; tidak ada countdown tanggal pasti. */

/* ---------- router + permanent donation access ---------- */
const V=['beranda','misi','kesalahan','perjalanan','materi','latihan','tryout','formasi','leaderboard','riwayat','sumber'];
const ACCESS_PROTECTED=new Set(['misi','kesalahan','perjalanan','materi','latihan','tryout','formasi','leaderboard','riwayat','sumber']);
const accessState={checking:true,error:false,authenticated:false,userId:null,requiresDonation:false,fullAccess:true};
function renderAccessGate(){
 const title=$('#access-title'),copy=$('#access-copy');
 const login=$('#access-login');
 if(accessState.checking){
  title.textContent='Memeriksa akses';copy.textContent='Kami sedang memeriksa status akses akunmu.';
 }else if(accessState.error){
  title.textContent='Akses belum dapat diperiksa';copy.textContent='Koneksi ke layanan akun sedang bermasalah. Coba periksa lagi sebelum melanjutkan.';
 }else if(!accessState.authenticated){
  title.textContent='Masuk ke akun';copy.textContent='Silakan masuk atau buat akun untuk melanjutkan belajar.';
 }else{
  title.textContent='Akses belajar belum tersedia';copy.textContent='Silakan hubungi pengelola layanan untuk bantuan membuka akses.';
 }
 login.classList.toggle('hidden',accessState.authenticated||accessState.checking||accessState.error);
}
function competitionPage(page){
 window.SKDCompetition.page(page, LS.get('skd26.hist',[]), key=>{
   lk=key;LSess=null;location.hash='latihan';
 });
}
const VIEW_LABELS={beranda:'Hari ini',misi:'Daily Mission',kesalahan:'Bank Kesalahan',perjalanan:'Perjalanan seleksi',materi:'Materi',latihan:'Latihan',tryout:'Tryout',formasi:'Formasi',leaderboard:'Peringkat',riwayat:'Progres',sumber:'Sumber',akses:'Akses'};
function syncExamMode(){document.body.classList.toggle('exam-mode',location.hash==='#tryout'&&!!TO&&!TO.done)}
function updateShell(v){
 const crumb=$('#crumbSection');if(crumb)crumb.textContent=VIEW_LABELS[v]||'Belajar';
 const date=$('#topbarDate');if(date&&!date.textContent)date.textContent=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'});
 document.querySelectorAll('#mobileNav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v));
 const sheet=$('#mobileMenuSheet');if(sheet)sheet.hidden=true;
 const menuBtn=$('#mobileMenuBtn');if(menuBtn)menuBtn.setAttribute('aria-expanded','false');
 document.body.classList.toggle('has-result-support',v==='tryout'&&Boolean($('#result-support .result-support')));
 syncExamMode();
}
function route(){
 const requested=location.hash.slice(1),target=V.includes(requested)?requested:'beranda';
 const blocked=ACCESS_PROTECTED.has(target)&&(accessState.checking||accessState.error||(accessState.requiresDonation&&!accessState.fullAccess));
 const v=blocked?'akses':target;
 document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id=='v-'+v));
 document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+v));
 updateShell(v);
 if(!accessState.checking&&!accessState.error&&(!accessState.requiresDonation||accessState.fullAccess)&&window.DaonDaily){
  daily??=window.DaonDaily.create({uid:accessState.userId||'guest',T,pool,GEN,inst,stats:()=>ST,rec,qHTML,practiceFeedback,hash:stableProgressHash,shuffle:shuf,M,LS,scorePlan,practice:practiceTopic,scheduleSync:accessState.authenticated&&accessState.userId?scheduleProgressSync:null,onSummary:renderHomeSide});
  if(v==='beranda')daily.summary();
 }
 if(v==='misi'||v==='kesalahan'||v==='perjalanan'){
  $('#v-misi').classList.add('on');
  daily?.render();
  return;
 }else if(blocked)renderAccessGate();
 else ({beranda:home,materi,latihan:()=>latihan(1),tryout:()=>tryout(1),formasi:()=>competitionPage('formasi'),leaderboard:()=>competitionPage('leaderboard'),riwayat:historyDashboard,sumber:()=>{}})[v]();
 window.scrollTo(0,0);
 if(focusPractice&&v==='latihan'){
  $('#lstart')?.focus({preventScroll:true});
  $('#lbody').scrollIntoView({block:'start'});
 }
 focusPractice=false;
}
async function refreshDonationAccess(){
 try{
  const response=await fetch('/api/access',{credentials:'same-origin',cache:'no-store'});
  const data=await response.json().catch(()=>({}));
  accessState.checking=false;
  accessState.error=!response.ok&&response.status!==401;
  accessState.authenticated=Boolean(data.authenticated);
  const redeemLink=$('#redeemLink');if(redeemLink)redeemLink.style.display=data.redeemEnabled===true?'':'none';
  accessState.userId=typeof data.userId==='string'?data.userId:null;
  accessState.requiresDonation=Boolean(data.requiresDonation);
  accessState.fullAccess=Boolean(data.fullAccess);
 }catch{
  accessState.checking=false;accessState.error=true;accessState.fullAccess=false;
 }
 if(accessState.authenticated){
  const owner=LS.get('skd26.progressOwnerId',null);
  if(owner&&accessState.userId&&owner!==accessState.userId)clearLocalLearningProgress();
  progressSyncEnabled=true;
  setProgressSyncStatus('Mengambil progres dari akun…',false);
 }else{
  progressSyncEnabled=false;
  setProgressSyncStatus('Masuk ke akun untuk menyinkronkan progres. Data lokal tetap tersimpan.',false);
 }
 route();
 if(progressSyncEnabled)syncProgressNow();
 if(accessState.authenticated && accessState.fullAccess && !accessState.error)
   window.SKDCompetition?.welcome?.(accessState.userId);
}
addEventListener('hashchange',route);route();refreshDonationAccess();
}


// The home-page shortcuts use JavaScript event listeners rather than inline handlers.
document.getElementById("homeTryoutBtn")?.addEventListener("click", () => { location.hash = "tryout"; });
document.getElementById("homePracticeBtn")?.addEventListener("click", () => { location.hash = "latihan"; });


/* ---------- responsive account dropdown ---------- */
(() => {
 const trigger=document.getElementById("accountMenuButton");
 const menu=document.getElementById("accountMenu");
 if(!trigger||!menu)return;
 const close=({restoreFocus=false}={})=>{
  menu.hidden=true;
  trigger.setAttribute("aria-expanded","false");
  if(restoreFocus)trigger.focus();
 };
 const position=()=>{
  if(menu.hidden)return;
  const rect=trigger.getBoundingClientRect();
  const width=Math.min(window.innerWidth-24,240);
  const right=Math.max(12,window.innerWidth-rect.right);
  menu.style.width=width+"px";
  menu.style.top=Math.min(window.innerHeight- menu.offsetHeight-12,rect.bottom+8)+"px";
  menu.style.right=right+"px";
  menu.style.left="auto";
 };
 const logout=document.getElementById("accountLogoutMenu");
 if(logout)logout.addEventListener("click",async()=>{
  close();
  try{
   const response=await fetch("/api/auth/logout",{method:"POST",credentials:"same-origin"});
   if(!response.ok)throw new Error("Logout failed");
   location.href="/account.html";
  }catch{
   alert("Belum bisa keluar. Coba lagi.");
  }
 });
 trigger.addEventListener("click",()=>{
  const opening=menu.hidden;
  menu.hidden=!opening;
  trigger.setAttribute("aria-expanded",String(opening));
  if(opening)position();
 });
 menu.addEventListener("click",event=>{
  if(event.target.closest("a"))close();
 });
 document.addEventListener("pointerdown",event=>{
  if(!menu.hidden&&!menu.contains(event.target)&&!trigger.contains(event.target))close();
 });
 document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&!menu.hidden){event.preventDefault();close({restoreFocus:true})}
 });
 window.addEventListener("resize",()=>{if(!menu.hidden)position()});
 window.addEventListener("scroll",()=>{if(!menu.hidden)close()},{passive:true});
})();

/* ---------- mobile menu sheet ---------- */
(() => {
 const button=document.getElementById('mobileMenuBtn');
 const sheet=document.getElementById('mobileMenuSheet');
 if(!button||!sheet)return;
 const close=()=>{sheet.hidden=true;button.setAttribute('aria-expanded','false')};
 button.addEventListener('click',()=>{
  const opening=sheet.hidden;
  sheet.hidden=!opening;
  button.setAttribute('aria-expanded',String(opening));
  if(opening)requestAnimationFrame(()=>sheet.querySelector('a,button')?.focus({preventScroll:true}));
 });
 document.getElementById('mobileSheetClose')?.addEventListener('click',()=>{close();button.focus({preventScroll:true})});
 sheet.addEventListener('click',event=>{if(event.target.closest('a'))close()});
 document.addEventListener('pointerdown',event=>{
  if(!sheet.hidden&&!sheet.contains(event.target)&&!button.contains(event.target))close();
 });
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!sheet.hidden){event.preventDefault();close();button.focus({preventScroll:true})}});
 window.addEventListener('hashchange',close);
})();

/* ---------- skip link: focus current content without changing route ---------- */
(() => {
 const skip=document.querySelector('.skip-link');
 const main=document.getElementById('main-content');
 if(!skip||!main)return;
 skip.addEventListener('click',event=>{
  event.preventDefault();
  main.setAttribute('tabindex','-1');
  main.focus({preventScroll:true});
  main.scrollIntoView({block:'start'});
 });
})();
