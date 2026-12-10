/*
  Torneio Neon — fliperama da Salinha do Museu da ECI.
  Jogo de luta original em 2D, com quatro personagens criados para o museu.
  Contra a CPU ou entre duas pessoas no mesmo teclado.
  Uso: ECIFliperama.mount(elemento) -> { destroy() }
*/
(function () {
  'use strict';
  const VW = 720, VH = 360, GROUND = 300, GRAV = 1500;
  const BASE = {
    soco: { dur: .26, a0: .07, a1: .15, reach: 62, dmg: 6, kb: 120, h: 82 },
    chute: { dur: .42, a0: .16, a1: .28, reach: 84, dmg: 10, kb: 220, h: 50 }
  };
  /* personagens originais: aparência, atributos e golpe especial */
  const CHARS = [
    { id: 'kaira', nome: 'KAIRA', origem: 'Monja das montanhas', esp: 'Rajada de energia', skin: '#E8B98F', top: '#F4F1E8', bottom: '#F4F1E8', hair: '#1A1410', acc: 'band', accCol: '#D8342A', belt: '#1B1F2E', w: 18, spd: 1, pow: 1, hp: 100, stage: 'dojo' },
    { id: 'bruto', nome: 'BRUTO', origem: 'Lutador mascarado', esp: 'Investida', skin: '#C98E62', top: '#2B5BD8', bottom: '#2B5BD8', hair: '#2B5BD8', acc: 'mask', accCol: '#FFD84D', belt: '#FFD84D', w: 25, spd: .82, pow: 1.25, hp: 115, stage: 'ringue' },
    { id: 'zefa', nome: 'ZEFA', origem: 'Capoeirista', esp: 'Meia-lua giratória', skin: '#8A5A3B', top: '#46B97A', bottom: '#F4F1E8', hair: '#1A1410', acc: 'puff', accCol: '#F2B33D', belt: '#F2B33D', w: 17, spd: 1.18, pow: .9, hp: 95, stage: 'praia' },
    { id: 'ronin', nome: 'RONIN-9', origem: 'Ciborgue ninja', esp: 'Salto fantasma', skin: '#9AA4BE', top: '#23283A', bottom: '#23283A', hair: '#23283A', acc: 'visor', accCol: '#4FF0FF', belt: '#C69BEA', w: 18, spd: 1.08, pow: 1, hp: 100, stage: 'cidade' }
  ];
  const byId = Object.fromEntries(CHARS.map(c => [c.id, c]));
  const SPECIAL = {
    kaira: { dur: .45, cd: 1.6 },
    bruto: { dur: .45, cd: 1.6, a0: .06, a1: .36, reach: 52, dmg: 13, kb: 320, h: 80 },
    zefa: { dur: .5, cd: 1.5, a0: .14, a1: .4, reach: 94, dmg: 11, kb: 220, h: 30 },
    ronin: { dur: .6, cd: 1.8, a0: .32, a1: .46, reach: 74, dmg: 11, kb: 240, h: 60 }
  };

  const CSS = `
.fl{display:grid;gap:10px;justify-items:center}
.fl [hidden]{display:none!important}
.fl canvas{width:min(720px,100%);aspect-ratio:2/1;background:#0B0E18;border:4px solid #0B0E18;outline:3px solid #8FA6FF;border-radius:8px;touch-action:none}
.fl-menu{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.fl-menu>button{background:#FFD84D;color:#0B0E18;border:2.5px solid #0B0E18;box-shadow:0 4px 0 #0B0E18;border-radius:10px;padding:8px 14px;font-weight:700}
.fl-sel{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;width:min(720px,100%)}
.fl-sel button{all:unset;cursor:pointer;display:grid;justify-items:center;gap:2px;padding:8px 6px;border-radius:10px;background:#1A2036;border:2.5px solid #3A4466;text-align:center}
.fl-sel button:hover,.fl-sel button:focus-visible{border-color:#FFD84D}
.fl-sel canvas{width:72px;height:72px;border:0;outline:0;border-radius:50%;background:#2A3150;aspect-ratio:1}
.fl-sel b{font:800 .85rem "IBM Plex Mono",monospace;color:#FFD84D}
.fl-sel span{font-size:.72rem;color:#C9CFE0;line-height:1.3}
.fl-sel em{font-style:normal;font-size:.68rem;color:#8FA6FF}
.fl-ask{font-weight:700;text-align:center}
.fl-help{font-family:"IBM Plex Mono",monospace;font-size:.75rem;color:#9AA4BE;text-align:center;line-height:1.5}
.fl-pad{display:none;gap:6px;justify-content:center;flex-wrap:wrap}
.fl-pad button{min-width:52px;height:50px;border-radius:12px;background:#2A3150;border:2.5px solid #0B0E18;box-shadow:0 3px 0 #0B0E18;font-weight:700;touch-action:none}
.fl-pad button.on{background:#FFD84D;color:#0B0E18}
@media (pointer:coarse){.fl-pad{display:flex}}
@media (max-width:560px){.fl-sel{grid-template-columns:repeat(2,minmax(0,1fr))}}`;

  /* ---------- desenho dos personagens (também usado nos retratos) ---------- */
  function limb(x, x0, y0, x1, y1, w, c) {
    x.lineCap = 'round'; x.strokeStyle = '#0B0E18'; x.lineWidth = w + 5; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
  }
  function head(x, ch, s, hurt, t) {
    x.lineWidth = 4; x.strokeStyle = '#0B0E18';
    if (ch.acc === 'puff') { x.fillStyle = ch.hair; x.beginPath(); x.arc(-s * 6, -138, 20, 0, 7); x.fill(); x.stroke() }
    x.fillStyle = ch.acc === 'mask' ? ch.top : ch.skin; x.beginPath(); x.arc(0, -116, 24, 0, 7); x.fill(); x.stroke();
    if (ch.acc === 'band') {
      x.fillStyle = ch.hair; x.beginPath(); x.arc(0, -118, 25, Math.PI * 1.05, Math.PI * 1.95); x.fill();
      x.fillStyle = ch.accCol; x.fillRect(-24, -126, 48, 7);
      x.strokeStyle = ch.accCol; x.lineWidth = 4; x.beginPath(); x.moveTo(-s * 22, -123); x.quadraticCurveTo(-s * 36, -126 + Math.sin(t * 9) * 4, -s * 46, -114 + Math.sin(t * 9) * 6); x.stroke();
    } else if (ch.acc === 'mask') {
      x.fillStyle = ch.accCol; x.beginPath(); x.moveTo(-6, -140); x.lineTo(0, -128); x.lineTo(6, -140); x.fill();
      x.fillStyle = '#F4F1E8'; x.beginPath(); x.ellipse(s * 6, -114, 6, 5, 0, 0, 7); x.ellipse(s * 17, -114, 5, 5, 0, 0, 7); x.fill();
      x.strokeStyle = ch.accCol; x.lineWidth = 2; x.beginPath(); x.ellipse(s * 6, -114, 7, 6, 0, 0, 7); x.stroke();
    } else if (ch.acc === 'puff') {
      x.fillStyle = ch.accCol; x.fillRect(-23, -128, 46, 5);
    } else if (ch.acc === 'visor') {
      x.fillStyle = '#23283A'; x.beginPath(); x.arc(0, -118, 25, Math.PI * 0.95, Math.PI * 2.05); x.fill();
      x.fillStyle = ch.accCol; x.shadowColor = ch.accCol; x.shadowBlur = 10; x.fillRect(s > 0 ? -2 : -24, -120, 26, 7); x.shadowBlur = 0;
    }
    x.fillStyle = '#0B0E18';
    if (ch.acc === 'visor') return;
    if (hurt) { x.font = '800 12px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('x', s * 6, -113); x.fillText('x', s * 17, -113) }
    else { x.beginPath(); x.arc(s * 6, -114, 3, 0, 7); x.arc(s * 17, -114, 3, 0, 7); x.fill() }
  }
  function body(x, ch, s) {
    const w = ch.w;
    x.fillStyle = ch.top; x.strokeStyle = '#0B0E18'; x.lineWidth = 4; x.beginPath();
    if (x.roundRect) x.roundRect(-w, -92, w * 2, 52, 12); else x.rect(-w, -92, w * 2, 52); x.fill(); x.stroke();
    x.fillStyle = ch.belt; x.fillRect(-w + 2, -50, w * 2 - 4, 7);
    if (ch.id === 'kaira') { x.strokeStyle = '#C9C2B0'; x.lineWidth = 2; x.beginPath(); x.moveTo(-8, -90); x.lineTo(s * 6, -60); x.stroke() }
    if (ch.id === 'ronin') { x.strokeStyle = ch.accCol; x.lineWidth = 2; x.beginPath(); x.moveTo(-w + 6, -80); x.lineTo(w - 6, -80); x.moveTo(-w + 6, -70); x.lineTo(w - 6, -70); x.stroke() }
  }

  function portrait(cv, ch) {
    const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height);
    x.save(); x.translate(cv.width / 2, cv.height + 34); x.scale(.95, .95);
    body(x, ch, 1); head(x, ch, 1, false, 0); x.restore();
  }

  function fighter(ch, x, face) {
    return { ch, x, y: GROUND, vx: 0, vy: 0, face, hp: ch.hp, act: 'idle', t: 0, hit: false, stun: 0, wins: 0, walk: 0, cd: 0, shot: false, ghost: 0 };
  }

  function mount(el) {
    if (!document.getElementById('fl-css')) { const st = document.createElement('style'); st.id = 'fl-css'; st.textContent = CSS; document.head.appendChild(st) }
    el.innerHTML = `<div class="fl">
      <canvas width="${VW}" height="${VH}" aria-label="Torneio Neon"></canvas>
      <div class="fl-menu"><button type="button" data-m="1">1 jogador (contra a CPU)</button><button type="button" data-m="2">2 jogadores</button></div>
      <div class="fl-ask" hidden></div>
      <div class="fl-sel" hidden></div>
      <div class="fl-pad" aria-label="Controles do jogador 1">
        <button type="button" data-k="l">◀</button><button type="button" data-k="r">▶</button><button type="button" data-k="u">▲</button>
        <button type="button" data-k="b">DEF</button><button type="button" data-k="p">SOCO</button><button type="button" data-k="k">CHUTE</button><button type="button" data-k="h">ESP</button>
      </div>
      <div class="fl-help">Jogador 1: A D andar · W pular · S defender · F soco · G chute · H especial<br>Jogador 2: ← → andar · ↑ pular · ↓ defender · J soco · K chute · L especial<br>Contra a CPU, as setas e J K L também controlam o jogador 1.</div>
    </div>`;
    const cv = el.querySelector('canvas'), x = cv.getContext('2d');
    const menu = el.querySelector('.fl-menu'), sel = el.querySelector('.fl-sel'), ask = el.querySelector('.fl-ask');
    const keys = {}, pad = {}, tap = {};
    let players = 0, p1, p2, round = 1, timeLeft = 60, phase = 'menu', phaseT = 0, last = 0, raf = 0, alive = true, msg = '', clock = 0;
    let picks = [], stageId = 'dojo';
    const sparks = [], shots = [];

    sel.innerHTML = CHARS.map(c => `<button type="button" data-c="${c.id}"><canvas width="96" height="96"></canvas><b>${c.nome}</b><span>${c.origem}</span><em>Especial: ${c.esp}</em></button>`).join('');
    sel.querySelectorAll('button').forEach(b => portrait(b.querySelector('canvas'), byId[b.dataset.c]));

    function input(id) {
      const k = new Proxy({}, { get: (_, c) => keys[c] || tap[c] });
      if (id === 1) {
        const solo = players === 1;
        return {
          l: k.KeyA || (solo && k.ArrowLeft) || pad.l, r: k.KeyD || (solo && k.ArrowRight) || pad.r,
          u: k.KeyW || (solo && k.ArrowUp) || pad.u, b: k.KeyS || (solo && k.ArrowDown) || pad.b,
          p: k.KeyF || (solo && k.KeyJ) || pad.p, k: k.KeyG || (solo && k.KeyK) || pad.k, h: k.KeyH || (solo && k.KeyL) || pad.h
        };
      }
      return { l: k.ArrowLeft, r: k.ArrowRight, u: k.ArrowUp, b: k.ArrowDown, p: k.KeyJ, k: k.KeyK, h: k.KeyL };
    }
    let cpuT = 0, cpuPlan = {};
    function cpu(me, op, dt) {
      cpuT -= dt;
      const d = Math.abs(op.x - me.x), threat = (BASE[op.act] || op.act === 'esp') && d < 120;
      if (cpuT <= 0) {
        cpuT = .12 + Math.random() * .18; cpuPlan = {};
        const r = Math.random();
        if (threat && r < .5) cpuPlan.b = 1;
        else if (me.cd <= 0 && r < .14) cpuPlan.h = 1;
        else if (d > 85) { cpuPlan[op.x > me.x ? 'r' : 'l'] = 1; if (Math.random() < .06) cpuPlan.u = 1 }
        else if (d < 40 && r < .3) cpuPlan[op.x > me.x ? 'l' : 'r'] = 1;
        else if (r < .55) cpuPlan.p = 1; else if (r < .85) cpuPlan.k = 1; else cpuPlan.u = 1;
      }
      return cpuPlan;
    }

    function showSelect(n) {
      players = n; picks = []; phase = 'select'; menu.hidden = true; sel.hidden = false; ask.hidden = false;
      ask.textContent = n === 1 ? 'Escolha seu personagem' : 'Jogador 1: escolha seu personagem';
      sel.querySelector('button').focus();
    }
    function pick(id) {
      picks.push(id);
      if (players === 2 && picks.length === 1) { ask.textContent = 'Jogador 2: escolha seu personagem'; return }
      if (players === 1) { const others = CHARS.filter(c => c.id !== id); picks.push(others[Math.floor(Math.random() * others.length)].id) }
      sel.hidden = true; ask.hidden = true; startMatch();
    }
    function newRound() {
      p1.x = 200; p2.x = 520;
      for (const f of [p1, p2]) { f.y = GROUND; f.vx = f.vy = 0; f.hp = f.ch.hp; f.act = 'idle'; f.t = 0; f.stun = 0; f.cd = 0; f.ghost = 0 }
      shots.length = 0; sparks.length = 0;
      timeLeft = 60; phase = 'intro'; phaseT = 1.6; msg = `ROUND ${round}`;
    }
    function startMatch() {
      round = 1;
      p1 = fighter(byId[picks[0]], 200, 1); p2 = fighter(byId[picks[1]], 520, -1);
      if (players === 1) p2.cpu = true;
      stageId = p2.ch.stage;
      newRound(); cv.focus && cv.focus();
    }

    function startAttack(f, kind) { f.act = kind; f.t = 0; f.hit = false; f.shot = false }
    function tryHit(f, o, m) {
      if (f.hit || f.t < m.a0 || f.t > m.a1) return;
      if (Math.abs(o.x - f.x) > m.reach || Math.abs(o.y - f.y) > 70 || o.ghost > 0) return;
      f.hit = true; land(f, o, Math.round(m.dmg * f.ch.pow), m.kb, o.y - m.h);
    }
    function land(f, o, dmg, kb, sy) {
      const blocked = o.act === 'block';
      o.hp = Math.max(0, o.hp - (blocked ? Math.ceil(dmg * .2) : dmg));
      o.vx = (o.x > f.x ? 1 : -1) * (blocked ? kb * .5 : kb);
      if (!blocked) { o.stun = .3; o.act = 'hit' }
      sparks.push({ x: (f.x + o.x) / 2, y: sy, t: .25, blocked });
    }

    function update(f, o, inp, dt) {
      f.cd = Math.max(0, f.cd - dt); if (f.ghost > 0) f.ghost -= dt;
      if (f.act !== 'esp') f.face = o.x > f.x ? 1 : -1;
      const air = f.y < GROUND;
      if (f.stun > 0) { f.stun -= dt; f.act = 'hit' }
      else if (BASE[f.act]) {
        const m = BASE[f.act]; f.t += dt; tryHit(f, o, m);
        if (f.t >= m.dur) { f.act = 'idle'; f.t = 0 }
        f.vx *= .8;
      } else if (f.act === 'esp') {
        const sp = SPECIAL[f.ch.id]; f.t += dt;
        if (f.ch.id === 'kaira') {
          f.vx = 0;
          if (!f.shot && f.t >= .2) { f.shot = true; shots.push({ x: f.x + f.face * 40, y: f.y - 82, vx: f.face * 430, owner: f, t: 0 }) }
        } else if (f.ch.id === 'bruto') {
          f.vx = f.t > sp.a0 && f.t < sp.a1 ? f.face * 520 : 0; tryHit(f, o, sp);
        } else if (f.ch.id === 'zefa') {
          f.vx = f.face * 60; tryHit(f, o, sp);
        } else if (f.ch.id === 'ronin') {
          if (!f.shot && f.t >= .15) { f.shot = true; f.ghost = .25; const side = o.x > VW / 2 ? -1 : 1; f.x = Math.max(40, Math.min(VW - 40, o.x + side * 60)); f.face = o.x > f.x ? 1 : -1 }
          f.vx = 0; if (f.t > .15) tryHit(f, o, sp);
        }
        if (f.t >= sp.dur) { f.act = 'idle'; f.t = 0; f.cd = sp.cd }
      } else if (inp.b && !air) { f.act = 'block'; f.vx = 0 }
      else {
        if (inp.p) startAttack(f, 'soco');
        else if (inp.k) startAttack(f, 'chute');
        else if (inp.h && f.cd <= 0 && !air) startAttack(f, 'esp');
        else {
          const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
          f.vx = dir * 230 * f.ch.spd; f.act = dir ? 'walk' : 'idle'; if (dir) f.walk += dt;
          if (inp.u && !air) f.vy = -560;
        }
      }
      if (f.stun > 0) f.vx *= .9;
      f.vy += GRAV * dt; f.y += f.vy * dt; if (f.y > GROUND) { f.y = GROUND; f.vy = 0 }
      f.x = Math.max(40, Math.min(VW - 40, f.x + f.vx * dt));
    }

    function endMatch() {
      phase = 'over';
      const w = p1.wins === 2 ? p1 : p2;
      msg = w.ch.nome + ' VENCE!';
      menu.hidden = false;
      menu.innerHTML = `<button type="button" data-a="rev">Revanche</button><button type="button" data-a="sel">Trocar personagens</button><button type="button" data-m="${players === 1 ? 2 : 1}">${players === 1 ? '2 jogadores' : '1 jogador (contra a CPU)'}</button>`;
    }
    function step(dt) {
      clock += dt;
      if (phase === 'menu' || phase === 'select' || phase === 'over') return;
      phaseT -= dt;
      if (phase === 'intro') { if (phaseT <= 0) { phase = 'fight'; msg = 'LUTEM!'; phaseT = .8 } return }
      if (phase === 'end') { if (phaseT <= 0) { if (p1.wins === 2 || p2.wins === 2) endMatch(); else { round++; newRound() } } return }
      if (phaseT <= 0) msg = '';
      timeLeft -= dt;
      const i1 = input(1), i2 = players === 1 ? cpu(p2, p1, dt) : input(2);
      update(p1, p2, i1, dt); update(p2, p1, i2, dt);
      for (const s of shots) {
        s.x += s.vx * dt; s.t += dt;
        const o = s.owner === p1 ? p2 : p1;
        if (!s.done && Math.abs(s.x - o.x) < 28 && o.y > GROUND - 60 && o.ghost <= 0) { s.done = true; land(s.owner, o, Math.round(12 * s.owner.ch.pow), 200, s.y) }
      }
      for (let i = shots.length - 1; i >= 0; i--) if (shots[i].done || shots[i].x < -40 || shots[i].x > VW + 40) shots.splice(i, 1);
      if (Math.abs(p1.x - p2.x) < 46 && Math.abs(p1.y - p2.y) < 60 && p1.ghost <= 0 && p2.ghost <= 0) {
        const push = (46 - Math.abs(p1.x - p2.x)) / 2 * (p1.x < p2.x ? 1 : -1); p1.x -= push; p2.x += push;
      }
      if (p1.hp <= 0 || p2.hp <= 0 || timeLeft <= 0) {
        const r1 = p1.hp / p1.ch.hp, r2 = p2.hp / p2.ch.hp;
        const w = r1 === r2 ? null : (r1 > r2 ? p1 : p2);
        if (w) w.wins++;
        msg = p1.hp <= 0 || p2.hp <= 0 ? 'K.O.!' : (w ? 'TEMPO!' : 'EMPATE!');
        for (const f of [p1, p2]) if (f.hp <= 0) f.act = 'ko';
        phase = 'end'; phaseT = 2;
      }
      for (const s of sparks) s.t -= dt;
      while (sparks.length && sparks[0].t <= 0) sparks.shift();
    }

    /* ---------- cenários ---------- */
    function stage() {
      const sky = { dojo: ['#F2B9A0', '#F7E2C8'], ringue: ['#14182A', '#2A3150'], praia: ['#7FC8F0', '#CDEBFA'], cidade: ['#1A1030', '#3A1F5C'] }[stageId] || ['#1E2440', '#2A3150'];
      const g = x.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); x.fillStyle = g; x.fillRect(0, 0, VW, VH);
      if (stageId === 'dojo') {
        x.fillStyle = '#9BA6B8'; x.beginPath(); x.moveTo(0, 200); x.lineTo(140, 110); x.lineTo(260, 190); x.lineTo(400, 90); x.lineTo(560, 200); x.lineTo(720, 130); x.lineTo(720, 230); x.lineTo(0, 230); x.fill();
        x.fillStyle = '#7A2E22'; x.fillRect(80, 150, 560, 16); x.fillStyle = '#5A4636'; for (let i = 0; i < 6; i++) x.fillRect(100 + i * 104, 166, 14, 134);
        x.fillStyle = '#C9A46A'; x.fillRect(0, GROUND, VW, VH - GROUND); x.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < VW; i += 90) x.fillRect(i, GROUND, 3, VH - GROUND);
      } else if (stageId === 'ringue') {
        x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(120 + i * 120, 0); x.lineTo(60 + i * 120, 260); x.lineTo(180 + i * 120, 260); x.fill() }
        x.fillStyle = '#3A4466'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(10 + i * 18, 236 + (i % 3) * 6, 9, 0, 7); x.fill() }
        x.strokeStyle = '#E86A5C'; x.lineWidth = 4; for (const y of [212, 238, 264]) { x.beginPath(); x.moveTo(0, y); x.lineTo(VW, y); x.stroke() }
        x.fillStyle = '#E9ECF5'; x.fillRect(0, GROUND, VW, VH - GROUND); x.fillStyle = '#2B5BD8'; x.fillRect(0, GROUND + 40, VW, 20);
      } else if (stageId === 'praia') {
        x.fillStyle = '#3B8F5A'; x.beginPath(); x.moveTo(380, 210); x.quadraticCurveTo(470, 40, 560, 210); x.fill();
        x.fillStyle = '#2F7FB8'; x.fillRect(0, 205, VW, 40); x.strokeStyle = '#E9F6FF'; x.lineWidth = 3;
        for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(30 + i * 64 + Math.sin(clock + i) * 6, 225, 12, Math.PI, 0); x.stroke() }
        x.fillStyle = '#F2D9A0'; x.fillRect(0, 245, VW, 55);
        x.fillStyle = '#F4F1E8'; x.fillRect(0, GROUND, VW, VH - GROUND); x.strokeStyle = '#1B1F2E'; x.lineWidth = 6;
        x.beginPath(); for (let i = -1; i < 16; i++) { const x0 = i * 50; x.moveTo(x0, GROUND + 30); x.quadraticCurveTo(x0 + 25, GROUND + 6, x0 + 50, GROUND + 30) } x.stroke();
      } else {
        x.fillStyle = '#FFD84D'; x.beginPath(); x.arc(600, 70, 28, 0, 7); x.fill();
        for (let i = 0; i < 12; i++) { const h = 80 + (i * 53) % 120; x.fillStyle = i % 2 ? '#241640' : '#2E1D52'; x.fillRect(i * 64, 260 - h, 58, h + 40);
          x.fillStyle = i % 3 ? '#4FF0FF' : '#C69BEA'; for (let k = 0; k < 5; k++) if ((i + k) % 3) x.fillRect(i * 64 + 8 + (k % 3) * 16, 270 - h + 14 + Math.floor(k / 3) * 22, 8, 10) }
        x.fillStyle = '#3E4458'; x.fillRect(0, GROUND, VW, VH - GROUND); x.fillStyle = '#4FF0FF'; x.fillRect(0, GROUND, VW, 3);
      }
    }
    function drawF(f) {
      const ch = f.ch, s = f.face, X = f.x, Y = f.y;
      x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(X, GROUND + 4, 30, 7, 0, 0, 7); x.fill();
      x.save(); x.translate(X, Y);
      if (f.ghost > 0) x.globalAlpha = .35;
      if (f.act === 'ko') { x.rotate(-s * 1.35); x.translate(0, -8) }
      const sw = f.act === 'walk' ? Math.sin(f.walk * 14) * 10 : 0;
      const m = BASE[f.act], prog = m ? Math.min(1, f.t / m.a1) : 0;
      const esp = f.act === 'esp', sp = SPECIAL[ch.id];
      const ep = esp ? Math.min(1, f.t / (sp.a1 || .3)) : 0;
      const crouch = esp && ch.id === 'zefa' ? 24 : 0;
      x.translate(0, crouch);
      // pernas
      if (f.act === 'chute' || (esp && ch.id === 'ronin' && f.t > .3)) { const pr = f.act === 'chute' ? prog : Math.min(1, (f.t - .3) / .12); limb(x, -8, -44, -8, 0, 11, ch.bottom); limb(x, 8, -44, 8 + s * 58 * pr, -44 - 14 * pr, 11, ch.bottom) }
      else if (esp && ch.id === 'zefa') { const a = f.t * 18; limb(x, -8, -44, -14, 0, 11, ch.bottom); limb(x, 8, -44, 8 + Math.cos(a) * 66, -30 + Math.sin(a) * 12, 11, ch.bottom) }
      else { limb(x, -8, -44, -8 - sw, 0, 11, ch.bottom); limb(x, 8, -44, 8 + sw, 0, 11, ch.bottom) }
      body(x, ch, s);
      // braços
      const arm = ch.id === 'ronin' ? '#3E4458' : ch.skin;
      if (f.act === 'block') { limb(x, s * 6, -84, s * 26, -100, 9, arm); limb(x, -s * 6, -84, s * 22, -88, 9, arm) }
      else if (f.act === 'soco') { limb(x, s * 10, -82, s * (18 + 44 * prog), -84, 9, arm); limb(x, -s * 10, -82, -s * 4, -60, 9, arm) }
      else if (esp && ch.id === 'kaira') { const e = Math.min(1, f.t / .2); limb(x, s * 10, -84, s * (20 + 26 * e), -84, 9, arm); limb(x, -s * 6, -80, s * (16 + 26 * e), -78, 9, arm) }
      else if (esp && ch.id === 'bruto') { limb(x, s * 10, -84, s * (30 + 30 * ep), -86, 11, arm); limb(x, -s * 10, -84, s * (24 + 26 * ep), -76, 11, arm) }
      else if (f.act === 'hit' || f.act === 'ko') { limb(x, 10, -82, 30, -100, 9, arm); limb(x, -10, -82, -30, -100, 9, arm) }
      else if (esp) { limb(x, s * 10, -82, -s * 20, -100, 9, arm); limb(x, -s * 10, -82, -s * 30, -96, 9, arm) }
      else { limb(x, s * 10, -82, s * 22 - sw / 2, -60, 9, arm); limb(x, -s * 10, -82, -s * 4 + sw / 2, -62, 9, arm) }
      head(x, ch, s, f.act === 'ko' || f.act === 'hit', clock);
      x.restore();
    }
    function hud() {
      const bar = (X, w, f, flip) => {
        const hp = f.hp / f.ch.hp;
        x.fillStyle = '#0B0E18'; x.fillRect(X - 3, 14, w + 6, 22); x.fillStyle = '#E86A5C'; x.fillRect(X, 17, w, 16);
        x.fillStyle = '#FFD84D'; const ww = w * hp; x.fillRect(flip ? X + w - ww : X, 17, ww, 16);
        x.fillStyle = f.cd <= 0 ? '#4FF0FF' : '#3E4458'; const cw = 80 * (1 - f.cd / SPECIAL[f.ch.id].cd); x.fillRect(flip ? X + w - cw : X, 58, cw, 5);
      };
      bar(20, 270, p1, false); bar(VW - 290, 270, p2, true);
      x.font = '800 13px "IBM Plex Mono",monospace'; x.textBaseline = 'top'; x.lineWidth = 4; x.strokeStyle = '#0B0E18'; x.lineJoin = 'round';
      const t1 = p1.ch.nome + ' ' + '★'.repeat(p1.wins), t2 = '★'.repeat(p2.wins) + ' ' + p2.ch.nome + (p2.cpu ? ' (CPU)' : '');
      x.textAlign = 'left'; x.strokeText(t1, 20, 39); x.fillStyle = '#fff'; x.fillText(t1, 20, 39);
      x.textAlign = 'right'; x.strokeText(t2, VW - 20, 39); x.fillText(t2, VW - 20, 39);
      const tt = String(Math.max(0, Math.ceil(timeLeft)));
      x.textAlign = 'center'; x.font = '800 26px "IBM Plex Mono",monospace'; x.strokeText(tt, VW / 2, 10); x.fillStyle = '#FFD84D'; x.fillText(tt, VW / 2, 10);
    }
    function banner(t, sub) {
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 52px "Archivo","Arial Narrow",sans-serif';
      x.lineWidth = 8; x.lineJoin = 'round'; x.strokeStyle = '#0B0E18'; x.strokeText(t, VW / 2, VH / 2 - 20); x.fillStyle = '#FFD84D'; x.fillText(t, VW / 2, VH / 2 - 20);
      if (sub) { x.font = '600 16px "IBM Plex Sans",sans-serif'; x.lineWidth = 4; x.strokeText(sub, VW / 2, VH / 2 + 24); x.fillStyle = '#E9ECF5'; x.fillText(sub, VW / 2, VH / 2 + 24) }
    }
    function title() {
      const g = x.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#1A1030'); g.addColorStop(1, '#2A3150'); x.fillStyle = g; x.fillRect(0, 0, VW, VH);
      CHARS.forEach((c, i) => { x.save(); x.translate(130 + i * 153, 340 + Math.sin(clock * 2 + i) * 3); x.scale(.85, .85); body(x, c, i < 2 ? 1 : -1); head(x, c, i < 2 ? 1 : -1, false, clock); x.restore() });
      banner('TORNEIO NEON', phase === 'select' ? 'Escolha abaixo' : 'Escolha o modo abaixo');
    }
    function draw() {
      if (phase === 'menu' || phase === 'select') { title(); return }
      stage();
      drawF(p1); drawF(p2);
      for (const s of shots) { x.fillStyle = '#4FF0FF'; x.shadowColor = '#4FF0FF'; x.shadowBlur = 16; x.beginPath(); x.arc(s.x, s.y, 13 + Math.sin(s.t * 30) * 2, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = '#fff'; x.beginPath(); x.arc(s.x, s.y, 6, 0, 7); x.fill() }
      for (const s of sparks) { x.fillStyle = s.blocked ? '#8FA6FF' : '#FFD84D'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, r = i % 2 ? 8 : 20 * (1 - s.t); x.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r) } x.fill() }
      hud();
      if (msg) banner(msg, phase === 'over' ? 'Escolha abaixo' : '');
    }
    function frame(ts) {
      if (!alive) return;
      const dt = Math.min(.04, (ts - last) / 1000 || 0); last = ts;
      step(dt); for (const c in tap) tap[c] = false; draw(); raf = requestAnimationFrame(frame);
    }

    const GAMEKEYS = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    const kd = e => { if (phase !== 'menu' && phase !== 'select' && GAMEKEYS.includes(e.code)) { keys[e.code] = true; tap[e.code] = true; e.preventDefault() } };
    const ku = e => { keys[e.code] = false };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    menu.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) showSelect(+b.dataset.m);
      else if (b.dataset.a === 'rev') { menu.hidden = true; p1.wins = p2.wins = 0; round = 1; newRound() }
      else if (b.dataset.a === 'sel') showSelect(players);
    });
    sel.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) pick(b.dataset.c) });
    el.querySelectorAll('.fl-pad button').forEach(b => {
      const k = b.dataset.k;
      const onp = e => { e.preventDefault(); pad[k] = true; b.classList.add('on'); try { b.setPointerCapture(e.pointerId) } catch (_) { } };
      const off = () => { pad[k] = false; b.classList.remove('on') };
      b.addEventListener('pointerdown', onp); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    });
    raf = requestAnimationFrame(frame);
    return {
      destroy() { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); el.innerHTML = '' },
      _state: () => ({ phase, p1, p2, round, msg, stageId })
    };
  }
  window.ECIFliperama = { mount, CHARS };
})();
