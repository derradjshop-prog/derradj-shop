/* نافذة بيانات المشتري — تظهر بعد 3 ثوانٍ في وسط الشاشة وتحفظ البيانات في المتصفح (localStorage)
   المفتاح: derradj_buyer = { name, phone, wilaya, commune, delivery }
   صفحة الطلب (ordre/index.html) تقرأ نفس المفتاح وتملأ الحقول تلقائياً. */
(function () {
  'use strict';
  var KEY = 'derradj_buyer', SKIP = 'derradj_buyer_skip';
  var SELF = (document.currentScript && document.currentScript.src) || '';

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }

  /* لا تظهر إلا إذا لم تُحفظ بيانات المشتري بعد */
  var saved = load();
  if (saved && saved.name && saved.phone && saved.wilaya && (saved.commune || saved.delivery === 'office')) return;

  var css =
    '#bp-ov{position:fixed;inset:0;background:rgba(15,23,42,.6);backdrop-filter:blur(5px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .3s;font-family:inherit;direction:rtl}' +
    '#bp-ov.show{opacity:1}' +
    '#bp-box{position:relative;background:#fff;color:#111827;width:100%;max-width:400px;border-radius:24px;padding:26px 22px 18px;box-shadow:0 25px 60px rgba(0,0,0,.4);transform:translateY(20px) scale(.96);transition:transform .35s cubic-bezier(.2,.9,.3,1.2);max-height:94vh;overflow-y:auto}' +
    '#bp-ov.show #bp-box{transform:none}' +
    '#bp-box h2{margin:0 0 4px;text-align:center;font-size:20px;font-weight:800}' +
    '#bp-box .sub{text-align:center;color:#6b7280;font-size:13px;margin:0 0 16px}' +
    '#bp-form{display:flex;flex-direction:column;gap:10px}' +
    '#bp-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.bp-f{width:100%;box-sizing:border-box;height:52px;padding:0 14px;border:1.5px solid transparent;border-radius:14px;font-size:15px;font-family:inherit;background:#f3f4f6;color:#111827;outline:0;transition:border .2s,background .2s;text-align:right;cursor:text}' +
    'button.bp-f{display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;color:#9ca3af;overflow:hidden}' +
    'button.bp-f span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    'button.bp-f.has{color:#111827;font-weight:700}' +
    'button.bp-f:disabled{opacity:.55;cursor:not-allowed}' +
    '.bp-f::placeholder{color:#9ca3af}' +
    '.bp-f:focus,button.bp-f:focus-visible{border-color:#00897b;background:#fff}' +
    '.bp-f.err{border-color:#ef4444!important}' +
    '#bp-dt{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#bp-dt button{height:58px;border:1.5px solid transparent;border-radius:14px;background:#f3f4f6;color:#374151;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}' +
    '#bp-dt button small{font-weight:800;color:#00897b;font-size:12px}' +
    '#bp-dt button.on{background:rgba(0,137,123,.12);border-color:#00897b;color:#00897b}' +
    '#bp-dt button:disabled{opacity:.45;cursor:not-allowed}' +
    '#bp-btn{margin-top:6px;height:54px;border:0;border-radius:14px;background:#00897b;color:#fff;font-size:17px;font-weight:800;cursor:pointer;font-family:inherit;box-shadow:0 8px 18px rgba(0,137,123,.4)}' +
    '#bp-btn:active{transform:scale(.98)}' +
    '#bp-later{background:none;border:0;color:#6b7280;font-size:13px;cursor:pointer;font-family:inherit;padding:6px}' +
    /* قائمة الاختيار */
    '#bp-pk{position:absolute;inset:0;background:#fff;border-radius:24px;padding:16px;display:none;flex-direction:column;z-index:2}' +
    '#bp-pk.open{display:flex;animation:bpin .22s ease}' +
    '@keyframes bpin{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}' +
    '#bp-pkh{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}' +
    '#bp-pkh b{font-size:17px}' +
    '#bp-pkx{width:36px;height:36px;border-radius:50%;border:0;background:#f3f4f6;color:#374151;font-size:16px;cursor:pointer}' +
    '#bp-sr{height:46px;margin-bottom:12px;background:#f3f4f6}' +
    '#bp-gd{flex:1;overflow-y:auto;display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start;padding:2px}' +
    '.bp-it{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:11px 12px;border:0;border-radius:12px;background:#f9fafb;color:#111827;font-size:13.5px;font-family:inherit;cursor:pointer;text-align:right;transition:background .15s}' +
    '.bp-it:hover{background:rgba(0,137,123,.08)}' +
    '.bp-it i{font-style:normal;font-size:10.5px;color:#9ca3af;flex-shrink:0}' +
    '.bp-it.on{background:rgba(0,137,123,.12);color:#00897b;font-weight:800;outline:2px solid #00897b}' +
    '.bp-it.on i{color:#00897b}' +
    '#bp-empty{grid-column:1/-1;text-align:center;color:#9ca3af;padding:30px 0;font-size:13px}';
  var st = document.createElement('style'); st.textContent = css;

  var html =
    '<div id="bp-box" role="dialog" aria-modal="true" aria-labelledby="bp-t">' +
    '<h2 id="bp-t">🚚 أين نوصّل طلبك؟</h2><p class="sub">مرة واحدة فقط ونتذكّرك في المرات القادمة</p>' +
    '<form id="bp-form" novalidate>' +
    '<input class="bp-f" id="bp-name" type="text" autocomplete="name" placeholder="الاسم واللقب">' +
    '<input class="bp-f" id="bp-phone" type="tel" inputmode="numeric" maxlength="10" autocomplete="tel" placeholder="رقم الهاتف \u206605XXXXXXXX\u2069" dir="rtl" style="text-align:right">' +
    '<div id="bp-row">' +
    '<button type="button" class="bp-f" id="bp-wilaya"><span>الولاية</span><span>⌄</span></button>' +
    '<button type="button" class="bp-f" id="bp-commune" disabled><span>البلدية</span><span>⌄</span></button>' +
    '</div>' +
    '<div id="bp-dt"><button type="button" data-d="home" class="on">🏠 للمنزل<small>—</small></button><button type="button" data-d="office">🏢 للمكتب (ZR Express)<small>—</small></button></div>' +
    '<button type="submit" id="bp-btn">احفظ وتابع التسوق</button>' +
    '<button type="button" id="bp-later">لاحقاً</button>' +
    '</form>' +
    '<div id="bp-pk"><div id="bp-pkh"><b id="bp-pkt"></b><button type="button" id="bp-pkx" aria-label="رجوع">✕</button></div>' +
    '<input class="bp-f" id="bp-sr" type="text" placeholder="🔍 ابحث..." autocomplete="off"><div id="bp-gd"></div></div>' +
    '</div>';

  var ov, $, MAP = {}, WILAYAS = [];
  var val = { wilaya: '', commune: '', delivery: (saved && saved.delivery) || 'home' };

  function parse(k) { var m = String(k).match(/^(.*)\s\((\d{2})\)$/); return m ? { n: m[1].trim(), c: m[2] } : { n: k, c: '' }; }

  function buildData(raw) {
    Object.keys(raw).forEach(function (k) {
      var p = parse(k); MAP[p.n] = raw[k]; WILAYAS.push({ v: p.n, c: p.c });
    });
    WILAYAS.sort(function (a, b) { return (a.c || 99) - (b.c || 99); });
  }

  function loadCommunes() {
    function ready() {
      buildData(window.EXTRA_COMMUNES || {});
      if (saved && saved.wilaya && MAP[saved.wilaya]) {
        setWilaya(saved.wilaya);
        if (saved.commune) setCommune(saved.commune);
      }
    }
    if (window.EXTRA_COMMUNES) return ready();
    var s = document.createElement('script');
    s.src = SELF ? SELF.replace(/js\/buyer-popup\.js.*$/, 'ordre/communes.js') : '/ordre/communes.js';
    s.onload = ready;
    document.head.appendChild(s);
  }

  function setBtn(id, text, has) {
    var b = $(id); b.firstChild.textContent = text; b.classList.toggle('has', !!has); b.classList.remove('err');
  }
  function setWilaya(w) {
    val.wilaya = w; val.commune = '';
    setBtn('bp-wilaya', w, true);
    setBtn('bp-commune', 'البلدية', false);
    refreshDelivery();
  }
  function setCommune(c) { val.commune = c; setBtn('bp-commune', c, true); }

  /* ── نوع التوصيل والأسعار (من ZR Express) ── */
  function priceOf(w) {
    var code = 0; WILAYAS.forEach(function (x) { if (x.v === w) code = parseInt(x.c, 10); });
    return (window.ZR_PRICES || {})[code] || null;
  }
  function refreshDelivery() {
    var p = priceOf(val.wilaya), btns = $('bp-dt').querySelectorAll('button');
    if (p && p.o === null && val.delivery === 'office') val.delivery = 'home';
    btns.forEach(function (b) {
      var d = b.getAttribute('data-d'), v = p ? (d === 'home' ? p.h : p.o) : undefined;
      b.querySelector('small').textContent = !p ? '—' : (v === null ? 'غير متوفر' : v + ' دج');
      b.disabled = !!p && v === null;
      b.classList.toggle('on', d === val.delivery);
    });
    var office = val.delivery === 'office';
    $('bp-commune').disabled = office || !(MAP[val.wilaya] || []).length;
  }

  /* ── قائمة الاختيار (بحث + شبكة بطاقات) ── */
  var pickItems = [], pickSel = '', pickCb = null;
  function renderPicker(q) {
    var gd = $('bp-gd'); gd.innerHTML = '';
    q = (q || '').trim().toLowerCase();
    var n = 0;
    pickItems.forEach(function (it) {
      if (q && it.v.toLowerCase().indexOf(q) === -1 && String(it.c).indexOf(q) === -1) return;
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'bp-it' + (it.v === pickSel ? ' on' : '');
      var s = document.createElement('span'); s.textContent = it.v + (it.v === pickSel ? ' ✓' : '');
      b.appendChild(s);
      if (it.c) { var i = document.createElement('i'); i.textContent = it.c; b.appendChild(i); }
      b.onclick = function () { closePicker(); pickCb(it.v); };
      gd.appendChild(b); n++;
    });
    if (!n) { var e = document.createElement('div'); e.id = 'bp-empty'; e.textContent = 'لا توجد نتائج'; gd.appendChild(e); }
  }
  function openPicker(title, items, sel, cb) {
    pickItems = items; pickSel = sel; pickCb = cb;
    $('bp-pkt').textContent = title; $('bp-sr').value = '';
    renderPicker('');
    $('bp-pk').classList.add('open');
    var first = $('bp-gd').querySelector('.on'); if (first) first.scrollIntoView({ block: 'center' });
    if (window.innerWidth > 700) $('bp-sr').focus();
  }
  function closePicker() { $('bp-pk').classList.remove('open'); }

  function close() {
    ov.classList.remove('show');
    setTimeout(function () { ov.remove(); st.remove(); }, 300);
    document.removeEventListener('keydown', onKey);
  }
  function skip() { close(); } /* يظهر من جديد عند كل فتح أو تحديث حتى يحفظ بياناته */
  function onKey(e) {
    if (e.key !== 'Escape') return;
    if ($('bp-pk').classList.contains('open')) closePicker(); else skip();
  }

  function open() {
    document.head.appendChild(st);
    ov = document.createElement('div'); ov.id = 'bp-ov'; ov.innerHTML = html;
    document.body.appendChild(ov);
    $ = function (id) { return document.getElementById(id); };
    if (saved) { $('bp-name').value = saved.name || ''; $('bp-phone').value = saved.phone || ''; }
    loadCommunes();
    requestAnimationFrame(function () { ov.classList.add('show'); });

    $('bp-dt').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { val.delivery = b.getAttribute('data-d'); refreshDelivery(); };
    });
    refreshDelivery();
    $('bp-later').onclick = skip;
    ov.addEventListener('click', function (e) { if (e.target === ov) skip(); });
    document.addEventListener('keydown', onKey);
    $('bp-phone').addEventListener('input', function () { this.value = this.value.replace(/\D+/g, '').slice(0, 10); });
    $('bp-pkx').onclick = closePicker;
    $('bp-sr').addEventListener('input', function () { renderPicker(this.value); });

    $('bp-wilaya').onclick = function () {
      if (!WILAYAS.length) return;
      openPicker('اختر الولاية', WILAYAS, val.wilaya, setWilaya);
    };
    $('bp-commune').onclick = function () {
      var list = (MAP[val.wilaya] || []).map(function (c) { return { v: c, c: '' }; });
      if (list.length) openPicker('اختر البلدية — ' + val.wilaya, list, val.commune, setCommune);
    };

    $('bp-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var d = {
        name: $('bp-name').value.trim(),
        phone: $('bp-phone').value.replace(/\D+/g, ''),
        wilaya: val.wilaya,
        commune: val.commune,
        delivery: val.delivery
      };
      var bad = {
        'bp-name': d.name.length < 3,
        'bp-phone': !/^0[567]\d{8}$/.test(d.phone),
        'bp-wilaya': !d.wilaya,
        'bp-commune': !d.commune && d.delivery !== 'office'
      }, ok = true;
      Object.keys(bad).forEach(function (id) { $(id).classList.toggle('err', bad[id]); if (bad[id]) ok = false; });
      if (!ok) return;
      save(d);
      $('bp-box').innerHTML = '<div style="padding:30px 10px;text-align:center"><div style="font-size:52px">✅</div><h2 style="margin:10px 0 4px;font-size:19px">تم حفظ بياناتك</h2><p style="margin:0;color:#6b7280;font-size:13px">سيتم ملء طلبك تلقائياً في المرة القادمة</p></div>';
      setTimeout(close, 1400);
    });
  }

  function start() { setTimeout(open, 3000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
