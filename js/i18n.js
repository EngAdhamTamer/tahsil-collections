/* تحصيل · Tahsil — every visible string, Arabic first and English behind the switch. */
window.TAHSIL = window.TAHSIL || {};
TAHSIL.i18n = (function () {
  var lang = 'ar';

  var D = {
    'brand.name':        { ar: 'تحصيل', en: 'Tahsil' },
    'brand.sub':         { ar: 'التحصيل والمستحقات · القاهرة الكبرى', en: 'Collections & receivables · Greater Cairo' },
    'nav.dashboard':     { ar: 'لوحة التحصيل', en: 'Collections' },
    'nav.invoices':      { ar: 'الفواتير', en: 'Invoices' },
    'nav.collect':       { ar: 'التحصيل اليومي', en: 'Today' },
    'nav.customers':     { ar: 'العملاء', en: 'Customers' },
    'nav.followups':     { ar: 'المتابعات', en: 'Follow-ups' },
    'pill.demo':         { ar: 'بيانات تجريبية', en: 'Demo data' },
    'pill.asof':         { ar: 'كما في', en: 'As of' },
    'lang.switch':       { ar: 'English', en: 'العربية' },
    'menu':              { ar: 'القائمة', en: 'Menu' },

    'dash.eyebrow':      { ar: 'لوحة التحصيل', en: 'Collections board' },
    'dash.title':        { ar: 'الفلوس اللي بره، وأرقام تقدر تتحاسب عليها', en: 'The money outside, in numbers you can argue with' },
    'dash.sub':          { ar: 'كل رقم تحت محسوب من {inv} فاتورة و{pay} سداد مسجل. مفيش تقدير، ومفيش رقم مش عارف مصدره.', en: 'Every figure below is computed from {inv} invoices and {pay} recorded payments. Nothing is estimated.' },
    'kpi.receivable':    { ar: 'إجمالي المستحق', en: 'Total receivable' },
    'kpi.receivable.sub':{ ar: 'على {n} فاتورة مفتوحة', en: 'across {n} open invoices' },
    'kpi.overdue':       { ar: 'متأخر عن السداد', en: 'Past due' },
    'kpi.overdue.sub':   { ar: 'أقدم تأخير {n} يومًا', en: 'oldest {n} days late' },
    'kpi.collected':     { ar: 'محصّل آخر ٣٠ يومًا', en: 'Collected, last 30 days' },
    'kpi.collected.sub': { ar: 'من {n} ج.م اتفوتروا', en: 'against {n} billed' },
    'kpi.rate':          { ar: 'نسبة التحصيل', en: 'Collection rate' },
    'kpi.rate.sub':      { ar: 'محصّل ÷ مفوتر، آخر ٣٠ يومًا', en: 'collected ÷ billed, last 30 days' },
    'kpi.dso':           { ar: 'متوسط أيام التحصيل', en: 'Days sales outstanding' },
    'kpi.dso.sub':       { ar: 'المستحق ÷ متوسط الفوترة اليومي ({n} ج.م)', en: 'receivable ÷ average daily billing ({n})' },

    'aging.title':       { ar: 'أعمار الديون', en: 'Aging' },
    'aging.note':        { ar: 'مجموع الشرائح = إجمالي المستحق. لو مش متساوي، فيه فاتورة ضايعة.', en: 'The buckets must add up to the receivable. If they do not, an invoice is missing.' },
    'bucket.notdue':     { ar: 'لم تستحق', en: 'Not yet due' },
    'bucket.d30':        { ar: '١–٣٠ يومًا', en: '1–30 days' },
    'bucket.d60':        { ar: '٣١–٦٠ يومًا', en: '31–60 days' },
    'bucket.d90':        { ar: '٦١–٩٠ يومًا', en: '61–90 days' },
    'bucket.d90p':       { ar: 'أكتر من ٩٠ يومًا', en: 'Over 90 days' },
    'aging.sum':         { ar: 'المجموع', en: 'Total' },
    'aging.match':       { ar: 'مطابق للمستحق', en: 'matches the receivable' },

    'priority.title':    { ar: 'أولويات النهارده', en: "Today's calls" },
    'priority.sub':      { ar: 'مرتبة بالتأخير × المبلغ: اللي بقاله أكتر وعلينا أكتر.', en: 'Sorted by days late × amount: oldest and largest first.' },
    'priority.empty':    { ar: 'مفيش فواتير متأخرة النهارده.', en: 'Nothing overdue today.' },
    'promises.due':      { ar: 'وعود سداد مستحقة النهارده', en: 'Promises due today' },
    'promises.broken':   { ar: 'وعود مكسورة', en: 'Broken promises' },
    'open.invoices':     { ar: 'فاتورة مفتوحة', en: 'open invoices' },

    'inv.title':         { ar: 'الفواتير', en: 'Invoices' },
    'inv.search':        { ar: 'دوّر برقم الفاتورة أو اسم العميل', en: 'Search invoice number or customer' },
    'filter.all':        { ar: 'الكل', en: 'All' },
    'filter.overdue':    { ar: 'متأخرة', en: 'Overdue' },
    'filter.due':        { ar: 'تستحق خلال ٧ أيام', en: 'Due in 7 days' },
    'filter.open':       { ar: 'مفتوحة', en: 'Open' },
    'filter.paid':       { ar: 'مدفوعة', en: 'Paid' },
    'th.inv':            { ar: 'الفاتورة', en: 'Invoice' },
    'th.cust':           { ar: 'العميل', en: 'Customer' },
    'th.issue':          { ar: 'الإصدار', en: 'Issued' },
    'th.due':            { ar: 'الاستحقاق', en: 'Due' },
    'th.amount':         { ar: 'المبلغ', en: 'Amount' },
    'th.paid':           { ar: 'مدفوع', en: 'Paid' },
    'th.rem':            { ar: 'المتبقي', en: 'Left' },
    'th.od':             { ar: 'التأخير', en: 'Late' },
    'th.state':          { ar: 'الحالة', en: 'State' },
    'th.days':           { ar: 'يوم', en: 'days' },
    'state.paid':        { ar: 'مدفوعة', en: 'Paid' },
    'state.overdue':     { ar: 'متأخرة', en: 'Overdue' },
    'state.due':         { ar: 'تستحق قريبًا', en: 'Due soon' },
    'state.open':        { ar: 'مفتوحة', en: 'Open' },
    'inv.none':          { ar: 'مفيش فواتير مطابقة للفلتر ده.', en: 'No invoices match this filter.' },
    'inv.showing':       { ar: '{n} فاتورة', en: '{n} invoices' },

    'det.back':          { ar: 'كل الفواتير', en: 'All invoices' },
    'det.billed':        { ar: 'قيمة الفاتورة', en: 'Invoiced' },
    'det.paid':          { ar: 'مسدد', en: 'Paid' },
    'det.rem':           { ar: 'المتبقي', en: 'Outstanding' },
    'det.arith':         { ar: 'الاستحقاق {due} · النهارده {today} · التأخير {n} يومًا', en: 'Due {due} · today {today} · {n} days late' },
    'det.arith.nodue':   { ar: 'الاستحقاق {due} · النهارده {today} · باقي {n} يومًا', en: 'Due {due} · today {today} · {n} days to go' },
    'det.payments':      { ar: 'سداد مسجل', en: 'Recorded payments' },
    'det.nopay':         { ar: 'مفيش سداد على الفاتورة دي.', en: 'No payment recorded on this invoice.' },
    'det.promise':       { ar: 'وعد السداد', en: 'Promise to pay' },
    'det.nopromise':     { ar: 'مفيش وعد سداد على الفاتورة دي.', en: 'No promise on this invoice.' },
    'det.actions':       { ar: 'إجراءات', en: 'Actions' },
    'det.items':         { ar: '{n} صنف', en: '{n} lines' },
    'det.rep':           { ar: 'المندوب', en: 'Sales rep' },
    'prm.state.due':     { ar: 'مستحق النهارده', en: 'Due today' },
    'prm.state.broken':  { ar: 'مكسور', en: 'Broken' },
    'prm.state.upcoming':{ ar: 'قادم', en: 'Upcoming' },
    'prm.state.kept':    { ar: 'اتحقق', en: 'Kept' },
    'prm.made':          { ar: 'اتوعد في {d}', en: 'Promised {d}' },

    'act.pay':           { ar: 'تسجيل دفعة', en: 'Record a payment' },
    'act.promise':       { ar: 'وعد سداد', en: 'Log a promise' },
    'act.remind':        { ar: 'تذكير', en: 'Remind' },
    'pay.title':         { ar: 'تسجيل دفعة', en: 'Record a payment' },
    'pay.amount':        { ar: 'المبلغ', en: 'Amount' },
    'pay.method':        { ar: 'طريقة السداد', en: 'Method' },
    'pay.ref':           { ar: 'مرجع الشيك أو التحويل', en: 'Cheque or transfer reference' },
    'pay.ref.hint':      { ar: 'اختياري', en: 'optional' },
    'pay.date':          { ar: 'التاريخ', en: 'Date' },
    'pay.collector':     { ar: 'المحصّل', en: 'Collected by' },
    'pay.submit':        { ar: 'تسجيل', en: 'Record' },
    'pay.cancel':        { ar: 'إلغاء', en: 'Cancel' },
    'pay.err.amount':    { ar: 'اكتب مبلغ أكبر من صفر.', en: 'Enter an amount above zero.' },
    'pay.err.over':      { ar: 'المبلغ أكبر من المتبقي على الفاتورة ({n}).', en: 'That is more than the invoice has left ({n}).' },
    'pay.left':          { ar: 'المتبقي على الفاتورة {n}', en: 'Invoice has {n} left' },
    'pay.done':          { ar: 'اتسجلت دفعة {a} على {inv}.', en: 'Recorded {a} against {inv}.' },
    'prm.done':          { ar: 'اتسجل وعد سداد {a} يوم {d}.', en: 'Logged a promise of {a} for {d}.' },

    'prm.title':         { ar: 'وعد سداد', en: 'Promise to pay' },
    'prm.date':          { ar: 'تاريخ الوعد', en: 'Promise date' },
    'prm.amount':        { ar: 'المبلغ الموعود', en: 'Promised amount' },
    'prm.note':          { ar: 'ملاحظة', en: 'Note' },
    'prm.note.hint':     { ar: 'مين وعد وإيه اللي اتقال', en: 'who promised, and what they said' },
    'prm.submit':        { ar: 'تسجيل الوعد', en: 'Log promise' },

    'rem.title':         { ar: 'رسالة التذكير', en: 'Reminder message' },
    'rem.note':          { ar: 'النص ده هو اللي هيتبعت زي ما هو، ومبني على أرقام الفاتورة نفسها.', en: 'This is the exact text, built from the invoice\u2019s own numbers.' },
    'rem.copy':          { ar: 'نسخ النص', en: 'Copy text' },
    'rem.copied':        { ar: 'اتنسخ', en: 'Copied' },
    'rem.log':           { ar: 'تسجيل إنه اتبعت', en: 'Log as sent' },
    'rem.logged':        { ar: 'التذكير اتسجل في سجل المتابعة.', en: 'Reminder logged.' },
    'rem.close':         { ar: 'إغلاق', en: 'Close' },

    'rcp.title':         { ar: 'إيصال تحصيل', en: 'Collection receipt' },
    'rcp.no':            { ar: 'رقم الإيصال', en: 'Receipt no.' },
    'rcp.date':          { ar: 'التاريخ', en: 'Date' },
    'rcp.cust':          { ar: 'العميل', en: 'Customer' },
    'rcp.inv':           { ar: 'الفاتورة', en: 'Invoice' },
    'rcp.amount':        { ar: 'المبلغ', en: 'Amount' },
    'rcp.method':        { ar: 'طريقة السداد', en: 'Method' },
    'rcp.words':         { ar: 'المبلغ بالحروف', en: 'Amount in words' },
    'rcp.collector':     { ar: 'المحصّل', en: 'Collector' },
    'rcp.only':          { ar: 'لا غير', en: 'only' },
    'rcp.close':         { ar: 'تم', en: 'Done' },

    'col.title':         { ar: 'التحصيل اليومي', en: "Today's collections" },
    'col.sub':           { ar: 'شيت المحصّل: كل سداد اتسجل النهارده، وإجمالي كل طريقة.', en: "The collector's sheet: every payment recorded today, totalled by method." },
    'col.total':         { ar: 'إجمالي محصّل النهارده', en: 'Collected today' },
    'col.count':         { ar: 'عدد الإيصالات', en: 'Receipts' },
    'col.byMethod':      { ar: 'حسب طريقة السداد', en: 'By method' },
    'col.quick':         { ar: 'فواتير جاهزة للتحصيل', en: 'Ready to collect' },
    'col.quick.sub':     { ar: 'المتأخرة بالأول، وأقدمها فوق.', en: 'Most overdue first.' },
    'col.rows':          { ar: 'سداد النهارده', en: "Today's payments" },
    'col.none':          { ar: 'مفيش سداد اتسجل النهارده لسه. سجّل دفعة من القايمة على الشمال.', en: 'Nothing recorded yet today. Record one from the list.' },
    'col.receipt':       { ar: 'إيصال', en: 'Receipt' },

    'cus.title':         { ar: 'العملاء', en: 'Customers' },
    'th.balance':        { ar: 'المستحق', en: 'Balance' },
    'th.limit':          { ar: 'الحد الائتماني', en: 'Credit limit' },
    'th.use':            { ar: 'استخدام الحد', en: 'Limit used' },
    'th.oldest':         { ar: 'أقدم تأخير', en: 'Oldest late' },
    'th.rep':            { ar: 'المندوب', en: 'Rep' },
    'th.area':           { ar: 'المنطقة', en: 'Area' },
    'th.terms':          { ar: 'مدة السداد', en: 'Terms' },
    'th.terms.v':        { ar: '{n} يومًا', en: '{n} days' },
    'cus.over':          { ar: 'فوق الحد', en: 'Over limit' },
    'cus.statement':     { ar: 'كشف حساب', en: 'Statement' },
    'cus.back':          { ar: 'كل العملاء', en: 'All customers' },
    'st.date':           { ar: 'التاريخ', en: 'Date' },
    'st.doc':            { ar: 'المستند', en: 'Document' },
    'st.debit':          { ar: 'مدين', en: 'Debit' },
    'st.credit':         { ar: 'دائن', en: 'Credit' },
    'st.balance':        { ar: 'الرصيد', en: 'Balance' },
    'st.total':          { ar: 'الرصيد الحالي', en: 'Closing balance' },
    'st.none':           { ar: 'مفيش حركة على الحساب.', en: 'No activity on this account.' },
    'st.aging':          { ar: 'أعمار ديون العميل', en: 'This customer\u2019s aging' },

    'fol.title':         { ar: 'المتابعات', en: 'Follow-ups' },
    'fol.promises':      { ar: 'وعود السداد', en: 'Promises to pay' },
    'fol.promises.sub':  { ar: 'وعد من غير متابعة = تأخير أطول. الوعود المكسورة بترجع فوق.', en: 'A promise without a follow-up is just a longer delay. Broken ones come back to the top.' },
    'fol.queue':         { ar: 'المرشحين لتذكير', en: 'Reminder queue' },
    'fol.queue.sub':     { ar: 'أكبر تأخير الأول. الرسالة بتتولد من أرقام الفاتورة.', en: 'Most overdue first. The message is generated from the invoice.' },
    'fol.log':           { ar: 'سجل التذكيرات', en: 'Reminder log' },
    'fol.empty':         { ar: 'مفيش تذكيرات اتسجلت في الجلسة دي.', en: 'No reminders logged in this session.' },
    'fol.th.inv':        { ar: 'الفاتورة', en: 'Invoice' },
    'fol.th.cust':       { ar: 'العميل', en: 'Customer' },
    'fol.th.date':       { ar: 'تاريخ الوعد', en: 'Promise date' },
    'fol.th.amount':     { ar: 'المبلغ', en: 'Amount' },
    'fol.th.state':      { ar: 'الحالة', en: 'State' },
    'fol.th.note':       { ar: 'ملاحظة', en: 'Note' },
    'fol.th.sent':       { ar: 'اتسجل', en: 'Logged' },
    'fol.nopromises':    { ar: 'مفيش وعود سداد مسجلة.', en: 'No promises logged.' },

    'msg.template':      { ar: 'الأستاذ/ة {cust}، تحية طيبة من {co}.\nفاتورة رقم {inv} بمبلغ {amount} ج.م استحقت في {due}، والمتبقي منها {rem} ج.م، والتأخير {days} يومًا.\nلو فيه أي مشكلة في الأصناف أو المبلغ قول لنا، وإلا نرجو تحديد موعد السداد هذا الأسبوع.\nشكرًا، {col} — التحصيل.', en: 'Hello {cust}, this is {co}.\nInvoice {inv} for {amount} EGP was due on {due}. {rem} EGP is still open, {days} days late.\nIf anything is wrong with the lines or the amount, tell us. Otherwise please confirm a payment date this week.\nThank you, {col} — Collections.' },

    'foot.demo':         { ar: 'ده عرض تجريبي: الشركة والعملاء والفواتير والأرقام كلها مولّدة، والتليفونات أرقام وهمية. مفيش أي بيانات بتطلع من الصفحة، ومفيش سيرفر وراها. أي دفعة بتتسجل في الجلسة دي بس وتضيع مع إعادة التحميل.', en: 'This is a demo: the company, customers, invoices and figures are generated, and the phone numbers cannot dial. Nothing leaves the page and there is no server. Anything you record lives in this tab and resets on reload.' },
    'foot.built':        { ar: 'اتبنى بواسطة Adham Tamer · القاهرة، مصر', en: 'Built by Adham Tamer · Cairo, Egypt' },
    'reset':             { ar: 'إعادة ضبط البيانات', en: 'Reset the data' },
    'reset.done':        { ar: 'البيانات رجعت لحالتها الأصلية.', en: 'Data reset to its original state.' }
  };

  var AR_M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var EN_M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function t(k) { var e = D[k]; return e ? (e[lang] || e.ar) : k; }
  function setLang(l) { lang = l; }
  function getLang() { return lang; }
  function num(n) { return Number(n || 0).toLocaleString('en-US'); }
  function money(n) { return lang === 'ar' ? num(Math.round(n)) + ' ج.م' : 'EGP ' + num(Math.round(n)); }
  function pct(x) { return (x * 100).toFixed(0) + '%'; }
  function fmtDate(iso) {
    if (!iso) return '—';
    var p = iso.split('-'), y = +p[0], m = +p[1] - 1, d = +p[2];
    return lang === 'ar' ? d + ' ' + AR_M[m] + ' ' + y : d + ' ' + EN_M[m] + ' ' + y;
  }
  function shortDate(iso) {
    if (!iso) return '—';
    var p = iso.split('-');
    return p[2] + '/' + p[1] + '/' + p[0].slice(2);
  }

  /* Arabic amount in words, the way an Egyptian receipt carries it. */
  var ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  var TEENS = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  var TENS = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var HUND = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  function under1000(x) {
    var out = [], h = Math.floor(x / 100), r = x % 100;
    if (h) out.push(HUND[h]);
    if (r) {
      if (r < 10) out.push(ONES[r]);
      else if (r < 20) out.push(TEENS[r - 10]);
      else {
        var tt = Math.floor(r / 10), u = r % 10;
        out.push(u ? ONES[u] + ' و' + TENS[tt] : TENS[tt]);
      }
    }
    return out.join(' و');
  }
  function grp(x, one, two, few, many) {
    if (x === 1) return one;
    if (x === 2) return two;
    if (x >= 3 && x <= 10) return under1000(x) + ' ' + few;
    return under1000(x) + ' ' + many;
  }
  function unitWord(n) {
    if (n === 1) return 'جنيه واحد';
    if (n === 2) return 'جنيهان';
    var r = n % 100;
    if (r >= 3 && r <= 10) return 'جنيهات مصرية';
    if (r === 1) return 'جنيه مصري';
    return 'جنيه';
  }
  function words(n) {
    n = Math.round(Math.abs(n || 0));
    if (!n) return 'صفر جنيه';
    if (n === 1 || n === 2) return unitWord(n);
    var parts = [], mi = Math.floor(n / 1000000), th = Math.floor((n % 1000000) / 1000), rest = n % 1000;
    if (mi) parts.push(grp(mi, 'مليون', 'مليونان', 'ملايين', 'مليونًا'));
    if (th) parts.push(grp(th, 'ألف', 'ألفان', 'آلاف', 'ألفًا'));
    if (rest) parts.push(under1000(rest));
    var r = n % 100;
    var cur = (r >= 11) ? 'جنيهًا' : (r === 0 || r === 1 ? 'جنيه' : (r === 2 ? 'جنيهان' : unitWord(n)));
    return parts.join(' و') + ' ' + cur;
  }

  return { t: t, setLang: setLang, getLang: getLang, num: num, money: money, pct: pct,
           fmtDate: fmtDate, shortDate: shortDate, words: words, D: D };
})();
