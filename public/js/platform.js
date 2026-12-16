// Couche plateforme : relie l'appli au serveur (API sécurisée) à la place de l'environnement Claude.
(function () {
  let ver = 0, q = Promise.resolve();
  const call = async (method, body) => {
    const r = await fetch('/api/state', { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-QG': '1' }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401) { location.href = '/login'; throw new Error('non connecté'); }
    return r;
  };
  const put = async d => {
    const r = await call('PUT', { version: ver, data: d });
    if (r.status === 409) { location.reload(); return; }
    if (!r.ok) throw new Error('sauvegarde refusée');
    ver = (await r.json()).version;
  };
  const db = { doc() { return {
    set: d => (q = q.then(() => put(d))),
    onSnapshot(f, e) {
      call('GET').then(async r => {
        if (!r.ok) throw new Error('lecture refusée');
        const j = await r.json(); ver = j.version;
        const has = j.data && Object.keys(j.data).length > 0;
        f({ exists: !!has, metadata: { fromCache: false }, data: () => j.data });
      }).catch(x => e && e(x));
    } }; } };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const dict = SR ? (() => { let r = null, fin = () => {}, st = () => {}; return { onFinal: f => { fin = f; }, onState: f => { st = f; },
    async start() { r = new SR(); r.lang = 'fr-FR'; r.onresult = ev => fin({ text: ev.results[0][0].transcript }); r.onstart = () => st({ state: 'listening' }); r.onend = () => st({ state: 'idle' }); r.start(); },
    stop() { if (r) r.stop(); } }; })() : null;
  window.claude = { use: async n => (n === 'db' ? db : n === 'dictation' ? dict : null) };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
