/* Bataillons — moteur pur. Duel : occuper des bases reliées à son QG, contrôler des régions, prendre le QG adverse. */
(function (root, f) { var x = f(); if (typeof module !== 'undefined' && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var TR = [ { e: '🦊', n: 'Renard', d: 'Va sur n\'importe quelle troupe, mais n\'importe laquelle peut le recouvrir' }, { e: '🐿', n: 'Écureuil', d: 'Pioche 2 troupes' }, { e: '🦆', n: 'Canard', d: 'Pose une troupe de plus' }, { e: '🐗', n: 'Sanglier', d: 'Défausse une troupe ennemie voisine' },
    { e: '🦅', n: 'Aigle', d: 'Se pose sur n\'importe quelle base, même non reliée (pas sur le QG)' }, { e: '🦝', n: 'Raton', d: 'Défausse une troupe au hasard du chevalet adverse' }, { e: '🦌', n: 'Cerf', d: 'Pioche 1 troupe' }, { e: '🐻', n: 'Ours', d: 'Aucun effet, mais la plus forte' } ];
  var BASE = { pio: { s: '+1', n: 'Dépôt', d: 'pioche 1 troupe' }, rap: { s: '↩', n: 'Bivouac', d: 'reprends une autre de tes troupes visibles' }, cim: { s: '♻', n: 'Infirmerie', d: 'reprends une de tes troupes défaussées' }, neu: { s: '∅', n: 'Marécage', d: 'les troupes posées ici n\'ont pas d\'effet' } };
  /* Terrains originaux, symétriques par demi-tour. Q0 = QG du bas, Q1 = QG du haut. */
  var CARTES = {
    prairie: { n: 'Prairie', obj: 7, b: { a: [18, 20], b: [50, 20], c: [82, 20], d: [34, 35], e: [66, 35], f: [12, 50], g: [50, 50], h: [88, 50], i: [34, 65], j: [66, 65], k: [18, 80], l: [50, 80], m: [82, 80] }, sp: {},
      l: 'ab bc ad bd be ce af ch df dg eg eh fi gi gj hj fk hm ik il jl jm kl lm'.split(' '), q: ['klm', 'abc'], r: { abd: 1, bce: 1, bdge: 2, adf: 1, ceh: 1, fdgi: 2, hegj: 2, fik: 1, hjm: 1, gilj: 2, ikl: 1, jlm: 1 } },
    archipel: { n: 'Archipel', obj: 6, b: { a: [30, 20], b: [70, 20], c: [12, 35], d: [50, 35], e: [88, 35], f: [30, 50], g: [70, 50], h: [12, 65], i: [50, 65], j: [88, 65], k: [30, 80], l: [70, 80] }, sp: { c: 'pio', j: 'pio', e: 'rap', h: 'rap' },
      l: 'ab ac ad bd be cf df dg eg fg ch ej fh fi gi gj hk ik il jl kl'.split(' '), q: ['kl', 'ab'], r: { abd: 1, acfd: 2, bdge: 2, dfg: 1, fgi: 1, cfh: 1, egj: 1, fhki: 2, gilj: 2, ikl: 1 } },
    volcan: { n: 'Volcan', obj: 7, b: { a: [50, 20], b: [15, 30], c: [85, 30], d: [50, 38], e: [20, 50], f: [80, 50], g: [50, 62], h: [15, 70], i: [85, 70], j: [50, 80] }, sp: { d: 'cim', g: 'cim', e: 'neu', f: 'neu' },
      l: 'ab ac ad bd cd be cf de df eg fg eh fi gh gi gj hj ij'.split(' '), q: ['hij', 'abc'], r: { abd: 1, acd: 1, bde: 2, cdf: 2, degf: 3, egh: 2, fgi: 2, ghj: 1, gij: 1 } }
  };
  Object.keys(CARTES).forEach(function (k) { var c = CARTES[k]; c.v = { Q0: c.q[0].split(''), Q1: c.q[1].split('') }; Object.keys(c.b).forEach(function (b) { c.v[b] = c.l.filter(function (l) { return l.indexOf(b) >= 0; }).map(function (l) { return l.replace(b, ''); }); if (c.q[0].indexOf(b) >= 0) c.v[b].push('Q0'); if (c.q[1].indexOf(b) >= 0) c.v[b].push('Q1'); }); });
  function C(G) { return CARTES[G.opt.terrain]; }
  function newRound(G) {
    var prem = rnd(2), sac = [0, 1].map(function () { var t = []; for (var v = 0; v < 8; v++) t.push(v, v, v); melange(t); return t.slice(4); });
    G.R = { phase: 'jeu', turn: prem, sac: sac, chev: [0, 1].map(function (p) { return sac[p].splice(0, p === prem ? 3 : 4).sort(); }), def: [[], []], pile: {}, pris: {}, med: [0, 0], file: [], der: null };
    Object.keys(C(G).b).forEach(function (b) { G.R.pile[b] = []; });
  }
  function haut(R, b) { var s = R.pile[b]; return s && s.length ? s[s.length - 1] : null; }
  function reliees(G, p) {      // bases et QG adverse atteignables depuis le QG de p par ses propres bases
    var R = G.R, v = C(G).v, vu = {}, f = ['Q' + p], ok = {}, x;
    while (f.length) { x = f.pop(); v[x].forEach(function (y) { ok[y] = 1; if (!vu[y] && y[0] !== 'Q') { var h = haut(R, y); if (h && h.p === p) { vu[y] = 1; f.push(y); } } }); }
    delete ok['Q' + p]; return ok;
  }
  function poses(G, p, v) {
    var R = G.R, ok = reliees(G, p), o = [];
    Object.keys(R.pile).forEach(function (b) { if (!ok[b] && v !== 4) return; var h = haut(R, b); if (!h || h.p === p || v === 0 || h.v < v) o.push(b); });
    if (ok['Q' + (1 - p)]) o.push('Q' + (1 - p)); return o;
  }
  function attend(G) { return G.R.phase === 'over' ? [] : [G.R.turn]; }
  function nom(G, p) { return G.seats[p].name.replace(/[<&]/g, ''); }
  function pioche(G, p, n) { var R = G.R, k = 0; while (n-- > 0 && R.sac[p].length && R.chev[p].length < 8) { R.chev[p].push(R.sac[p].pop()); k++; } R.chev[p].sort(); return k; }
  function fin(G, p, pq) { G.R.phase = 'over'; G.R.gagnant = p; G.R.pq = pq; var g = [0, 0]; g[p] = 1; G.rounds.push(g); G.totals = G.totals.map(function (t, q) { return t + g[q]; }); G.over = Math.max.apply(null, G.totals) >= G.opt.manches; }
  function regions(G) {
    var R = G.R, r = C(G).r;
    Object.keys(r).forEach(function (k) { if (R.pris[k] != null) return; [0, 1].forEach(function (p) { if (k.split('').every(function (b) { var h = haut(R, b); return h && h.p === p; })) { R.pris[k] = p; R.med[p] += r[k]; G.note += ' ' + nom(G, p) + ' gagne ' + r[k] + ' médaille' + (r[k] > 1 ? 's' : '') + ' !'; } }); });
    var o = C(G).obj, t = R.turn; [t, 1 - t].forEach(function (p) { if (R.phase !== 'over' && R.med[p] >= o) fin(G, p, 'medailles'); });
  }
  function peutPiocher(R, p) { return R.sac[p].length > 0 && R.chev[p].length < 8; }
  function choix(G) {      // réponses possibles à l'effet en cours
    var R = G.R, p = R.turn, e = R.file[0], v = C(G).v;
    if (!e) return [];
    if (e.k === 'tir') return v[e.b].filter(function (b) { var h = b[0] !== 'Q' && haut(R, b); return h && h.p !== p; });
    if (e.k === 'rap') return R.chev[p].length < 8 ? Object.keys(R.pile).filter(function (b) { var h = haut(R, b); return b !== e.b && h && h.p === p; }) : [];
    if (e.k === 'cim') return R.chev[p].length < 8 ? R.def[p].filter(function (x, i) { return R.def[p].indexOf(x) === i; }) : [];
    if (e.k === 'plus') return R.chev[p].filter(function (x) { return poses(G, p, x).length; });
    return [];
  }
  function avance(G) {      // règle les effets automatiques, s'arrête sur le premier choix
    var R = G.R, p = R.turn, e, n;
    while (R.phase !== 'over' && (e = R.file[0])) {
      if (e.k === 'pio') { n = pioche(G, p, e.n); if (n) G.note += ' ' + n + ' troupe' + (n > 1 ? 's' : '') + ' piochée' + (n > 1 ? 's' : '') + '.'; R.file.shift(); continue; }
      if (e.k === 'vol') { if (R.chev[1 - p].length) { n = R.chev[1 - p].splice(rnd(R.chev[1 - p].length), 1)[0]; R.def[1 - p].push(n); G.note += ' ' + TR[n].n + ' défaussé chez ' + nom(G, 1 - p) + '.'; } R.file.shift(); continue; }
      if (!choix(G).length) { R.file.shift(); continue; }
      R.phase = 'effet'; return;
    }
    if (R.phase === 'over') return;
    R.phase = 'jeu'; R.turn = p = 1 - p;
    if (!peutPiocher(R, p) && !R.chev[p].some(function (v) { return poses(G, p, v).length; })) { G.note += ' ' + nom(G, p) + ' ne peut plus agir.'; fin(G, R.med[p] > R.med[1 - p] ? p : 1 - p, 'bloque'); }
  }
  function pose(G, p, v, b) {
    var R = G.R, sp = C(G).sp[b]; R.chev[p].splice(R.chev[p].indexOf(v), 1);
    if (b[0] === 'Q') { R.der = b; R.pile[b] = [{ p: p, v: v }]; G.note += ' ' + TR[v].n + ' prend le QG !'; fin(G, p, 'qg'); return; }
    R.pile[b].push({ p: p, v: v }); R.der = b; G.note += ' ' + nom(G, p) + ' pose : ' + TR[v].n + '.'; regions(G); if (R.phase === 'over') return;
    var e = sp === 'neu' ? null : { 1: { k: 'pio', n: 2 }, 2: { k: 'plus' }, 3: { k: 'tir', b: b }, 5: { k: 'vol' }, 6: { k: 'pio', n: 1 } }[v];
    if (e) R.file.unshift(e);
    if (sp === 'pio') R.file.push({ k: 'pio', n: 1 }); if (sp === 'rap') R.file.push({ k: 'rap', b: b }); if (sp === 'cim') R.file.push({ k: 'cim' });
  }
  function act(G, p, a) {
    var R = G.R, e = R.file[0], h;
    if (!a) return false;
    if (R.phase === 'jeu') {
      if (a.t === 'pio') { if (!peutPiocher(R, p)) return false; G.note = ''; R.der = null; h = pioche(G, p, 2); G.note = nom(G, p) + ' pioche ' + h + ' troupe' + (h > 1 ? 's' : '') + '.'; avance(G); return true; }
      if (a.t !== 'pose' || R.chev[p].indexOf(a.v) < 0 || poses(G, p, a.v).indexOf(a.b) < 0) return false;
      G.note = ''; pose(G, p, a.v, a.b); avance(G); return true;
    }
    if (R.phase !== 'effet') return false;
    if (a.t === 'passe') { R.file.shift(); avance(G); return true; }
    if (e.k === 'plus') { if (a.t !== 'pose' || R.chev[p].indexOf(a.v) < 0 || poses(G, p, a.v).indexOf(a.b) < 0) return false; R.file.shift(); pose(G, p, a.v, a.b); avance(G); return true; }
    if (a.t !== 'choix' || choix(G).indexOf(a.x) < 0) return false;
    R.file.shift();
    if (e.k === 'tir') { h = R.pile[a.x].pop(); R.def[h.p].push(h.v); G.note += ' ' + TR[h.v].n + ' défaussé.'; }
    if (e.k === 'rap') { h = R.pile[a.x].pop(); R.chev[p].push(h.v); R.chev[p].sort(); G.note += ' ' + TR[h.v].n + ' rappelé.'; }
    if (e.k === 'cim') { R.def[p].splice(R.def[p].indexOf(a.x), 1); R.chev[p].push(a.x); R.chev[p].sort(); G.note += ' ' + TR[a.x].n + ' repris.'; }
    regions(G); avance(G); return true;
  }
  /* ---------- Ordinateur ---------- */
  function distance(G, p) {      // poses restantes estimées pour atteindre le QG adverse
    var R = G.R, v = C(G).v, d = {}, f = ['Q' + p], but = 'Q' + (1 - p); d['Q' + p] = 0;
    while (f.length) { f.sort(function (a, b) { return d[b] - d[a]; }); var x = f.pop(); if (x === but) break; v[x].forEach(function (y) { if (y === 'Q' + p) return; var h = y === but ? null : haut(R, y), c = d[x] + (h && h.p === p ? 0 : !h ? 1 : 1.15 + h.v * .13); if (d[y] == null || c < d[y] - 1e-9) { d[y] = c; if (f.indexOf(y) < 0) f.push(y); } }); }
    return d[but];
  }
  function valeur(G, p) {
    var R = G.R, c = C(G), q = 1 - p, s;
    if (R.phase === 'over') return R.gagnant === p ? 1000 : -1000;
    s = (R.med[p] - R.med[q]) * 7 + Math.pow(R.med[p] / c.obj, 3) * 14 - Math.pow(R.med[q] / c.obj, 3) * 14;
    var dp = distance(G, p), dq = distance(G, q); s += 16 / Math.max(.6, dp) - 20 / Math.max(.6, dq);
    s += Math.sqrt(R.chev[p].length) * 4 - Math.sqrt(R.chev[q].length) * 4 + R.sac[p].length * .12;
    R.chev[p].forEach(function (v) { s += [1.4, .5, .9, 1, 1.4, 1, 1, 1.6][v]; });
    Object.keys(R.pile).forEach(function (b) { var h = haut(R, b); if (h) s += (h.p === p ? 1 : -1) * (.6 + h.v * .16); });
    Object.keys(c.r).forEach(function (k) { if (R.pris[k] != null) return; var m = 0, n = 0; k.split('').forEach(function (b) { var h = haut(R, b); if (h) { if (h.p === p) m++; else n++; } }); s += c.r[k] * (Math.pow(m / k.length, 2) - Math.pow(n / k.length, 2)) * 3; });
    return s;
  }
  function legaux(G, p) {
    var R = G.R, o = [], vu = {};
    if (R.phase === 'effet') { o.push({ t: 'passe' }); if (R.file[0].k !== 'plus') { choix(G).forEach(function (x) { o.push({ t: 'choix', x: x }); }); return o; } }
    else if (peutPiocher(R, p)) o.push({ t: 'pio' });
    R.chev[p].forEach(function (v) { if (vu[v]) return; vu[v] = 1; poses(G, p, v).forEach(function (b) { o.push({ t: 'pose', v: v, b: b }); }); });
    return o;
  }
  function essai(G, p, a) { var g = JSON.parse(JSON.stringify(G)), n = 0; act(g, p, a); while (g.R.phase === 'effet' && g.R.turn === p && n++ < 6) { var m = null, ms = -1e9; legaux(g, p).forEach(function (x) { var h = JSON.parse(JSON.stringify(g)); act(h, p, x); var s = valeur(h, p); if (s > ms) { ms = s; m = x; } }); act(g, p, m); } return g; }
  function bot(G, p) {
    var niv = G.seats[p].bot, l = legaux(G, p).map(function (a) { var g = essai(G, p, a); return { a: a, g: g, s: valeur(g, p) + Math.random() * (niv === 1 ? 14 : niv === 2 ? 3 : .2) }; }).sort(function (x, y) { return y.s - x.s; });
    if (niv < 3 || l[0].s > 900 || l.length < 2) return l[0].a;
    var q = 1 - p, inc = G.R.chev[q].concat(G.R.sac[q]), best = l[0], bs = -1e9;
    var mains = [0, 1, 2].map(function () { return melange(inc.slice()); });
    l.slice(0, 7).forEach(function (x) {
      var t = 0; if (x.g.R.phase === 'over') t = x.s;
      else mains.forEach(function (m) {      // meilleure réponse adverse, avec un chevalet supposé
        var g = JSON.parse(JSON.stringify(x.g)); g.R.chev[q] = m.slice(0, g.R.chev[q].length).sort(); g.R.sac[q] = m.slice(g.R.chev[q].length);
        if (g.R.turn !== q) { t += valeur(g, p) / 3; return; }
        var w = 1e9; legaux(g, q).forEach(function (a) { var h = JSON.parse(JSON.stringify(g)); act(h, q, a); w = Math.min(w, valeur(h, p)); }); t += Math.max(-400, w) / 3; });
      if (t > bs) { bs = t; best = x; }
    });
    return best.a;
  }
  return { id: 'bataillons', nom: 'Bataillons', format: 1, TR: TR, BASE: BASE, CARTES: CARTES, uneManche: false, bots: function (m) { return m === 'solo' ? [1] : [0]; },
    texteSolo: 'Un duel, trois niveaux', texteOnline: 'Un duel entre vous deux', options: [{ k: 'terrain', titre: 'Terrain', choix: [['prairie', 'Prairie'], ['archipel', 'Archipel'], ['volcan', 'Volcan']], def: 'prairie', aide: 'Prairie pour débuter : aucune base spéciale.' }, { k: 'manches', titre: 'Manches gagnantes', choix: [[1, '1'], [2, '2'], [3, '3']], def: 1 }],
    delai: function () { return 1300; }, newRound: newRound, attend: attend, act: act, bot: bot, poses: poses, choix: choix, haut: haut, peutPiocher: peutPiocher,
    winners: function (G) { return [G.totals[0] > G.totals[1] ? 0 : 1]; } };
});
