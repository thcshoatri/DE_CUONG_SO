/* Đề cương số – THCS Hòa Trí: ghi danh học sinh, giáo viên trước khi vào.
   Dán link Web App của Google Sheet vào GATE_URL. Để trống thì trang mở tự do như cũ. */
(function () {
  'use strict';
  var GATE_URL = 'https://script.google.com/macros/s/AKfycbwkoEqkzgBENDXvORw9BtMx48x3Jg68vTVjejXUnxD6f6F9mx7vUcxIgTARwi4obLQV/exec';
  if (!GATE_URL) return;

  var KEY = 'dcs-user';
  var doc = document.documentElement;
  var u = null;
  try { u = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(u)); } catch (e) {} }
  function rid() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  var page = (location.pathname.split('/').pop() || 'index.html') + (location.hash || '');

  var css = document.createElement('style');
  css.textContent =
    'html.dcs-lock body>*:not(#dcs-gate){display:none!important}' +
    '#dcs-gate{position:fixed;inset:0;z-index:99999;background:#0f172a;color:#0f172a;display:flex;align-items:center;justify-content:center;padding:16px;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:auto}' +
    '#dcs-gate .bx{background:#fff;border-radius:18px;max-width:420px;width:100%;padding:22px 20px;box-shadow:0 10px 40px rgba(0,0,0,.4)}' +
    '#dcs-gate h2{margin:0 0 4px;font-size:1.3rem;color:#1d4ed8}#dcs-gate p{margin:.3rem 0 .8rem;color:#475569;font-size:.95rem}' +
    '#dcs-gate label{display:block;font-weight:600;margin:.7rem 0 .25rem;font-size:.95rem}' +
    '#dcs-gate input,#dcs-gate select{width:100%;box-sizing:border-box;padding:12px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:1rem;background:#fff}' +
    '#dcs-gate .tabs{display:flex;gap:8px;margin:.6rem 0}#dcs-gate .tabs button{flex:1;padding:10px;border-radius:10px;border:1.5px solid #cbd5e1;background:#f8fafc;font-weight:700;font-size:1rem}' +
    '#dcs-gate .tabs button.on{background:#1d4ed8;color:#fff;border-color:#1d4ed8}' +
    '#dcs-gate .go{width:100%;margin-top:1rem;padding:13px;border:0;border-radius:12px;background:#16a34a;color:#fff;font-size:1.05rem;font-weight:700}' +
    '#dcs-gate .go:disabled{opacity:.6}#dcs-gate .msg{margin-top:.8rem;font-size:.95rem}#dcs-gate .err{color:#dc2626}#dcs-gate .ok{color:#16a34a}' +
    '@media(min-width:1100px){#dcs-gate{font-size:22px}#dcs-gate .bx{max-width:620px;padding:34px}}' +
    '#dcs-gate .lnk{background:none;border:0;color:#1d4ed8;text-decoration:underline;font-size:.9rem;margin-top:.6rem;padding:0}';
  document.head.appendChild(css);

  function api(params) {
    var q = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch(GATE_URL + '?' + q, { method: 'GET', redirect: 'follow' }).then(function (r) { return r.json(); });
  }

  if (u && u.st === 'ok') {
    // Đã được duyệt: vào luôn, ghi lượt vào (mất mạng vẫn dùng được)
    api({ a: 'visit', id: u.id, page: page }).then(function (r) {
      if (r && r.st === 'no') { u.st = 'no'; save(); location.reload(); }
    }).catch(function () {});
    return;
  }

  doc.classList.add('dcs-lock');
  var lops = null;

  function ready(f) { if (document.body) f(); else document.addEventListener('DOMContentLoaded', f); }
  ready(function () {
    var g = document.createElement('div'); g.id = 'dcs-gate';
    g.innerHTML = '<div class="bx" role="dialog" aria-label="Ghi danh"></div>';
    document.body.appendChild(g);
    var bx = g.firstChild;
    if (u && (u.st === 'cho' || u.st === 'no')) waitView(bx); else formView(bx, 'hs');
  });

  function formView(bx, role) {
    bx.innerHTML =
      '<h2>Đề cương số – THCS Hòa Trí</h2><p>Ghi danh một lần trên máy này để vào ôn tập.</p>' +
      '<div class="tabs"><button type="button" data-r="hs">Học sinh</button><button type="button" data-r="gv">Giáo viên</button></div>' +
      '<label for="dcs-ten">Họ và tên</label><input id="dcs-ten" autocomplete="name" maxlength="60" placeholder="Ví dụ: Nguyễn Văn An">' +
      (role === 'hs'
        ? '<label for="dcs-lop">Lớp</label><select id="dcs-lop"><option value="">Đang tải danh sách lớp…</option></select>' +
          '<label for="dcs-ma">Mã lớp (GVCN cho)</label><input id="dcs-ma" autocomplete="off" maxlength="20" placeholder="Ví dụ: 6A1-4827">'
        : '<label for="dcs-ma">Mã giáo viên</label><input id="dcs-ma" autocomplete="off" maxlength="20">') +
      '<button type="button" class="go">Vào đề cương</button><div class="msg" aria-live="polite"></div>';
    var tb = bx.querySelectorAll('.tabs button');
    for (var i = 0; i < tb.length; i++) {
      if (tb[i].getAttribute('data-r') === role) tb[i].className = 'on';
      tb[i].onclick = function () { formView(bx, this.getAttribute('data-r')); };
    }
    if (u && u.ten) bx.querySelector('#dcs-ten').value = u.ten;
    var sel = bx.querySelector('#dcs-lop');
    if (sel) fillLop(sel);
    var msg = bx.querySelector('.msg'), btn = bx.querySelector('.go');
    btn.onclick = function () {
      var ten = bx.querySelector('#dcs-ten').value.trim().replace(/\s+/g, ' ');
      var lop = sel ? sel.value : '';
      var ma = bx.querySelector('#dcs-ma').value.trim();
      if (ten.split(' ').length < 2) { msg.className = 'msg err'; msg.textContent = 'Nhập đầy đủ họ và tên.'; return; }
      if (sel && !lop) { msg.className = 'msg err'; msg.textContent = 'Chọn lớp của em.'; return; }
      btn.disabled = true; msg.className = 'msg'; msg.textContent = 'Đang gửi…';
      var id = (u && u.id) || rid();
      api({ a: 'reg', id: id, vt: role === 'hs' ? 'Học sinh' : 'Giáo viên', ten: ten, lop: lop, ma: ma, page: page })
        .then(function (r) {
          u = { id: id, ten: ten, lop: lop, vt: role, st: r.st }; save();
          if (r.st === 'ok') { location.reload(); return; }
          waitView(bx);
        })
        .catch(function () { btn.disabled = false; msg.className = 'msg err'; msg.textContent = 'Không gửi được. Kiểm tra kết nối mạng rồi thử lại.'; });
    };
  }

  function fillLop(sel) {
    var put = function (L) {
      sel.innerHTML = '<option value="">– Chọn lớp –</option>' + L.map(function (x) { return '<option>' + String(x).replace(/</g, '') + '</option>'; }).join('');
    };
    if (lops) return put(lops);
    api({ a: 'lop' }).then(function (r) { lops = r.lop || []; put(lops); })
      .catch(function () { sel.innerHTML = '<option value="">Không tải được – kiểm tra mạng</option>'; });
  }

  function waitView(bx) {
    var no = u.st === 'no';
    bx.innerHTML = '<h2>' + (no ? 'Chưa được vào' : 'Đã gửi yêu cầu') + '</h2>' +
      '<p>' + (no ? 'Yêu cầu của em chưa được chấp nhận. Em liên hệ GVCN hoặc thầy phụ trách.'
                  : 'Mã chưa đúng nên yêu cầu của <b>' + (u.ten || '') + '</b> đang chờ nhà trường duyệt. Khi được duyệt, em bấm "Kiểm tra lại".') + '</p>' +
      '<button type="button" class="go">Kiểm tra lại</button><div class="msg" aria-live="polite"></div>' +
      '<button type="button" class="lnk">Nhập lại mã / sửa thông tin</button>';
    var msg = bx.querySelector('.msg'), btn = bx.querySelector('.go');
    btn.onclick = function () {
      btn.disabled = true; msg.className = 'msg'; msg.textContent = 'Đang kiểm tra…';
      api({ a: 'check', id: u.id, page: page }).then(function (r) {
        u.st = r.st; save();
        if (r.st === 'ok') { location.reload(); return; }
        btn.disabled = false; msg.className = 'msg err';
        msg.textContent = r.st === 'no' ? 'Yêu cầu chưa được chấp nhận.' : 'Chưa được duyệt, em thử lại sau nhé.';
      }).catch(function () { btn.disabled = false; msg.className = 'msg err'; msg.textContent = 'Không kết nối được mạng.'; });
    };
    bx.querySelector('.lnk').onclick = function () { formView(bx, u.vt === 'gv' ? 'gv' : 'hs'); };
  }
})();
