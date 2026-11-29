const $ = (id) => document.getElementById(id);
const S = globalThis.SQUAD;
$('agents').innerHTML = S.order.map((id) => {
  const a = S.agents[id];
  return `<div class="ag" style="--c:${a.color}"><label>${a.emoji} ${a.name} <small>${a.role}${a.llm ? '' : ' · no AI calls'}</small></label>` +
    (a.llm ? `<input data-m="${id}" placeholder="${a.model || 'use default'}">` : '') + '</div>';
}).join('');
chrome.storage.local.get(['apiKey', 'model', 'models', 'crawlLimit'], (v) => {
  $('key').value = v.apiKey || ''; $('model').value = v.model || ''; $('crawl').value = v.crawlLimit || '';
  document.querySelectorAll('[data-m]').forEach((i) => (i.value = (v.models || {})[i.dataset.m] || ''));
});
$('save').onclick = () => {
  const models = {};
  document.querySelectorAll('[data-m]').forEach((i) => { if (i.value.trim()) models[i.dataset.m] = i.value.trim(); });
  chrome.storage.local.set({
    apiKey: $('key').value.trim(), model: $('model').value.trim(), models,
    crawlLimit: Math.min(12, Math.max(1, +$('crawl').value || 0)) || undefined
  }, () => { $('ok').textContent = 'Saved ✓'; setTimeout(() => ($('ok').textContent = ''), 1500); });
};

/* ---- sprites: load from a link (one click for all four), or pick a file; stored in the browser, applies instantly ---- */
const SHOWDOWN = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/';
const DEX = { pikachu: 25, charizard: 6, greninja: 658, lucario: 448 };
const spriteRows = $('sprites'), say = (t) => ($('sstatus').textContent = t);
spriteRows.innerHTML = `<div class="r"><button id="all">⚡ Load all 4 from links</button><small id="sstatus"></small></div>` +
  S.order.map((id) => `<div class="r" style="--c:${S.agents[id].color}"><img id="p-${id}" alt="">
  <span style="width:90px">${S.agents[id].emoji} <b>${S.agents[id].name}</b></span>
  <input data-u="${id}" placeholder="paste image link" style="flex:1;margin:0;padding:6px 8px">
  <button data-g="${id}">Use link</button><button data-x="${id}">Reset</button></div>
  <div class="r" style="margin-left:54px"><input type="file" accept="image/*" data-f="${id}" style="margin:0;border:0;padding:0;font-size:12px"></div>`).join('');

const store = (fn) => new Promise((res) => chrome.storage.local.get('sprites', (v) => {
  const sp = fn(v.sprites || {}); chrome.storage.local.set({ sprites: sp }, () => { showSprites(sp); res(); });
}));
const showSprites = (sp) => S.order.forEach((id) => { const p = $('p-' + id); if (sp[id]) p.src = sp[id]; else p.removeAttribute('src'); });
chrome.storage.local.get('sprites', (v) => showSprites(v.sprites || {}));
const toData = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
async function fromLink(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
  const b = await r.blob(); if (!b.type.startsWith('image/')) throw new Error('not an image');
  if (b.size > 1.5 * 1024 * 1024) throw new Error('image over 1.5 MB');
  return toData(b);
}
$('all').onclick = async () => {
  say('Loading…');
  try {
    const got = {}; for (const id of S.order) if (DEX[id]) got[id] = await fromLink(SHOWDOWN + DEX[id] + '.gif');
    await store((sp) => ({ ...sp, ...got })); say('Done ✓ – open any page, the Pokémon are updated.');
  } catch (e) { say('Failed: ' + e.message); }
};
spriteRows.addEventListener('click', async (e) => {
  const g = e.target.dataset.g, x = e.target.dataset.x;
  if (x) return store((sp) => { const n = { ...sp }; delete n[x]; return n; });
  if (!g) return;
  const url = spriteRows.querySelector(`[data-u="${g}"]`).value.trim(); if (!url) return say('Paste a link first.');
  say('Loading…');
  try { const d = await fromLink(url); await store((sp) => ({ ...sp, [g]: d })); say('Done ✓'); } catch (err) { say('Failed: ' + err.message); }
});
spriteRows.addEventListener('change', async (e) => {
  const id = e.target.dataset.f, f = e.target.files && e.target.files[0]; if (!id || !f) return;
  if (f.size > 1.5 * 1024 * 1024) return say('Image is over 1.5 MB.');
  const d = await toData(f); await store((sp) => ({ ...sp, [id]: d })); say('Done ✓');
});
