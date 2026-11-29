/* Orchestrator: creatures + panel + blackboard + behaviours + mission (DAG) runner. */
(() => {
  if (globalThis.__squadLoaded) return;
  globalThis.__squadLoaded = true;
  const S = globalThis.SQUAD, Creature = globalThis.SquadCreature, Panel = globalThis.SquadPanel;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const send = (msg) => new Promise((res) => chrome.runtime.sendMessage(msg, (r) => res(r || { error: 'No response' })));
  const spriteUrl = (id) => chrome.runtime.getURL(`sprites/${id}.gif`);

  /* ---------- isolated overlay ---------- */
  const host = document.createElement('div');
  host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;';
  const root = host.attachShadow({ mode: 'closed' });
  try { const sh = new CSSStyleSheet(); sh.replaceSync(globalThis.SQUAD_CSS); root.adoptedStyleSheets = [sh]; }
  catch { const st = document.createElement('style'); st.textContent = globalThis.SQUAD_CSS; root.append(st); }
  const layer = document.createElement('div'); layer.className = 'layer'; root.append(layer);
  document.documentElement.append(host);

  /* ---------- shared blackboard: what the agents know ---------- */
  const board = { crawled: [], notes: {} };
  const pageText = () => (document.body ? document.body.innerText : '').replace(/\s+/g, ' ').slice(0, 6000);
  function contextFor(a) {
    const p = [];
    if (a.reads.includes('page')) p.push(`Current page: ${location.href}\nTitle: ${document.title}\n\n${pageText()}`);
    if (a.reads.includes('crawled')) board.crawled.slice(0, 6).forEach((c) => p.push(`--- Scouted: ${c.title} (${c.url}) ---\n${c.text.slice(0, 900)}`));
    if (a.reads.includes('notes'))
      Object.entries(board.notes).filter(([id]) => id !== a.id).forEach(([id, t]) =>
        p.push(`--- Report from ${S.agents[id].name} (${S.agents[id].role}) ---\n${t}`));
    return p.join('\n\n');
  }

  /* ---------- creatures ---------- */
  S.order.forEach((id) => (S.agents[id].id = id));
  const homeOf = (i) => ({ x: 20 + i * 104, y: Math.max(20, innerHeight - 120) });
  const creatures = {};
  S.order.forEach((id, i) => {
    const c = new Creature(S.agents[id], i, layer, spriteUrl(id));
    const h = homeOf(i); c.place(h.x, h.y); creatures[id] = c;
  });
  let last = performance.now();
  (function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    for (const id in creatures) creatures[id].update(dt);
    requestAnimationFrame(frame);
  })(last);
  const goHome = (id) => { const h = homeOf(S.order.indexOf(id)); return creatures[id].moveTo(h.x, h.y); };
  addEventListener('resize', () => S.order.forEach((id) => { if (!working.has(id)) goHome(id); }));
  setInterval(() => S.order.forEach((id, i) => {
    const c = creatures[id];
    if (working.has(id) || c.moving || Math.random() > 0.3 || host.style.display === 'none') return;
    const h = homeOf(i); c.moveTo(h.x + (Math.random() - 0.5) * 70, h.y + (Math.random() - 0.5) * 36);
    if (Math.random() < 0.4) c.say(S.agents[id].idle[Math.floor(Math.random() * S.agents[id].idle.length)], 2200);
  }), 6000);

  /* ---------- page helpers ---------- */
  let lock = Promise.resolve(); // one agent scrolls at a time
  const withScroll = (fn) => { const p = lock.then(fn); lock = p.catch(() => {}); return p; };
  const settle = async () => { let y = -1, same = 0; for (let i = 0; i < 40 && same < 4; i++) { await wait(50); same = scrollY === y ? same + 1 : 0; y = scrollY; } };
  const target = (el) => ({ el, rect: () => el.getBoundingClientRect() });
  const visible = (el) => el.getClientRects().length > 0 && el.getBoundingClientRect().height > 0;
  function findText(str) {
    str = (str || '').trim(); if (str.length < 2) return null;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    for (let n; (n = w.nextNode());) {
      const i = n.nodeValue.indexOf(str); if (i < 0) continue;
      const el = n.parentElement; if (!visible(el)) continue;
      const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + str.length);
      return { el, rect: () => r.getBoundingClientRect() };
    }
    return null;
  }
  async function visit(cr, t, label) {
    await withScroll(async () => {
      const r = t.rect();
      if (r.top < 60 || r.bottom > innerHeight - 60) { t.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); await settle(); }
    });
    const r = t.rect(); await cr.moveToRect(r); cr.showBox(r); if (label) cr.say(label);
  }
  async function patrol(cr, els, promise, label) { // roam while a slow call is in flight
    let done = false; promise.then(() => (done = true), () => (done = true));
    for (let i = 0; !done;) {
      if (i < els.length) { await visit(cr, target(els[i++]), label); await wait(450); } else await wait(150);
    }
    cr.hideBox();
  }

  /* ---------- LLM call ---------- */
  async function llm(a, instruction) {
    const r = await send({ type: 'agent', agent: a.id, instruction, context: contextFor(a) });
    if (r.error === 'NO_KEY') { send({ type: 'options' }); throw new Error('Add your Groq API key in settings (opening now).'); }
    if (r.error) throw new Error(r.error);
    return r.text;
  }

  /* ---------- behaviours: what each agent actually does ---------- */
  const Behaviors = {
    async pikachu({ a, cr, instruction }) {
      const { crawlLimit } = await chrome.storage.local.get('crawlLimit');
      const n = Math.min(S.settings.maxCrawl, +((instruction.match(/\d+/) || [crawlLimit || S.settings.crawlLimit])[0]));
      const seen = new Set([location.href.split('#')[0]]);
      const pool = document.querySelectorAll('main a[href], article a[href]');
      const links = [...document.querySelectorAll('a[href]')].filter((l) => {
        const h = l.href.split('#')[0];
        if (!/^https?:/.test(l.href) || seen.has(h) || l.textContent.trim().length < 2 || !visible(l)) return false;
        seen.add(h); return true;
      }).slice(0, n);
      if (!links.length) return { text: 'No crawlable links on this page.' };
      board.crawled.length = 0;
      const jobs = links.map((l) => send({ type: 'fetchPage', url: l.href })); // all fetches start at once
      for (let i = 0; i < links.length; i++) {
        await visit(cr, target(links[i]), `${a.move}! ${links[i].textContent.trim().slice(0, 24)}`);
        const p = await jobs[i];
        if (p && p.text) board.crawled.push(p);
      }
      cr.hideBox();
      const note = board.crawled.map((p) => `• ${p.title} – ${p.text.slice(0, 160)}`).join('\n');
      return { text: `Scouted **${board.crawled.length}** pages. Teammates can now read them.`, note,
        chips: board.crawled.map((p) => ({ label: p.title.slice(0, 40), href: p.url, tag: '↗' })) };
    },

    async charizard({ a, cr, instruction }) {
      const p = llm(a, instruction);
      const heads = [...document.querySelectorAll('h1,h2,h3')].filter(visible).slice(0, 4);
      await patrol(cr, heads, p, `${a.move}…`);
      return { text: await p };
    },

    async greninja({ a, cr, instruction }) {
      const p = llm(a, instruction);
      await patrol(cr, [...document.querySelectorAll('p,li')].filter(visible).slice(0, 3), p, `${a.move}…`);
      const raw = await p;
      let ents = [];
      try { ents = JSON.parse(raw.match(/\{[\s\S]*\}/)[0]).entities || []; } catch { return { text: raw }; }
      const dash = async (e) => { const t = findText(e.text); if (!t) return false; await visit(cr, t, `🎯 ${e.type}`); await wait(1100); cr.hideBox(); return true; };
      let hit = 0;
      for (const e of ents.slice(0, 6)) if (await dash(e)) hit++;
      return {
        text: `Found **${ents.length}** entities (${hit} located on the page). Tap one and I'll dash to it.`,
        note: ents.map((e) => `${e.type}: ${e.text}`).join('\n'),
        chips: ents.map((e) => ({ label: e.text, tag: e.type, click: () => { creatures.greninja.setWorking(true); dash(e).finally(() => creatures.greninja.setWorking(false)); } }))
      };
    },

    async lucario({ a, cr, instruction }) {
      cr.say('Focusing aura…');
      let text = await llm(a, instruction);
      const q = text.match(/<quote>([\s\S]*?)<\/quote>/);
      text = text.replace(/<quote>[\s\S]*?<\/quote>/g, '').trim();
      if (q) { const t = findText(q[1]); if (t) { await visit(cr, t, `${a.move}!`); await wait(1800); cr.hideBox(); } }
      return { text };
    }
  };

  /* ---------- run one agent ---------- */
  const working = new Set();
  let panel;
  async function runAgent(id, instruction) {
    const a = S.agents[id], cr = creatures[id];
    if (working.has(id)) { panel.post(id, `${a.name} is still busy.`, { kind: 'note' }); return null; }
    working.add(id); cr.setWorking(true); panel.busy(id, true);
    const note = panel.post(id, `${a.move}…`, { kind: 'note' });
    try {
      const out = await (Behaviors[id] || (async ({ a }) => ({ text: await llm(a, instruction) })))({ a, cr, instruction });
      note.remove();
      panel.post(id, out.text, { chips: out.chips });
      board.notes[id] = out.note || out.text;
      cr.say('Done! ✨', 2000);
      return out;
    } catch (e) {
      note.remove(); panel.post(id, e.message || String(e), { kind: 'err' }); cr.hideBox(); return null;
    } finally {
      working.delete(id); cr.setWorking(false); panel.busy(id, false); goHome(id);
    }
  }

  /* ---------- missions: memoised promise DAG ---------- */
  async function runMission(key, input) {
    const m = S.missions[key], P = {};
    panel.missionStart(key);
    panel.post('me', `${m.emoji} ${m.label}${input ? ': ' + input : ''}`);
    const stage = (s) => (P[s.id] ??= Promise.all((s.after || []).map((d) => stage(m.stages.find((t) => t.id === d)))).then(async () => {
      panel.pip(s.id, 'run');
      const out = await runAgent(s.agent, s.instruction.replace('{{input}}', input || m.defaultInput));
      panel.pip(s.id, out ? 'done' : 'fail'); return out;
    }));
    await Promise.all(m.stages.map(stage));
  }

  /* ---------- wiring ---------- */
  panel = new Panel(root, S, spriteUrl, {
    onClose: () => (host.style.display = 'none'),
    onCommand: (id, c) => { panel.post('me', `${S.agents[id].emoji} ${c.label}`); runAgent(id, c.instruction); },
    onMission: (k) => runMission(k, ''),
    onSend(text) {
      const mis = text.match(/^\/(\w+)\s*(.*)$/s);
      if (mis && S.missions[mis[1]]) return runMission(mis[1], mis[2]);
      let id = panel.cur, body = text;
      const at = text.match(/^@(\w+)\s*(.*)$/s);
      if (at) {
        const k = S.order.find((x) => x.startsWith(at[1].toLowerCase()) || S.agents[x].name.toLowerCase().startsWith(at[1].toLowerCase()));
        if (k) { id = k; body = at[2]; panel.select(id); }
      }
      panel.post('me', text);
      runAgent(id, body || S.agents[id].commands[0].instruction);
    }
  });
  const applySprites = (sp) => Object.entries(sp || {}).forEach(([id, u]) => { if (creatures[id] && u) { creatures[id].setSprite(u); panel.setSprite(id, u); } });
  chrome.storage.local.get('sprites').then((v) => applySprites(v.sprites));
  chrome.storage.onChanged.addListener((c) => { if (c.sprites) applySprites(c.sprites.newValue); });
  chrome.runtime.onMessage.addListener((m) => { if (m.type === 'toggle') host.style.display = host.style.display === 'none' ? '' : 'none'; });

  S.order.forEach((id, i) => setTimeout(() => creatures[id].say(S.agents[id].emoji + ' ' + S.agents[id].name + '!', 1800), 300 + i * 250));
  panel.post('lucario', S.agents.lucario.greeting);
  panel.post('pikachu', 'Pick a Pokémon above, use **@pika / @char / @gren / @luc** to route a message, or hit **Full recon** to send the whole squad.', { kind: 'note' });
})();
