/*
  Xadrez da Salinha — mesa de xadrez do Museu da ECI.
  Regras completas (roque, en passant, promoção, xeque-mate e afogamento),
  partida contra o bot ou entre duas pessoas no mesmo aparelho.
  Uso: ECIXadrez.mount(elemento) -> { destroy() }
*/
(function () {
  'use strict';

  /* ---------- motor ---------- */
  const KN = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const KG = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const BD = [[-1,-1],[-1,1],[1,-1],[1,1]];
  const RD = [[-1,0],[1,0],[0,-1],[0,1]];
  const isW = p => p !== '' && p === p.toUpperCase();
  const colorOf = p => p === '' ? null : (isW(p) ? 'w' : 'b');
  const on = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

  function fromFEN(fen) {
    const [pos, turn, cas, ep] = fen.split(' ');
    const b = [];
    for (const ch of pos.replace(/\//g, '')) {
      if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) b.push('');
      else b.push(ch);
    }
    const castle = { K: cas.includes('K'), Q: cas.includes('Q'), k: cas.includes('k'), q: cas.includes('q') };
    const epSq = ep === '-' ? -1 : (8 - +ep[1]) * 8 + (ep.charCodeAt(0) - 97);
    return { b, turn, castle, ep: epSq };
  }
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';

  function attacked(s, sq, by) {
    const b = s.b, r = sq >> 3, c = sq & 7;
    const P = by === 'w' ? 'P' : 'p', N = by === 'w' ? 'N' : 'n', B = by === 'w' ? 'B' : 'b',
      R = by === 'w' ? 'R' : 'r', Q = by === 'w' ? 'Q' : 'q', K = by === 'w' ? 'K' : 'k';
    const pr = by === 'w' ? r + 1 : r - 1;
    for (const dc of [-1, 1]) if (on(pr, c + dc) && b[pr * 8 + c + dc] === P) return true;
    for (const [dr, dc] of KN) if (on(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === N) return true;
    for (const [dr, dc] of KG) if (on(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === K) return true;
    for (const [dr, dc] of BD) {
      let rr = r + dr, cc = c + dc;
      while (on(rr, cc)) { const p = b[rr * 8 + cc]; if (p) { if (p === B || p === Q) return true; break } rr += dr; cc += dc }
    }
    for (const [dr, dc] of RD) {
      let rr = r + dr, cc = c + dc;
      while (on(rr, cc)) { const p = b[rr * 8 + cc]; if (p) { if (p === R || p === Q) return true; break } rr += dr; cc += dc }
    }
    return false;
  }
  function kingSq(s, color) { const k = color === 'w' ? 'K' : 'k'; return s.b.indexOf(k) }
  function inCheck(s, color) { return attacked(s, kingSq(s, color), color === 'w' ? 'b' : 'w') }

  function pseudo(s) {
    const b = s.b, me = s.turn, opp = me === 'w' ? 'b' : 'w', out = [];
    for (let f = 0; f < 64; f++) {
      const p = b[f]; if (!p || colorOf(p) !== me) continue;
      const r = f >> 3, c = f & 7, t = p.toLowerCase();
      if (t === 'p') {
        const dir = me === 'w' ? -1 : 1, startRow = me === 'w' ? 6 : 1, lastRow = me === 'w' ? 0 : 7;
        const push = (to, extra) => {
          if ((to >> 3) === lastRow) for (const pr of 'qrbn') out.push(Object.assign({ f, t: to, promo: pr }, extra));
          else out.push(Object.assign({ f, t: to }, extra));
        };
        if (on(r + dir, c) && !b[(r + dir) * 8 + c]) {
          push((r + dir) * 8 + c);
          if (r === startRow && !b[(r + 2 * dir) * 8 + c]) out.push({ f, t: (r + 2 * dir) * 8 + c, dbl: true });
        }
        for (const dc of [-1, 1]) {
          if (!on(r + dir, c + dc)) continue;
          const to = (r + dir) * 8 + c + dc;
          if (b[to] && colorOf(b[to]) === opp) push(to);
          else if (to === s.ep) out.push({ f, t: to, ep: true });
        }
      } else if (t === 'n' || t === 'k') {
        for (const [dr, dc] of (t === 'n' ? KN : KG)) {
          if (!on(r + dr, c + dc)) continue;
          const to = (r + dr) * 8 + c + dc;
          if (!b[to] || colorOf(b[to]) === opp) out.push({ f, t: to });
        }
        if (t === 'k') {
          const home = me === 'w' ? 60 : 4, K = me === 'w' ? 'K' : 'k', Q = me === 'w' ? 'Q' : 'q', rook = me === 'w' ? 'R' : 'r';
          if (f === home && !attacked(s, home, opp)) {
            if (s.castle[K] && b[home + 3] === rook && !b[home + 1] && !b[home + 2] &&
              !attacked(s, home + 1, opp) && !attacked(s, home + 2, opp)) out.push({ f, t: home + 2, castle: 'K' });
            if (s.castle[Q] && b[home - 4] === rook && !b[home - 1] && !b[home - 2] && !b[home - 3] &&
              !attacked(s, home - 1, opp) && !attacked(s, home - 2, opp)) out.push({ f, t: home - 2, castle: 'Q' });
          }
        }
      } else {
        const dirs = t === 'b' ? BD : t === 'r' ? RD : BD.concat(RD);
        for (const [dr, dc] of dirs) {
          let rr = r + dr, cc = c + dc;
          while (on(rr, cc)) {
            const to = rr * 8 + cc;
            if (!b[to]) out.push({ f, t: to });
            else { if (colorOf(b[to]) === opp) out.push({ f, t: to }); break }
            rr += dr; cc += dc;
          }
        }
      }
    }
    return out;
  }

  function make(s, m) {
    const b = s.b.slice(), p = b[m.f], me = s.turn;
    const castle = { K: s.castle.K, Q: s.castle.Q, k: s.castle.k, q: s.castle.q };
    b[m.t] = m.promo ? (me === 'w' ? m.promo.toUpperCase() : m.promo) : p;
    b[m.f] = '';
    if (m.ep) b[(m.f & ~7) + (m.t & 7)] = '';
    if (m.castle) {
      const home = me === 'w' ? 60 : 4;
      if (m.castle === 'K') { b[home + 1] = b[home + 3]; b[home + 3] = '' }
      else { b[home - 1] = b[home - 4]; b[home - 4] = '' }
    }
    if (p === 'K') { castle.K = castle.Q = false }
    if (p === 'k') { castle.k = castle.q = false }
    for (const sq of [m.f, m.t]) {
      if (sq === 63) castle.K = false; if (sq === 56) castle.Q = false;
      if (sq === 7) castle.k = false; if (sq === 0) castle.q = false;
    }
    return { b, turn: me === 'w' ? 'b' : 'w', castle, ep: m.dbl ? (m.f + m.t) / 2 : -1 };
  }

  function legal(s) { return pseudo(s).filter(m => !inCheck(make(s, m), s.turn)) }

  function perft(s, d) {
    if (d === 0) return 1;
    let n = 0; for (const m of legal(s)) n += perft(make(s, m), d - 1); return n;
  }

  /* ---------- bot ---------- */
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  function evaluate(s) { // positivo = bom para as brancas
    let sc = 0;
    for (let i = 0; i < 64; i++) {
      const p = s.b[i]; if (!p) continue;
      const t = p.toLowerCase(), w = isW(p), r = i >> 3, c = i & 7;
      let v = VAL[t];
      const center = 7 - (Math.abs(3.5 - r) + Math.abs(3.5 - c));
      if (t === 'n' || t === 'b') v += center * 4;
      if (t === 'q') v += center;
      if (t === 'p') v += (w ? 6 - r : r - 1) * 6 + (c > 1 && c < 6 ? center * 2 : 0);
      sc += w ? v : -v;
    }
    return sc;
  }
  function order(s, ms) {
    return ms.map(m => [m, (s.b[m.t] ? VAL[s.b[m.t].toLowerCase()] * 10 - VAL[s.b[m.f].toLowerCase()] : 0) + (m.promo === 'q' ? 800 : 0)])
      .sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
  function negamax(s, d, a, bt, ply) {
    const ms = legal(s);
    if (!ms.length) return inCheck(s, s.turn) ? -100000 + ply : 0;
    if (d === 0) return (s.turn === 'w' ? 1 : -1) * evaluate(s);
    let best = -Infinity;
    for (const m of order(s, ms)) {
      const v = -negamax(make(s, m), d - 1, -bt, -a, ply + 1);
      if (v > best) best = v; if (v > a) a = v; if (a >= bt) break;
    }
    return best;
  }
  function botMove(s, level) {
    const depth = level === 'veterano' ? 3 : 1, noise = level === 'veterano' ? 8 : 70;
    let best = null, bv = -Infinity;
    for (const m of order(s, legal(s))) {
      const v = -negamax(make(s, m), depth - 1, -Infinity, Infinity, 1) + Math.random() * noise;
      if (v > bv) { bv = v; best = m }
    }
    return best;
  }

  /* ---------- interface ---------- */
  const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟︎' };
  const sqName = i => 'abcdefgh'[i & 7] + (8 - (i >> 3));
  const CSS = `
.cx{display:grid;gap:12px;justify-items:center}
.cx-modes{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.cx-modes button{background:#1A2036;border:1px solid #3A4466;border-radius:8px;padding:6px 10px;font-size:.85rem;color:#C9CFE0}
.cx-modes button[aria-pressed="true"]{background:#FFD84D;color:#0B0E18;border-color:#0B0E18;font-weight:600}
.cx-board{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);width:min(440px,82vw,58vh);aspect-ratio:1;border:4px solid #0B0E18;outline:3px solid #6B4A2E;border-radius:4px;overflow:hidden}
.cx-board button{all:unset;position:relative;display:grid;place-items:center;font-size:min(42px,7.6vw,5.4vh);line-height:1;cursor:pointer}
.cx-board button.l{background:#EBD7B2}.cx-board button.d{background:#A9784C}
.cx-board button.last{box-shadow:inset 0 0 0 100px rgba(255,216,77,.35)}
.cx-board button.sel{box-shadow:inset 0 0 0 4px #2F5BD8}
.cx-board button.chk{background:radial-gradient(circle,#ff6b5a 0,#d43a2a 60%,transparent 75%)}
.cx-board button.to::after{content:"";position:absolute;width:26%;height:26%;border-radius:50%;background:rgba(11,14,24,.35)}
.cx-board button.cap::after{content:"";position:absolute;inset:6%;border-radius:50%;border:4px solid rgba(11,14,24,.35)}
.cx-board button:focus-visible{outline:3px solid #2F5BD8;outline-offset:-3px}
.cx-board .w{color:#FBF7EE;text-shadow:0 0 1px #0B0E18,0 0 1px #0B0E18,1px 1px 0 #0B0E18,-1px -1px 0 #0B0E18,1px -1px 0 #0B0E18,-1px 1px 0 #0B0E18}
.cx-board .b{color:#1B1F2E;text-shadow:0 0 1px #F4E9D6}
.cx-board small{position:absolute;left:3px;bottom:1px;font:600 10px "IBM Plex Mono",monospace;color:rgba(11,14,24,.55)}
.cx-status{font-family:"IBM Plex Mono",monospace;font-size:.9rem;color:#FFD84D;min-height:1.3em;text-align:center}
.cx-actions{display:flex;gap:8px}
.cx-actions button{background:#2A3150;border:2px solid #0B0E18;border-radius:8px;padding:6px 12px;font-size:.85rem}`;

  function mount(el) {
    if (!document.getElementById('cx-css')) { const st = document.createElement('style'); st.id = 'cx-css'; st.textContent = CSS; document.head.appendChild(st) }
    el.innerHTML = `<div class="cx">
      <div class="cx-modes" role="group" aria-label="Modo de jogo">
        <button type="button" data-m="calouro">Bot calouro</button>
        <button type="button" data-m="veterano">Bot veterano</button>
        <button type="button" data-m="dois">Dois jogadores</button>
      </div>
      <div class="cx-status" aria-live="polite"></div>
      <div class="cx-board" role="grid" aria-label="Tabuleiro"></div>
      <div class="cx-actions"><button type="button" data-a="undo">Desfazer</button><button type="button" data-a="new">Nova partida</button></div>
    </div>`;
    const boardEl = el.querySelector('.cx-board'), statusEl = el.querySelector('.cx-status');
    let mode = 'calouro', s, hist, sel = -1, moves = [], last = null, over = false, thinking = false, timer = 0, alive = true;

    function reset() { s = fromFEN(START); hist = []; sel = -1; last = null; over = false; thinking = false; clearTimeout(timer); draw() }
    function status() {
      const ms = legal(s), who = s.turn === 'w' ? 'Brancas' : 'Pretas';
      if (!ms.length) { over = true; return inCheck(s, s.turn) ? `Xeque-mate! ${s.turn === 'w' ? 'Pretas' : 'Brancas'} vencem.` : 'Empate por afogamento.' }
      if (s.b.every(p => !p || p.toLowerCase() === 'k')) { over = true; return 'Empate: só sobraram os reis.' }
      const chk = inCheck(s, s.turn) ? ' Xeque!' : '';
      if (thinking) return 'O bot está pensando…';
      if (mode === 'dois') return `Vez das ${who}.${chk}`;
      return (s.turn === 'w' ? 'Sua vez (brancas).' : 'Vez do bot.') + chk;
    }
    function draw() {
      moves = sel >= 0 ? legal(s).filter(m => m.f === sel) : [];
      const chkSq = inCheck(s, s.turn) ? kingSq(s, s.turn) : -1;
      let h = '';
      for (let i = 0; i < 64; i++) {
        const p = s.b[i], r = i >> 3, c = i & 7, mv = moves.find(m => m.t === i);
        const cls = [(r + c) % 2 ? 'd' : 'l', last && (last.f === i || last.t === i) ? 'last' : '', i === sel ? 'sel' : '', i === chkSq ? 'chk' : '', mv ? (p || mv.ep ? 'cap' : 'to') : ''].join(' ');
        const label = sqName(i) + (p ? ' ' + (isW(p) ? 'branca ' : 'preta ') + ({ k: 'rei', q: 'dama', r: 'torre', b: 'bispo', n: 'cavalo', p: 'peão' })[p.toLowerCase()] : '');
        h += `<button type="button" class="${cls}" data-sq="${i}" aria-label="${label}">${p ? `<span class="${isW(p) ? 'w' : 'b'}">${GLYPH[p.toLowerCase()]}</span>` : ''}${c === 0 ? `<small>${8 - r}</small>` : ''}</button>`;
      }
      boardEl.innerHTML = h;
      statusEl.textContent = status();
      el.querySelectorAll('.cx-modes button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === mode)));
    }
    function play(m) {
      hist.push(s); s = make(s, m); last = m; sel = -1; draw();
      if (!over && mode !== 'dois' && s.turn === 'b') {
        thinking = true; draw();
        timer = setTimeout(() => {
          if (!alive) return;
          const bm = botMove(s, mode); thinking = false;
          if (bm) { hist.push(s); s = make(s, bm); last = bm }
          draw();
        }, 120);
      }
    }
    function click(i) {
      if (over || thinking) return;
      if (mode !== 'dois' && s.turn !== 'w') return;
      const mv = moves.filter(m => m.t === i);
      if (mv.length) { play(mv.find(m => !m.promo || m.promo === 'q')); return }
      sel = s.b[i] && colorOf(s.b[i]) === s.turn && sel !== i ? i : -1; draw();
    }
    boardEl.addEventListener('click', e => { const b = e.target.closest('button[data-sq]'); if (b) click(+b.dataset.sq) });
    el.querySelector('.cx-modes').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) { mode = b.dataset.m; reset() } });
    el.querySelector('.cx-actions').addEventListener('click', e => {
      const a = e.target.closest('button[data-a]'); if (!a) return;
      if (a.dataset.a === 'new') reset();
      else if (hist.length && !thinking) {
        const n = mode === 'dois' ? 1 : (s.turn === 'w' ? 2 : 1);
        for (let k = 0; k < n && hist.length; k++) s = hist.pop();
        last = null; sel = -1; over = false; draw();
      }
    });
    reset();
    return { destroy() { alive = false; clearTimeout(timer); el.innerHTML = '' } };
  }

  const api = { mount, _engine: { fromFEN, legal, make, perft, inCheck, botMove, START } };
  if (typeof window !== 'undefined') window.ECIXadrez = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
