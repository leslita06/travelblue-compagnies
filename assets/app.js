(function () {
  'use strict';
  var D = window.TB, AIR = D.air, TODAY = new Date(D.today + 'T07:00:00');
  var NAVY = '#1d3a56', BLUE = '#77a6d5', LIGHT = '#e8f1f9', RED = '#c0392b', ORG = '#e0892b', GRN = '#22805a';

  /* ---------- icônes ---------- */
  var P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    scale: '<path d="M12 3v18"/><path d="M7 21h10"/><path d="M5 7h14"/><path d="m5 7-3 7a3 3 0 0 0 6 0Z"/><path d="m19 7-3 7a3 3 0 0 0 6 0Z"/>',
    refund: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 8v8"/><path d="M14.5 10h-3.2a1.5 1.5 0 0 0 0 3h1.4a1.5 1.5 0 0 1 0 3H9.5"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="M12 11v4"/><path d="M12 18h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4Z"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
    arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (P[n] || '') + '</svg>'; }
  function icons(root) {
    (root || document).querySelectorAll('[data-ic]').forEach(function (el) {
      if (el.dataset.done) return; el.dataset.done = 1;
      if (el.tagName === 'I') el.innerHTML = svg(el.dataset.ic);
      else el.insertAdjacentHTML('afterbegin', '<i>' + svg(el.dataset.ic) + '</i>');
    });
  }

  /* ---------- formats ---------- */
  var NF = new Intl.NumberFormat('fr-FR');
  function F(n) { return NF.format(Math.round(n)).replace(/\u202f/g, '\u00a0'); }
  function FC(n) { return F(n) + '\u00a0FCFA'; }
  function M(n, d) { d = d == null ? 1 : d; return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n / 1e6).replace(/\u202f/g, '\u00a0') + '\u00a0M'; }
  function days(s) { return Math.round((TODAY - new Date(s + 'T07:00:00')) / 864e5); }
  function dfr(s) { var p = s.split('-'); return p[2] + '/' + p[1]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function badge(c) { var a = AIR[c]; return '<span class="b" style="background:' + a.col + '">' + c + '</span>'; }
  function airCell(c, sub) { return '<div class="cell"><div class="air">' + badge(c) + '<div style="min-width:0"><div>' + esc(AIR[c].nom) + '</div>' + (sub ? '<div class="s">' + sub + '</div>' : '') + '</div></div></div>'; }
  function tag(s, label) { var k = s === 'À traiter' ? 't' : s === 'En cours' ? 'e' : 'r'; return '<span class="tag ' + k + '">' + esc(label || s) + '</span>'; }
  function cell(l, html, cls) { return '<div class="cell' + (cls ? ' ' + cls : '') + '"><div class="l">' + l + '</div>' + html + '</div>'; }
  function $(id) { return document.getElementById(id); }

  /* ---------- filtres ---------- */
  var st = { c: '', m: '', s: '' };
  var fc = $('f-c'), fm = $('f-m'), fs = $('f-s');
  fc.innerHTML = '<option value="">Toutes les compagnies</option>' + Object.keys(AIR).map(function (k) { return '<option value="' + k + '">' + esc(AIR[k].nom) + '</option>'; }).join('');
  fm.innerHTML = '<option value="">Tous les mois</option>' + D.mois.map(function (m) { return '<option value="' + m[0] + '">' + m[1] + '</option>'; }).join('');
  (function () {
    var q = new URLSearchParams(location.search);
    if (AIR[q.get('compagnie')]) st.c = q.get('compagnie');
    if (['10', '11', '12'].indexOf(q.get('mois')) >= 0) st.m = q.get('mois');
    if (['À traiter', 'En cours', 'Réglé'].indexOf(q.get('statut')) >= 0) st.s = q.get('statut');
    fc.value = st.c; fm.value = st.m; fs.value = st.s;
  })();
  function okC(x) { return !st.c || x.c === st.c; }
  function okM(x) { return !st.m || String(x.m) === st.m; }
  function okS(x) { return !st.s || x.statut === st.s; }
  function pick(arr) { return arr.filter(function (x) { return okC(x) && okM(x) && okS(x); }); }
  function open(arr) { return st.s ? arr : arr.filter(function (x) { return x.statut !== 'Réglé'; }); }
  function sync() {
    var q = new URLSearchParams();
    if (st.c) q.set('compagnie', st.c); if (st.m) q.set('mois', st.m); if (st.s) q.set('statut', st.s);
    var s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }
  [[fc, 'c'], [fm, 'm'], [fs, 's']].forEach(function (p) { p[0].addEventListener('change', function () { st[p[1]] = p[0].value; sync(); render(); }); });
  $('f-r').addEventListener('click', function () { st = { c: '', m: '', s: '' }; fc.value = fm.value = fs.value = ''; sync(); render(); });

  /* ---------- graphiques ---------- */
  Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
  Chart.defaults.font.size = 12;
  Chart.defaults.color = '#5d6f84';
  Chart.defaults.plugins.legend.labels.boxWidth = 10;
  Chart.defaults.plugins.legend.labels.boxHeight = 10;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.tooltip.backgroundColor = '#1d3a56';
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.animation = false;
  var CH = {};
  function chart(id, cfg) { if (CH[id]) CH[id].destroy(); CH[id] = new Chart($(id), cfg); }
  var grid = { color: '#edf1f6' };
  function mTick(v) { return (v / 1e6).toLocaleString('fr-FR') + ' M'; }
  function kTick(v) { return (v / 1e3).toLocaleString('fr-FR') + ' k'; }
  function ttF(ctx) { return ' ' + ctx.dataset.label + ' : ' + FC(ctx.parsed.y != null && ctx.chart.config.options.indexAxis !== 'y' ? ctx.parsed.y : ctx.parsed.x); }

  /* ---------- fenêtre de texte ---------- */
  var MD = $('modal'), cur = '';
  function showText(k, t, b) { $('m-k').textContent = k; $('m-t').textContent = t; $('m-b').textContent = b; cur = b; $('m-c').lastChild.textContent = 'Copier le texte'; MD.hidden = false; $('m-x').focus(); }
  $('m-x').addEventListener('click', function () { MD.hidden = true; });
  MD.addEventListener('click', function (e) { if (e.target === MD) MD.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') MD.hidden = true; });
  $('m-c').addEventListener('click', function () {
    var b = $('m-c');
    function done() { b.lastChild.textContent = 'Copié'; }
    try {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(cur).then(done, function () { fallback(); });
      else fallback();
    } catch (e) { fallback(); }
    function fallback() { var t = document.createElement('textarea'); t.value = cur; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { } t.remove(); done(); }
  });
  var TXT = {};
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-txt]'); if (!b) return;
    var t = TXT[b.dataset.txt]; if (t) showText(t[0], t[1], t[2]);
  });

  /* ---------- objectifs : calcul ---------- */
  function objectif(k) {
    var o = D.inc[k], upto = st.m ? +st.m : 12, live = upto === 12;
    var real = o.mois.slice(0, upto).reduce(function (a, b) { return a + b; }, 0);
    var proj = live ? Math.round(o.mois[11] * 16 / 15) : 0;
    var pal = o.paliers, cur = null, nxt = null;
    pal.forEach(function (p, i) { if (real >= p[0]) cur = i; });
    nxt = cur == null ? 0 : cur + 1; if (nxt >= pal.length) nxt = null;
    var rate = cur == null ? 0 : pal[cur][1];
    var r = { k: k, real: real, proj: proj, cur: cur, nxt: nxt, rate: rate, live: live };
    if (nxt != null) {
      r.target = pal[nxt][0]; r.manque = r.target - real; r.apres = r.target - real - proj;
      r.gain = Math.round((pal[nxt][1] - rate) / 100 * r.target + (cur == null ? 0 : 0));
      r.billets = Math.ceil(Math.max(r.apres, 0) / D.air[k].moy);
      if (!live) r.etat = 'suivi';
      else if (r.apres <= -5e6) r.etat = 'ok';
      else if (r.apres <= 0) r.etat = 'juste';
      else if (r.apres <= 25e6) r.etat = 'pousser';
      else r.etat = 'loin';
    } else r.etat = 'max';
    return r;
  }

  /* ---------- rendu ---------- */
  function render() {
    var ks = st.c ? [st.c] : Object.keys(AIR);
    var ecs = pick(D.ecarts), rbs = pick(D.rembs), ads = pick(D.adms), hos = pick(D.horaires);
    var n = ecs.length + rbs.length + ads.length + hos.length;
    $('f-n').textContent = n + ' ligne' + (n > 1 ? 's' : '') + ' affichée' + (n > 1 ? 's' : '');
    var objs = ks.map(objectif);

    /* indicateurs */
    var eo = open(ecs), ro = open(rbs), ao = open(ads), ho = open(hos);
    var acont = ao.filter(function (a) { return a.detail.indexOf('À contester') === 0; });
    var nextDl = acont.map(function (a) { return 15 - days(a.d); }).sort(function (a, b) { return a - b; })[0];
    var vto = ho.reduce(function (a, h) { return a + h.voy.length; }, 0);
    var push = objs.filter(function (o) { return o.etat === 'pousser' || o.etat === 'juste'; });
    var lab = st.s ? ' (' + st.s.toLowerCase() + ')' : '';
    var old = ro.filter(function (r) { return days(r.d) > 60; }).length;
    $('kpis').innerHTML = [
      ['#bsp', 'scale', 'Écarts BSP' + (st.s ? lab : ' ouverts'), FC(eo.reduce(function (a, e) { return a + Math.abs(e.ecart); }, 0)), eo.length + ' écart' + (eo.length > 1 ? 's' : '') + (eo.filter(function (e) { return e.type === 'Double débit'; }).length ? ', dont <b>' + eo.filter(function (e) { return e.type === 'Double débit'; }).length + ' double débit</b>' : '')],
      ['#remb', 'refund', 'Remboursements' + (st.s ? lab : ' dus'), FC(ro.reduce(function (a, r) { return a + r.montant; }, 0)), ro.length + ' dossier' + (ro.length > 1 ? 's' : '') + (old ? ', <b>' + old + ' de plus de 60 j</b>' : '')],
      ['#adm', 'file', 'ADM à contester', FC(acont.reduce(function (a, r) { return a + r.montant; }, 0)), acont.length ? acont.length + ' note' + (acont.length > 1 ? 's' : '') + ', <b>échéance dans ' + nextDl + ' j</b>' : 'aucune note à contester'],
      ['#horaires', 'clock', 'Voyageurs touchés', vto + '<small> voyageur' + (vto > 1 ? 's' : '') + '</small>', ho.length + ' vol' + (ho.length > 1 ? 's' : '') + ' modifié' + (ho.length > 1 ? 's' : '') + (ho.filter(function (h) { return h.statut === 'À traiter'; }).length ? ', <b>' + ho.filter(function (h) { return h.statut === 'À traiter'; }).length + ' message' + (ho.filter(function (h) { return h.statut === 'À traiter'; }).length > 1 ? 's' : '') + ' à valider</b>' : '')],
      ['#objectifs', 'target', 'Primes à aller chercher', FC(push.reduce(function (a, o) { return a + o.gain; }, 0)), push.length ? push.length + ' compagnie' + (push.length > 1 ? 's' : '') + ' proche' + (push.length > 1 ? 's' : '') + ' du palier' : (objs[0] && !objs[0].live ? 'voir la situation du mois' : 'aucun palier à portée')]
    ].map(function (k) { return '<a class="kpi" href="' + k[0] + '"><div class="k-h"><i data-ic="' + k[1] + '"></i>' + k[2] + '</div><div class="v">' + k[3] + '</div><div class="c">' + k[4] + '</div></a>'; }).join('');

    /* lecture du matin */
    var J = D.journal;
    $('ag-sub').textContent = 'Ce matin à ' + J.heure + ', ' + J.lus + ' mails des compagnies lus dans la boîte billetterie, ' + J.lignes + ' lignes ajoutées ou mises à jour dans les listes ci-dessous.';
    $('ag-steps').innerHTML = J.detail.map(function (d) { var ic = { bsp: 'scale', adm: 'file', remb: 'refund', horaires: 'clock' }[d[2]]; return '<a class="ag-step" href="#' + d[2] + '"><i data-ic="' + ic + '"></i><div><b>' + esc(d[0]) + '</b><span>' + esc(d[1]) + '</span></div></a>'; }).join('');
    var ml = D.mails.filter(function (m) { return !st.c || m.de.indexOf(AIR[st.c].nom) === 0; });
    $('mails').innerHTML = ml.length ? ml.map(function (m) {
      return '<article class="mail"><div class="mh"><div class="from"><b>' + esc(m.de) + '</b><span>' + m.h + '</span></div><div class="obj">' + esc(m.objet) + '</div><p class="ex">' + esc(m.extrait) + '</p></div>' +
        '<div class="arrow"><i data-ic="spark"></i>Ce que l\'agent en a tiré</div><dl>' + m.tire.map(function (t) { return '<dt>' + esc(t[0]) + '</dt><dd>' + esc(t[1]) + '</dd>'; }).join('') + '</dl>' +
        '<a class="btn ghost go" href="#' + m.vers + '" data-ic="arrow">Ajouté à : ' + esc(m.lab) + '</a></article>';
    }).join('') : '<div class="empty" style="grid-column:1/-1">Aucun mail de ' + esc(AIR[st.c].nom) + ' ce matin.</div>';

    /* BSP */
    var qs = D.quinzaines.filter(function (q) { return !st.m || q[0].slice(5, 7) === st.m; });
    var rows = qs.map(function (q) { var r = D.bsp.filter(function (b) { return b.q === q[0] && okC(b); }); return { l: q[1], q: q[0], ag: r.reduce(function (a, b) { return a + b.agence; }, 0), bs: r.reduce(function (a, b) { return a + b.bsp; }, 0), nb: r.reduce(function (a, b) { return a + b.nb; }, 0) }; });
    chart('c-bsp', { type: 'bar', data: { labels: rows.map(function (r) { return r.l; }), datasets: [
      { label: 'Émis par l\'agence', data: rows.map(function (r) { return r.ag; }), backgroundColor: NAVY, borderRadius: 6, maxBarThickness: 34 },
      { label: 'Relevé BSP', data: rows.map(function (r) { return r.bs; }), backgroundColor: BLUE, borderRadius: 6, maxBarThickness: 34 }] },
      options: { plugins: { title: { display: true, text: 'Volume par quinzaine', align: 'start', color: '#16263a', font: { weight: 600, size: 13 } }, legend: { position: 'bottom' }, tooltip: { callbacks: { label: ttF } } }, scales: { y: { grid: grid, ticks: { callback: mTick } }, x: { grid: { display: false } } } } });
    var TY = [['Double débit', RED], ['Montant différent', ORG], ['Billet absent', '#3f73a8']];
    chart('c-bsp2', { type: 'bar', data: { labels: qs.map(function (q) { return q[1]; }), datasets: TY.map(function (t) {
      return { label: t[0], data: qs.map(function (q) { return ecs.filter(function (e) { return e.q === q[0] && e.type === t[0]; }).reduce(function (a, e) { return a + Math.abs(e.ecart); }, 0); }), backgroundColor: t[1], borderRadius: 4, maxBarThickness: 34 };
    }) }, options: { plugins: { title: { display: true, text: 'Montant des écarts', align: 'start', color: '#16263a', font: { weight: 600, size: 13 } }, legend: { position: 'bottom' }, tooltip: { callbacks: { label: ttF } } }, scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, grid: grid, ticks: { callback: kTick } } } } });
    var tot = rows.reduce(function (a, r) { return a + r.ag; }, 0), nbt = rows.reduce(function (a, r) { return a + r.nb; }, 0);
    $('bsp-tot').innerHTML = '<span class="pill">' + M(tot) + ' émis</span><span class="pill">' + F(nbt) + ' billets</span><span class="pill ' + (eo.length ? 'r' : 'g') + '">' + eo.length + ' écart' + (eo.length > 1 ? 's' : '') + (st.s ? '' : ' ouvert' + (eo.length > 1 ? 's' : '')) + '</span>';
    $('ec-n').textContent = '· ' + ecs.length + ' sur la période';
    $('ec-list').innerHTML = ecs.length ? ecs.map(function (e) {
      return '<div class="row ec-row' + (e.statut === 'À traiter' ? ' hl' : '') + '">' + airCell(e.c, 'Relevé ' + e.ql) +
        cell('Voyageur', '<b>' + esc(e.voy) + '</b><div class="s">' + esc(e.cli) + ' · ' + e.billet + '</div>') +
        cell('Écart', '<span class="tag ' + (e.type === 'Double débit' ? 't' : e.type === 'Montant différent' ? 'e' : 'n') + '">' + e.type + '</span>') +
        cell('Montant', '<div class="amt' + (e.ecart > 0 ? ' neg' : '') + '">' + (e.ecart > 0 ? '+' : '−') + FC(Math.abs(e.ecart)) + '</div><div class="s">' + (e.ecart > 0 ? 'débité en trop' : 'non débité') + '</div>') +
        cell('Constat et action', '<div>' + esc(e.detail) + '</div><div class="s">' + esc(e.action) + '</div>', 'wide') +
        cell('Statut', tag(e.statut)) + '</div>';
    }).join('') : '<div class="empty">Aucun écart pour ces filtres : le relevé BSP correspond aux billets émis.</div>';

    /* remboursements */
    var rbo = rbs.filter(function (r) { return st.s ? true : r.statut !== 'Réglé'; });
    var rk = ks.filter(function (k) { return rbo.some(function (r) { return r.c === k; }); });
    var BK = [['Moins de 30 j', function (d) { return d < 30; }, BLUE], ['30 à 60 j', function (d) { return d >= 30 && d <= 60; }, ORG], ['Plus de 60 j', function (d) { return d > 60; }, RED]];
    chart('c-rb', { type: 'bar', data: { labels: rk.map(function (k) { return AIR[k].nom; }), datasets: BK.map(function (b) {
      return { label: b[0], data: rk.map(function (k) { return rbo.filter(function (r) { return r.c === k && b[1](days(r.d)); }).reduce(function (a, r) { return a + r.montant; }, 0); }), backgroundColor: b[2], borderRadius: 4, maxBarThickness: 22 };
    }) }, options: { indexAxis: 'y', plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: ttF } } }, scales: { x: { stacked: true, grid: grid, ticks: { callback: kTick } }, y: { stacked: true, grid: { display: false } } } } });
    $('rb-tot').innerHTML = '<span class="pill">' + FC(rbo.reduce(function (a, r) { return a + r.montant; }, 0)) + (st.s ? '' : ' en attente') + '</span><span class="pill r">' + rbo.filter(function (r) { return days(r.d) > 60; }).length + ' de plus de 60 j</span>';
    $('rb-list').innerHTML = rbs.length ? rbs.slice().sort(function (a, b) { return (a.statut === 'Réglé') - (b.statut === 'Réglé') || a.d.localeCompare(b.d); }).map(function (r, i) {
      var d = days(r.d), id = 'rb' + i;
      TXT[id] = ['Relance · ' + AIR[r.c].nom, 'Demande ' + r.ref + ' · ' + r.voy,
        'Objet : Relance · demande de remboursement ' + r.ref + ' · billet ' + r.billet + '\n\nBonjour,\n\nNous revenons vers vous au sujet de la demande déposée le ' + dfr(r.d) + '/2026 pour le billet ' + r.billet + ' (' + r.voy + '), d\'un montant de ' + FC(r.montant) + ' (' + r.nature.toLowerCase() + ').\n\nElle est en attente depuis ' + d + ' jours. Pouvez-vous nous confirmer son traitement et la période BSP sur laquelle le crédit sera porté ?\n\nLe billet, la réservation et la demande initiale sont joints.\n\nCordialement,\nService billetterie · Travel Blue'];
      return '<div class="row rb-row' + (r.statut === 'À traiter' && d > 60 ? ' hl' : '') + '">' + airCell(r.c, 'Demandé le ' + dfr(r.d)) +
        cell('Voyageur', '<b>' + esc(r.voy) + '</b><div class="s">' + esc(r.cli) + ' · ' + r.ref + '</div>') +
        cell('Montant', '<div class="amt">' + FC(r.montant) + '</div><div class="s">' + esc(r.nature) + '</div>') +
        cell('Ancienneté', r.statut === 'Réglé' ? '<span class="s">soldé</span>' : '<span class="tag ' + (d > 60 ? 't' : d >= 30 ? 'e' : 'n') + '">' + d + ' j</span>') +
        cell('Où en est-on', '<div>' + esc(r.detail) + '</div>', 'wide') +
        cell('Statut', '<div class="acts">' + tag(r.statut) + (r.statut === 'Réglé' ? '' : '<button class="btn ghost" type="button" data-txt="' + id + '" data-ic="send">Relance prête</button>') + '</div>') + '</div>';
    }).join('') : '<div class="empty">Aucun remboursement pour ces filtres.</div>';

    /* ADM */
    var mot = {}; ads.forEach(function (a) { mot[a.motif] = (mot[a.motif] || 0) + a.montant; });
    var ml2 = Object.keys(mot).sort(function (a, b) { return mot[b] - mot[a]; });
    var PAL = [NAVY, BLUE, '#3f73a8', ORG, '#b5473a', '#3f8f6b', '#8a6bb8', '#a9c3dd'];
    chart('c-adm', { type: 'doughnut', data: { labels: ml2, datasets: [{ data: ml2.map(function (k) { return mot[k]; }), backgroundColor: PAL, borderWidth: 2, borderColor: '#fff' }] },
      options: { cutout: '62%', plugins: { title: { display: true, text: 'Montant des notes par motif', align: 'start', color: '#16263a', font: { weight: 600, size: 13 } }, legend: { position: window.innerWidth < 640 ? 'bottom' : 'right', labels: { font: { size: 11.5 } } }, tooltip: { callbacks: { label: function (c) { return ' ' + FC(c.parsed); } } } } } });
    $('adm-tot').innerHTML = '<span class="pill">' + FC(ads.reduce(function (a, r) { return a + r.montant; }, 0)) + ' notifiés</span><span class="pill g">' + FC(ads.filter(function (a) { return /^Annulée/.test(a.detail); }).reduce(function (a, r) { return a + r.montant; }, 0)) + ' annulés après contestation</span>';
    var dl = ads.filter(function (a) { return a.statut === 'À traiter'; }).map(function (a) { return [15 - days(a.d), a]; }).sort(function (a, b) { return a[0] - b[0]; });
    $('adm-dl').innerHTML = '<h3 class="tt" style="margin-top:0">Délais de contestation restants</h3>' + (dl.length ? dl.map(function (x) {
      var a = x[1], j = x[0]; return '<div class="dl ' + (j <= 3 ? 'u' : j <= 7 ? 'w' : 'k') + '"><div class="d">' + j + '<small>jour' + (j > 1 ? 's' : '') + '</small></div><div class="t"><b>' + esc(AIR[a.c].nom) + ' · ' + FC(a.montant) + '</b>' + esc(a.motif) + ' · ' + esc(a.detail.toLowerCase()) + '</div></div>';
    }).join('') : '<div class="empty">Aucune note en attente de décision.</div>');
    $('adm-list').innerHTML = ads.length ? ads.slice().sort(function (a, b) { return (a.statut === 'Réglé') - (b.statut === 'Réglé') || (15 - days(a.d)) - (15 - days(b.d)); }).map(function (a, i) {
      var j = 15 - days(a.d), id = 'adm' + i;
      TXT[id] = [(a.detail.indexOf('Justifiée') === 0 ? 'Analyse' : 'Contestation') + ' · ' + AIR[a.c].nom, a.num + ' · ' + FC(a.montant),
        (a.detail.indexOf('Justifiée') === 0 ? 'Recommandation\n\n' + a.arg : 'Objet : Contestation de la note de débit ' + a.num + ' · billet ' + a.billet + '\n\nBonjour,\n\nNous contestons la note de débit ' + a.num + ' du ' + dfr(a.d) + '/2026 d\'un montant de ' + FC(a.montant) + ', motif : ' + a.motif.toLowerCase() + '.\n\n' + a.arg + '\n\nLes pièces justificatives sont jointes. Merci de procéder à l\'annulation de cette note avant sa facturation BSP.\n\nCordialement,\nService billetterie · Travel Blue')];
      var dlc = a.statut === 'Réglé' ? '<span class="s">clos</span>' : a.statut === 'En cours' ? '<span class="s">contestée, réponse attendue</span>' : '<span class="tag ' + (j <= 3 ? 't' : j <= 7 ? 'e' : 'n') + '">' + j + ' j restants</span>';
      return '<div class="row adm-row' + (a.statut === 'À traiter' && j <= 3 ? ' hl' : '') + '">' + airCell(a.c, a.num + ' · ' + dfr(a.d)) +
        cell('Motif', '<b>' + esc(a.motif) + '</b><div class="s">' + esc(a.voy) + ' · ' + a.billet + '</div>') +
        cell('Montant', '<div class="amt">' + FC(a.montant) + '</div>') +
        cell('Délai', dlc) +
        cell('Position proposée', '<div>' + esc(a.detail) + '</div>', 'wide') +
        cell('Statut', '<div class="acts">' + tag(a.statut) + '<button class="btn ghost" type="button" data-txt="' + id + '" data-ic="file">' + (a.statut === 'À traiter' ? 'Argumentaire prêt' : 'Voir l\'argumentaire') + '</button></div>') + '</div>';
    }).join('') : '<div class="empty">Aucune note de débit pour ces filtres.</div>';

    /* horaires */
    var NT = [['Retard', ORG], ['Annulation', RED], ['Changement d\'horaire', BLUE]];
    var hk = ks.filter(function (k) { return hos.some(function (h) { return h.c === k; }); });
    chart('c-ho', { type: 'bar', data: { labels: hk.map(function (k) { return AIR[k].nom; }), datasets: NT.map(function (t) {
      return { label: t[0], data: hk.map(function (k) { return hos.filter(function (h) { return h.c === k && h.nature === t[0]; }).reduce(function (a, h) { return a + h.voy.length; }, 0); }), backgroundColor: t[1], borderRadius: 4, maxBarThickness: 30 };
    }) }, options: { plugins: { title: { display: true, text: 'Voyageurs touchés par compagnie', align: 'start', color: '#16263a', font: { weight: 600, size: 13 } }, legend: { position: 'bottom' }, tooltip: { callbacks: { label: function (c) { return ' ' + c.dataset.label + ' : ' + c.parsed.y + ' voyageur' + (c.parsed.y > 1 ? 's' : ''); } } } }, scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, grid: grid, ticks: { precision: 0 } } } } });
    $('ho-tot').innerHTML = '<span class="pill">' + hos.length + ' vol' + (hos.length > 1 ? 's' : '') + '</span><span class="pill o">' + hos.reduce(function (a, h) { return a + h.voy.length; }, 0) + ' voyageurs touchés</span>';
    $('ho-list').innerHTML = hos.length ? hos.map(function (h, i) {
      var id = 'ho' + i; TXT[id] = ['Message client · ' + AIR[h.c].nom, h.vol + ' du ' + h.dvol + ' · ' + h.voy.map(function (v) { return v[0]; }).join(', '), h.msg];
      return '<div class="row ho-row' + (h.statut === 'À traiter' && h.d === D.today ? ' hl' : '') + '">' + airCell(h.c, '<b style="color:#16263a">' + h.vol + '</b> · ' + h.dvol) +
        cell('Changement', '<span class="tag ' + (h.nature === 'Annulation' ? 't' : h.nature === 'Retard' ? 'e' : 'n') + '">' + esc(h.nature) + ' · ' + esc(h.ecart) + '</span><div class="s" style="margin-top:4px">' + esc(h.traj) + ' · notifié le ' + dfr(h.d) + '</div>') +
        cell('Voyageurs', h.voy.map(function (v) { return '<div><b>' + esc(v[0]) + '</b></div>'; }).join('') + '<div class="s">' + esc(h.voy[0][1]) + '</div>') +
        cell('Solution proposée', '<div>' + esc(h.solution) + '</div>', 'wide') +
        cell('Statut', '<div class="acts">' + tag(h.statut, h.detail) + '<button class="btn' + (h.statut === 'À traiter' ? '' : ' ghost') + '" type="button" data-txt="' + id + '" data-ic="send">Message client prêt</button></div>') + '</div>';
    }).join('') : '<div class="empty">Aucun changement d\'horaire pour ces filtres.</div>';

    /* objectifs */
    var live = !st.m || st.m === '12';
    $('obj-sub').textContent = live ? 'Volume émis du 1er janvier au 15 décembre, projeté jusqu\'au 31 décembre au rythme de la première quinzaine. Prime versée en % du volume annuel.' : 'Situation à fin ' + (st.m === '10' ? 'octobre' : 'novembre') + ' : volume émis depuis le 1er janvier face aux paliers annuels.';
    chart('c-obj', { type: 'bar', data: { labels: objs.map(function (o) { return AIR[o.k].nom; }), datasets: [
      { label: 'Réalisé', data: objs.map(function (o) { return o.real; }), backgroundColor: NAVY, stack: 'a', borderRadius: 4, maxBarThickness: 18 },
      { label: 'Projection au 31/12', data: objs.map(function (o) { return o.proj; }), backgroundColor: '#b9d2ea', stack: 'a', borderRadius: 4, maxBarThickness: 18, hidden: !live },
      { label: 'Palier suivant', data: objs.map(function (o) { return o.target || o.real; }), backgroundColor: '#e3eaf2', stack: 'b', borderRadius: 4, maxBarThickness: 18 }] },
      options: { indexAxis: 'y', plugins: { legend: { position: 'bottom', labels: { filter: function (l) { return live || l.text !== 'Projection au 31/12'; } } }, tooltip: { callbacks: { label: ttF } } }, scales: { x: { grid: grid, ticks: { callback: mTick } }, y: { grid: { display: false } } } } });
    var gain = push.reduce(function (a, o) { return a + o.gain; }, 0);
    $('obj-tot').innerHTML = '<span class="pill">' + M(objs.reduce(function (a, o) { return a + o.real; }, 0)) + ' émis en 2026</span>' + (live && gain ? '<span class="pill g">' + FC(gain) + ' de primes à portée</span>' : '');
    var reco = '';
    if (live) {
      var pu = objs.filter(function (o) { return o.etat === 'pousser'; }).sort(function (a, b) { return b.gain / b.apres - a.gain / a.apres; });
      var ju = objs.filter(function (o) { return o.etat === 'juste'; }), mx = objs.filter(function (o) { return o.etat === 'max'; }), lo = objs.filter(function (o) { return o.etat === 'loin'; });
      var li = [];
      pu.forEach(function (o) { li.push('<b>' + AIR[o.k].nom + '</b> : orienter vers elle environ <b>' + o.billets + ' billet' + (o.billets > 1 ? 's' : '') + '</b> de plus d\'ici le 31/12 (' + M(o.apres) + ' manquants après projection). Prime du palier : <b>' + FC(o.gain) + '</b>.'); });
      ju.forEach(function (o) { li.push('<b>' + AIR[o.k].nom + '</b> : palier atteint de justesse au rythme actuel, garder ses départs habituels.'); });
      mx.forEach(function (o) { li.push('<b>' + AIR[o.k].nom + '</b> : palier maximal déjà atteint ; les départs Paris en trop peuvent passer sur ' + (AIR.AF && st.c !== o.k ? 'Air France' : 'une autre compagnie') + '.'); });
      lo.forEach(function (o) { li.push('<b>' + AIR[o.k].nom + '</b> : palier suivant hors de portée cette année (' + M(o.apres) + ' manquants), ne pas forcer.'); });
      reco = '<h3><i data-ic="spark"></i>Répartition recommandée d\'ici le 31/12</h3>' + (li.length ? '<ol>' + li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' : '<p>Rien à changer : les paliers à portée seront atteints au rythme actuel.</p>') +
        (gain ? '<div class="gain">À la clé : <b>' + FC(gain) + '</b> de primes supplémentaires, sans changer le prix payé par les clients, à tarif et horaires équivalents.</div>' : '');
    } else {
      reco = '<h3><i data-ic="spark"></i>Situation à fin ' + (st.m === '10' ? 'octobre' : 'novembre') + '</h3><ol>' + objs.map(function (o) { return '<li><b>' + AIR[o.k].nom + '</b> : ' + (o.nxt == null ? 'palier maximal atteint' : 'encore ' + M(o.manque) + ' pour le palier ' + (o.nxt + 1)) + '.</li>'; }).join('') + '</ol>';
    }
    $('reco').innerHTML = reco;
    var ET = { ok: ['Atteint au rythme actuel', 'r'], juste: ['Atteint de justesse', 'e'], pousser: ['À pousser', 't'], loin: ['Hors de portée', 'n'], max: ['Palier maximal', 'r'], suivi: ['En cours', 'n'] };
    $('obj-list').innerHTML = objs.map(function (o) {
      var t = o.target || o.real, pr = Math.min(100, o.real / t * 100), pj = Math.min(100 - pr, o.proj / t * 100);
      var pal = o.cur == null ? 'aucun palier atteint' : 'palier ' + (o.cur + 1) + ' atteint (' + String(o.rate).replace('.', ',') + ' %)';
      return '<div class="row obj-row">' + airCell(o.k, pal) +
        cell('Réalisé / palier suivant', '<div><b>' + M(o.real) + '</b> <span class="s">' + (o.nxt == null ? '' : 'sur ') + (o.nxt == null ? 'palier maximal atteint' : M(o.target, 0) + ' · palier ' + (o.nxt + 1) + ' à ' + String(D.inc[o.k].paliers[o.nxt][1]).replace('.', ',') + ' %') + '</span></div><div class="bar"><span style="width:' + pr.toFixed(1) + '%"></span>' + (o.live ? '<span class="p" style="left:' + pr.toFixed(1) + '%;width:' + pj.toFixed(1) + '%"></span>' : '') + '</div>', 'wide') +
        cell('Il manque', o.nxt == null ? '<span class="s">rien</span>' : '<div class="amt">' + M(o.manque) + '</div>' + (o.live ? '<div class="s">' + (o.apres > 0 ? M(o.apres) + ' après projection' : 'couvert par la projection') + '</div>' : '')) +
        cell('Recommandation', '<span class="tag ' + ET[o.etat][1] + '">' + ET[o.etat][0] + '</span>' + (o.etat === 'pousser' ? '<div class="s" style="margin-top:4px">≈ ' + o.billets + ' billets à orienter · prime ' + FC(o.gain) + '</div>' : ''), 'wide') + '</div>';
    }).join('');

    icons(document);
  }

  $('maj').textContent = D.maj;
  render();

  /* navigation active */
  var links = [].slice.call(document.querySelectorAll('.side-nav a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-30% 0px -60% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) io.observe(s); });
  }
})();
