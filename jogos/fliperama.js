/*
  Duelo no Bloco H — fliperama da Salinha do Museu da ECI.
  Jogo de luta original em 2D: contra a CPU ou entre duas pessoas no mesmo teclado.
  Uso: ECIFliperama.mount(elemento) -> { destroy() }
*/
(function () {
  'use strict';
  const VW = 720, VH = 360, GROUND = 300, GRAV = 1500;
  const MOVES = {
    soco: { dur: .26, a0: .07, a1: .15, reach: 62, dmg: 6, kb: 120 },
    chute: { dur: .42, a0: .16, a1: .28, reach: 84, dmg: 11, kb: 220 }
  };
  const CSS = `
.fl{display:grid;gap:10px;justify-items:center}
.fl canvas{width:min(720px,100%);aspect-ratio:2/1;background:#0B0E18;border:4px solid #0B0E18;outline:3px solid #8FA6FF;border-radius:8px;image-rendering:auto;touch-action:none}
.fl-menu{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.fl-menu button{background:#FFD84D;color:#0B0E18;border:2.5px solid #0B0E18;box-shadow:0 4px 0 #0B0E18;border-radius:10px;padding:8px 14px;font-weight:700}
.fl-help{font-family:"IBM Plex Mono",monospace;font-size:.75rem;color:#9AA4BE;text-align:center;line-height:1.5}
.fl-pad{display:none;gap:6px;justify-content:center;flex-wrap:wrap}
.fl-pad button{min-width:56px;height:52px;border-radius:12px;background:#2A3150;border:2.5px solid #0B0E18;box-shadow:0 3px 0 #0B0E18;font-weight:700;touch-action:none}
.fl-pad button.on{background:#FFD84D;color:#0B0E18}
@media (pointer:coarse){.fl-pad{display:flex}}`;

  function fighter(x, face, name, colors) {
    return { x, y: GROUND, vx: 0, vy: 0, face, name, colors, hp: 100, act: 'idle', t: 0, hit: false, stun: 0, wins: 0, walk: 0 };
  }

  function mount(el) {
    if (!document.getElementById('fl-css')) { const st = document.createElement('style'); st.id = 'fl-css'; st.textContent = CSS; document.head.appendChild(st) }
    el.innerHTML = `<div class="fl">
      <canvas width="${VW}" height="${VH}" aria-label="Duelo no Bloco H"></canvas>
      <div class="fl-menu"><button type="button" data-m="1">1 jogador (contra a CPU)</button><button type="button" data-m="2">2 jogadores</button></div>
      <div class="fl-pad" aria-label="Controles do jogador 1">
        <button type="button" data-k="l">◀</button><button type="button" data-k="r">▶</button><button type="button" data-k="u">▲</button>
        <button type="button" data-k="b">DEF</button><button type="button" data-k="p">SOCO</button><button type="button" data-k="k">CHUTE</button>
      </div>
      <div class="fl-help">Jogador 1: A D andar · W pular · S defender · F soco · G chute<br>Jogador 2: ← → andar · ↑ pular · ↓ defender · K soco · L chute<br>Contra a CPU, as setas, J (soco) e K (chute) também controlam o jogador 1.</div>
    </div>`;
    const cv = el.querySelector('canvas'), x = cv.getContext('2d');
    const keys = {}, pad = {};
    let players = 0, p1, p2, round = 1, timeLeft = 60, phase = 'menu', phaseT = 0, last = 0, raf = 0, alive = true, msg = '';

    function input(id) {
      const k = keys;
      if (id === 1) {
        const solo = players === 1;
        return {
          l: k.KeyA || (solo && k.ArrowLeft) || pad.l, r: k.KeyD || (solo && k.ArrowRight) || pad.r,
          u: k.KeyW || (solo && k.ArrowUp) || pad.u, b: k.KeyS || (solo && k.ArrowDown) || pad.b,
          p: k.KeyF || (solo && k.KeyJ) || pad.p, k: k.KeyG || (solo && k.KeyK) || pad.k
        };
      }
      return { l: k.ArrowLeft, r: k.ArrowRight, u: k.ArrowUp, b: k.ArrowDown, p: k.KeyK, k: k.KeyL };
    }
    let cpuT = 0, cpuPlan = {};
    function cpu(me, op, dt) {
      cpuT -= dt;
      const d = Math.abs(op.x - me.x), threat = (op.act === 'soco' || op.act === 'chute') && d < 110;
      if (cpuT <= 0) {
        cpuT = .12 + Math.random() * .18; cpuPlan = {};
        if (threat && Math.random() < .55) cpuPlan.b = 1;
        else if (d > 80) { cpuPlan[op.x > me.x ? 'r' : 'l'] = 1; if (Math.random() < .06) cpuPlan.u = 1 }
        else if (d < 40 && Math.random() < .3) cpuPlan[op.x > me.x ? 'l' : 'r'] = 1;
        else { const r = Math.random(); if (r < .4) cpuPlan.p = 1; else if (r < .7) cpuPlan.k = 1; else if (r < .8) cpuPlan.u = 1 }
      }
      return cpuPlan;
    }

    function newRound() {
      p1.x = 200; p2.x = 520; for (const f of [p1, p2]) { f.y = GROUND; f.vx = f.vy = 0; f.hp = 100; f.act = 'idle'; f.t = 0; f.stun = 0 }
      timeLeft = 60; phase = 'intro'; phaseT = 1.6; msg = `ROUND ${round}`;
    }
    function startMatch(n) {
      players = n; round = 1;
      p1 = fighter(200, 1, 'CALOURO', ['#F2B33D', '#2B3145', '#2A1D14']);
      p2 = fighter(520, -1, n === 1 ? 'VETERANO (CPU)' : 'VETERANO', ['#4FD1A5', '#3A2D22', '#1A1410']);
      newRound();
      el.querySelector('.fl-menu').hidden = true; cv.focus && cv.focus();
    }

    function update(f, o, inp, dt) {
      f.face = o.x > f.x ? 1 : -1;
      const air = f.y < GROUND;
      if (f.stun > 0) { f.stun -= dt; f.act = 'hit' }
      else if (f.act === 'soco' || f.act === 'chute') {
        const m = MOVES[f.act]; f.t += dt;
        if (!f.hit && f.t >= m.a0 && f.t <= m.a1 && Math.abs(o.x - f.x) <= m.reach && Math.abs(o.y - f.y) < 70) {
          f.hit = true;
          const blocked = o.act === 'block';
          o.hp = Math.max(0, o.hp - (blocked ? Math.ceil(m.dmg * .2) : m.dmg));
          o.vx = f.face * (blocked ? m.kb * .5 : m.kb);
          if (!blocked) { o.stun = .28; o.act = 'hit' }
          sparks.push({ x: (f.x + o.x) / 2, y: o.y - (f.act === 'chute' ? 50 : 82), t: .25, blocked });
        }
        if (f.t >= m.dur) { f.act = 'idle'; f.t = 0 }
        f.vx *= .8;
      } else if (inp.b && !air) { f.act = 'block'; f.vx = 0 }
      else {
        if (inp.p) { f.act = 'soco'; f.t = 0; f.hit = false }
        else if (inp.k) { f.act = 'chute'; f.t = 0; f.hit = false }
        else {
          const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
          f.vx = dir * 230; f.act = dir ? 'walk' : 'idle'; if (dir) f.walk += dt;
          if (inp.u && !air) f.vy = -560;
        }
      }
      if (f.stun > 0) f.vx *= .9;
      f.vy += GRAV * dt; f.y += f.vy * dt; if (f.y > GROUND) { f.y = GROUND; f.vy = 0 }
      f.x = Math.max(40, Math.min(VW - 40, f.x + f.vx * dt));
    }
    const sparks = [];

    function step(dt) {
      if (phase === 'menu') return;
      phaseT -= dt;
      if (phase === 'intro') { if (phaseT <= 0) { phase = 'fight'; msg = 'LUTEM!'; phaseT = .8 } return }
      if (phase === 'end') { if (phaseT <= 0) { if (p1.wins === 2 || p2.wins === 2) { phase = 'over'; msg = (p1.wins === 2 ? p1.name : p2.name.replace(' (CPU)', '')) + ' VENCE!'; el.querySelector('.fl-menu').hidden = false; el.querySelector('.fl-menu').innerHTML = '<button type="button" data-m="' + players + '">Revanche</button><button type="button" data-m="' + (players === 1 ? 2 : 1) + '">' + (players === 1 ? '2 jogadores' : '1 jogador (contra a CPU)') + '</button>' } else { round++; newRound() } } return }
      if (phase !== 'fight') return;
      if (phaseT <= 0) msg = '';
      timeLeft -= dt;
      const i1 = input(1), i2 = players === 1 ? cpu(p2, p1, dt) : input(2);
      update(p1, p2, i1, dt); update(p2, p1, i2, dt);
      if (Math.abs(p1.x - p2.x) < 46 && Math.abs(p1.y - p2.y) < 60) { const push = (46 - Math.abs(p1.x - p2.x)) / 2 * (p1.x < p2.x ? 1 : -1); p1.x -= push; p2.x += push }
      if (p1.hp <= 0 || p2.hp <= 0 || timeLeft <= 0) {
        const w = p1.hp === p2.hp ? null : (p1.hp > p2.hp ? p1 : p2);
        if (w) w.wins++;
        msg = p1.hp <= 0 || p2.hp <= 0 ? 'K.O.!' : (w ? 'TEMPO!' : 'EMPATE!');
        for (const f of [p1, p2]) if (f.hp <= 0) f.act = 'ko';
        phase = 'end'; phaseT = 2;
      }
      for (const s of sparks) s.t -= dt;
      while (sparks.length && sparks[0].t <= 0) sparks.shift();
    }

    /* ---------- desenho ---------- */
    function stage() {
      const g = x.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#1E2440'); g.addColorStop(1, '#2A3150');
      x.fillStyle = g; x.fillRect(0, 0, VW, VH);
      x.fillStyle = '#3E4870'; for (let i = 0; i < 9; i++) x.fillRect(20 + i * 82, 110, 60, 110);
      x.fillStyle = '#566196'; for (let i = 0; i < 9; i++) x.fillRect(26 + i * 82, 116, 48, 46);
      x.fillStyle = '#F2B33D'; x.fillRect(VW / 2 - 70, 68, 140, 30); x.fillStyle = '#0B0E18'; x.font = '800 20px "IBM Plex Mono",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BLOCO H', VW / 2, 84);
      x.fillStyle = '#A8743A'; x.fillRect(0, GROUND, VW, VH - GROUND);
      x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < VW; i += 48) x.fillRect(i, GROUND, 2, VH - GROUND);
    }
    function limb(x0, y0, x1, y1, w, c) { x.strokeStyle = '#0B0E18'; x.lineWidth = w + 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke() }
    function drawF(f) {
      const [shirt, pants, hair] = f.colors, s = f.face, X = f.x, Y = f.y;
      x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(X, GROUND + 4, 30, 7, 0, 0, 7); x.fill();
      x.save(); x.translate(X, Y);
      if (f.act === 'ko') { x.rotate(-s * 1.35); x.translate(0, -8) }
      const sw = f.act === 'walk' ? Math.sin(f.walk * 14) * 10 : 0;
      const m = MOVES[f.act], prog = m ? Math.min(1, f.t / m.a1) : 0;
      // pernas
      const kick = f.act === 'chute';
      limb(-8, -44, -8 - sw - (kick ? 0 : 0), 0, 11, pants);
      if (kick) limb(8, -44, 8 + s * 58 * prog, -44 - 14 * prog, 11, pants); else limb(8, -44, 8 + sw, 0, 11, pants);
      // corpo
      x.fillStyle = shirt; x.strokeStyle = '#0B0E18'; x.lineWidth = 4; x.beginPath(); x.roundRect ? x.roundRect(-20, -92, 40, 52, 12) : x.rect(-20, -92, 40, 52); x.fill(); x.stroke();
      x.fillStyle = '#0B0E18'; x.font = '800 11px "IBM Plex Mono",monospace'; x.textAlign = 'center'; x.fillText('ECI', 0, -64);
      // braços
      if (f.act === 'block') { limb(s * 6, -84, s * 26, -100, 9, shirt); limb(-s * 6, -84, s * 22, -88, 9, shirt) }
      else if (f.act === 'soco') { limb(s * 10, -82, s * (18 + 44 * prog), -84, 9, shirt); limb(-s * 10, -82, -s * 4, -60, 9, shirt) }
      else if (f.act === 'hit') { limb(10, -82, 30, -100, 9, shirt); limb(-10, -82, -30, -100, 9, shirt) }
      else { limb(s * 10, -82, s * 22 - sw / 2, -60, 9, shirt); limb(-s * 10, -82, -s * 4 + sw / 2, -62, 9, shirt) }
      // cabeça
      x.fillStyle = '#F0C49A'; x.beginPath(); x.arc(0, -116, 24, 0, 7); x.fill(); x.stroke();
      x.fillStyle = hair; x.beginPath(); x.arc(0, -118, 25, Math.PI * 1.05, Math.PI * 1.95); x.fill();
      x.fillStyle = '#0B0E18';
      if (f.act === 'ko' || f.act === 'hit') { x.font = '800 12px monospace'; x.fillText('x', s * 6, -112); x.fillText('x', s * 16, -112) }
      else { x.beginPath(); x.arc(s * 6, -114, 3, 0, 7); x.arc(s * 16, -114, 3, 0, 7); x.fill() }
      x.restore();
    }
    function hud() {
      const bar = (X, w, hp, flip) => { x.fillStyle = '#0B0E18'; x.fillRect(X - 3, 14, w + 6, 22); x.fillStyle = '#E86A5C'; x.fillRect(X, 17, w, 16); x.fillStyle = '#FFD84D'; const ww = w * hp / 100; x.fillRect(flip ? X + w - ww : X, 17, ww, 16) };
      bar(20, 270, p1.hp, false); bar(VW - 290, 270, p2.hp, true);
      x.font = '800 13px "IBM Plex Mono",monospace'; x.textBaseline = 'top'; x.fillStyle = '#fff';
      x.textAlign = 'left'; x.fillText(p1.name + ' ' + '★'.repeat(p1.wins), 20, 40);
      x.textAlign = 'right'; x.fillText('★'.repeat(p2.wins) + ' ' + p2.name, VW - 20, 40);
      x.textAlign = 'center'; x.font = '800 26px "IBM Plex Mono",monospace'; x.fillStyle = '#FFD84D'; x.fillText(String(Math.max(0, Math.ceil(timeLeft))), VW / 2, 10);
    }
    function banner(t, sub) {
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 52px "Archivo","Arial Narrow",sans-serif';
      x.lineWidth = 8; x.lineJoin = 'round'; x.strokeStyle = '#0B0E18'; x.strokeText(t, VW / 2, VH / 2 - 20); x.fillStyle = '#FFD84D'; x.fillText(t, VW / 2, VH / 2 - 20);
      if (sub) { x.font = '600 16px "IBM Plex Sans",sans-serif'; x.fillStyle = '#E9ECF5'; x.fillText(sub, VW / 2, VH / 2 + 22) }
    }
    function draw() {
      stage();
      if (phase === 'menu') { banner('DUELO NO BLOCO H', 'Escolha o modo abaixo'); return }
      drawF(p1); drawF(p2);
      for (const s of sparks) { x.fillStyle = s.blocked ? '#8FA6FF' : '#FFD84D'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, r = i % 2 ? 8 : 20 * (1 - s.t); x.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r) } x.fill() }
      hud();
      if (msg) banner(msg, phase === 'over' ? 'Revanche? Escolha abaixo' : '');
    }
    function frame(ts) {
      if (!alive) return;
      const dt = Math.min(.04, (ts - last) / 1000 || 0); last = ts;
      step(dt); draw(); raf = requestAnimationFrame(frame);
    }

    const GAMEKEYS = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyJ', 'KeyK', 'KeyL', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    const kd = e => { if (GAMEKEYS.includes(e.code)) { keys[e.code] = true; e.preventDefault() } };
    const ku = e => { keys[e.code] = false };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    el.querySelector('.fl-menu').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) startMatch(+b.dataset.m) });
    el.querySelectorAll('.fl-pad button').forEach(b => {
      const k = b.dataset.k;
      const onp = e => { e.preventDefault(); pad[k] = true; b.classList.add('on'); try { b.setPointerCapture(e.pointerId) } catch (_) { } };
      const off = () => { pad[k] = false; b.classList.remove('on') };
      b.addEventListener('pointerdown', onp); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    });
    raf = requestAnimationFrame(frame);
    return {
      destroy() { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); el.innerHTML = '' },
      _state: () => ({ phase, p1, p2, round, msg })
    };
  }
  window.ECIFliperama = { mount };
})();
