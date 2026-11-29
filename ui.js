/* Shadow-DOM styles + the squad control panel. */
(() => {
  globalThis.SQUAD_CSS = `
*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.layer{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.mon{position:absolute;left:0;top:0;width:84px;height:84px;will-change:transform}
.hop,.flip{width:100%;height:100%;display:flex;align-items:flex-end;justify-content:center}
.flip{transition:transform .2s}.flip.r{transform:scaleX(-1)}
.flip img{max-width:84px;max-height:80px;image-rendering:pixelated;filter:drop-shadow(0 0 5px var(--g)) drop-shadow(0 3px 2px rgba(0,0,0,.4))}
.flip svg{width:74px;height:74px;filter:drop-shadow(0 0 8px var(--g))}
.mon.walk .hop{animation:hop .3s infinite ease-in-out}
@keyframes hop{50%{transform:translateY(-7px)}}
.aura{position:absolute;left:50%;bottom:2px;width:76px;height:76px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle,var(--g) 0,transparent 70%);opacity:0;transition:opacity .3s}
.mon.working .aura{opacity:.55;animation:pulse 1.1s infinite}
@keyframes pulse{50%{transform:translateX(-50%) scale(1.4);opacity:.15}}
.tag{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:1px;font:800 9.5px system-ui;letter-spacing:.3px;color:#1a1224;background:linear-gradient(90deg,var(--c),#fff);padding:1px 8px;border-radius:99px;white-space:nowrap;box-shadow:0 1px 6px rgba(0,0,0,.3)}
.bubble{position:absolute;left:50%;bottom:100%;transform:translateX(-50%) scale(.85);background:#1d1630;color:#fff;border:2px solid var(--c);border-radius:12px;padding:3px 10px;font:700 12px system-ui;white-space:nowrap;max-width:240px;overflow:hidden;text-overflow:ellipsis;opacity:0;transition:opacity .2s,transform .2s;box-shadow:0 0 12px var(--g)}
.bubble.on{opacity:1;transform:translateX(-50%) scale(1)}
.box{position:fixed;border:3px solid var(--c);border-radius:7px;background:color-mix(in srgb,var(--c) 18%,transparent);box-shadow:0 0 16px var(--g);opacity:0;transition:all .22s}
.fx{position:absolute;font-size:12px;animation:fx 1s ease-out forwards}
@keyframes fx{to{opacity:0;transform:translateY(-16px) scale(.5)}}

.panel{position:absolute;right:16px;bottom:16px;width:390px;max-width:calc(100vw - 32px);max-height:74vh;display:flex;flex-direction:column;background:rgba(21,16,34,.94);backdrop-filter:blur(14px);color:#efe9fb;border:1px solid #3d3256;border-radius:18px;box-shadow:0 14px 44px rgba(0,0,0,.5);pointer-events:auto;overflow:hidden}
.hd{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:linear-gradient(90deg,#ffd23f22,#ff7b3a22,#2ec4b622,#8d7bff22);font-size:14px}
.hd small{opacity:.55;margin-left:8px;font-weight:400}.hd .x{cursor:pointer;opacity:.6}.hd .x:hover{opacity:1}
.team{display:flex;gap:8px;padding:10px 12px 4px}
.av{position:relative;flex:1;height:48px;border-radius:14px;border:2px solid #3d3256;background:#1b1429;cursor:pointer;overflow:hidden;padding:0;display:grid;place-items:center;font-size:22px;transition:.2s}
.av img{position:absolute;inset:0;margin:auto;max-width:80%;max-height:84%;image-rendering:pixelated}
.av span{opacity:.9}.av:hover{border-color:var(--c)}
.av.on{border-color:var(--c);box-shadow:0 0 14px var(--g),inset 0 0 18px color-mix(in srgb,var(--c) 30%,transparent)}
.av.busy::after{content:"";position:absolute;right:5px;top:5px;width:8px;height:8px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);animation:pulse2 .8s infinite}
@keyframes pulse2{50%{transform:scale(1.7);opacity:.4}}
.who{padding:4px 14px 0;font-size:12px;opacity:.9}.who b{color:var(--c);font-size:14px}.who span{opacity:.6;margin-left:6px}
.cmds,.mis{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px 2px}
button.cm,button.mb,button.send{border:0;border-radius:99px;padding:6px 12px;font:700 12px system-ui;cursor:pointer;color:#1a1224;background:var(--c);transition:.15s}
button.cm:hover,button.send:hover{filter:brightness(1.1);transform:translateY(-1px)}
button.mb{background:linear-gradient(90deg,#ffd23f,#ff7b3a,#2ec4b6,#8d7bff)}
.pips{display:flex;align-items:center;gap:5px;font-size:12px;opacity:.9;padding:0 2px}.pips i{opacity:.4;font-style:normal}
.pip{width:26px;height:26px;display:grid;place-items:center;border-radius:50%;border:2px solid #3d3256;filter:grayscale(1);opacity:.5}
.pip.run{filter:none;opacity:1;border-color:var(--c);animation:pulse2 .9s infinite}.pip.done{filter:none;opacity:1;background:color-mix(in srgb,var(--c) 35%,transparent);border-color:var(--c)}.pip.fail{border-color:#f55}
.feed{flex:1;min-height:70px;overflow:auto;padding:8px 12px;display:flex;flex-direction:column;gap:8px;scrollbar-width:thin}
.card{border-left:3px solid var(--c,#555);background:#1b1429;border-radius:4px 12px 12px 4px;padding:7px 10px;font-size:13px;line-height:1.5}
.card.me{border-left-color:#888;background:#2a2140;margin-left:30px;color:#ddd3ff}
.card.err{border-left-color:#f55;color:#ffb1b1}
.card.note{background:none;border-left-style:dashed;padding:2px 10px;font-size:11.5px;opacity:.65;font-style:italic}
.ch{font-size:11px;margin-bottom:2px}.ch b{color:var(--c)}.ch small{opacity:.5;margin-left:6px}
.cb{white-space:pre-wrap;word-break:break-word}.cb code{background:#0004;padding:0 4px;border-radius:4px}
.chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
.chip{border:1px solid var(--c);color:#efe9fb;background:transparent;border-radius:99px;padding:2px 9px;font:600 11px system-ui;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chip:hover{background:color-mix(in srgb,var(--c) 30%,transparent)}.chip i{opacity:.6;font-style:normal;margin-right:4px}
.in{display:flex;gap:6px;padding:8px 12px 12px}
input{flex:1;min-width:0;background:#120d1f;color:#efe9fb;border:1px solid #3d3256;border-radius:99px;padding:8px 14px;font:13px system-ui;outline:none}
input:focus{border-color:var(--c)}
`;

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/^\s*[-*] /gm, '• ');

  class Panel {
    constructor(root, S, spriteUrl, h) {
      Object.assign(this, { S, h, cur: S.order[0] });
      const el = (this.el = document.createElement('div')); el.className = 'panel';
      el.innerHTML = `
        <div class="hd"><b>Ash's Squad<small>${S.order.length} agents</small></b><span class="x" title="Hide">✕</span></div>
        <div class="team">${S.order.map((id) => { const a = S.agents[id];
          return `<button class="av" data-id="${id}" style="--c:${a.color};--g:${a.glow}" title="${a.name} · ${a.role}"><span>${a.emoji}</span><img src="${spriteUrl(id)}" alt=""></button>`; }).join('')}</div>
        <div class="who"></div><div class="cmds"></div>
        <div class="mis">${Object.entries(S.missions).map(([k, m]) => `<button class="mb" data-m="${k}">${m.emoji} ${m.label}</button>`).join('')}<div class="pips"></div></div>
        <div class="feed"></div>
        <div class="in"><input><button class="send">Send</button></div>`;
      root.append(el);
      const $ = (s) => el.querySelector(s);
      Object.assign(this, { feed: $('.feed'), input: $('input'), who: $('.who'), cmds: $('.cmds'), pips: $('.pips'), sendBtn: $('.send') });
      el.querySelectorAll('.av img').forEach((i) => i.addEventListener('error', () => i.remove()));
      el.querySelectorAll('.av').forEach((b) => (b.onclick = () => this.select(b.dataset.id)));
      el.querySelectorAll('.mb').forEach((b) => (b.onclick = () => h.onMission(b.dataset.m)));
      $('.x').onclick = () => h.onClose();
      const go = () => { const v = this.input.value.trim(); if (v) { this.input.value = ''; h.onSend(v); } };
      this.sendBtn.onclick = go;
      ['keydown', 'keyup', 'keypress'].forEach((t) => this.input.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Enter') go(); }));
      this.select(this.cur);
    }
    select(id) {
      const a = this.S.agents[id]; this.cur = id;
      this.el.style.setProperty('--c', a.color);
      this.el.querySelectorAll('.av').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
      this.who.innerHTML = `<b>${esc(a.name)}</b><span>${esc(a.role)} · ${esc(a.element)}${a.llm ? '' : ' · no AI calls'}</span>`;
      this.input.placeholder = a.placeholder;
      this.cmds.innerHTML = '';
      a.commands.forEach((c) => {
        const b = document.createElement('button'); b.className = 'cm'; b.textContent = c.label;
        b.style.setProperty('--c', a.color); b.onclick = () => this.h.onCommand(id, c);
        this.cmds.append(b);
      });
    }
    setSprite(id, url) {
      const b = this.el.querySelector(`.av[data-id="${id}"]`); if (!b) return;
      let i = b.querySelector('img');
      if (!i) { i = document.createElement('img'); i.alt = ''; i.addEventListener('error', () => i.remove()); b.append(i); }
      i.src = url;
    }
    busy(id, on) { const b = this.el.querySelector(`.av[data-id="${id}"]`); if (b) b.classList.toggle('busy', on); }
    post(id, text, o = {}) {
      const a = this.S.agents[id], d = document.createElement('div');
      d.className = 'card' + (id === 'me' ? ' me' : '') + (o.kind ? ' ' + o.kind : '');
      if (a) d.style.setProperty('--c', a.color);
      if (a && !o.kind) d.innerHTML = `<div class="ch">${a.emoji} <b>${esc(a.name)}</b><small>${esc(a.role)}</small></div>`;
      const b = document.createElement('div'); b.className = 'cb'; b.innerHTML = md(text); d.append(b);
      if (o.chips && o.chips.length) {
        const w = document.createElement('div'); w.className = 'chips';
        o.chips.forEach((c) => {
          const x = document.createElement('button'); x.className = 'chip';
          x.innerHTML = (c.tag ? `<i>${esc(c.tag)}</i>` : '') + esc(c.label); x.title = c.label;
          x.onclick = () => (c.click ? c.click() : window.open(c.href, '_blank', 'noopener'));
          w.append(x);
        });
        d.append(w);
      }
      this.feed.append(d); this.feed.scrollTop = this.feed.scrollHeight; return d;
    }
    missionStart(key) {
      const m = this.S.missions[key], depth = {};
      const d = (s) => (depth[s.id] ??= 1 + Math.max(0, ...(s.after || []).map((x) => d(m.stages.find((t) => t.id === x)))));
      m.stages.forEach(d);
      const L = []; m.stages.forEach((s) => (L[depth[s.id] - 1] ??= []).push(s));
      this.pips.innerHTML = L.map((g) => g.map((s) => { const a = this.S.agents[s.agent];
        return `<span class="pip" data-s="${s.id}" style="--c:${a.color}" title="${a.name}">${a.emoji}</span>`; }).join('<i>+</i>')).join('<i>→</i>');
    }
    pip(id, state) { const p = this.pips.querySelector(`[data-s="${id}"]`); if (p) p.className = 'pip ' + state; }
  }
  globalThis.SquadPanel = Panel;
})();
