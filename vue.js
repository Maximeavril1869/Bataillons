/* Bataillons — affichage. Chacun voit son QG en bas. */
(function () {
  'use strict';
  var J = window.Jeu, TR = J.TR, BA = J.BASE;
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function f(v) { return v === 0 ? '★' : v; }
  function tuile(v, p, x, at) { var t = at ? 'button' : 'div'; return '<' + t + ' class="c tr camp' + p + ' ' + (x || '') + '"' + (at || '') + ' aria-label="' + TR[v].n + ', force ' + (v || 'joker') + '"><span class="fo">' + f(v) + '</span><span class="em">' + TR[v].e + '</span></' + t + '>'; }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, T = J.CARTES[G.opt.terrain], inv = me === 1, moi = me < 0 ? 0 : me, o = '', s = '', ac = '', mine = '', msg, ef = R.phase === 'effet' && c.actif ? R.file[0] : null, cib = [];
    function X(b) { var q = b === 'Q0' ? [50, 94] : b === 'Q1' ? [50, 6] : T.b[b]; return inv ? [100 - q[0], 100 - q[1]] : q; }
    var peutPoser = c.actif && (R.phase === 'jeu' || (ef && ef.k === 'plus'));
    if (peutPoser && S.v != null) cib = J.poses(G, me, S.v); else if (ef && (ef.k === 'tir' || ef.k === 'rap')) cib = J.choix(G);
    [0, 1].forEach(function (p) { if (p !== me) o += '<div class="opp' + (R.turn === p && R.phase !== 'over' ? ' turn' : '') + '"><div class="nm"><span><i class="pt camp' + p + '"></i>' + c.nom(p) + '</span><em>🎖 ' + R.med[p] + ' / ' + T.obj + '</em></div><div class="inf">' + R.chev[p].length + ' troupes en main · ' + R.sac[p].length + ' en réserve</div></div>'; });
    Object.keys(T.r).forEach(function (k) { var P = k.split('').map(X), cx = 0, cy = 0; P.forEach(function (q) { cx += q[0] / P.length; cy += q[1] / P.length; });
      s += '<polygon class="reg' + (R.pris[k] != null ? ' camp' + R.pris[k] : '') + '" points="' + P.map(function (q) { return q[0] + ',' + q[1] * 1.12; }).join(' ') + '"/>' + (R.pris[k] == null ? '<text class="med" x="' + cx + '" y="' + (cy * 1.12 + 1.6) + '">' + '●'.repeat(T.r[k]) + '</text>' : ''); });
    var L = ''; T.l.concat(T.v.Q0.map(function (b) { return ['Q0', b]; }), T.v.Q1.map(function (b) { return ['Q1', b]; })).forEach(function (l) { var a = X(l[0]), b = X(l[1]); L += '<line x1="' + a[0] + '" y1="' + a[1] * 1.12 + '" x2="' + b[0] + '" y2="' + b[1] * 1.12 + '"/>'; });
    var B = Object.keys(T.b).concat('Q0', 'Q1').map(function (b) {
      var q = X(b), h = J.haut(R, b), can = cib.indexOf(b) >= 0, qg = b[0] === 'Q', sp = T.sp[b], at = can ? A(peutPoser ? { t: 'pose', v: S.v, b: b } : { t: 'choix', x: b }) : ' disabled';
      return '<button class="base' + (qg ? ' qg camp' + b[1] : '') + (h ? ' occ camp' + h.p : '') + (can ? ' can' : '') + (R.der === b ? ' neuf' : '') + '" style="left:' + q[0] + '%;top:' + q[1] + '%"' + at + ' aria-label="' + (qg ? 'QG' : 'Base') + (h ? ' ' + TR[h.v].n : '') + '">' + (h ? '<span class="em">' + TR[h.v].e + '</span><b>' + f(h.v) + '</b>' + (R.pile[b].length > 1 ? '<i>' + R.pile[b].length + '</i>' : '') : qg ? 'QG' : '') + (sp ? '<u>' + BA[sp].s + '</u>' : '') + '</button>'; }).join('');
    if (R.phase === 'over') msg = 'Manche terminée';
    else if (!c.actif) msg = 'Au tour de ' + c.nom(R.turn) + '…';
    else if (ef) msg = { tir: 'Sanglier : quelle troupe voisine défausses-tu ?', rap: 'Bivouac : quelle troupe reprends-tu ?', cim: 'Infirmerie : quelle troupe reprends-tu ?', plus: S.v == null ? 'Canard : pose une troupe de plus' : TR[S.v].n + ' : choisis une base' }[ef.k];
    else msg = S.v == null ? 'Pose une troupe ou pioche' : TR[S.v].n + ' : ' + TR[S.v].d.charAt(0).toLowerCase() + TR[S.v].d.slice(1);
    if (me >= 0) {
      mine = '<div class="titreMain">🎖 <b>' + R.med[me] + '</b> / ' + T.obj + ' · réserve : ' + R.sac[me].length + '</div><div class="main">' + (ef && ef.k === 'cim' ? J.choix(G).map(function (v) { return tuile(v, me, 'can', A({ t: 'choix', x: v })); }) : R.chev[me].map(function (v, i) { return tuile(v, me, S.i === i ? 'on' : peutPoser && !J.poses(G, me, v).length ? 'non' : '', peutPoser ? Se(i + ':' + v) : ''); })).join('') + '</div>';
      if (c.actif) ac = ef ? '<button class="btn ghost"' + A({ t: 'passe' }) + '>Passer cet effet</button>' : J.peutPiocher(R, me) ? '<button class="btn sun"' + A({ t: 'pio' }) + '>Piocher 2 troupes</button>' : '';
    }
    return { sous: T.n + ' · ' + T.obj + ' médailles ou le QG adverse', opps: o, table: '<div class="terrain"><svg viewBox="0 0 100 112" aria-hidden="true">' + s + L + '</svg>' + B + '</div>', msg: msg, mine: mine, actions: ac,
      bilan: R.phase === 'over' ? '<p>' + (R.gagnant === me ? 'Tu gagnes' : c.nom(R.gagnant) + ' gagne') + { qg: ' en prenant le QG adverse.', medailles: ' en atteignant ' + T.obj + ' médailles.', bloque: ' : l\'autre joueur ne peut plus agir et n\'a pas plus de médailles.' }[R.pq].replace(' : l\'autre joueur ne peut plus agir et n\'a pas plus de médailles.', ' aux médailles : un joueur ne pouvait plus agir.') + '</p>' : '' };
  }
  window.Vue = { rend: rend, sel: function (S, s) { var x = s.split(':'); if (S.i === +x[0]) S.i = S.v = null; else { S.i = +x[0]; S.v = +x[1]; } }, hero: function () { return [7, 0, 4].map(function (v, i) { return tuile(v, i % 2); }).join(''); },
    regles: '<h4>But</h4><p>Poser une troupe sur le QG adverse, ou atteindre le nombre de médailles du terrain.</p><h4>À ton tour, au choix</h4><ul><li><b>Piocher</b> 2 troupes (8 au maximum en main).</li><li><b>Poser</b> une troupe, puis appliquer son effet et celui de la base.</li></ul><h4>Où poser</h4><p>Sur une base vide, une des tiennes, ou une base ennemie moins forte. Elle doit être reliée à ton QG par une chaîne de bases que tu occupes.</p><h4>Médailles</h4><p>Quand tu occupes toutes les bases autour d\'une région, tu gagnes ses médailles pour de bon.</p><h4>Les troupes (3 de chaque, 4 tirées au sort sont écartées)</h4><ul>' + TR.map(function (t, v) { return '<li>' + t.e + ' <b>' + (v || '★') + ' ' + t.n + '</b> : ' + t.d.toLowerCase() + '.</li>'; }).join('') + '</ul><h4>Bases spéciales</h4><ul>' + Object.keys(BA).map(function (k) { return '<li><b>' + BA[k].s + ' ' + BA[k].n + '</b> : ' + BA[k].d + '.</li>'; }).join('') + '</ul><p>Si un joueur ne peut plus rien faire, on compte les médailles ; à égalité, celui qui est bloqué perd.</p>' };
})();
