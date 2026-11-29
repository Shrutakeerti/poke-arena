/* One Creature = one agent's body: spring physics, sprite (or original orb fallback), aura, trail, bubble. */
(() => {
  const orb = (a) => `<svg viewBox="0 0 80 80" aria-hidden="true"><defs>
    <radialGradient id="o-${a.name}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${a.color}"/><stop offset="1" stop-color="${a.glow}"/></radialGradient></defs>
    <ellipse cx="40" cy="72" rx="20" ry="4" fill="rgba(0,0,0,.25)"/><circle cx="40" cy="44" r="25" fill="url(#o-${a.name})"/>
    <circle cx="31" cy="42" r="4.5" fill="#1b1220"/><circle cx="49" cy="42" r="4.5" fill="#1b1220"/>
    <circle cx="32.6" cy="40.4" r="1.5" fill="#fff"/><circle cx="50.6" cy="40.4" r="1.5" fill="#fff"/>
    <path d="M35 52q5 4 10 0" stroke="#1b1220" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <text x="40" y="16" text-anchor="middle" font-size="15">${a.emoji}</text></svg>`;

  class Creature {
    constructor(a, index, layer, spriteUrl) {
      this.a = a; this.index = index; this.layer = layer;
      this.pos = { x: 0, y: 0 }; this.vel = { x: 0, y: 0 }; this.tgt = { x: 0, y: 0 };
      this.moving = false; this.arrive = null; this.walking = false; this.lastFx = { x: 0, y: 0 };
      this.K = 26 * a.speed; this.D = 2 * Math.sqrt(this.K) * 0.95; this.MAXV = 700 * a.speed;

      this.el = document.createElement('div');
      this.el.className = 'mon';
      this.el.style.setProperty('--c', a.color); this.el.style.setProperty('--g', a.glow);
      this.el.innerHTML = `<div class="aura"></div><div class="bubble"></div>
        <div class="hop"><div class="flip"></div></div><div class="tag">${a.emoji} ${a.name}</div>`;
      this.flip = this.el.querySelector('.flip');
      this.bubble = this.el.querySelector('.bubble');

      this.setSprite(spriteUrl);

      this.box = document.createElement('div'); this.box.className = 'box';
      this.box.style.setProperty('--c', a.color); this.box.style.setProperty('--g', a.glow);
      layer.append(this.box, this.el);
    }
    setSprite(url) {
      const img = new Image(); img.draggable = false; img.alt = '';
      this.img = img; // only the most recent image may fall back to the orb
      img.addEventListener('error', () => { if (this.img === img) this.flip.innerHTML = orb(this.a); });
      img.src = url; this.flip.replaceChildren(img);
    }
    place(x, y) { this.pos.x = this.tgt.x = x; this.pos.y = this.tgt.y = y; }
    moveTo(x, y) {
      if (this.arrive) { const f = this.arrive; this.arrive = null; f(); }
      this.tgt.x = Math.max(4, Math.min(innerWidth - 90, x));
      this.tgt.y = Math.max(4, Math.min(innerHeight - 100, y));
      this.moving = true;
      return new Promise((res) => (this.arrive = res));
    }
    moveToRect(r) {
      let x = r.left - 96 - this.index * 14, y = r.top + r.height / 2 - 60 + (this.index - 1.5) * 14;
      if (x < 4) { x = r.right + 8; }
      return this.moveTo(x, y);
    }
    say(t, ms) {
      this.bubble.textContent = t; this.bubble.classList.add('on');
      clearTimeout(this._h); if (ms) this._h = setTimeout(() => this.hush(), ms);
    }
    hush() { this.bubble.classList.remove('on'); }
    showBox(r) {
      Object.assign(this.box.style, { left: r.left - 3 + 'px', top: r.top - 3 + 'px',
        width: r.width + 6 + 'px', height: r.height + 6 + 'px', opacity: 1 });
    }
    hideBox() { this.box.style.opacity = 0; }
    setWorking(on) { this.el.classList.toggle('working', on); }

    update(dt) {
      if (this.moving) {
        this.vel.x += (this.K * (this.tgt.x - this.pos.x) - this.D * this.vel.x) * dt;
        this.vel.y += (this.K * (this.tgt.y - this.pos.y) - this.D * this.vel.y) * dt;
        const s = Math.hypot(this.vel.x, this.vel.y);
        if (s > this.MAXV) { this.vel.x *= this.MAXV / s; this.vel.y *= this.MAXV / s; }
        this.pos.x += this.vel.x * dt; this.pos.y += this.vel.y * dt;
        if (Math.hypot(this.tgt.x - this.pos.x, this.tgt.y - this.pos.y) < 3 && s < 25) {
          this.moving = false; this.vel.x = this.vel.y = 0; this.pos.x = this.tgt.x; this.pos.y = this.tgt.y;
          if (this.arrive) { const f = this.arrive; this.arrive = null; f(); }
        }
      }
      const speed = Math.hypot(this.vel.x, this.vel.y), walking = speed > 40;
      if (walking !== this.walking) { this.walking = walking; this.el.classList.toggle('walk', walking); }
      if (Math.abs(this.vel.x) > 40) this.flip.classList.toggle('r', this.vel.x > 0); // sprites face left
      this.el.style.transform = `translate3d(${this.pos.x.toFixed(1)}px,${this.pos.y.toFixed(1)}px,0)`;
      if (Math.hypot(this.pos.x - this.lastFx.x, this.pos.y - this.lastFx.y) > 38) {
        this.lastFx = { ...this.pos };
        const f = document.createElement('div'); f.className = 'fx';
        f.textContent = this.a.trail[Math.random() < 0.6 ? 0 : 1];
        f.style.left = this.pos.x + 30 + Math.random() * 20 + 'px'; f.style.top = this.pos.y + 56 + Math.random() * 12 + 'px';
        this.layer.append(f); setTimeout(() => f.remove(), 1000);
      }
    }
  }
  globalThis.SquadCreature = Creature;
})();
