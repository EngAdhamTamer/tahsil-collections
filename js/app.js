/* تحصيل · Tahsil — collections and receivables.
   One state object, a hash router, five views. Nothing leaves the page. */
(function () {
  var D = TAHSIL.data, I = TAHSIL.i18n;
  function t(k) { return I.t(k); }
  function money(n) { return I.money(n); }
  function num(n) { return I.num(n); }
  function fdate(iso) { return I.fmtDate(iso); }
  function sdate(iso) { return I.shortDate(iso); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function el(sel, root) { return (root || document).querySelector(sel); }

  var TODAY = D.asOf;
  var cust = {}, inv = {};
  D.customers.forEach(function (c) { cust[c.id] = c; });
  D.invoices.forEach(function (i) { inv[i.id] = i; });

  var S;
  function fresh() {
    return {
      payments: JSON.parse(JSON.stringify(D.payments)),
      promises: JSON.parse(JSON.stringify(D.promises)),
      reminders: [],
      filter: 'all', q: '',
      flash: null, drawer: null, formErr: null
    };
  }
  S = fresh();

  /* ---------- arithmetic ---------- */
  function ms(iso) { return new Date(iso + 'T00:00:00').getTime(); }
  function diff(a, b) { return Math.round((ms(b) - ms(a)) / 86400000); }
  function paidOf(id) { var s = 0; S.payments.forEach(function (p) { if (p.inv === id) s += p.amount; }); return s; }
  function remOf(i) { return Math.max(0, i.amount - paidOf(i.id)); }
  function late(i) { return diff(i.due, TODAY); }
  function stateOf(i) { var r = remOf(i); if (r <= 0) return 'paid'; var d = late(i); if (d > 0) return 'overdue'; if (d >= -7) return 'due'; return 'open'; }
  function bucketOf(i) { var d = late(i); if (d <= 0) return 'notdue'; if (d <= 30) return 'd30'; if (d <= 60) return 'd60'; if (d <= 90) return 'd90'; return 'd90p'; }
  function promiseOf(id) { var out = null; S.promises.forEach(function (p) { if (p.inv === id) out = p; }); return out; }
  function promiseState(p) {
    if (!p) return null;
    if (remOf(inv[p.inv]) <= 0) return 'kept';
    var d = diff(TODAY, p.date);
    if (d > 0) return 'upcoming';
    if (d === 0) return 'due';
    return 'broken';
  }
  function paymentsOf(id) { return S.payments.filter(function (p) { return p.inv === id; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }); }

  function agg() {
    var a = { receivable: 0, overdue: 0, open: 0, oldest: 0, buckets: { notdue: 0, d30: 0, d60: 0, d90: 0, d90p: 0 } };
    D.invoices.forEach(function (i) {
      var r = remOf(i); if (r <= 0) return;
      a.open++; a.receivable += r;
      var d = late(i); if (d > 0) { a.overdue += r; if (d > a.oldest) a.oldest = d; }
      a.buckets[bucketOf(i)] += r;
    });
    var billed30 = 0, billed180 = 0, collected30 = 0;
    D.invoices.forEach(function (i) {
      var age = diff(i.issue, TODAY);
      if (age <= 30) billed30 += i.amount;
      if (age <= 180) billed180 += i.amount;
    });
    S.payments.forEach(function (p) { if (diff(p.date, TODAY) <= 30) collected30 += p.amount; });
    a.billed30 = billed30; a.billed180 = billed180; a.collected30 = collected30;
    a.rate = billed30 > 0 ? collected30 / billed30 : 0;
    a.dso = billed180 > 0 ? a.receivable / (billed180 / 180) : 0;
    a.promisesDue = S.promises.filter(function (p) { return promiseState(p) === 'due'; }).length;
    a.promisesBroken = S.promises.filter(function (p) { return promiseState(p) === 'broken'; }).length;
    a.todayTotal = S.payments.filter(function (p) { return p.date === TODAY; }).reduce(function (s, p) { return s + p.amount; }, 0);
    a.todayCount = S.payments.filter(function (p) { return p.date === TODAY; }).length;
    return a;
  }
  function custAgg(cid) {
    var o = { balance: 0, oldest: 0, billed: 0, paid: 0, openCount: 0 };
    D.invoices.forEach(function (i) {
      if (i.cust !== cid) return;
      o.billed += i.amount; o.paid += paidOf(i.id);
      var r = remOf(i); if (r <= 0) return;
      o.balance += r; o.openCount++;
      var d = late(i); if (d > o.oldest) o.oldest = d;
    });
    return o;
  }

  /* ---------- small components ---------- */
  function pill(state) { return '<span class="pill pill-' + state + '">' + t('state.' + state) + '</span>'; }
  function prmPill(st) { return '<span class="pill pill-prm-' + st + '">' + t('prm.state.' + st) + '</span>'; }
  function kpi(label, value, sub, tone) {
    return '<div class="kpi' + (tone ? ' kpi-' + tone : '') + '"><div class="kpi-label">' + label + '</div>' +
      '<div class="kpi-value num">' + value + '</div><div class="kpi-sub">' + sub + '</div></div>';
  }
  function fill(s, map) { return Object.keys(map).reduce(function (acc, k) { return acc.split('{' + k + '}').join(map[k]); }, s); }
  function bar(share) {
    var w = Math.max(0, Math.min(100, share * 100));
    return '<span class="bar"><i style="width:' + w.toFixed(1) + '%"></i></span>';
  }
  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

  /* ---------- shell ---------- */
  function navItem(href, key, count, active) {
    return '<a class="nav-item' + (active === key ? ' on' : '') + '" href="' + href + '">' +
      '<span class="nav-t">' + t('nav.' + key) + '</span>' +
      (count ? '<span class="nav-n num">' + count + '</span>' : '') + '</a>';
  }
  function shell(active, body) {
    var a = agg();
    return '<header class="topbar">' +
        '<a class="brand" href="#/dashboard"><span class="mark" aria-hidden="true">' +
          '<svg viewBox="0 0 28 28" width="26" height="26"><path d="M4 3h20v18l-4 4H4z" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
          '<path d="M8 9h12M8 13h12M8 17h7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
        '</span><span class="brand-t"><b>' + t('brand.name') + '</b><i>' + t('brand.sub') + '</i></span></a>' +
        '<div class="topbar-r">' +
          '<span class="tag">' + t('pill.asof') + ' ' + fdate(TODAY) + '</span>' +
          '<span class="tag tag-demo">' + t('pill.demo') + '</span>' +
          '<button class="ghost" data-act="lang">' + t('lang.switch') + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="shell">' +
        '<aside class="rail">' +
          navItem('#/dashboard', 'dashboard', 0, active) +
          navItem('#/invoices', 'invoices', a.open, active) +
          navItem('#/collect', 'collect', a.todayCount, active) +
          navItem('#/customers', 'customers', D.customers.length, active) +
          navItem('#/followups', 'followups', a.promisesDue + a.promisesBroken, active) +
          '<div class="rail-foot"><button class="link" data-act="reset">' + t('reset') + '</button></div>' +
        '</aside>' +
        '<main id="main">' + body + '</main>' +
      '</div>' +
      '<footer class="foot"><p>' + t('foot.demo') + '</p><p class="mono">' + t('foot.built') + '</p></footer>' +
      drawerHtml();
  }

  /* ---------- dashboard ---------- */
  function viewDashboard() {
    var a = agg();
    var order = ['notdue', 'd30', 'd60', 'd90', 'd90p'];
    var labels = { notdue: t('bucket.notdue'), d30: t('bucket.d30'), d60: t('bucket.d60'), d90: t('bucket.d90'), d90p: t('bucket.d90p') };
    var segs = order.map(function (k) {
      var share = a.receivable ? a.buckets[k] / a.receivable : 0;
      return share > 0 ? '<i class="seg seg-' + k + '" style="width:' + (share * 100).toFixed(2) + '%" title="' + labels[k] + '"></i>' : '';
    }).join('');
    var legend = order.map(function (k) {
      var v = a.buckets[k], share = a.receivable ? v / a.receivable : 0;
      return '<tr><td><span class="dot seg-' + k + '"></span>' + labels[k] + '</td>' +
        '<td class="num">' + money(v) + '</td><td class="num muted">' + I.pct(share) + '</td></tr>';
    }).join('');
    var sumCheck = Math.round(order.reduce(function (s, k) { return s + a.buckets[k]; }, 0));

    var open = D.invoices.filter(function (i) { return remOf(i) > 0 && late(i) > 0; })
      .sort(function (x, y) { return (late(y) - late(x)) || (remOf(y) - remOf(x)); }).slice(0, 6);
    var prio = open.length ? '<ul class="rows">' + open.map(function (i) {
      var c = cust[i.cust], p = promiseOf(i.id);
      return '<li class="row" data-go="#/invoice/' + i.id + '">' +
        '<div class="row-main"><b>' + esc(c.name) + '</b>' +
          '<span class="muted">' + i.id + ' · ' + esc(c.area) + '</span></div>' +
        '<div class="row-num"><b class="num">' + money(remOf(i)) + '</b>' +
          '<span class="late">' + late(i) + ' ' + t('th.days') + '</span></div>' +
        (p ? prmPill(promiseState(p)) : '') +
        '<div class="row-act"><button class="mini" data-act="remind" data-id="' + i.id + '">' + t('act.remind') + '</button>' +
          '<button class="mini" data-act="pay-form" data-id="' + i.id + '">' + t('act.pay') + '</button></div>' +
      '</li>';
    }).join('') + '</ul>' : '<p class="empty">' + t('priority.empty') + '</p>';

    return '<section class="view">' +
      '<div class="eyebrow">' + t('dash.eyebrow') + '</div>' +
      '<h1>' + t('dash.title') + '</h1>' +
      '<p class="lede">' + fill(t('dash.sub'), { inv: D.invoices.length, pay: S.payments.length }) + '</p>' +
      '<div class="kpis">' +
        kpi(t('kpi.receivable'), money(a.receivable), fill(t('kpi.receivable.sub'), { n: a.open }), 'ink') +
        kpi(t('kpi.overdue'), money(a.overdue), fill(t('kpi.overdue.sub'), { n: a.oldest }), 'warn') +
        kpi(t('kpi.collected'), money(a.collected30), fill(t('kpi.collected.sub'), { n: money(a.billed30) }), 'good') +
        kpi(t('kpi.rate'), I.pct(a.rate), t('kpi.rate.sub'), 'ink') +
        kpi(t('kpi.dso'), Math.round(a.dso), fill(t('kpi.dso.sub'), { n: money(Math.round(a.billed180 / 180)) }), 'ink') +
      '</div>' +
      '<div class="split">' +
        '<section class="card">' +
          '<div class="card-h"><h2>' + t('aging.title') + '</h2></div>' +
          '<p class="muted small">' + t('aging.note') + '</p>' +
          '<div class="aging-bar">' + segs + '</div>' +
          '<table class="tbl tbl-tight"><tbody>' + legend +
            '<tr class="sum"><td>' + t('aging.sum') + '</td><td class="num">' + money(sumCheck) + '</td>' +
            '<td class="num muted">' + (sumCheck === Math.round(a.receivable) ? '✓ ' + t('aging.match') : '≠') + '</td></tr>' +
          '</tbody></table>' +
        '</section>' +
        '<section class="card">' +
          '<div class="card-h"><h2>' + t('priority.title') + '</h2></div>' +
          '<p class="muted small">' + t('priority.sub') + '</p>' + prio +
        '</section>' +
      '</div>' +
      '<section class="card card-flat"><div class="stat-line"><span>' + t('promises.due') + '</span><b class="num">' + a.promisesDue + '</b></div>' +
        '<div class="stat-line"><span>' + t('promises.broken') + '</span><b class="num warn">' + a.promisesBroken + '</b></div>' +
        '<div class="stat-line"><span>' + t('col.total') + '</span><b class="num">' + money(a.todayTotal) + '</b></div>' +
        '<div class="stat-line"><span>' + t('col.count') + '</span><b class="num">' + a.todayCount + '</b></div></section>' +
    '</section>';
  }

  /* ---------- invoices ---------- */
  function invMatches(i, f) {
    var st = stateOf(i), d = late(i);
    if (f === 'overdue') return st === 'overdue';
    if (f === 'due') return remOf(i) > 0 && d <= 0 && d >= -7;
    if (f === 'open') return remOf(i) > 0;
    if (f === 'paid') return remOf(i) <= 0;
    return true;
  }
  function viewInvoices() {
    var q = S.q.trim().toLowerCase();
    var list = D.invoices.filter(function (i) {
      if (!invMatches(i, S.filter)) return false;
      if (!q) return true;
      var c = cust[i.cust];
      return (i.id.toLowerCase().indexOf(q) >= 0) || c.name.toLowerCase().indexOf(q) >= 0 || c.area.toLowerCase().indexOf(q) >= 0;
    }).sort(function (x, y) { return (late(y) - late(x)) || (remOf(y) - remOf(x)); });

    var chips = [['all', t('filter.all')], ['overdue', t('filter.overdue')], ['due', t('filter.due')], ['open', t('filter.open')], ['paid', t('filter.paid')]]
      .map(function (c) { return '<button class="chip' + (S.filter === c[0] ? ' on' : '') + '" data-act="filter" data-id="' + c[0] + '">' + c[1] + '</button>'; }).join('');

    var rows = list.map(function (i) {
      var c = cust[i.cust], st = stateOf(i), r = remOf(i);
      var d = r > 0 ? late(i) : 0;
      return '<tr data-go="#/invoice/' + i.id + '" class="click">' +
        '<td class="mono">' + i.id + '</td>' +
        '<td><b>' + esc(c.name) + '</b><span class="sub">' + esc(c.area) + '</span></td>' +
        '<td class="num muted">' + sdate(i.issue) + '</td>' +
        '<td class="num muted">' + sdate(i.due) + '</td>' +
        '<td class="num">' + money(i.amount) + '</td>' +
        '<td class="num muted">' + (paidOf(i.id) ? money(paidOf(i.id)) : '—') + '</td>' +
        '<td class="num"><b>' + (r ? money(r) : '—') + '</b></td>' +
        '<td class="num ' + (d > 0 ? 'late' : 'muted') + '">' + (d > 0 ? d : '—') + '</td>' +
        '<td>' + pill(st) + '</td></tr>';
    }).join('');

    return '<section class="view">' +
      '<div class="view-h"><h1>' + t('inv.title') + '</h1><span class="muted small num">' + fill(t('inv.showing'), { n: list.length }) + '</span></div>' +
      '<div class="toolbar"><input class="search" id="q" placeholder="' + t('inv.search') + '" value="' + esc(S.q) + '">' + chips + '</div>' +
      (list.length ? '<div class="card card-table"><div class="tscroll"><table class="tbl"><thead><tr>' +
        '<th>' + t('th.inv') + '</th><th>' + t('th.cust') + '</th><th class="num">' + t('th.issue') + '</th><th class="num">' + t('th.due') + '</th>' +
        '<th class="num">' + t('th.amount') + '</th><th class="num">' + t('th.paid') + '</th><th class="num">' + t('th.rem') + '</th>' +
        '<th class="num">' + t('th.od') + '</th><th>' + t('th.state') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>'
        : '<p class="empty">' + t('inv.none') + '</p>') +
    '</section>';
  }

  /* ---------- invoice detail ---------- */
  function viewInvoice(id) {
    var i = inv[id];
    if (!i) return '<section class="view"><p class="empty">404</p></section>';
    var c = cust[i.cust], r = remOf(i), p = paidOf(i.id), d = late(i), st = stateOf(i), prm = promiseOf(i.id);
    var arith = d > 0 ? fill(t('det.arith'), { due: fdate(i.due), today: fdate(TODAY), n: d })
                      : fill(t('det.arith.nodue'), { due: fdate(i.due), today: fdate(TODAY), n: Math.abs(d) });
    var pays = paymentsOf(i.id);
    var payRows = pays.length ? '<div class="tscroll"><table class="tbl"><thead><tr><th>' + t('rcp.no') + '</th><th>' + t('st.date') + '</th><th class="num">' + t('rcp.amount') + '</th><th>' + t('rcp.method') + '</th><th>' + t('rcp.collector') + '</th></tr></thead><tbody>' +
      pays.map(function (x) {
        return '<tr><td class="mono">' + x.id + '</td><td class="num muted">' + sdate(x.date) + '</td>' +
          '<td class="num"><b>' + money(x.amount) + '</b></td><td>' + esc(x.method) + (x.ref ? ' <span class="sub mono">' + esc(x.ref) + '</span>' : '') + '</td>' +
          '<td class="muted">' + esc(x.collector) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="empty">' + t('det.nopay') + '</p>';

    var prmBlock = prm ? '<div class="prm-card"><div class="prm-h">' + prmPill(promiseState(prm)) +
        '<b class="num">' + money(prm.amount) + '</b></div>' +
        '<div class="muted small">' + fdate(prm.date) + ' · ' + fill(t('prm.made'), { d: fdate(prm.made) }) + '</div>' +
        '<p>' + esc(prm.note) + '</p></div>' : '<p class="empty">' + t('det.nopromise') + '</p>';

    return '<section class="view">' +
      '<a class="back mono" href="#/invoices">← ' + t('det.back') + '</a>' +
      '<div class="view-h"><h1 class="mono">' + i.id + '</h1>' + pill(st) + '</div>' +
      '<p class="lede"><b>' + esc(c.name) + '</b> · ' + esc(c.area) + ', ' + esc(c.gov) + ' · ' + t('det.rep') + ': ' + esc(c.rep) + ' · ' + fill(t('det.items'), { n: i.items }) + '</p>' +
      '<div class="kpis kpis-4">' +
        kpi(t('det.billed'), money(i.amount), sdate(i.issue), 'ink') +
        kpi(t('det.paid'), money(p), sdate(i.issue), 'good') +
        kpi(t('det.rem'), money(r), arith, r > 0 ? 'warn' : 'good') +
        kpi(t('th.od'), d > 0 ? d : 0, d > 0 ? t('th.days') : t('state.open'), d > 0 ? 'warn' : 'ink') +
      '</div>' +
      '<div class="split split-wide">' +
        '<section class="card"><div class="card-h"><h2>' + t('det.payments') + '</h2></div>' + payRows + '</section>' +
        '<aside class="card card-side">' +
          '<div class="card-h"><h2>' + t('det.promise') + '</h2></div>' + prmBlock +
          '<div class="actions">' +
            '<div class="card-h"><h2>' + t('det.actions') + '</h2></div>' +
            (r > 0 ? '<button class="btn btn-primary" data-act="pay-form" data-id="' + i.id + '">' + t('act.pay') + '</button>' +
                     '<button class="btn" data-act="prm-form" data-id="' + i.id + '">' + t('act.promise') + '</button>' +
                     '<button class="btn" data-act="remind" data-id="' + i.id + '">' + t('act.remind') + '</button>'
                   : '<p class="muted small">' + t('state.paid') + '</p>') +
          '</div>' +
        '</aside>' +
      '</div>' +
    '</section>';
  }

  /* ---------- daily collections ---------- */
  function viewCollect() {
    var a = agg();
    var today = S.payments.filter(function (p) { return p.date === TODAY; }).sort(function (x, y) { return x.id < y.id ? 1 : -1; });
    var byMethod = {};
    today.forEach(function (p) { byMethod[p.method] = (byMethod[p.method] || 0) + p.amount; });
    var methodRows = D.methods.map(function (m) {
      return '<tr><td>' + esc(m) + '</td><td class="num">' + (byMethod[m] ? money(byMethod[m]) : '—') + '</td></tr>';
    }).join('');

    var quick = D.invoices.filter(function (i) { return remOf(i) > 0 && late(i) > 0; })
      .sort(function (x, y) { return late(y) - late(x); }).slice(0, 8);
    var quickRows = quick.map(function (i) {
      var c = cust[i.cust];
      return '<li class="row" data-go="#/invoice/' + i.id + '">' +
        '<div class="row-main"><b>' + esc(c.name) + '</b><span class="muted mono">' + i.id + '</span></div>' +
        '<div class="row-num"><b class="num">' + money(remOf(i)) + '</b><span class="late">' + late(i) + ' ' + t('th.days') + '</span></div>' +
        '<div class="row-act"><button class="mini mini-solid" data-act="pay-form" data-id="' + i.id + '">' + t('act.pay') + '</button></div></li>';
    }).join('');

    var sheet = today.length ? '<div class="tscroll"><table class="tbl"><thead><tr><th>' + t('rcp.no') + '</th><th>' + t('rcp.inv') + '</th><th>' + t('rcp.cust') + '</th>' +
      '<th class="num">' + t('rcp.amount') + '</th><th>' + t('rcp.method') + '</th><th>' + t('rcp.collector') + '</th><th></th></tr></thead><tbody>' +
      today.map(function (p) {
        return '<tr><td class="mono">' + p.id + '</td><td class="mono muted">' + p.inv + '</td>' +
          '<td>' + esc(cust[p.cust].name) + '</td><td class="num"><b>' + money(p.amount) + '</b></td>' +
          '<td>' + esc(p.method) + '</td><td class="muted">' + esc(p.collector) + '</td>' +
          '<td><button class="mini" data-act="receipt" data-id="' + p.id + '">' + t('col.receipt') + '</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="empty">' + t('col.none') + '</p>';

    return '<section class="view">' +
      '<div class="eyebrow">' + t('nav.collect') + '</div>' +
      '<h1>' + t('col.title') + '</h1><p class="lede">' + t('col.sub') + '</p>' +
      '<div class="kpis kpis-3">' +
        kpi(t('col.total'), money(a.todayTotal), fdate(TODAY), 'good') +
        kpi(t('col.count'), a.todayCount, t('rcp.no'), 'ink') +
        kpi(t('kpi.receivable'), money(a.receivable), fill(t('kpi.receivable.sub'), { n: a.open }), 'ink') +
      '</div>' +
      '<div class="split">' +
        '<section class="card card-table"><div class="card-h"><h2>' + t('col.rows') + '</h2></div>' + sheet + '</section>' +
        '<section class="card card-side"><div class="card-h"><h2>' + t('col.byMethod') + '</h2></div>' +
          '<table class="tbl tbl-tight"><tbody>' + methodRows +
          '<tr class="sum"><td>' + t('aging.sum') + '</td><td class="num">' + money(a.todayTotal) + '</td></tr></tbody></table>' +
        '</section>' +
      '</div>' +
      '<section class="card"><div class="card-h"><h2>' + t('col.quick') + '</h2></div><p class="muted small">' + t('col.quick.sub') + '</p>' +
        '<ul class="rows">' + quickRows + '</ul></section>' +
    '</section>';
  }

  /* ---------- customers ---------- */
  function viewCustomers() {
    var rows = D.customers.map(function (c) {
      var o = custAgg(c.id), use = c.limit ? o.balance / c.limit : 0;
      return '<tr data-go="#/customer/' + c.id + '" class="click">' +
        '<td><b>' + esc(c.name) + '</b><span class="sub">' + esc(c.area) + ' · ' + esc(c.gov) + '</span></td>' +
        '<td class="muted">' + esc(c.rep) + '</td>' +
        '<td class="num muted">' + fill(t('th.terms.v'), { n: c.terms }) + '</td>' +
        '<td class="num"><b>' + money(o.balance) + '</b></td>' +
        '<td class="num muted">' + money(c.limit) + '</td>' +
        '<td class="usecell">' + bar(use) + '<span class="num ' + (use > 1 ? 'warn' : 'muted') + '">' + I.pct(use) + '</span></td>' +
        '<td class="num ' + (o.oldest > 0 ? 'late' : 'muted') + '">' + (o.oldest > 0 ? o.oldest : '—') + '</td></tr>';
    }).join('');
    return '<section class="view">' +
      '<div class="view-h"><h1>' + t('cus.title') + '</h1><span class="muted small">' + t('cus.statement') + '</span></div>' +
      '<div class="card card-table"><div class="tscroll"><table class="tbl"><thead><tr><th>' + t('th.cust') + '</th><th>' + t('th.rep') + '</th>' +
      '<th class="num">' + t('th.terms') + '</th><th class="num">' + t('th.balance') + '</th><th class="num">' + t('th.limit') + '</th>' +
      '<th>' + t('th.use') + '</th><th class="num">' + t('th.oldest') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
    '</section>';
  }
  function viewCustomer(id) {
    var c = cust[id];
    if (!c) return '<section class="view"><p class="empty">404</p></section>';
    var o = custAgg(id);
    var moves = [];
    D.invoices.forEach(function (i) {
      if (i.cust !== id) return;
      moves.push({ date: i.issue, kind: 'inv', doc: i.id, debit: i.amount, credit: 0 });
      S.payments.forEach(function (p) { if (p.inv === i.id) moves.push({ date: p.date, kind: 'pay', doc: p.id + ' · ' + i.id, debit: 0, credit: p.amount }); });
    });
    moves.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.kind === 'inv' ? -1 : 1); });
    var run = 0;
    var rows = moves.map(function (m) {
      run += m.debit - m.credit;
      return '<tr><td class="num muted">' + sdate(m.date) + '</td>' +
        '<td class="mono">' + esc(m.doc) + '</td>' +
        '<td class="num">' + (m.debit ? money(m.debit) : '') + '</td>' +
        '<td class="num muted">' + (m.credit ? money(m.credit) : '') + '</td>' +
        '<td class="num"><b>' + money(run) + '</b></td></tr>';
    }).join('');
    var bk = { notdue: 0, d30: 0, d60: 0, d90: 0, d90p: 0 };
    D.invoices.forEach(function (i) { if (i.cust === id) bk[bucketOf(i)] += remOf(i); });
    var bl = [['notdue', t('bucket.notdue')], ['d30', t('bucket.d30')], ['d60', t('bucket.d60')], ['d90', t('bucket.d90')], ['d90p', t('bucket.d90p')]];
    return '<section class="view">' +
      '<a class="back mono" href="#/customers">← ' + t('cus.back') + '</a>' +
      '<div class="view-h"><h1>' + esc(c.name) + '</h1><span class="tag">' + fill(t('th.terms.v'), { n: c.terms }) + '</span></div>' +
      '<p class="lede">' + esc(c.area) + ' · ' + esc(c.gov) + ' · ' + t('det.rep') + ': ' + esc(c.rep) + ' · <span class="mono">' + esc(c.phone) + '</span></p>' +
      '<div class="kpis kpis-3">' +
        kpi(t('th.balance'), money(o.balance), fill(t('kpi.receivable.sub'), { n: o.openCount }), 'ink') +
        kpi(t('th.limit'), money(c.limit), t('th.use') + ' ' + I.pct(c.limit ? o.balance / c.limit : 0), (o.balance > c.limit ? 'warn' : 'ink')) +
        kpi(t('th.oldest'), o.oldest > 0 ? o.oldest : 0, t('th.days'), o.oldest > 0 ? 'warn' : 'ink') +
      '</div>' +
      '<div class="split split-wide">' +
        '<section class="card card-table"><div class="card-h"><h2>' + t('cus.statement') + '</h2></div>' +
          '<div class="tscroll"><table class="tbl"><thead><tr><th class="num">' + t('st.date') + '</th><th>' + t('st.doc') + '</th>' +
          '<th class="num">' + t('st.debit') + '</th><th class="num">' + t('st.credit') + '</th><th class="num">' + t('st.balance') + '</th></tr></thead>' +
          '<tbody>' + (rows || '<tr><td colspan="5" class="empty">' + t('st.none') + '</td></tr>') + '</tbody>' +
          '<tfoot><tr class="sum"><td colspan="4">' + t('st.total') + '</td><td class="num">' + money(o.balance) + '</td></tr></tfoot></table></div>' +
        '</section>' +
        '<aside class="card card-side"><div class="card-h"><h2>' + t('st.aging') + '</h2></div>' +
          '<table class="tbl tbl-tight"><tbody>' + bl.map(function (b) {
            return '<tr><td><span class="dot seg-' + b[0] + '"></span>' + b[1] + '</td><td class="num">' + (bk[b[0]] ? money(bk[b[0]]) : '—') + '</td></tr>';
          }).join('') + '</tbody></table></aside>' +
      '</div>' +
    '</section>';
  }

  /* ---------- follow-ups ---------- */
  function viewFollowups() {
    var order = { broken: 0, due: 1, upcoming: 2, kept: 3 };
    var prm = S.promises.slice().sort(function (a, b) {
      var d = order[promiseState(a)] - order[promiseState(b)];
      return d || (a.date < b.date ? -1 : 1);
    });
    var prmRows = prm.length ? prm.map(function (p) {
      var c = cust[p.cust];
      return '<tr data-go="#/invoice/' + p.inv + '" class="click"><td class="mono">' + p.inv + '</td>' +
        '<td><b>' + esc(c.name) + '</b></td><td class="num">' + sdate(p.date) + '</td>' +
        '<td class="num">' + money(p.amount) + '</td><td>' + prmPill(promiseState(p)) + '</td>' +
        '<td class="muted small">' + esc(p.note) + '</td></tr>';
    }).join('') : '<tr><td colspan="6" class="empty">' + t('fol.nopromises') + '</td></tr>';

    var queue = D.invoices.filter(function (i) { return remOf(i) > 0 && late(i) > 0; })
      .sort(function (x, y) { return (late(y) - late(x)) || (remOf(y) - remOf(x)); }).slice(0, 8);
    var qRows = queue.map(function (i) {
      var c = cust[i.cust];
      return '<li class="row" data-go="#/invoice/' + i.id + '"><div class="row-main"><b>' + esc(c.name) + '</b>' +
        '<span class="muted mono">' + i.id + ' · ' + late(i) + ' ' + t('th.days') + '</span></div>' +
        '<div class="row-num"><b class="num">' + money(remOf(i)) + '</b></div>' +
        '<div class="row-act"><button class="mini" data-act="remind" data-id="' + i.id + '">' + t('act.remind') + '</button>' +
        '<button class="mini mini-solid" data-act="pay-form" data-id="' + i.id + '">' + t('act.pay') + '</button></div></li>';
    }).join('');

    var logRows = S.reminders.length ? S.reminders.slice().reverse().map(function (r) {
      return '<tr><td class="mono">' + r.inv + '</td><td>' + esc(cust[r.cust].name) + '</td><td class="num muted">' + sdate(r.ts) + '</td>' +
        '<td class="muted small">' + esc(r.text.split('\n')[0]) + '</td></tr>';
    }).join('') : '<tr><td colspan="4" class="empty">' + t('fol.empty') + '</td></tr>';

    return '<section class="view">' +
      '<div class="eyebrow">' + t('nav.followups') + '</div>' +
      '<h1>' + t('fol.title') + '</h1>' +
      '<div class="card card-table"><div class="card-h"><h2>' + t('fol.promises') + '</h2><span class="muted small">' + t('fol.promises.sub') + '</span></div>' +
        '<div class="tscroll"><table class="tbl"><thead><tr><th>' + t('fol.th.inv') + '</th><th>' + t('fol.th.cust') + '</th><th class="num">' + t('fol.th.date') + '</th>' +
        '<th class="num">' + t('fol.th.amount') + '</th><th>' + t('fol.th.state') + '</th><th>' + t('fol.th.note') + '</th></tr></thead><tbody>' + prmRows + '</tbody></table></div></div>' +
      '<div class="split">' +
        '<section class="card"><div class="card-h"><h2>' + t('fol.queue') + '</h2></div><p class="muted small">' + t('fol.queue.sub') + '</p><ul class="rows">' + qRows + '</ul></section>' +
        '<section class="card card-table"><div class="card-h"><h2>' + t('fol.log') + '</h2></div>' +
          '<table class="tbl tbl-tight"><thead><tr><th>' + t('fol.th.inv') + '</th><th>' + t('fol.th.cust') + '</th><th class="num">' + t('fol.th.sent') + '</th><th>' + t('fol.th.note') + '</th></tr></thead>' +
          '<tbody>' + logRows + '</tbody></table></section>' +
      '</div>' +
    '</section>';
  }

  /* ---------- drawer ---------- */
  function drawerHtml() {
    if (!S.drawer) return '<div id="drawer" class="drawer" hidden></div>';
    var d = S.drawer, i = d.inv ? inv[d.inv] : null, body = '';
    if (d.kind === 'pay' && i) {
      var r = remOf(i), err = S.formErr ? '<p class="err">' + S.formErr + '</p>' : '';
      body = '<h2>' + t('pay.title') + '</h2>' +
        '<p class="muted small">' + i.id + ' · ' + esc(cust[i.cust].name) + ' · ' + fill(t('pay.left'), { n: money(r) }) + '</p>' + err +
        '<form id="payForm" data-inv="' + i.id + '">' +
          '<label>' + t('pay.amount') + '<input name="amount" type="number" min="1" step="1" value="' + r + '" required></label>' +
          '<label>' + t('pay.method') + '<select name="method">' + D.methods.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('') + '</select></label>' +
          '<label>' + t('pay.ref') + ' <span class="hint">' + t('pay.ref.hint') + '</span><input name="ref" type="text" placeholder="CHQ-00000"></label>' +
          '<label>' + t('pay.date') + '<input name="date" type="date" value="' + TODAY + '"></label>' +
          '<label>' + t('pay.collector') + '<select name="collector">' + D.collectors.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('') + '</select></label>' +
          '<div class="form-actions"><button class="btn btn-primary" type="submit">' + t('pay.submit') + '</button>' +
          '<button class="btn" type="button" data-act="close-drawer">' + t('pay.cancel') + '</button></div>' +
        '</form>';
    } else if (d.kind === 'prm' && i) {
      var rr = remOf(i), err2 = S.formErr ? '<p class="err">' + S.formErr + '</p>' : '';
      body = '<h2>' + t('prm.title') + '</h2>' +
        '<p class="muted small">' + i.id + ' · ' + esc(cust[i.cust].name) + ' · ' + fill(t('pay.left'), { n: money(rr) }) + '</p>' + err2 +
        '<form id="prmForm" data-inv="' + i.id + '">' +
          '<label>' + t('prm.date') + '<input name="date" type="date" value="' + addDays(TODAY, 7) + '"></label>' +
          '<label>' + t('prm.amount') + '<input name="amount" type="number" min="1" step="1" value="' + rr + '"></label>' +
          '<label>' + t('prm.note') + ' <span class="hint">' + t('prm.note.hint') + '</span><input name="note" type="text"></label>' +
          '<div class="form-actions"><button class="btn btn-primary" type="submit">' + t('prm.submit') + '</button>' +
          '<button class="btn" type="button" data-act="close-drawer">' + t('pay.cancel') + '</button></div>' +
        '</form>';
    } else if (d.kind === 'remind' && i) {
      body = '<h2>' + t('rem.title') + '</h2>' +
        '<p class="muted small">' + t('rem.note') + '</p>' +
        '<pre class="msg" id="msgText">' + esc(reminderText(i)) + '</pre>' +
        '<div class="form-actions"><button class="btn btn-primary" data-act="rem-log" data-id="' + i.id + '">' + t('rem.log') + '</button>' +
        '<button class="btn" data-act="rem-copy">' + t('rem.copy') + '</button>' +
        '<button class="btn" data-act="close-drawer">' + t('rem.close') + '</button></div>';
    } else if (d.kind === 'receipt') {
      var p = S.payments.filter(function (x) { return x.id === d.id; })[0];
      if (p) {
        var ci = inv[p.inv];
        body = '<h2>' + t('rcp.title') + '</h2>' +
          '<div class="receipt">' +
            '<div class="rcp-h"><b>' + esc(D.company.name) + '</b><span class="mono">' + esc(D.company.sub) + '</span></div>' +
            '<div class="rcp-grid">' +
              '<div><span>' + t('rcp.no') + '</span><b class="mono">' + p.id + '</b></div>' +
              '<div><span>' + t('rcp.date') + '</span><b class="num">' + fdate(p.date) + '</b></div>' +
              '<div><span>' + t('rcp.cust') + '</span><b>' + esc(cust[p.cust].name) + '</b></div>' +
              '<div><span>' + t('rcp.inv') + '</span><b class="mono">' + p.inv + '</b></div>' +
              '<div><span>' + t('rcp.method') + '</span><b>' + esc(p.method) + (p.ref ? ' · ' + esc(p.ref) : '') + '</b></div>' +
              '<div><span>' + t('rcp.collector') + '</span><b>' + esc(p.collector) + '</b></div>' +
            '</div>' +
            '<div class="rcp-amt"><span>' + t('rcp.amount') + '</span><b class="num">' + money(p.amount) + '</b></div>' +
            '<div class="rcp-words"><span>' + t('rcp.words') + '</span><p>فقط ' + I.words(p.amount) + ' ' + t('rcp.only') + '</p></div>' +
            '<div class="rcp-foot mono">' + esc(ci.id) + ' · ' + money(remOf(ci)) + ' ' + t('th.rem') + '</div>' +
          '</div>' +
          '<div class="form-actions"><button class="btn btn-primary" data-act="close-drawer">' + t('rcp.close') + '</button></div>';
      }
    }
    return '<div id="drawer" class="drawer open"><div class="drawer-bg" data-act="close-drawer"></div>' +
      '<div class="drawer-panel" role="dialog">' + body + '</div></div>';
  }

  function reminderText(i) {
    var c = cust[i.cust], d = late(i);
    return fill(t('msg.template'), {
      cust: c.name, co: D.company.name, inv: i.id, amount: num(i.amount),
      due: fdate(i.due), rem: num(remOf(i)), days: d > 0 ? d : 0, col: D.collectors[0]
    });
  }

  /* ---------- render ---------- */
  function route() {
    var h = (location.hash || '#/dashboard').replace(/^#\/?/, '');
    var parts = h.split('/');
    if (parts[0] === 'invoice' && parts[1]) return { view: 'invoice', id: decodeURIComponent(parts[1]) };
    if (parts[0] === 'customer' && parts[1]) return { view: 'customer', id: decodeURIComponent(parts[1]) };
    if (['invoices', 'collect', 'customers', 'followups', 'dashboard'].indexOf(parts[0]) >= 0) return { view: parts[0] };
    return { view: 'dashboard' };
  }
  function render() {
    var r = route(), body;
    if (r.view === 'dashboard') body = viewDashboard();
    else if (r.view === 'invoices') body = viewInvoices();
    else if (r.view === 'invoice') body = viewInvoice(r.id);
    else if (r.view === 'collect') body = viewCollect();
    else if (r.view === 'customers') body = viewCustomers();
    else if (r.view === 'customer') body = viewCustomer(r.id);
    else body = viewFollowups();
    document.documentElement.lang = I.getLang();
    document.documentElement.dir = I.getLang() === 'ar' ? 'rtl' : 'ltr';
    document.body.className = 'lang-' + I.getLang();
    el('#app').innerHTML = shell(r.view, body);
    if (S.flash) {
      var f = document.createElement('div');
      f.className = 'flash';
      f.textContent = S.flash;
      document.body.appendChild(f);
      setTimeout(function () { f.classList.add('out'); }, 2600);
      setTimeout(function () { f.remove(); }, 3200);
      S.flash = null;
    }
    var q = el('#q');
    if (q) {
      q.addEventListener('input', function (e) {
        S.q = e.target.value;
        var pos = e.target.selectionStart;
        render();
        var nq = el('#q'); if (nq) { nq.focus(); nq.setSelectionRange(pos, pos); }
      });
    }
  }

  /* ---------- actions ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]');
    if (a) {
      var act = a.getAttribute('data-act'), id = a.getAttribute('data-id');
      if (act === 'lang') { I.setLang(I.getLang() === 'ar' ? 'en' : 'ar'); render(); return; }
      if (act === 'filter') { S.filter = id; render(); return; }
      if (act === 'pay-form') { S.drawer = { kind: 'pay', inv: id }; S.formErr = null; render(); return; }
      if (act === 'prm-form') { S.drawer = { kind: 'prm', inv: id }; S.formErr = null; render(); return; }
      if (act === 'remind') { S.drawer = { kind: 'remind', inv: id }; render(); return; }
      if (act === 'receipt') { S.drawer = { kind: 'receipt', id: id }; render(); return; }
      if (act === 'close-drawer') { S.drawer = null; S.formErr = null; render(); return; }
      if (act === 'rem-copy') {
        var txt = el('#msgText') ? el('#msgText').textContent : '';
        if (navigator.clipboard) navigator.clipboard.writeText(txt);
        S.flash = t('rem.copied'); render(); return;
      }
      if (act === 'rem-log') {
        var inv0 = inv[id];
        S.reminders.push({ inv: id, cust: inv0.cust, ts: TODAY, text: reminderText(inv0) });
        S.drawer = null; S.flash = t('rem.logged'); render(); return;
      }
      if (act === 'reset') { S = fresh(); S.flash = t('reset.done'); render(); return; }
      return;
    }
    var go = e.target.closest('[data-go]');
    if (go) { location.hash = go.getAttribute('data-go'); }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.id === 'payForm') {
      e.preventDefault();
      var iid = f.getAttribute('data-inv'), i = inv[iid];
      var amount = Math.round(Number(f.amount.value));
      var left = remOf(i);
      if (!amount || amount <= 0) { S.formErr = t('pay.err.amount'); render(); return; }
      if (amount > left) { S.formErr = fill(t('pay.err.over'), { n: money(left) }); render(); return; }
      var next = 3107;
      S.payments.forEach(function (p) { var n = parseInt(String(p.id).replace('RCP-', ''), 10); if (n > next) next = n; });
      var rec = { id: 'RCP-' + (next + 1), inv: iid, cust: i.cust, date: f.date.value || TODAY,
                  amount: amount, method: f.method.value, ref: f.ref.value.trim(), collector: f.collector.value };
      S.payments.push(rec);
      S.formErr = null;
      S.drawer = { kind: 'receipt', id: rec.id };
      S.flash = fill(t('pay.done'), { a: money(amount), inv: iid });
      render();
      return;
    }
    if (f.id === 'prmForm') {
      e.preventDefault();
      var iid2 = f.getAttribute('data-inv'), i2 = inv[iid2];
      var amt = Math.round(Number(f.amount.value));
      if (!amt || amt <= 0) { S.formErr = t('pay.err.amount'); render(); return; }
      var p = { id: 'PRM-' + (700 + S.promises.length * 7 + 1), inv: iid2, cust: i2.cust,
                date: f.date.value || addDays(TODAY, 7), amount: amt, made: TODAY, note: f.note.value.trim() || '—' };
      S.promises.push(p);
      S.formErr = null; S.drawer = null;
      S.flash = fill(t('prm.done'), { a: money(amt), d: fdate(p.date) });
      render();
      return;
    }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.drawer) { S.drawer = null; render(); } });
  window.addEventListener('hashchange', render);
  render();
})();
