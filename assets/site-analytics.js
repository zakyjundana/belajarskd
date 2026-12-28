(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const key = 'skd.visit.v1';
  const timeout = 30 * 60 * 1000;
  const channels = {
    instagram:['ig','instagram','instagram.com'],threads:['threads','threads.net','threads.com'],
    facebook:['fb','facebook','facebook.com','fb.com'], tiktok:['tiktok','tiktok.com'],
    youtube:['yt','youtube','youtube.com','youtu.be'],whatsapp:['wa','whatsapp','whatsapp.com','wa.me'],
    telegram:['telegram','telegram.org','t.me'],google:['google','google.com','google.co.id'],
    bing:['bing','bing.com'],linkedin:['linkedin','linkedin.com'],x:['twitter','x','twitter.com','x.com','t.co'],
    email:['email','newsletter']
  };
  function classify(value) {
    value = value.toLowerCase().trim();
    return Object.keys(channels).find(k=>channels[k].some(v=>value===v ||
      (v.includes('.') && value.endsWith('.'+v)))) || 'other';
  }
  function incoming() {
    const url = new URL(location.href);
    let source = url.searchParams.get('utm_source');
    const next = url.searchParams.get('next');
    if (!source && next && /^\/account(?:\.html)?\/?$/.test(url.pathname)) {
      try {
        const dest = new URL(next,url.origin);
        if (dest.origin===url.origin) source=dest.searchParams.get('utm_source');
      } catch {}
    }
    if (source) return classify(source);
    try {
      const ref = new URL(document.referrer);
      if (ref.origin!==url.origin) return classify(ref.hostname);
    } catch {}
    return null;
  }
  let current;
  function send(event) {
    try {
      fetch('/api/analytics/'+(event==='visit'?'visit':'support'), {
        method:'POST',credentials:event==='visit'?'omit':'same-origin',
        referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({event,source:current.source})
      }).catch(()=>{});
    } catch {}
  }
  function touch(source) {
    const now = Date.now();
    if (!current || now-current.last>=timeout || (source && source!==current.source)) {
      current={source:source||'direct'};
      send('visit');
    }
    current.last=now;
    try { sessionStorage.setItem(key,JSON.stringify(current)); } catch {}
  }
  try {
    const saved=JSON.parse(sessionStorage.getItem(key));
    if (saved && Number.isFinite(saved.last) && ['direct','other',...Object.keys(channels)].includes(saved.source)) current=saved;
  } catch {}
  touch(incoming());
  function activity() {
    if (Date.now()-current.last>60000) touch();
  }
  for (const type of ['pointerdown','keydown','scroll','hashchange']) window.addEventListener(type,activity,{passive:true});
  window.trackSupport = event => { touch(); send(event); };
  const home=document.getElementById('support-home');
  home?.addEventListener('click',()=>window.trackSupport('home_click'));
})();
