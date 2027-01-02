/* Web học tập - code dùng chung cho mọi môn.
   Dữ liệu: du-lieu/danh-sach-mon.json và du-lieu/<ma-mon>.json (xem README.md).
   Không cần sửa file này khi thêm câu hỏi, thêm môn hay thêm tài liệu. */
(function () {
  "use strict";

  var DS_MON = "du-lieu/danh-sach-mon.json";
  var KEYS = ["A", "B", "C", "D"];
  var WIRES = ["var(--w-or)", "var(--w-gr)", "var(--w-bl)", "var(--w-br)"];
  var PREFIX = "hoc-tap:v1:";
  var HISTORY_MAX = 300;
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MARK_OK = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var MARK_BAD = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
  var SPEAK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  var PDF_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h4"/></svg>';
  var TOI = '<svg class="lui" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 5.500L16 12l-6.5 6.5"/></svg>';
  var DUNG = '<svg class="dung-am" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6v12M16 6v12"/></svg>';
  var PLAY = '<svg class="play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.500-6.5z"/></svg>';
  var THUNG_RAC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7M10.500 11v5M13.500 11v5"/></svg>';
  var LUI = '<svg class="lui" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>';
  var main = document.getElementById("noi-dung");

  var registry = null;
  var subjects = {};
  var quiz = { view: "mon" };
  var lastView = "", daDem = "", lanVe = 0;

  /* ---------- Tiện ích ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* im: chỉ ghi trên máy này, không tính là lần sửa mới khi so với máy khác */
  function store(k, v, im) { try { if (v === null) localStorage.removeItem(PREFIX + k); else localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) {} if (!im) DongBo.doi(k); }
  function load(k) { try { var s = localStorage.getItem(PREFIX + k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function wire(i) { return WIRES[i % 4]; }
  var MAU = WIRES.concat("var(--w-ho)", "var(--w-la)");   /* màu của môn */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function clock(sec) { sec = Math.max(0, Math.ceil(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + ":" + pad2(m) : m) + ":" + pad2(s); }
  function duration(sec) { sec = Math.round(sec || 0); if (sec < 60) return sec + " giây"; var m = Math.round(sec / 60); return m < 60 ? m + " phút" : Math.floor(m / 60) + " giờ" + (m % 60 ? " " + m % 60 + " phút" : ""); }

  /* Tổ hợp viết theo kiểu Việt Nam: \binom{n}{k} (cả \dbinom, \tbinom) hiện thành C_n^k. */
  function readArg(t, p) {
    while (t[p] === " ") p++;
    if (t[p] === "{") {
      for (var k = p, depth = 0; k < t.length; k++) {
        if (t[k] === "\\") { k++; continue; }
        if (t[k] === "{") depth++;
        else if (t[k] === "}" && --depth === 0) return { v: t.slice(p + 1, k), e: k + 1 };
      }
      return null;
    }
    if (t[p] === "\\") { var m = /^\\[a-zA-Z]+/.exec(t.slice(p)); return m ? { v: m[0], e: p + m[0].length } : { v: t.substr(p, 2), e: p + 2 }; }
    return p < t.length ? { v: t[p], e: p + 1 } : null;
  }
  function vnBinom(t) {
    if (t.indexOf("binom") < 0) return t;
    var re = /\\[dt]?binom(?![a-zA-Z])/g, out = "", last = 0, m;
    while ((m = re.exec(t))) {
      var a = readArg(t, re.lastIndex), b = a && readArg(t, a.e);
      if (!b) continue;
      out += t.slice(last, m.index) + "{C_{" + a.v + "}^{" + b.v + "}}";
      last = b.e; re.lastIndex = b.e;
    }
    return out + t.slice(last);
  }
  /* Văn bản có công thức: $...$ (trong dòng) và $$...$$ (riêng một dòng) được vẽ bằng KaTeX.
     \$ là dấu đô la thật. Phần chữ vẫn được escape như cũ; nếu KaTeX không tải được thì hiện nguyên mã công thức. */
  function rich(s) {
    s = String(s == null ? "" : s);
    if (s.indexOf("$") < 0) return esc(s);
    var out = "", last = 0, m, MARK = "";
    s = s.replace(/\\\$/g, MARK);                       /* \$ = dấu đô la thật, không mở công thức */
    var re = /\$\$([\s\S]+?)\$\$|\$((?:\\.|[^$\\])+?)\$/g;
    function plain(x) { return esc(x.split(MARK).join("$")); }
    while ((m = re.exec(s))) {
      out += plain(s.slice(last, m.index));
      var disp = m[1] !== undefined, tex = vnBinom((disp ? m[1] : m[2]).split(MARK).join("\\$").trim());
      try {
        if (!window.katex) throw new Error("katex");
        var html = window.katex.renderToString(disp ? tex : tex.replace(/\\frac(?![a-zA-Z])/g, "\\dfrac"), { displayMode: disp, throwOnError: false, strict: "ignore" });
        /* dấu câu liền sau công thức dính vào công thức (word joiner), không bị rớt xuống đầu dòng riêng */
        var pm = disp ? null : /^[.,;:!?)\]]+/.exec(s.slice(re.lastIndex));
        if (pm) { html += "⁠" + esc(pm[0]); re.lastIndex += pm[0].length; }
        out += html;
      } catch (e) { out += '<code class="tex-raw">' + esc(m[0].split(MARK).join("\\$")) + "</code>"; }
      last = re.lastIndex;
    }
    return out + plain(s.slice(last));
  }
  /* Câu hỏi có code: phần chữ (đoạn đầu) giữ nguyên, phần còn lại sau dòng xuống đầu tiên là code, hiện trong khung chữ đều, giữ thụt lề. */
  /* Hình minh họa (trường "hinh": {"file", "chu_thich"}), hiện trong khung dưới lời hỏi.
     SVG được nhúng thẳng vào trang để tô màu theo giao diện sáng/tối (lớp f-* trong style.css); lỗi tải thì dùng <img>. */
  var svgCache = {}, svgLoading = {};
  function figImg(file, alt) { return '<img src="' + esc(file) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">'; }
  function loadSvg(file, alt) {
    if (svgLoading[file]) return;
    svgLoading[file] = true;
    fetch(file).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { svgCache[file] = t.replace(/<\?xml[^>]*>/, "").replace("<svg ", '<svg role="img" aria-label="' + esc(alt) + '" '); })
      .catch(function () { svgCache[file] = figImg(file, alt); })
      .then(function () {
        document.querySelectorAll(".qfig-art").forEach(function (el) { if (el.getAttribute("data-svg") === file) el.innerHTML = svgCache[file]; });
      });
  }
  function qfig(q) {
    var f = q.hinh;
    if (!f || !f.file) return "";
    var alt = f.chu_thich || "Hình minh họa", svg = /\.svg$/i.test(f.file);
    if (svg && !svgCache[f.file]) loadSvg(f.file, alt);
    return '<figure class="qfig"><a href="' + esc(f.file) + '" target="_blank" rel="noopener" title="Mở hình lớn"><span class="qfig-art" data-svg="' + esc(f.file) + '">'
      + (svg ? svgCache[f.file] || "" : figImg(f.file, alt)) + "</span></a>"
      + (f.chu_thich ? "<figcaption>" + rich(f.chu_thich) + "</figcaption>" : "") + "</figure>";
  }
  function qrich(s) {
    s = String(s == null ? "" : s);
    var i = s.indexOf("\n");
    if (i < 0) return rich(s);
    var code = s.slice(i + 1).replace(/^\s*\n/, "").replace(/\s+$/, "");
    return rich(s.slice(0, i)) + '<pre class="code"><code>' + esc(code) + "</code></pre>";
  }
  /* TOEIC Nghe (trường "nghe": {"file", "loi": [dòng lời thoại]}): thanh phát của trình duyệt và nút tốc độ (nhớ trên máy).
     Lời thoại chỉ hiện sau khi đã chọn đáp án. */
  var RATES = [0.75, 1, 1.25];
  function audioRate() { var r = load("toc-do-nghe"); return RATES.indexOf(r) >= 0 ? r : 1; }
  function qaudio(q) {
    var g = q.nghe, r = audioRate();
    if (!g || !g.file) return "";
    return '<div class="qaudio"><audio controls preload="metadata" src="' + esc(g.file) + '">Trình duyệt không phát được âm thanh.</audio>'
      + '<div class="chips speed" role="group" aria-label="Tốc độ đọc">' + RATES.map(function (x) {
        return '<button class="chip' + (x === r ? " on" : "") + '" data-rate="' + x + '" aria-pressed="' + (x === r) + '">' + String(x).replace(".", ",") + "×</button>";
      }).join("") + "</div></div>";
  }
  function loiHTML(q, open) {
    var g = q.nghe;
    if (!g || !g.loi || !g.loi.length) return "";
    return '<details class="loi"' + (open ? " open" : "") + "><summary>Lời thoại</summary>" + g.loi.map(function (l) {
      var m = /^([A-Za-z][\w ]{0,12}):\s*(.*)$/.exec(l);
      return "<p>" + (m ? "<b>" + esc(m[1]) + ":</b> " + bold(m[2]) : bold(l)) + "</p>";
    }).join("") + "</details>";
  }
  /* Câu điền chữ ("loai":"dien"): dap_an = các đáp án được chấp nhận, dap_an[0] là đáp án chuẩn.
     order luôn [0, 1] để chấm như câu trắc nghiệm: pick 0 = đúng, 1 = sai; chữ đã gõ nằm ở it.text. */
  function isFill(q) { return q.loai === "dien"; }
  function normFill(a) { return String(a).replace(/\\\$/g, "$").replace(/\u2019/g, "'").toLowerCase().replace(/\s+/g, " ").replace(/ %/g, "%").replace(/^[ .,!?;:"'$]+|[ .,!?;:"'$]+$/g, ""); }
  function fillPick(q, t) { var n = normFill(t); return n && q.dap_an.some(function (a) { return normFill(a) === n; }) ? 0 : 1; }
  function fillAlt(q) { return q.dap_an.length > 1 ? '<span class="small muted fill-alt">Cũng đúng: ' + q.dap_an.slice(1).map(rich).join(", ") + "</span>" : ""; }
  /* Đoạn văn TOEIC Reading ("doan": {tieu_de, dong[]} hoặc mảng đoạn): hiện trước câu hỏi; fold = thu gọn (kết quả, Sổ ôn tập). */
  function doanHTML(q, fold) {
    if (!q.doan) return "";
    var body = '<div class="doan" lang="en">' + [].concat(q.doan).map(function (p) {
      return '<div class="doan-part">' + (p.tieu_de ? '<div class="doan-tag">' + esc(p.tieu_de) + "</div>" : "")
        + (p.dong || []).map(function (l) { return l ? "<p>" + bold(l) + "</p>" : '<p class="gap"></p>'; }).join("") + "</div>";
    }).join("") + "</div>";
    return fold ? '<details class="doan-fold"><summary>Đoạn văn</summary>' + body + "</details>" : body;
  }
  /* Đoạn văn, rồi hình (bảng, quảng cáo) của câu Reading đi ngay dưới đoạn văn; câu khác hình đi sau câu hỏi như cũ. */
  function qbody(q, fold, textHTML) { return doanHTML(q, fold) + (q.doan ? qfig(q) : "") + textHTML + qaudio(q) + (q.doan ? "" : qfig(q)); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-rate]"); if (!b) return;
    var r = +b.getAttribute("data-rate"); store("toc-do-nghe", r);
    document.querySelectorAll("audio").forEach(function (a) { a.playbackRate = r; });
    document.querySelectorAll("[data-rate]").forEach(function (c) { var on = +c.getAttribute("data-rate") === r; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
  });
  /* Phát một audio thì dừng các audio khác; tốc độ lấy theo lựa chọn đã nhớ. */
  document.addEventListener("play", function (e) {
    if (e.target.tagName !== "AUDIO") return;
    e.target.playbackRate = audioRate();
    document.querySelectorAll("audio").forEach(function (a) { if (a !== e.target) a.pause(); });
  }, true);
  /* Chữ in đậm **...** trong lý thuyết, từ vựng, giải thích TOEIC. */
  function bold(s) { return rich(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  /* Đọc tiếng Anh bằng giọng có sẵn của trình duyệt (từ vựng, ví dụ). */
  var CAN_SPEAK = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  function speak(t, done) {
    if (!CAN_SPEAK) return;
    var u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(function (x) { return /^en[-_]US/i.test(x.lang); })[0];
    u.lang = "en-US"; u.rate = 0.9; if (v) u.voice = v; if (done) u.onend = done;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function speakBtn(t) { return CAN_SPEAK ? '<button class="speak" data-speak="' + esc(t) + '" title="Nghe đọc" aria-label="Nghe đọc: ' + esc(t) + '">' + SPEAK_ICON + "</button>" : ""; }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-speak]"); if (b) speak(b.getAttribute("data-speak")); });

  /* Vẽ một màn hình. Chỉ chạy hiệu ứng vào trang khi đổi sang màn hình khác. Rời màn làm bài thì dừng đồng hồ. */
  function render(html, viewName) {
    var v = viewName || "", huy = document.getElementById("modal-cancel");
    if (huy) huy.click();   /* đổi màn hình thì đóng hộp thoại đang mở */
    lanVe++;
    if (!/^(loading|err)?$/.test(lastView)) cuon[khoa(duong(lastView))] = window.scrollY;
    if (v !== "quiz") pauseClock();
    if (stopPractice) { stopPractice(); stopPractice = null; }
    var anim = v !== lastView;
    lastView = v;
    document.body.classList.toggle("focus", v === "quiz" || v === "toeic:de-lam");   /* điện thoại: đang làm bài thì thanh dưới là nút chuyển câu */
    closeDrawer();
    main.innerHTML = '<div class="page' + (anim ? " enter" : "") + (/^toeic/.test(v) ? " wide" : "") + " p-" + v.split(":")[0] + '">' + html
      + (/^(mon|toeic|hom-nay|tai-lieu|so-on-tap|lich-su)$/.test(v) ? '<a class="logo-dt" href="#trang-chu" aria-label="Giới thiệu MichielEdu và người tạo web">' + logoSVG() + "</a>" : "") + "</div>";
    if (/^(loading|err)?$/.test(v)) return;
    sync(v);
    if (v !== daDem) DongBo.demXem((daDem = v) + (/^(quiz|ketqua)$/.test(v) ? ":" + quiz.mon : ""));
  }
  function top() { window.scrollTo(0, 0); }
  /* Tải p rồi chạy xong(); tải lâu mà màn hình đã vẽ sang mục khác thì bỏ, không chiếm màn hình. */
  function taiRoi(p, xong, loi) {
    var n = lanVe, chay = false;
    return p.then(function (x) { if (n === lanVe) { chay = true; return xong(x); } })
      .catch(function (e) { if (chay || n === lanVe) (loi || function () { render(errorBox(e), "err"); })(e); });
  }

  function fetchJSON(path) {
    return fetch(path, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("Không tìm thấy file " + path + " (mã " + r.status + ").");
      return r.text();
    }).then(function (txt) {
      try { return JSON.parse(txt); }
      catch (e) { throw new Error("File " + path + " bị lỗi định dạng JSON: " + e.message + ". Hãy kiểm tra file bằng một trang JSON validator."); }
    }, function (e) {
      if (location.protocol === "file:") throw new Error("Trình duyệt không cho đọc file dữ liệu khi mở trang bằng cách bấm đúp. Hãy mở trang qua GitHub Pages hoặc một server nhỏ (ví dụ VS Code + Live Server).");
      throw e;
    });
  }
  function errorBox(e) { return '<div class="err"><b>Không tải được dữ liệu.</b><br>' + esc(e.message || e) + "</div>"; }
  function getRegistry() {
    if (registry) return Promise.resolve(registry);
    return fetchJSON(DS_MON).then(function (d) { registry = d; veSoOn(); veTaiKhoan(); return d; });
  }
  function getSubject(m) {
    if (subjects[m.ma_mon]) return Promise.resolve(subjects[m.ma_mon]);
    return fetchJSON(m.file_cau_hoi).then(function (d) {
      /* TOEIC không có công thức: mọi dấu $ là tiền ($500), đổi thành \$ để rich() không mở công thức. */
      if (khuOf(m) === "toeic") d = JSON.parse(JSON.stringify(d).replace(/(?:\\\\)?\$/g, function () { return "\\\\$"; }));
      subjects[m.ma_mon] = d; return d;
    });
  }
  function findSubject(ma) { return (registry.mon || []).filter(function (m) { return m.ma_mon === ma; })[0]; }
  function findChapter(d, id) { return d ? d.chuong.filter(function (c) { return c.id === id; })[0] : null; }
  function chapLabel(ch, pos) {
    if (/^Chương\s+Thực tập/i.test(ch.ten)) return "TT";
    if (ch.nhom === "Bài tập") return "BT";
    var m = ch.ten.match(/(\d+(?:[-.]\d+[a-z]?)?)(?:\s+([A-ZĐ]{2,4})\b)?/), n = m ? m[1] + (m[2] ? "-" + m[2] : "") : String(pos);
    return (ch.nhom === "PerfectEN" ? "E" : "") + n;
  }
  function chapShort(ch) { return ch.ten.replace(/^Chương\s+(?=Thực tập)/, "").replace(/^(Chương|Bài|Tuần|PerfectEN)\s*\d+(?:[-.]\d+[a-z]?)?(?:\s+[A-ZĐ]{2,4})?\s*-\s*/, ""); }
  function chapPos(d, ch) { return d.chuong.indexOf(ch) + 1; }
  /* khu: "toeic" = ôn TOEIC (môn = mục, chương = bài), còn lại là môn học. Môn nào thuộc kỳ này do người dùng chọn, xem kyHoc(). */
  var KHU = { "hien-tai": { hash: "#trac-nghiem", ten: "Môn học" },
    toeic: { hash: "#toeic", ten: "Ôn TOEIC" } };
  function khuOf(m) { return m && KHU[m.khu] ? m.khu : "hien-tai"; }
  function khuOfCode(ma) { return khuOf(findSubject(ma)); }
  function unitOf(ma) { return khuOfCode(ma) === "toeic" ? "bài" : "chương"; }
  function initials(t) { var w = t.split(/\s+/).filter(function (x) { return /[A-Za-zÀ-ỹ0-9]/.test(x); }); return w.length > 1 ? (w[0][0] + w[1][0]).toUpperCase() : t.slice(0, 3).toUpperCase(); }
  /* Biểu tượng môn: trường "icon" trong danh-sach-mon.json. File .svg (hình nét một màu) được tô theo màu của web,
     ảnh khác (.png, .jpg, .webp) hiện nguyên màu. Không có thì hiện chữ viết tắt. */
  function subjectBadge(m) {
    if (m.icon && /\.svg$/i.test(m.icon)) { var u = "url('" + esc(m.icon) + "')"; return '<span class="badge icon" aria-hidden="true"><i style="-webkit-mask-image:' + u + ";mask-image:" + u + '"></i></span>'; }
    if (m.icon) return '<span class="badge photo"><img src="' + esc(m.icon) + '" alt="" loading="lazy"></span>';
    return '<span class="badge">' + esc(initials(m.ten)) + "</span>";
  }
  function mauGoc(m) { return MAU[registry.mon.filter(function (x) { return x.khu === m.khu; }).indexOf(m) % MAU.length]; }
  /* Các môn trong kỳ không trùng màu nhau (tới 6 môn): môn chọn sau lấy màu còn trống */
  function monMau(m) {
    if (khuOf(m) === "toeic") return tColor(m.ma_mon);
    var ky = kyHoc().mon, i = ky.indexOf(m.ma_mon), da = {}, c = mauGoc(m);
    ky.slice(0, i + 1).forEach(function (ma) {
      c = mauGoc(findSubject(ma)); if (da[c]) c = MAU.filter(function (k) { return !da[k]; })[0] || c;
      da[c] = 1;
    });
    return c;
  }
  function hinhMon(m) {
    var h = (window.MINH_HOA || {})[m.ma_mon];
    return h ? '<svg class="mh" viewBox="0 0 200 140" aria-hidden="true">' + h + "</svg>" : '<span class="mh">' + subjectBadge(m) + "</span>";
  }
  /* Ô môn: hình minh họa, tên, một dòng ngắn. o = { attr, ten, sub, tat, mau, hinh } */
  function oMon(m, o) {
    return '<div class="po" style="--c:' + (o.mau || monMau(m)) + '">' + (o.hinh || hinhMon(m)) + '<button class="po-mo" ' + o.attr + (o.tat ? " disabled" : "") + "><b>" + esc(o.ten || m.ten) + '</b><span class="po-sub">' + (o.sub || "") + "</span></button></div>";
  }
  /* Vòng tiến độ quanh số chương: pt = phần trăm */
  function vong(chu, pt, them) { return '<span class="vong' + (String(chu).length > 3 ? " dai" : "") + (them || "") + '" style="--p:' + Math.round(pt || 0) + '"><b>' + esc(chu) + "</b></span>"; }
  function nutTaiLieu(t, lop, chu) { return '<a class="' + lop + '" href="' + esc(t.file) + '" target="_blank" rel="noopener" title="' + esc(t.ten) + '">' + PDF_ICON + "<span>" + (chu || esc(t.loai || "Tài liệu")) + "</span></a>"; }
  /* Nút Xáo trộn: bật thì tô đầy màu môn. Gọi noiXao() sau khi vẽ trang. */
  function nutXao() {
    return '<label class="xao" for="xao-tron"><input type="checkbox" role="switch" id="xao-tron"' + (load("xao-tron") === true ? " checked" : "") + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.7 0 3-1.4 4.1-3.2M13.4 10.2C14.5 8.4 15.8 7 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>Xáo trộn<span class="switch" aria-hidden="true"></span></label>';
  }
  function noiXao() { var b = document.getElementById("xao-tron"); if (b) b.addEventListener("change", function () { store("xao-tron", b.checked); }); }
  /* Ô chương: số lớn, tên, nền đầy dần theo tiến độ (pt = phần trăm); nut = phần bên cạnh (Tóm tắt, Làm bài). o = { so, ten, pt, trang, sub, attr, href, tat, nut } */
  function oChuong(o) {
    var the = o.href ? "a" : "button";
    return '<div class="oc ' + (o.trang || "") + '" style="--p:' + Math.round(o.pt || 0) + '"><' + the + ' class="oc-mo" ' + (o.href ? 'href="' + esc(o.href) + '" target="_blank" rel="noopener"' : o.attr + (o.tat ? " disabled" : "")) + '><b class="oc-so' + (String(o.so).length > 2 ? " dai" : "") + '">' + esc(o.so)
      + '</b><span class="oc-chu"><span class="oc-ten">' + esc(o.ten) + "</span>" + (o.sub ? '<span class="oc-sub">' + o.sub + "</span>" : "") + "</span></" + the + ">" + (o.nut ? '<span class="oc-canh">' + o.nut + "</span>" : "") + "</div>";
  }
  /* Sợi tiến độ (mỗi đoạn một chương) và số chương đã xong */
  function tienDo(d) {
    var co = d.chuong.filter(function (c) { return c.cau.length || (c.bai_tap || []).length; }), xong = co.filter(function (c) { return tState(d, c).state === "xong"; }).length;
    return tTrail(d) + "<span>" + (xong ? xong + "/" : "") + co.length + " " + unitOf(d.ma_mon) + "</span>";
  }
  function docsOfChapter(m, chId) { return (m.tai_lieu || []).filter(function (t) { return t.chuong === chId; }); }

  /* ---------- Hộp thoại và thông báo (không dùng confirm của trình duyệt) ---------- */
  function modal(opt) {
    /* opt: title, body, foot (html), okText, cancelText, wait (giây phải chờ trước khi bấm được), danger, onOk */
    var wrap = document.createElement("div");
    wrap.className = "modal-wrap";
    wrap.innerHTML = '<div class="modal panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><h2 id="modal-title">' + esc(opt.title) + "</h2>"
      + '<div class="modal-body">' + opt.body + '</div><div class="row-actions modal-actions"><button class="btn" id="modal-cancel">' + esc(opt.cancelText || "Hủy") + "</button>"
      + '<button class="btn primary' + (opt.danger ? " danger" : "") + '" id="modal-ok"></button></div>' + (opt.foot || "") + "</div>";
    document.body.appendChild(wrap);
    var ok = wrap.querySelector("#modal-ok"), left = opt.wait || 0, timer = null;
    function paint() { ok.textContent = opt.okText + (left > 0 ? " (" + left + ")" : ""); ok.disabled = left > 0; }
    function close() { if (timer) clearInterval(timer); document.removeEventListener("keydown", onKey, true); wrap.remove(); }
    function onKey(e) { if (e.key === "Escape") { close(); e.stopPropagation(); } }
    paint();
    if (left > 0) timer = setInterval(function () { left--; paint(); if (left <= 0) { clearInterval(timer); timer = null; } }, 1000);
    wrap.querySelector("#modal-cancel").onclick = close;
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    ok.onclick = function () { if (ok.disabled) return; close(); opt.onOk(); };
    document.addEventListener("keydown", onKey, true);
    wrap.querySelector("#modal-cancel").focus();
    return wrap;
  }
  var toastTimer = null;
  function toast(text, undo) {
    var old = document.querySelector(".toast"); if (old) old.remove();
    if (toastTimer) clearTimeout(toastTimer);
    var t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status");
    t.innerHTML = "<span>" + esc(text) + "</span>" + (undo ? '<button class="link-btn" id="toast-undo">Hoàn tác</button>' : "");
    document.body.appendChild(t);
    if (undo) t.querySelector("#toast-undo").onclick = function () { t.remove(); undo(); };
    toastTimer = setTimeout(function () { t.remove(); }, 5000);
  }

  /* ---------- Sổ ôn tập: câu đã lưu và số lần sai (chỉ trên máy này) ---------- */
  /* so-on-tap:luu = { ma_mon: { id_câu: thời điểm lưu } }
     so-on-tap:sai = { ma_mon: { id_câu: { sai: số lần sai, dung: số lần đúng liên tiếp } } } */
  function savedAll() { return load("so-on-tap:luu") || {}; }
  function statsAll() { return load("so-on-tap:sai") || {}; }
  function isSaved(ma, id) { var a = savedAll(); return !!(a[ma] && a[ma][id]); }
  function setSaved(ma, id, on) {
    var a = savedAll(); a[ma] = a[ma] || {};
    if (on) a[ma][id] = Date.now(); else delete a[ma][id];
    if (!Object.keys(a[ma]).length) delete a[ma];
    store("so-on-tap:luu", a);
  }
  /* Sai thì cộng 1 lần sai và đếm lại số lần đúng. Đúng 2 lần liên tiếp thì câu rời danh sách (số lần sai về 0). */
  function recordAnswer(ma, id, ok, boTrong) {
    if (!boTrong) demCau(ma);
    var a = statsAll(), m = a[ma] || (a[ma] = {}), r = m[id];
    if (ok) { if (r) { r.dung = (r.dung || 0) + 1; if (r.dung >= 2) delete m[id]; } }
    else { r = r || { sai: 0, dung: 0 }; r.sai++; r.dung = 0; m[id] = r; }
    if (!Object.keys(m).length) delete a[ma];
    store("so-on-tap:sai", a);
    henOn(ma, id, ok);
  }

  /* ---------- Ôn hôm nay: hẹn ngày ôn lại từng câu ----------
     "on-nho:<ma_mon>" = { id_câu: [số ngày tới lần ôn sau, ngày đến hạn] }, ngày đếm từ 1/1/1970 theo giờ máy. Cách hẹn nằm ở ke-hoach.js. */
  var LUOT_ON = 20;
  function ngaySo(d) { return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); }
  function homNay() { return ngaySo(new Date()); }
  function henOn(ma, id, ok) {
    if (findSubject(ma).de) return;                   /* câu trong đề TOEIC trọn bộ không vào lịch ôn */
    var a = load("on-nho:" + ma) || {};
    a[id] = KeHoach.hen(a[id], ok, homNay(), ngayThi(ma));
    store("on-nho:" + ma, a);
  }
  /* Câu đến hạn của một môn, quá hạn lâu nhất lên trước. Câu đã sai từ trước khi có lịch ôn cũng tính. */
  function denHan(ma) {
    var a = load("on-nho:" + ma) || {}, sai = statsAll()[ma] || {}, nay = homNay(), thi = ngayThi(ma), h = {};
    Object.keys(a).forEach(function (id) { h[id] = KeHoach.han(a[id], thi, nay); });
    return Object.keys(sai).filter(function (id) { return !a[id]; }).concat(Object.keys(h).filter(function (id) { return h[id] <= nay; }).sort(function (x, y) { return h[x] - h[y]; }));
  }
  function monOn() { return registry.mon.filter(function (m) { return m.file_cau_hoi && !m.de; }).map(function (m) { return { m: m, n: denHan(m.ma_mon).length }; }).filter(function (x) { return x.n; }); }
  function tongOn() { return monOn().reduce(function (t, x) { return t + x.n; }, 0); }
  /* Số trên mục Hôm nay: câu đến hạn của các môn kỳ này, trong các chương sẽ thi; đã xong phần hôm nay thì không hiện. id câu = id chương + "-" + số. */
  function soHomNay() {
    var phan = load("phan-hom-nay"), bo = load("hoc:bo") || {};
    if (phan && phan.dau === dauPhan() && !phan.v.some(conPhan)) return 0;
    return kyHoc().mon.reduce(function (t, ma) {
      var b = bo[ma] || {}, co = subjects[ma] && questionIndex(subjects[ma]);
      return t + denHan(ma).filter(function (id) { return !b[id.replace(/-[^-]*$/, "")] && (!co || co[id]); }).length;
    }, 0);
  }
  function veSoOn() {
    if (!registry) return;
    var n = soHomNay();
    document.querySelectorAll('[href="#hom-nay"].tab, [href="#hom-nay"].dtab').forEach(function (t) {
      var b = t.querySelector(".so-on"); if (b) b.remove();
      if (n) t.insertAdjacentHTML("beforeend", '<b class="so-on" aria-label="' + n + ' câu cần ôn hôm nay">' + (n > 99 ? "99+" : n) + "</b>");
    });
  }
  function onHomNay(ma) {
    var m = findSubject(ma);
    taiRoi(getSubject(m), function (d) {
      var byId = questionIndex(d), ids = denHan(ma), mat = ids.filter(function (id) { return !byId[id]; });
      if (mat.length) {                                /* câu đã bị bỏ khỏi bộ đề: xóa khỏi lịch */
        var a = load("on-nho:" + ma) || {}, sai = statsAll();
        mat.forEach(function (id) { delete a[id]; if (sai[ma]) delete sai[ma][id]; });
        store("on-nho:" + ma, a); store("so-on-tap:sai", sai);
      }
      ids = ids.filter(function (id) { return byId[id]; }).slice(0, LUOT_ON);
      if (!ids.length) {
        veSoOn(); toast("Các câu cần ôn này đã được bỏ khỏi bộ đề.");
        return location.hash === "#so-on-tap" ? notebook(false) : chapters(ma);
      }
      batDauOn(m, d, ids);
    });
  }
  function batDauOn(m, d, ids) {
    var byId = questionIndex(d), list = mix(ids.map(function (id) { return { q: byId[id].q, chId: byId[id].chId, order: orderOf(byId[id].q), pick: null }; }));
    quiz = { view: "quiz", mon: m.ma_mon, khu: khuOf(m), s: { d: d, kind: "thi", onTap: true, title: "Ôn hôm nay: " + list.length + " câu", mode: "luyen", retry: false, cur: 0, streak: 0, ms: 0, key: "", items: list } };
    if (location.hash === KHU[quiz.khu].hash) renderQuiz(0); else location.hash = KHU[quiz.khu].hash;
    top();
  }
  function wrongCount(ma, id) { var a = statsAll(); return a[ma] && a[ma][id] ? a[ma][id].sai : 0; }
  function heartBtn(ma, id) {
    var on = isSaved(ma, id);
    return '<button class="heart' + (on ? " on" : "") + '" data-heart="' + esc(ma) + "|" + esc(id) + '" aria-pressed="' + on + '" title="' + (on ? "Bỏ lưu câu này" : "Lưu vào Sổ ôn tập") + '" aria-label="Lưu câu vào Sổ ôn tập">' + HEART + "</button>";
  }
  function wireHearts(root, after) {
    root.querySelectorAll("[data-heart]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var p = b.getAttribute("data-heart").split("|"), on = !isSaved(p[0], p[1]);
        setSaved(p[0], p[1], on);
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
        b.title = on ? "Bỏ lưu câu này" : "Lưu vào Sổ ôn tập";
        if (on) { b.classList.remove("pulse"); void b.offsetWidth; b.classList.add("pulse"); }
        if (after) after(p[0], p[1], on); else toast(on ? "Đã lưu vào Sổ ôn tập." : "Đã bỏ lưu câu này.");
      });
    });
  }

  /* ---------- Lịch sử làm bài (chỉ các lần đã làm xong) ---------- */
  var MODE_NAME = { "chuong": "Theo chương", "lai-sai": "Làm lại câu sai", "thi-luyen": "Thi thử, luyện tập", "thi-that": "Thi thử, thi thật", "on-tap": "Ôn hôm nay" };
  function logHistory(s, right, total) {
    if (s.logged) return;
    s.logged = true;
    var h = load("lich-su") || [];
    h.unshift({ t: Date.now(), ma: s.d.ma_mon, mon: s.d.mon, ten: s.title,
      che_do: s.onTap ? "on-tap" : s.retry ? "lai-sai" : s.kind === "thi" ? (s.mode === "that" ? "thi-that" : "thi-luyen") : "chuong",
      dung: right, tong: total, giay: Math.round((s.ms || 0) / 1000) });
    store("lich-su", h.slice(0, HISTORY_MAX));
  }

  /* { lan, t } của từng chương đã làm trọn, khóa là tên chương. Không tính làm lại câu sai, Ôn hôm nay, thi thử.
     shortcut: đếm trong Lịch sử nên chỉ thấy HISTORY_MAX lượt gần nhất và mất khi đổi tên chương; cần đếm đủ thì lưu số lần vào "diem:". */
  function soLan(ma) {
    var o = {};
    (load("lich-su") || []).forEach(function (r) {
      if (r.ma !== ma || r.che_do !== "chuong") return;
      var x = o[r.ten] = o[r.ten] || { lan: 0, t: 0 };
      x.lan++; x.t = Math.max(x.t, r.t);
    });
    return o;
  }
  /* Nhãn số lần làm trọn và lần cuối ("3 lần", "5 ngày trước"); x = soLan(ma)[tên chương], chưa làm trọn lần nào thì để trống */
  function nhanLan(x) {
    return x ? '<span class="lan"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' + x.lan + " lần</b> " + cachDay(x.t) + "</span>" : "";
  }
  function cachDay(t) {
    var n = homNay() - ngaySo(new Date(t));
    return n < 1 ? "mới hôm nay" : n === 1 ? "mới hôm qua" : n < 30 ? n + " ngày trước" : n < 365 ? Math.floor(n / 30) + " tháng trước" : "hơn 1 năm trước";
  }

  /* ---------- Điều hướng ---------- */
  var ROUTES = { "hom-nay": homNayView, "trang-chu": home, "trac-nghiem": function () { quizRoute("hien-tai"); }, "toeic": function () { quizRoute("toeic"); },
    "tai-lieu": docs, "so-on-tap": function () { notebook(false); }, "lich-su": historyView };
  function route() {
    if (location.hash === "#trac-nghiem-tong") { history.replaceState(history.state, "", "#trac-nghiem"); hashCu = location.hash; }   /* địa chỉ cũ của mục Tổng */
    var r = mucHienTai();
    document.querySelectorAll(".tab, .dtab, .topnav .brand").forEach(function (t) {
      if (t.getAttribute("href") === "#" + r) {
        t.setAttribute("aria-current", "page");
        var bar = t.parentNode; if (t.classList.contains("tab") && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = t.offsetLeft - 16;
      } else t.removeAttribute("aria-current");
    });
    document.getElementById("mo-menu").classList.toggle("on", !!document.querySelector('.tab.phu[aria-current]'));
    veSoOn();
    ROUTES[r]();
  }
  window.addEventListener("hashchange", function () { hashCu = location.hash; route(); top(); });

  /* ---------- Quay lại từng tầng ----------
     Mỗi tầng (danh sách môn > danh sách chương > làm bài) là một mục trong lịch sử trình duyệt, kể cả khi vào thẳng từ bảng chương.
     Nút Back, vuốt cạnh trên điện thoại và bấm lại mục đang mở đều lùi đúng một tầng, về lại chỗ đang cuộn. */
  var cuon = {}, choLui = false, daLui = false, hashCu = location.hash, duongCu = null;
  function khoa(p) { return JSON.stringify(p.map(function (x) { return [x.r, x.view, x.mon, x.ch, x.de]; })); }
  function mucHienTai() { var r = location.hash.replace("#", ""); return ROUTES[r] ? r : daHoc() ? "hom-nay" : "trang-chu"; }
  function duong(v) {
    var r = mucHienTai(), p = [{ r: r }], q = quiz;
    if (r === "tai-lieu") return docsMon ? p.concat({ mon: docsMon }) : p;
    if (!Object.keys(KHU).some(function (k) { return KHU[k].hash === "#" + r && k === q.khu; }) || q.view === "mon") return p;
    if (q.view === "chon") return p.concat({ view: "chon", khu: q.khu, moi: q.moi });
    if (q.view === "de") { p.push({ view: "de", khu: q.khu, de: q.de }); return v === "toeic:de:" + q.de ? p : p.concat({ view: "de", khu: q.khu, de: q.de, con: 1 }); }
    p.push({ view: "chuong", mon: q.mon, khu: q.khu });
    var bai = { view: "bai", mon: q.mon, khu: q.khu, ch: q.ch, tab: q.tab, step: q.step };
    if (q.view === "thi") p.push({ view: "thi", mon: q.mon, khu: q.khu });
    if (q.view === "bai") p.push(bai);
    if (q.view === "luyen") { bai.tab = "bt"; p.push(bai, { view: "luyen", mon: q.mon, khu: q.khu, ch: q.ch, bt: q.bt }); }
    if (q.view === "quiz" || q.view === "ketqua" || v === "resume") {
      var ch = q.s ? q.s.ch && q.s.kind === "chuong" && q.s.ch.id : q.ch;
      if (ch && duongCu && duongCu[2] && duongCu[2].view === "bai" && duongCu[2].ch === ch) p.push(duongCu[2]);   /* vào từ trang bài học thì lùi về bài học */
      p.push({ view: "quiz", mon: q.mon, khu: q.khu, ch: ch || null, on: q.s && q.s.onTap ? 1 : 0 });
    }
    return p;
  }
  function sync(v) {
    if (choLui) return;
    var p = duong(v), cu = history.state && history.state.duong, tang = cu ? cu.length : 1, lui = p.length < tang;
    duongCu = p;
    if (lui) { choLui = true; history.go(p.length - tang); }
    else {
      history.replaceState({ duong: p.slice(0, tang) }, "");
      for (var i = tang + 1; i <= p.length; i++) history.pushState({ duong: p.slice(0, i) }, "");
    }
    if (lui || daLui) window.scrollTo(0, cuon[khoa(p)] || 0);
    daLui = false;
  }
  function moTang(p) {
    var x = p[p.length - 1], o = {}, k;
    pauseClock();
    if (p[0].r === "tai-lieu") { docsMon = x.mon || null; return; }
    for (k in x) o[k] = x[k];
    quiz = p.length > 1 ? o : { view: "mon" };
    if (o.view === "quiz" && !o.ch) quiz.view = o.on ? "chuong" : "thi";
  }
  window.addEventListener("popstate", function (e) {
    if (choLui) { choLui = false; sync(lastView); return; }
    if (!e.state || !e.state.duong) return;
    moTang(e.state.duong); daLui = true;
    if (location.hash === hashCu) route();
  });
  document.querySelector(".tabs").addEventListener("click", function (e) {
    var t = e.target.closest('.tab[aria-current="page"]'), p = duong(lastView);
    if (!t || t.getAttribute("href") !== location.hash) return;
    e.preventDefault();
    if (p.length > 1) { moTang(p.slice(0, -1)); route(); }
    top();
  });

  /* ================= TRANG CHỦ =================
     Trang giới thiệu MichielEdu: web là gì, người làm là ai, vì sao làm. Số liệu và danh sách môn lấy trực tiếp từ dữ liệu. */
  var ABOUT = {
    ten: "Nguyễn Xuân Tùng", biet_danh: "Michiel", nam_sinh: 2007, khoa: "Khóa 25 (2025)",
    nganh: "Nhóm ngành Máy tính và Công nghệ thông tin", truong: "Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM",
    anh: "images/anh-dai-dien.jpg", facebook: "https://www.facebook.com/xtung09/"
  };
  var LINK_ICON = { fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>' };
  function linksHTML() {
    return '<div class="h-links"><a class="h-link" href="' + esc(ABOUT.facebook) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">' + LINK_ICON.fb + "</svg><span>Facebook <small>xtung09</small></span></a>"
      + "</div>";
  }

  /* Trang giới thiệu: banner có câu làm thử, rồi mỗi tính năng là một bản thu nhỏ bấm được. Không ghi gì vào tiến độ học. */
  function home() {
    render('<p class="loading">Đang tải...</p>', "loading");
    getRegistry().then(function (reg) {
      var withQ = reg.mon.filter(function (m) { return m.file_cau_hoi; });
      return Promise.all(withQ.map(function (m) { return getSubject(m).catch(function () { return null; }); })).then(function (list) {
        if (mucHienTai() !== "trang-chu") return;   /* tải lâu, người dùng đã sang mục khác */
        var nQ = 0, pool = [], soDe = {}, mons = withQ.filter(function (m) { return !m.de; });   /* nửa đề TOEIC không phải môn */
        list.forEach(function (d, i) {
          if (!d) return;
          d.chuong.forEach(function (c) {
            nQ += c.cau.length;
            if (withQ[i].de) soDe[withQ[i].de] = (soDe[withQ[i].de] || 0) + c.cau.length;
            if (khuOf(withQ[i]) === "toeic") return;
            c.cau.forEach(function (q) {
              if (!q.hinh && !q.nghe && !q.loai && !q.doan && q.giai_thich && q.giai_thich.length <= 100 && q.hoi.length <= 60
                && !/[$\n`]|slide|ví dụ|bài giảng/i.test(q.hoi + q.dap_an.join("") + q.giai_thich) && q.dap_an.every(function (a) { return a.length <= 28; }))
                pool.push({ q: q, m: withQ[i], d: d, ch: c });
            });
          });
        });
        var kyNay = mons.filter(function (m) { return m.khu === "hien-tai"; }), toeic = mons.filter(function (m) { return khuOf(m) === "toeic"; });
        render(gtBia(pool.length) + gtNho() + (kyNay.length ? gtThi() : "")
          + '<div class="gt-doi">' + gtThu() + gtSo() + "</div>" + gtTomTat(reg)
          + (toeic.length ? gtToeic(toeic, soDe) : "") + gtDongBo(kyNay[0] || mons[0]) + gtMon(mons, nQ) + gtNguoi() + gtCuoi(), "home");
        gtChay(pool, kyNay.slice(0, 3));
      });
    }).catch(function (e) { render(errorBox(e), "err"); });
  }
  function gtNen(soi) { return '<canvas class="gt-nen" data-soi="' + soi + '" aria-hidden="true"></canvas>'; }
  function gtDau(t, d) { return '<div class="gt-dau"><h2>' + t + "</h2><p>" + d + "</p></div>"; }

  /* Đường nhớ: mỗi lần ôn thì nhớ lại đầy đủ, rồi quên chậm hơn lần trước. Khung 1000 x 200, co giãn theo chỗ trống. */
  var NHO_X = [0, 160, 375, 650, 1000];
  function duongNho(n) {
    for (var p = "M0 12", i = 0; i < n; i++) {
      var a = NHO_X[i], b = NHO_X[i + 1], r = b - a;
      p += (i ? "V12" : "") + "C" + (a + r * .12) + " 84 " + (a + r * .45) + " 118 " + b + " 128";
    }
    return p;
  }

  function gtBia(coCau) {
    return '<section class="gt-bia">' + gtNen("bia")
      + '<div class="gt-tren"><p class="gt-ten"><span class="brand-mark">' + logoSVG() + '</span>MichielEdu</p><button class="gt-boi" data-toi="nguoi-tao"><span>Làm bởi <b>' + esc(ABOUT.ten) + '</b></span><img src="' + esc(ABOUT.anh) + '" alt=""></button></div>'
      + '<div class="gt-loi"><h1>Ôn đúng lúc, nhớ tới ngày thi.</h1>'
      + "<p>Trắc nghiệm theo từng chương, lịch ôn tự nhắc và tóm tắt cho mỗi môn. Miễn phí, không cần tài khoản.</p>"
      + '<a class="btn primary" href="#trac-nghiem">Bắt đầu ôn tập</a></div>'
      + (coCau ? '<div class="gt-cau gt-khung" id="gt-cau" aria-label="Làm thử một câu"></div>' : "") + "</section>";
  }
  function gtNho() {
    return '<section class="gt-muc gt-nho" id="tinh-nang" style="--c:var(--w-or)">'
      + gtDau("Câu hỏi quay lại đúng lúc bạn sắp quên", "Làm đúng thì lần sau cách xa hơn. Làm sai thì gặp lại ngay trong ngày.")
      + '<div class="gt-khung"><div class="gt-the"><p class="small muted" id="gt-nho-mon"></p><p class="gt-nho-hoi" id="gt-nho-hoi"></p><div class="row-actions" id="gt-nho-nut"></div></div>'
      + '<div class="gt-do" aria-hidden="true"><div class="gt-do-khung"><svg viewBox="0 0 1000 200" preserveAspectRatio="none"><path class="quen" d="M0 12C70 110 220 178 1000 186"/><path class="mo" d="' + duongNho(4) + '"/>'
      + '<g id="gt-qua"><path class="nen" d="' + duongNho(4) + 'V200H0Z"/><path class="net" id="gt-net" d="' + duongNho(4) + '"/></g></svg><i id="gt-cham"></i><span class="gt-quen">nếu không ôn lại</span></div><div class="gt-tram" id="gt-tram"></div></div>'
      + '<p class="gt-bao" id="gt-nho-bao" role="status"></p></div></section>';
  }
  function gtThi() {
    return '<section class="gt-muc gt-lich" style="--c:var(--w-gr)">'
      + gtDau("Có ngày thi là có kế hoạch", "Chọn ngày thi và thời gian học mỗi ngày. Web chia việc cho từng ngày, chừa hôm cuối để thi thử.")
      + '<div class="gt-khung"><div class="gt-thang"><div class="hn-cap"><span class="muted">Mỗi ngày học</span><span class="seg" id="gt-cap" role="group" aria-label="Thời gian học mỗi ngày"></span></div>'
      + '<div class="gt-tuan" aria-hidden="true"><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span></div>'
      + '<div class="gt-o-ngay" id="gt-lich" role="group" aria-label="Lịch mẫu, bấm một ngày để xem việc hôm đó"></div><p id="gt-lich-bao" role="status"></p></div><div class="gt-viec" id="gt-viec" aria-live="polite"></div></div></section>';
  }
  function gtThu() {
    return '<section class="gt-muc" style="--c:var(--w-br)">' + gtDau("Thi thử có đếm giờ", "Tự chọn chương, số câu và thời gian.")
      + '<div class="gt-khung"><div class="gt-thu-tren"><b id="gt-gio">44:59</b><span id="gt-thu-chu" class="muted" role="status"></span><button class="btn" id="gt-nop"></button></div><div class="gt-ban-do" id="gt-ban-do" role="group" aria-label="Bảng câu hỏi mẫu"></div></div></section>';
  }
  function gtSo() {
    return '<section class="gt-muc" style="--c:var(--w-ho)">' + gtDau("Sổ ôn tập giữ câu khó", "Câu bạn thả tim và câu hay sai được gom theo chương. Thuộc rồi thì bỏ tick.") + '<div class="gt-khung gt-so" id="gt-so"></div></section>';
  }
  var GT_TRANG = ["mang-may-tinh", "xac-suat-thong-ke", "sinh-hoc-phan-tu"], GT_BAN = { "mang-may-tinh": "chuong-08", "xac-suat-thong-ke": "chuong-05", "sinh-hoc-phan-tu": "chuong-05" };
  function gtTomTat(reg) {
    var tr = GT_TRANG.map(function (ma) {
      var m = findSubject(ma), t = m && (m.tai_lieu || []).filter(function (x) { return x.file.indexOf(GT_BAN[ma]) > 0; })[0];
      return t ? '<a href="' + esc(t.file) + '" target="_blank" rel="noopener"><img src="hinh/gioi-thieu/' + ma + '.webp" width="720" height="1019" loading="lazy" alt="Mở ' + esc(t.ten) + '"><span>' + esc(m.ten) + "</span></a>" : "";
    }).join(""), n = reg.mon.reduce(function (s, m) { return s + (m.tai_lieu || []).length; }, 0);
    return '<section class="gt-muc gt-tom" style="--c:var(--w-gr)"><div class="gt-dau"><h2>Cả chương gói trong vài trang</h2><p>' + n + ' bản tóm tắt soạn theo slide, nhiều bản có mindmap ngay trang đầu.</p><div class="row-actions"><a class="btn" href="#tai-lieu">Xem tất cả tóm tắt</a></div></div><div class="gt-trang-giay">' + tr + "</div></section>";
  }
  /* TOEIC: mỗi kỹ năng một bài thật để thử. Các bài chồng lên nhau trong cùng một ô nên đổi kỹ năng không làm trang dài ra. */
  var GT_KY = {
    "toeic-nghe": ["c1-01", function (q) { return gtAnh(q.hinh) + '<div class="gt-bai-chu"><p>Nhìn ảnh, nghe bốn câu tả rồi chọn câu đúng.</p>' + gtPhat(q.nghe.file) + gtDap(q) + "</div>"; }],
    "toeic-doc": ["c5-01", function (q) { return gtAnh(q.hinh, " giay") + '<div class="gt-bai-chu"><p class="gt-de" lang="en">' + esc(q.hoi) + "</p>" + gtDap(q) + "</div>"; }],
    "toeic-noi": ["c2-b01", function (q) {
      var l = q.luot[0];
      return '<div class="gt-bai-chu"><p>Đọc to đoạn này: ' + l.chuan_bi + " giây chuẩn bị, " + l.lam + ' giây nói.</p><p class="gt-doc-to" lang="en">' + bold(l.mau[0].bai).replace(/ \/ /g, " <i>/</i> ").replace(/ ([↗↘])/g, "<i>$1</i>") + "</p>" + gtPhat(l.nghe)
        + '<p class="gt-giai muted">Chữ đậm là chỗ nhấn, gạch xiên là chỗ ngắt, mũi tên là lên hay xuống giọng.</p></div>';
    }],
    "toeic-viet": ["c1-b01", function (q) {
      var l = q.luot[0];
      return gtAnh(q.hinh) + '<div class="gt-bai-chu"><p>Viết một câu tả ảnh, có đủ hai từ:</p><p class="gt-tu-can" lang="en">' + l.tu_bat_buoc.map(function (t) { return '<b data-tu="' + esc(t) + '">' + esc(t) + "</b>"; }).join("")
        + '</p><textarea rows="2" lang="en" spellcheck="false" aria-label="Câu của bạn" placeholder="A man is..."></textarea><div class="gt-giai" role="status"><button class="btn" data-mau="' + esc(l.mau[l.mau.length - 1].bai) + '">Xem bài mẫu</button></div></div>';
    }],
    "toeic-ngu-phap": ["c3-01", function (q) { return '<div class="gt-bai-chu"><p class="gt-de to" lang="en">' + esc(q.hoi).replace("-------", "<u></u>") + "</p>" + gtDap(q) + "</div>"; }],
    "toeic-tu-vung": ["", function (q, d) { return '<div class="gt-bai-chu gt-the-tu">' + gtTu(d.chuong[0].tu_vung[0]) + "</div>"; }]
  };
  function gtAnh(h, lop) { return '<img class="gt-anh' + (lop || "") + '" src="' + esc(h.file) + '" loading="lazy" alt="' + esc(h.chu_thich) + '">'; }
  function gtPhat(f) { return '<div class="gt-phat"><button class="btn primary" data-phat="' + esc(f) + '" aria-label="Phát âm thanh">' + PLAY + DUNG + '</button><span class="gt-song-am"></span></div>'; }
  function gtDap(q) {
    return '<div class="gt-dap' + (q.an_lua_chon ? " an" : "") + '">' + (q.thu_tu || [2, 0, 3, 1]).map(function (k, i) { return '<button data-k="' + k + '"><i>' + "ABCD"[i] + '</i><span lang="en">' + esc(q.dap_an[k]) + "</span></button>"; }).join("")
      + '</div><p class="gt-giai" role="status" data-giai="' + esc(q.an_lua_chon ? q.giai_thich.split(". ")[0].replace(/\.?$/, ".") : q.giai_thich) + '"></p>';
  }
  function gtTu(t) {
    return '<p class="gt-tu-to" lang="en">' + esc(t.tu) + speakBtn(t.tu) + '</p><p class="muted">' + esc(t.ipa) + "</p><p><b>" + esc(t.nghia) + '</b></p><p class="gt-vi-du" lang="en">' + esc(t.vi_du) + '</p><p class="muted">' + esc(t.vi_du_nghia) + '</p><button class="btn" data-tu-khac>Từ khác</button>';
  }
  function gtToeic(ms, soDe) {
    var de = Object.keys(soDe), nut = "", bai = "";
    ms.forEach(function (m) {
      var d = subjects[m.ma_mon], k = GT_KY[m.ma_mon], q = null;
      if (!d || !k) return;
      d.chuong.forEach(function (c) { c.cau.concat(c.bai_tap || []).forEach(function (x) { if (x.id === k[0]) q = x; }); });
      if (k[0] && !q) return;   /* bài mẫu đã bị đổi mã thì bỏ kỹ năng đó, không để ô trống */
      var on = nut ? "" : ' class="on"', c = ' style="--c:' + monMau(m) + '"';
      nut += "<button" + on + c + ' data-ky="' + esc(m.ma_mon) + '" aria-pressed="' + !!on + '">' + hinhMon(m) + "<span><b>" + esc(tName(m)) + "</b><small>" + d.chuong.length + " bài</small></span></button>";
      bai += '<div class="gt-bai' + (on ? " on" : "") + '"' + c + ' data-bai="' + esc(m.ma_mon) + '">' + k[1](q, d) + '<button class="link-btn" data-open="' + esc(m.ma_mon) + '">Vào phần ' + esc(tName(m)) + "</button></div>";
    });
    return '<section class="gt-muc gt-toeic" style="--c:var(--w-bl)">'
      + gtDau("Luyện TOEIC đủ bốn kỹ năng", "Nghe audio, thu âm bài nói, xem bài viết mẫu." + (de.length ? " Có " + de.length + " đề thi thử, mỗi đề " + soDe[de[0]] + " câu." : ""))
      + '<div class="gt-khung"><div class="gt-ky" id="gt-ky" role="group" aria-label="Kỹ năng TOEIC">' + nut + '</div><div class="gt-san" id="gt-san">' + bai + "</div></div></section>";
  }
  function gtDongBo(m) {
    function may(lop, ten) { return '<div class="gt-may ' + lop + '"><div class="gt-man"><small>' + esc(m.ten) + '</small><b>Câu <span data-cau></span></b><i class="gt-thanh"><i></i></i><u></u><u></u><u></u><button class="btn primary" data-sau aria-label="Câu sau trên ' + ten + '">Câu sau</button></div></div>'; }
    return '<section class="gt-muc gt-dong" style="--c:var(--w-or)">'
      + gtDau("Làm dở trên máy tính, làm tiếp trên điện thoại", "Đăng nhập Google nếu bạn muốn đồng bộ. Không đăng nhập thì bài làm vẫn được lưu trên máy bạn đang dùng.")
      + '<div class="gt-hai-may" id="gt-hai-may">' + gtNen("noi") + may("to", "máy tính") + may("nho", "điện thoại") + "</div></section>";
  }
  function gtMon(ms, nQ) {
    return '<section class="gt-muc gt-mon">' + gtDau(ms.length + " môn, " + nQ.toLocaleString("vi-VN") + " câu hỏi", "Câu nào cũng có giải thích.")
      + '<div class="gt-cac-mon">' + ms.map(function (m) { return '<button data-open="' + esc(m.ma_mon) + '" style="--c:' + monMau(m) + '">' + subjectBadge(m) + esc(khuOf(m) === "toeic" ? "TOEIC " + tName(m) : m.ten) + "</button>"; }).join("") + "</div></section>";
  }
  function gtNguoi() {
    return '<section class="gt-muc gt-nguoi" id="nguoi-tao">' + gtNen("ket") + '<img src="' + esc(ABOUT.anh) + '" width="480" height="667" loading="lazy" alt="Ảnh ' + esc(ABOUT.ten) + '"><div class="gt-khung"><h2>Chào bạn, mình là Tùng</h2>'
      + "<p>MichielEdu bắt đầu từ việc mình tự soạn tóm tắt và câu hỏi để ôn bài cho chính mình. Làm xong thấy có ích, nên mình gom lại thành một trang web để bạn bè và mọi người cùng dùng.</p>"
      + "<dl><div><dt>Họ tên</dt><dd>" + esc(ABOUT.ten) + " (" + esc(ABOUT.biet_danh) + ")</dd></div><div><dt>Năm sinh</dt><dd>" + ABOUT.nam_sinh + "</dd></div><div><dt>Khóa</dt><dd>" + esc(ABOUT.khoa.replace(/^Khóa /, "")) + "</dd></div><div><dt>Ngành</dt><dd>" + esc(ABOUT.nganh) + "</dd></div><div><dt>Trường</dt><dd>" + esc(ABOUT.truong) + "</dd></div></dl>"
      + "<p>Góp ý hay báo lỗi câu hỏi thì nhắn mình qua Facebook:</p>" + linksHTML() + "</div></section>";
  }
  function gtCuoi() {
    return '<footer class="h-foot"><span class="brand-mark">' + logoSVG() + "</span><div><b>MichielEdu</b><span>Dự án học tập phi lợi nhuận của " + esc(ABOUT.ten) + ", " + new Date().getFullYear() + ".</span>"
      + "<span>" + (DongBo.chu() ? "Dữ liệu học của bạn được đồng bộ qua tài khoản Google." : "Dữ liệu học của bạn chỉ lưu trên trình duyệt này.") + "</span>"
      + "<span>Web dùng Google Analytics để đếm lượt truy cập, không gửi tên hay bài làm của bạn.</span></div></footer>";
  }
  function logoSVG() { var el = document.querySelector(".topnav [data-logo]"); return el ? el.innerHTML : ""; }

  /* Gắn thao tác cho các bản thu nhỏ. pool = các câu ngắn để làm thử, thi = các môn dùng cho lịch mẫu */
  function gtChay(pool, thi) {
    function $(id) { return document.getElementById(id); }
    var hen = [];   /* hẹn giờ và bộ theo dõi đang chạy, dừng hết khi rời trang */
    stopPractice = function () { hen.forEach(function (f) { f(); }); };
    function sau(ms, f) { var t = setTimeout(f, ms); hen.push(function () { clearTimeout(t); }); }
    /* Gọi f một lần khi phần tử vào giữa màn hình */
    function thay(el, f) {
      var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); f(); } }, { rootMargin: "0px 0px -25% 0px" });
      o.observe(el); hen.push(function () { o.disconnect(); });
    }
    function moMon(ma) { var k = khuOfCode(ma); quiz = { view: "chuong", mon: ma, khu: k }; location.hash = KHU[k].hash; }
    main.querySelector(".page").addEventListener("click", function (e) {
      var b = e.target.closest("[data-open],[data-toi]");
      if (!b) return;
      if (b.dataset.open) moMon(b.dataset.open);
      else $(b.dataset.toi).scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
    });

    /* ----- Câu làm thử ở banner; câu này đi tiếp xuống phần lịch ôn và sổ ôn tập ----- */
    var dang;
    function veCau() {
      var x = dang, o = $("gt-cau");
      while (x === dang) x = pool[Math.floor(Math.random() * pool.length)];
      dang = x;
      var chuong = tenO(x.m, x.d, x.ch)[0].split(" - ").pop();
      o.style.setProperty("--c", monMau(x.m));
      o.innerHTML = '<div class="gt-cau-dau">' + hinhMon(x.m) + "<p><b>" + esc(x.m.ten) + "</b><span>" + esc(chuong) + '</span></p><button class="link-btn" data-khac>Câu khác</button></div>'
        + '<p class="gt-hoi">' + esc(x.q.hoi) + '</p><div class="opts">'
        + shuffle([0, 1, 2, 3]).map(function (d, i) { return '<button class="opt" data-d="' + d + '"><span class="key">' + KEYS[i] + '</span><span class="txt">' + esc(x.q.dap_an[d]) + "</span>" + (d ? MARK_BAD : MARK_OK) + "</button>"; }).join("")
        + '</div><p class="gt-kq muted" role="status">Chọn một đáp án để xem giải thích.</p>';
      $("gt-nho-mon").textContent = x.m.ten + ", " + chuong.replace(/^(Chương|Bài|Tuần)/, function (t) { return t.toLowerCase(); }); $("gt-nho-hoi").textContent = x.q.hoi;
      veSo(x, "đã lưu");
    }
    if (pool.length > 1) $("gt-cau").addEventListener("click", function (e) {
      var b = e.target.closest("button"), o = $("gt-cau"), ok, kq;
      if (!b || b.disabled) return;
      if (!b.dataset.d) { veCau(); return o.querySelector("[data-khac]").focus({ preventScroll: true }); }
      ok = b.dataset.d === "0"; kq = o.querySelector(".gt-kq");
      o.querySelectorAll(".opt").forEach(function (c) { c.disabled = true; c.classList.add(c.dataset.d === "0" ? "right" : c === b ? "wrong" : "dim"); });
      kq.classList.remove("muted");
      kq.innerHTML = '<b class="' + (ok ? "ans-ok" : "ans-bad") + '">' + (ok ? "Chính xác. " : "Chưa đúng. ") + "</b>" + esc(dang.q.giai_thich);
      veSo(dang, ok ? "vừa làm" : "vừa sai");
    });
    function veSo(x, nhan) {
      var ds = [x].concat(x.ch.cau.filter(function (q) { return q !== x.q && q.hoi.length <= 75 && !/[$\n`]/.test(q.hoi); }).slice(0, 3).map(function (q) { return { q: q }; }));
      $("gt-so").innerHTML = '<p class="gt-so-ten"><b>' + esc(tenO(x.m, x.d, x.ch)[0]) + '</b><span id="gt-so-n" class="muted"></span></p>' + ds.map(function (y, i) {
        return '<label><input type="checkbox" checked><span>' + esc(y.q.hoi) + "</span><em>" + (i ? ["", "sai 2 lần", "đã lưu", "sai 3 lần"][i] : nhan) + "</em></label>";
      }).join("");
      function dem() { $("gt-so-n").textContent = "Còn " + $("gt-so").querySelectorAll(":checked").length + "/" + ds.length + " câu"; }
      $("gt-so").onchange = dem; dem();
    }
    if (pool.length > 1) veCau(); else { $("gt-so").closest(".gt-muc").remove(); main.querySelector(".gt-nho").remove(); if ($("gt-cau")) $("gt-cau").remove(); }

    /* ----- Nền sợi: mỗi sợi là đường nhớ của một câu hỏi. Trả về độ cao (phần của khung) tại u = 0..1, s = sợi thứ mấy, t = giây. ----- */
    function song(phaU, s, t, bien) { return bien * (Math.sin(phaU + s * 2.1 + t * .16) * (.4 + .6 * s) + (s - .5) * 1.1); }
    var SOI = {
      /* bên trái lên xuống nhiều, càng về phải càng ít quên và chụm lại */
      bia: function (u, s, t, w) {
        var hep = w < 700, vua = w < 1000;
        return (hep ? .9 : .92) - (hep ? .1 : vua ? .5 : .54) * u * u * (3 - 2 * u) + song(13.5 * u * (2 - u), s, t, .045 + (hep ? .07 : .14) * Math.pow(1 - u, 1.4));
      },
      /* chụm ở hai đầu, nở ra giữa hai máy */
      noi: function (u, s, t) { return .6 - .2 * u + song(8 * u, s, t, .03 + .24 * Math.pow(Math.sin(Math.PI * u), 2)); },
      /* khép trang: đi ngược lại banner */
      ket: function (u, s, t) { return .42 + .34 * u * u * (3 - 2 * u) + song(11 * u * u, s, t, .04 + .15 * Math.pow(u, 1.4)); }
    };
    main.querySelectorAll(".gt-nen").forEach(function (cv) {
      var g = cv.getContext("2d"), N = 38, cao = SOI[cv.dataset.soi], t0 = 0, hien = false, chay = 0, truoc = 0, cham = 0;
      function ve(t) {
        var w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, window.devicePixelRatio || 1), cs = getComputedStyle(cv), i, x, s;
        if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
        g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
        var mau = g.createLinearGradient(0, 0, w, 0);
        mau.addColorStop(0, cs.getPropertyValue("--w-gr")); mau.addColorStop(.45, cs.getPropertyValue("--accent")); mau.addColorStop(1, cs.getPropertyValue("--w-bl"));
        g.strokeStyle = mau; g.lineWidth = 1;
        for (i = 0; i < N; i++) {
          s = i / (N - 1);
          g.globalAlpha = .1 + .3 * Math.pow(Math.sin(Math.PI * s), 2);
          g.beginPath();
          for (x = -8; x <= w + 8; x += 8) g[x < 0 ? "moveTo" : "lineTo"](x, h * cao(Math.max(0, Math.min(1, x / w)), s, t, w));
          g.stroke();
        }
      }
      /* máy vẽ không kịp thì để nền đứng yên, nhường sức cho việc cuộn trang */
      function buoc(ms) { cham = Math.max(0, cham + (ms - truoc > 45 ? 1 : -1)); truoc = ms; if (cham > 12) { window.addEventListener("resize", lai); o.disconnect(); return; } if (!hien) { chay = 0; return; } chay = requestAnimationFrame(buoc); if (ms - t0 > 32) { t0 = ms; ve(ms / 1000); } }
      var o = new IntersectionObserver(function (es) { hien = es[es.length - 1].isIntersecting; if (hien && !chay && !REDUCED) chay = requestAnimationFrame(buoc); }), lai = function () { ve(0); };
      o.observe(cv); ve(0);
      if (REDUCED) window.addEventListener("resize", lai);
      hen.push(function () { hien = false; o.disconnect(); cancelAnimationFrame(chay); window.removeEventListener("resize", lai); });
    });

    /* ----- Lịch ôn: các mốc lấy từ đúng luật KeHoach.hen mà web dùng ----- */
    if (pool.length > 1) (function () {
      var net = $("gt-net"), dai = [0], k, moc, ban, i, tam = document.createElementNS("http://www.w3.org/2000/svg", "path");
      for (i = 1; i < 5; i++) { tam.setAttribute("d", duongNho(i)); dai.push(tam.getTotalLength()); }
      function toi(l) { var p = net.getPointAtLength(l); $("gt-cham").style.left = p.x / 10 + "%"; $("gt-cham").style.top = p.y / 2 + "%"; $("gt-qua").style.clipPath = "inset(0 " + (100 - p.x / 10) + "% 0 0)"; }
      function datLai(sai) {
        var r = sai ? [0, 0] : null, j; moc = [0]; k = 0;
        for (j = 0; j < 4; j++) { r = KeHoach.hen(r, true, r ? r[1] : 0); moc.push(r[0]); }
        toi(0);
      }
      function ve(chu) {
        $("gt-tram").innerHTML = moc.map(function (n, j) { return '<span class="' + (j < k ? "qua" : j === k ? "nay" : "") + '" style="left:' + NHO_X[j] / 10 + '%">' + (j ? "<b>" + n + "</b>" + (j < 4 ? "<i> ngày</i>" : " ngày") : "<b><i>Hôm </i>nay</b>") + "</span>"; }).join("");
        $("gt-nho-bao").innerHTML = chu;
        $("gt-nho-nut").innerHTML = k < 4 ? '<button class="btn primary" data-n="1">Mình nhớ câu này</button><button class="btn" data-n="0">Mình làm sai</button>' : '<button class="btn" data-n="2">Xem lại từ đầu</button>';
      }
      function di(ok) {
        if (ban) return;
        if (!ok) { datLai(true); return ve("Làm sai nên câu này <b>quay lại ngay hôm nay</b>, rồi ngày mai gặp lại lần nữa."); }
        var a = dai[k], b = dai[++k], t0 = 0; ban = true;
        function xong() { ban = false; toi(b); ve("<b>" + moc[k] + " ngày sau</b> câu này mới quay lại." + (k === 4 ? " Càng nhớ lâu, bạn càng ít phải ôn." : "")); }
        if (REDUCED) return xong();
        (function buoc(t) { t0 = t0 || t; var p = t ? Math.min(1, (t - t0) / 900) : 0; toi(a + (b - a) * p * (2 - p)); if (p < 1) requestAnimationFrame(buoc); else xong(); })(0);
      }
      $("gt-nho-nut").onclick = function (e) {
        var n = e.target.dataset.n;
        if (n === "2") { datLai(); ve("Bạn vừa gặp câu này lần đầu."); } else if (n) di(n === "1");
      };
      datLai(); ve("Bạn vừa gặp câu này lần đầu.");
      thay(main.querySelector(".gt-do"), function () { if (!k) di(true); });
    })();

    /* ----- Kế hoạch theo ngày thi: số liệu mẫu, tính bằng KeHoach.chia ----- */
    if (thi.length) (function () {
      /* môn cuối thi sau 14 ngày thì lịch luôn vừa 3 tuần, bắt đầu từ thứ mấy cũng vậy */
      var con = [5, 10, 14], viec = [220, 400, 340], conLai = [5, 7, 5], nay = homNay(), dau = (nay + 3) % 7, chon = 0, kh, THU = ["Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"];
      var xs = thi.map(function (m, i) { return { con: con[i], viec: viec[i], xong: 0, nay: viec[i] }; });
      function viecCua(i, d) { return (kh.lich[d] || []).filter(function (v) { return v.i === i; })[0]; }
      function thiNgay(d) { return thi.filter(function (m, i) { return con[i] === d; })[0]; }
      /* chương học hôm đó, tính theo số phút đã học môn này từ đầu kế hoạch; lịch mẫu coi như chỉ còn conLai chương cuối */
      function chuongCua(i, d) {
        var sd = subjects[thi[i].ma_mon], ch = sd.chuong.filter(function (c) { return /^(Chương|Tuần) \d+ - /.test(c.ten); }), n = ch.length, con = Math.min(n, conLai[i]), tu = 0, v = viecCua(i, d), a, b;
        kh.lich.slice(0, d).forEach(function (o) { o.forEach(function (x) { if (x.i === i && !x.thu) tu += x.p; }); });
        a = Math.min(n - 1, n - con + Math.floor(tu / viec[i] * con + .01)); b = Math.max(a, Math.min(n - 1, n - con + Math.ceil((tu + v.p) / viec[i] * con - .01) - 1));
        if (!n) return "";
        return a === b ? ch[a].ten : ch[a].ten.split(" - ")[0] + (b - a > 1 ? " tới " : " và ") + /\d+/.exec(ch[b].ten)[0];
      }
      function veNgay() {
        var o = (kh.lich[chon] || []).slice().sort(function (a, b) { return a.i - b.i; }), m = thiNgay(chon), tong = Math.round(o.reduce(function (s, v) { return s + v.p; }, 0));
        $("gt-viec").innerHTML = "<h3>" + (chon ? THU[(dau + chon) % 7] : "Hôm nay") + '<small>' + ngayThang(nay + chon) + (tong ? ", học " + tong + " phút" : "") + "</small></h3><ul>"
          + (m ? '<li class="thi" style="--c:' + monMau(m) + '">' + hinhMon(m) + "<span><b>Thi " + esc(m.ten) + "</b><small>Hôm trước đã thi thử một lượt</small></span></li>" : "")
          + o.map(function (v) { var x = thi[v.i]; return '<li style="--c:' + monMau(x) + '">' + hinhMon(x) + "<span><b>" + esc(v.thu ? "Thi thử " + x.ten : x.ten) + "</b><small>" + esc(v.thu ? "Trộn câu của mọi chương" : chuongCua(v.i, chon)) + "</small></span><em>" + Math.round(v.p) + "'</em></li>"; }).join("")
          + '</ul><dl aria-label="Đếm ngược ngày thi">' + thi.map(function (x, i) { var k = con[i] - chon; return '<div style="--c:' + monMau(x) + '"' + (k < 0 ? ' class="xong"' : "") + "><dt>" + esc(x.ten) + "</dt><dd>" + (k > 0 ? "còn <b>" + k + "</b> ngày" : k ? "đã thi" : "<b>thi hôm nay</b>") + "</dd></div>"; }).join("") + "</dl>";
        $("gt-lich").querySelectorAll("[data-d]").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.d === chon); });
      }
      function ve(cap) {
        var can = KeHoach.canPhut(xs), o = "", k, d;
        kh = KeHoach.chia(xs, cap);
        $("gt-cap").innerHTML = [30, 60, 90, 120].map(function (p) { return '<button class="seg-btn' + (cap === p ? " on" : "") + '" data-cap="' + p + '" aria-pressed="' + (cap === p) + '">' + (p < 120 ? p + "'" : "2 giờ") + "</button>"; }).join("");
        for (k = 0; k < 21; k++) {
          d = k - dau;
          var so = new Date((nay + d) * 864e5).getUTCDate(), m = thiNgay(d);
          if (d < 0 || d >= kh.lich.length) { o += '<span class="ngoai"><b>' + so + "</b></span>"; continue; }
          o += '<button data-d="' + d + '" class="' + (d ? "" : "nay") + (m ? " thi" : "") + '"' + (m ? ' style="--c:' + monMau(m) + '"' : "") + ' aria-label="' + THU[k % 7] + " " + ngayThang(nay + d) + (m ? ", thi " + esc(m.ten) : "") + '"><b>' + so + "</b>"
            + thi.map(function (x, i) {
              var v = viecCua(i, d), truoc = d && k % 7 && viecCua(i, d - 1), sau = k % 7 < 6 && (viecCua(i, d + 1) || con[i] === d + 1);
              if (con[i] === d) return '<i class="hom-thi' + (truoc ? " lien-t" : "") + '" style="--c:' + monMau(x) + '">Thi ' + esc(tenGon(x)) + "</i>";
              return v ? '<i class="' + (v.thu ? "soc" : "") + (truoc ? " lien-t" : "") + (sau ? " lien-p" : "") + '" style="--c:' + monMau(x) + '">' + (truoc ? "" : esc(tenGon(x))) + "</i>" : "<i></i>";
            }).join("") + "</button>";
        }
        $("gt-lich").innerHTML = o;
        $("gt-lich-bao").innerHTML = (kh.thieu.length ? '<b class="ans-bad">Chưa kịp.</b> Cần ít nhất ' + can + " phút mỗi ngày." : '<b class="ans-ok">Kịp hết ' + thi.length + " môn.</b> Phần sọc là buổi thi thử trước hôm thi.") + ' <span class="muted">Lịch mẫu.</span>';
        veNgay();
      }
      $("gt-lich").onclick = function (e) { var b = e.target.closest("[data-d]"); if (b) { chon = +b.dataset.d; veNgay(); } };
      $("gt-cap").onclick = function (e) { var b = e.target.closest("[data-cap]"); if (b) { ve(+b.dataset.cap); $("gt-cap").querySelector(".on").focus(); } };
      ve(90);
    })();

    /* ----- TOEIC: đổi kỹ năng và làm thử ----- */
    if ($("gt-ky")) (function () {
      var am = new Audio(), nut = null, tu = subjects["toeic-tu-vung"], n = 0;
      function song(p) { nut.parentNode.style.setProperty("--p", p * 100 + "%"); }
      function dung() { am.pause(); }
      am.onplay = am.onpause = function () { if (nut) nut.classList.toggle("dang", !am.paused); };
      am.ontimeupdate = function () { if (nut && am.duration) song(am.currentTime / am.duration); };
      am.onended = function () { song(0); };
      am.onerror = function () { if (nut) nut.parentNode.innerHTML = '<span class="muted">Chưa tải được âm thanh.</span>'; nut = null; };
      hen.push(function () { am.onerror = null; dung(); if (CAN_SPEAK) speechSynthesis.cancel(); });
      $("gt-ky").onclick = function (e) {
        var b = e.target.closest("[data-ky]");
        if (!b) return;
        dung();
        $("gt-ky").querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
        $("gt-san").querySelectorAll(".gt-bai").forEach(function (x) { x.classList.toggle("on", x.dataset.bai === b.dataset.ky); });
      };
      $("gt-san").onclick = function (e) {
        var b = e.target.closest("button"), bai = e.target.closest(".gt-bai"), g = bai && bai.querySelector(".gt-giai");
        if (!b) return;
        if (b.dataset.phat) {
          if (nut !== b) { dung(); if (nut) song(0); nut = b; am.src = b.dataset.phat; }
          if (am.paused) am.play().catch(function () {}); else dung();
        } else if (b.dataset.k) {
          bai.querySelectorAll("[data-k]").forEach(function (x) { x.disabled = true; if (x.dataset.k === "0") x.className = "dung"; else if (x === b) x.className = "sai"; });
          bai.querySelector(".gt-dap").classList.remove("an");
          if (bai.querySelector("u")) bai.querySelector("u").textContent = bai.querySelector('[data-k="0"] span').textContent;
          g.innerHTML = '<b class="' + (b.dataset.k === "0" ? 'ans-ok">Đúng.' : 'ans-bad">Chưa đúng.') + "</b> " + bold(g.dataset.giai);
        } else if (b.dataset.mau) g.innerHTML = 'Bài mẫu: <b lang="en">' + esc(b.dataset.mau) + "</b>";
        else if ("tuKhac" in b.dataset) { var ds = tu.chuong[0].tu_vung; b.parentNode.innerHTML = gtTu(ds[n = (n + 1) % ds.length]); $("gt-san").querySelector("[data-tu-khac]").focus(); }
      };
      $("gt-san").oninput = function (e) { e.target.closest(".gt-bai").querySelectorAll("[data-tu]").forEach(function (x) { x.classList.toggle("co", new RegExp("\\b" + x.dataset.tu + "\\b", "i").test(e.target.value)); }); };
    })();

    /* ----- Thi thử: bảng câu mẫu ----- */
    (function () {
      var giay = 2699, nop = false, lam = {}, sai = { 6: 1, 13: 1, 22: 1, 30: 1, 37: 1 }, i;
      for (i = 0; i < 40; i++) lam[i] = i < 26 || i % 5 === 1;
      function ve() {
        var n = Object.keys(lam).filter(function (j) { return lam[j]; }).length, dung = Object.keys(lam).filter(function (j) { return lam[j] && !sai[j]; }).length;
        $("gt-ban-do").innerHTML = Object.keys(lam).map(function (j) { return '<button data-j="' + j + '"' + (nop ? " disabled" : "") + ' class="' + (nop ? lam[j] && !sai[j] ? "dung" : "sai" : lam[j] ? "roi" : "") + '" aria-label="Câu ' + (+j + 1) + (lam[j] ? ", đã làm" : ", chưa làm") + '">' + (+j + 1) + "</button>"; }).join("");
        $("gt-thu-chu").innerHTML = nop ? "Đúng <b>" + dung + "/40</b> câu" : "Đã làm " + n + "/40 câu";
        $("gt-gio").textContent = nop ? (dung / 4).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " điểm" : pad2(Math.floor(giay / 60)) + ":" + pad2(giay % 60);
        $("gt-nop").textContent = nop ? "Làm lại" : "Nộp bài";
      }
      $("gt-ban-do").onclick = function (e) { var j = e.target.dataset.j; if (j) { lam[j] = !lam[j]; ve(); $("gt-ban-do").children[j].focus(); } };
      $("gt-nop").onclick = function () { nop = !nop; giay = 2699; ve(); };
      ve();
      thay($("gt-ban-do"), function () { var t = setInterval(function () { if (!nop && giay) { giay--; $("gt-gio").textContent = pad2(Math.floor(giay / 60)) + ":" + pad2(giay % 60); } }, 1000); hen.push(function () { clearInterval(t); }); });
    })();

    /* ----- Đồng bộ: bấm bên này, bên kia theo sau một nhịp ----- */
    (function () {
      var o = $("gt-hai-may"), mays = o.querySelectorAll(".gt-may"), n = 12;
      function dat(may, c, moi) {
        may.querySelector("[data-cau]").textContent = c + "/40"; may.querySelector(".gt-thanh i").style.width = c * 2.5 + "%";
        if (moi) { may.classList.remove("moi"); void may.offsetWidth; may.classList.add("moi"); }
      }
      mays.forEach(function (may, i) {
        dat(may, n);
        may.querySelector("[data-sau]").onclick = function () { n = n % 40 + 1; dat(may, n); var c = n; sau(REDUCED ? 0 : 450, function () { dat(mays[1 - i], c, true); }); };
      });
      thay(o, function () { sau(500, function () { mays[0].querySelector("[data-sau]").click(); }); });
    })();
  }

  /* ================= TRẮC NGHIỆM ================= */
  function quizRoute(khu) {
    render('<p class="loading">Đang tải...</p>', "loading");
    taiRoi(getRegistry(), function () {
      if (quiz.khu !== khu || (quiz.mon && !findSubject(quiz.mon))) return subjectsView(khu);
      if (quiz.view === "quiz" && quiz.s) return renderQuiz(0);
      if (quiz.view === "ketqua" && quiz.s) return results();
      if (quiz.view === "thi" && quiz.mon) return examSetup(quiz.mon);
      if (quiz.view === "chuong" && quiz.mon) return chapters(quiz.mon);
      /* Tải lại trang, Back, Forward: về đúng câu đang làm dở; bài đã xong hoặc không còn trong dữ liệu thì về danh sách chương */
      if (/^(quiz|bai|luyen)$/.test(quiz.view) && quiz.mon) return taiRoi(getSubject(findSubject(quiz.mon)), function (d) {
        var ch = findChapter(d, quiz.ch);
        if (ch && quiz.view === "quiz" && validProgress(d, ch)) return lamTiep(d, ch);
        if (ch && quiz.view === "bai") return lessonView(d, ch, quiz.tab, quiz.step);
        if (ch && quiz.view === "luyen" && (ch.bai_tap || [])[quiz.bt]) return practiceView(d, ch, quiz.bt);
        chapters(quiz.mon);
      });
      if (quiz.view === "de") return deView(quiz.de);
      if (quiz.view === "chon") return chonMon();
      subjectsView(khu);
    });
  }

  function subjectsView(khu) {
    khu = KHU[khu] ? khu : "hien-tai";
    if (khu === "toeic") return toeicHome();
    quiz = { view: "mon", khu: khu };
    var list = registry.mon.filter(function (m) { return khuOf(m) === khu; }), ky = kyHoc();
    var trong = list.filter(function (m) { return ky.mon.indexOf(m.ma_mon) >= 0; }), ngoai = list.filter(function (m) { return trong.indexOf(m) < 0; });
    function luoi(ms, lop) { return '<div class="pos' + lop + '" data-n="' + ms.length + '">' + ms.map(function (m) { return oMon(m, { attr: 'data-mon="' + esc(m.ma_mon) + '"', tat: !m.file_cau_hoi, sub: m.file_cau_hoi ? "" : "Sắp có" }); }).join("") + "</div>"; }
    render('<header class="ky-dau"><div><h1>' + (trong.length ? "Môn học kỳ này" : "Môn học") + "</h1>" + (trong.length ? '<p class="muted">' + (ky.ten ? esc(ky.ten) + ", " : "") + trong.length + " môn</p>" : "") + "</div>" + O_TIM
      + (trong.length ? '<div class="ky-nut"><button class="link-btn" data-cac-ky>Xem các kỳ</button><button class="btn" data-chon-mon>Chọn môn</button></div>' : "") + "</header>"
      + (trong.length ? luoi(trong, "") : '<section class="ky-moi"><div><h2>Kỳ này bạn học môn nào?</h2><p>Các môn bạn chọn sẽ nằm trên đầu trang này và có trong trang Hôm nay.</p></div><button class="btn primary" data-chon-mon>Chọn môn</button></section>')
      + (ngoai.length ? '<section class="stack"><h2 class="nhom">' + (trong.length ? "Các môn khác" : "Tất cả môn") + "</h2>" + luoi(ngoai, " nho") + "</section>" : "") + KHONG_THAY, "mon");
    main.querySelectorAll("[data-mon]").forEach(function (b) {
      b.addEventListener("click", function () { chapters(b.getAttribute("data-mon")); top(); });
    });
    list.filter(function (m) { return m.file_cau_hoi; }).forEach(function (m) {
      var el = main.querySelector('[data-mon="' + m.ma_mon + '"]'), sub = el.querySelector(".po-sub");
      getSubject(m).then(function (d) {
        sub.innerHTML = tienDo(d);
        /* Đang làm dở chương nào thì có nút vào thẳng chương đó */
        var ch = d.chuong.filter(function (c) { return tState(d, c).prog; })[0]; if (!ch) return;
        el.insertAdjacentHTML("afterend", '<button class="po-tiep" title="Làm tiếp ' + esc(ch.ten) + '">' + PLAY + '<span class="an-dt">Chương</span> ' + esc(chapLabel(ch, chapPos(d, ch))) + "</button>");
        el.nextElementSibling.onclick = function () { lamTiep(d, ch); top(); };
      }).catch(function (e) { sub.textContent = "Lỗi tải câu hỏi: " + (e.message || e); });
    });
  }

  /* ================= KỲ HỌC =================
     "hoc:ky" = { id: { ten, tu: ngày bắt đầu, mon: [ma_mon], tru: { ma_mon: số câu ngày tu đã tính cho kỳ trước }, và khi đã qua thì thêm den, kq, ngay (xem tongKet) } }. id là lúc tạo, kỳ chưa có kq là kỳ này.
     Hai máy tự chọn môn rồi mới đăng nhập chung thì có hai kỳ chưa có kq: coi là một kỳ, gồm môn của cả hai.
     Chưa chọn lần nào thì kỳ này gồm các môn đã điền ngày thi. */
  function kyHoc() {
    var a = load("hoc:ky") || {}, ids = Object.keys(a).sort(), dang = ids.filter(function (id) { return !a[id].kq; }), thi = load("hoc:thi") || {};
    if (!dang.length) dang = ids.slice(-1);
    function monHoc(ma) { var m = findSubject(ma); return m && m.file_cau_hoi && khuOf(m) !== "toeic"; }
    if (dang.length) return dang.map(function (id) { return a[id]; }).reduce(function (r, k) {
      return { id: r.id, ten: k.ten || r.ten, tu: Math.min(r.tu, k.tu), tru: k.tu < r.tu ? k.tru : r.tru, mon: r.mon.concat(k.mon.filter(function (ma) { return monHoc(ma) && r.mon.indexOf(ma) < 0; })) };
    }, { id: dang[0], ten: "", tu: Infinity, mon: [] });
    return { id: "", ten: "", tu: Math.min.apply(null, [homNay()].concat(Object.keys(load("hoc:ngay") || {}), (load("lich-su") || []).map(function (r) { return ngaySo(new Date(r.t)); }))),
      mon: registry.mon.map(function (m) { return m.ma_mon; }).filter(function (ma) { return thi[ma] && monHoc(ma); }) };
  }
  function tenKy(k) { return k.ten || "Kỳ từ " + ngayThang(k.tu); }
  function moChon(moi) { quiz = { view: "chon", khu: "hien-tai", moi: moi ? 1 : 0 }; if (location.hash === "#trac-nghiem") { chonMon(); top(); } else location.hash = "#trac-nghiem"; }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-chon-mon],[data-cac-ky]"); if (!b) return;
    if ("cacKy" in b.dataset) { lsTab = "ky"; location.hash = "#lich-su"; } else moChon(b.dataset.chonMon);
  });

  /* Ô tìm môn trên trang Môn học và Chọn môn: theo tên (không cần dấu) hoặc chữ viết tắt như mmt, xstk, shpt */
  var O_TIM = '<input type="search" class="hn-go ky-tim" id="ky-tim" aria-label="Tìm môn theo tên" placeholder="Tìm môn" autocomplete="off" spellcheck="false">', KHONG_THAY = '<p class="muted" id="ky-khong" role="status" hidden>Không có môn nào tên như vậy.</p>';
  main.addEventListener("input", function (e) {
    if (e.target.id !== "ky-tim") return;
    var q = KeHoach.boDau(e.target.value).trim().replace(/\s+/g, " "), n = 0;
    main.querySelectorAll(".pos .po").forEach(function (o) {
      var x = o.querySelector("[data-mon],input"), m = findSubject(x.dataset.mon || x.value), ten = KeHoach.boDau(m.ten), tat = ten.split(/[\s-]+/).map(function (w) { return w[0]; }).join("");
      o.hidden = ten.indexOf(q) < 0 && tat.indexOf(q) !== 0 && KeHoach.boDau(tenGon(m)).indexOf(q) !== 0;
      if (!o.hidden) n++;
    });
    main.querySelectorAll(".pos").forEach(function (g) { (g.closest("section") || g).hidden = !g.querySelector(".po:not([hidden])"); });
    document.getElementById("ky-khong").hidden = n > 0;
  });

  /* Chọn môn cho kỳ này, hoặc mở kỳ mới (quiz.moi): bấm ô để chọn, bấm Lưu mới ghi */
  function chonMon() {
    var ky = kyHoc(), moi = quiz.moi && ky.mon.length, co = registry.mon.filter(function (m) { return m.file_cau_hoi && khuOf(m) !== "toeic"; });
    render('<div class="crumbs"><button class="link-btn" id="ve-mon">' + LUI + 'Môn học</button></div><header class="ky-dau"><div><h1>' + (moi ? "Kỳ mới học môn nào?" : "Chọn môn cho kỳ này") + "</h1>"
      + (moi ? '<p class="muted">' + esc(tenKy(ky)) + " sẽ được cất vào Lịch sử. Kết quả làm bài vẫn còn nguyên.</p>" : "") + '</div><label class="ky-ten"><span>Tên kỳ</span><input id="ky-ten" maxlength="30" autocomplete="off" placeholder="Ví dụ: Kỳ 3 26-27" value="' + (moi ? "" : esc(ky.ten)) + '"></label></header>' + O_TIM
      + '<div class="pos nho ky-chon">' + co.map(function (m) {
        var n = moi ? 0 : ngayThi(m.ma_mon);
        return '<label class="po" style="--c:' + monMau(m) + '">' + hinhMon(m) + '<span class="po-mo"><b>' + esc(m.ten) + '</b><span class="po-sub">' + (n ? "Thi " + ngayThang(n) : "") + '</span></span><input type="checkbox" value="' + esc(m.ma_mon) + '"' + (!moi && ky.mon.indexOf(m.ma_mon) >= 0 ? " checked" : "") + '><svg class="ky-tich" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg></label>';
      }).join("") + "</div>" + KHONG_THAY + '<div class="ky-thanh"><p id="ky-dem" role="status"></p><button class="btn" id="ky-huy">Hủy</button><button class="btn primary" id="ky-luu">' + (moi ? "Bắt đầu kỳ mới" : "Lưu") + "</button></div>", "chon-mon");
    function $(id) { return document.getElementById(id); }
    function chon() { return [].slice.call(main.querySelectorAll(".ky-chon :checked")).map(function (o) { return o.value; }); }
    function dem() { var n = chon().length; $("ky-dem").innerHTML = n ? "Đã chọn <b>" + n + " môn</b>" : "Bấm vào môn để chọn"; $("ky-luu").disabled = !n; }
    function ve() { subjectsView("hien-tai"); top(); }
    dem(); main.querySelector(".ky-chon").addEventListener("change", dem);
    $("ve-mon").onclick = $("ky-huy").onclick = ve;
    co.forEach(function (m) { getSubject(m).then(function (d) { var o = main.querySelector('.ky-chon [value="' + m.ma_mon + '"]'), t = o && o.parentNode.querySelector(".po-sub"); if (t && !t.textContent) t.textContent = d.chuong.length + " chương"; }).catch(function () {}); });
    $("ky-luu").onclick = function () {
      var ds = chon(), ten = $("ky-ten").value.trim(), id = String(Date.now()), cu = {};
      this.disabled = true;
      Promise.all(moi ? ky.mon.map(function (ma) { return getSubject(findSubject(ma)); }) : []).then(function (d) {
        var a = load("hoc:ky") || {};
        ["hoc:ky", "hoc:thi", "hoc:bo"].forEach(function (k) { cu[k] = load(k); });
        Object.keys(a).forEach(function (i) { if (i !== ky.id && !a[i].kq) delete a[i]; });      /* đã gộp vào ky, xem kyHoc */
        if (moi) {
          a[ky.id || String(id - 1)] = Object.assign({ ten: ky.ten, tu: ky.tu, mon: ky.mon, den: homNay() }, tongKet(ky, d));
          a[id] = { ten: ten, tu: homNay(), mon: ds, tru: {} };
          ds.forEach(function (ma) { a[id].tru[ma] = cauNgay(homNay(), ma); });
          /* ngày thi và chương thi của kỳ cũ đã nằm trong kq; TOEIC không theo kỳ nên giữ lại */
          ["hoc:thi", "hoc:bo"].forEach(function (k) {
            var o = {}; Object.keys(cu[k] || {}).forEach(function (ma) { if (khuOfCode(ma) === "toeic") o[ma] = cu[k][ma]; });
            store(k, Object.keys(o).length ? o : null);
          });
        } else a[ky.id || id] = Object.assign({}, a[ky.id], { ten: ten, tu: ky.tu, tru: ky.tru, mon: ky.mon.concat(ds).filter(function (ma, i, l) { return ds.indexOf(ma) >= 0 && l.indexOf(ma) === i; }) });
        store("hoc:ky", a); ve();
        toast(moi ? "Đã bắt đầu kỳ mới, " + ds.length + " môn." : "Đã lưu " + ds.length + " môn. Có lịch thi thì điền ở trang Hôm nay.", function () { Object.keys(cu).forEach(function (k) { store(k, cu[k]); }); route(); });
      }).catch(function (e) { $("ky-luu").disabled = false; toast("Chưa lưu được: " + (e.message || e)); });
    };
  }

  /* Kết quả một kỳ, ds = dữ liệu từng môn theo thứ tự ky.mon: { kq: { ma_mon: { ht, tong: số chương, cau: số câu đã làm, thi: ngày thi } }, ngay: { ngày: số câu } }.
     Số câu lấy ở bộ đếm "hoc:ngay"; những ngày trước khi có bộ đếm (DEM_TU) thì lấy ở Lịch sử. */
  function tongKet(ky, ds) {
    var a = {}, b = {}, o = { kq: {}, ngay: {} }, d = load("hoc:ngay") || {};
    function them(kho, n, ma, c) { if (+n >= ky.tu && ky.mon.indexOf(ma) >= 0) { n += "|" + ma; kho[n] = (kho[n] || 0) + c; } }
    ky.mon.forEach(function (ma, i) { var x = tinhHinh(findSubject(ma), ds[i]); o.kq[ma] = { ht: x.ht, tong: x.tong, thi: x.thi, cau: 0 }; });
    Object.keys(d).forEach(function (n) { Object.keys(d[n]).forEach(function (may) { Object.keys(d[n][may]).forEach(function (ma) { them(a, n, ma, d[n][may][ma]); }); }); });
    (load("lich-su") || []).forEach(function (r) { var n = ngaySo(new Date(r.t)); if (n <= DEM_TU) them(b, n, r.ma, r.tong); });
    Object.keys(Object.assign({}, a, b)).forEach(function (k) { var p = k.split("|"), c = Math.max(a[k] || 0, b[k] || 0) - (+p[0] === ky.tu && (ky.tru || {})[p[1]] || 0); if (c > 0) { o.kq[p[1]].cau += c; o.ngay[p[0]] = (o.ngay[p[0]] || 0) + c; } });
    return o;
  }
  /* Phần "Các kỳ" trong Lịch sử: kỳ này trước, rồi các kỳ đã qua */
  function cacKy(ky, ds) {
    var a = load("hoc:ky") || {}, qua = Object.keys(a).sort().reverse().filter(function (id) { return id !== ky.id && a[id].kq; }).map(function (id) { return a[id]; });
    if (!ky.mon.length && !qua.length) return '<div class="panel empty"><p><b>Chưa có kỳ nào.</b></p><p class="muted">Chọn môn cho kỳ này, hết kỳ bạn xem lại được mình đã học những gì.</p><button class="btn" data-chon-mon>Chọn môn</button></div>';
    return (ky.mon.length ? [Object.assign({ nay: 1 }, ky, tongKet(ky, ds))] : []).concat(qua).map(function (k) {
      var mon = k.mon.filter(function (ma) { return findSubject(ma) && k.kq[ma]; }), ngay = Object.keys(k.ngay), nhieu = ngay.sort(function (x, y) { return k.ngay[y] - k.ngay[x]; })[0], cau = 0, ht = 0, tong = 0;
      mon.forEach(function (ma) { var q = k.kq[ma]; cau += q.cau; ht += q.ht; tong += q.tong; });
      return '<section class="ky"><header class="ky-dau"><div><h2>' + esc(tenKy(k)) + '</h2><p class="muted">' + (k.nay ? "Đang học, bắt đầu " + ngayThang(k.tu) : ngayThang(k.tu) + " đến " + ngayThang(k.den) + "/" + new Date(k.den * 864e5).getUTCFullYear()) + "</p></div>" + (k.nay ? '<button class="btn" data-chon-mon="1">Sang kỳ mới</button>' : "") + "</header>"
        + '<div class="ky-tom"><dl><div><dd>' + ngay.length + "</dd><dt>ngày học</dt></div><div><dd>" + cau.toLocaleString("vi-VN") + "</dd><dt>câu đã làm</dt></div><div><dd>" + ht + "<small>/" + tong + "</small></dd><dt>chương hoàn thành</dt></div></dl>"
        + "<div>" + oNgay(k, mon) + (nhieu ? '<p class="small muted">Học nhiều nhất hôm ' + ngayThang(+nhieu) + ": " + k.ngay[nhieu] + " câu</p>" : "") + "</div></div>"
        + '<ul class="ky-ds">' + mon.map(function (ma) {
          var m = findSubject(ma), q = k.kq[ma];
          return '<li style="--c:' + (k.nay ? monMau(m) : mauGoc(m)) + '">' + hinhMon(m) + "<div><b>" + esc(m.ten) + "</b><small>" + (q.thi ? "Thi " + ngayThang(q.thi) : "Chưa có ngày thi") + '</small></div><div><span class="ky-vach"><i style="width:' + (q.tong ? q.ht * 100 / q.tong : 0) + '%"></i></span><small>' + q.ht + "/" + q.tong + " chương, " + q.cau.toLocaleString("vi-VN") + " câu</small></div></li>";
        }).join("") + "</ul></section>";
    }).join("");
  }
  /* Mỗi cột một tuần, mỗi ô một ngày, càng đậm càng làm nhiều câu; ngày thi mang màu của môn */
  function oNgay(k, mon) {
    var thi = {}, dau = k.tu - (k.tu + 3) % 7, het = k.den || homNay(), nay = homNay(), h = "", thang = "", n, t, truoc = -1;
    mon.forEach(function (ma) { var n = k.kq[ma].thi; if (n) { thi[n] = (thi[n] || []).concat(ma); if (n > het) het = n; } });
    het = Math.min(Math.max(het, dau + 83), dau + 7 * 60 - 1);      /* ít nhất 12 tuần, nhiều nhất 60 tuần */
    for (n = dau; n <= het; n++) {
      var c = k.ngay[n] || 0, ho = thi[n];
      h += '<i class="' + (n < k.tu || n > (k.den || nay) ? "ngoai" : c ? "m" + (c < 20 ? 1 : c < 50 ? 2 : 3) : "") + (ho ? " thi" : "") + '"' + (ho ? ' style="--c:' + (k.nay ? monMau(findSubject(ho[0])) : mauGoc(findSubject(ho[0]))) + '"' : "") + ' title="' + ngayThang(n) + (ho ? ", thi " + ho.map(function (ma) { return esc(findSubject(ma).ten); }).join(", ") : "") + (c ? ", " + c + " câu" : "") + '"></i>';
      if (n === dau || (n - dau) % 7 === 0) { t = new Date((n + 6) * 864e5).getUTCMonth(); if (t !== truoc) thang += '<span style="grid-column:' + ((n - dau) / 7 + 1) + '">T' + (t + 1) + "</span>"; truoc = t; }
    }
    return '<div class="ky-lich" role="img" aria-label="' + Object.keys(k.ngay).length + ' ngày có học"><div>' + thang + "</div><div>" + h + "</div></div>";
  }

  function chapters(ma) {
    var m = findSubject(ma); if (!m) return subjectsView(quiz.khu);
    var khu = khuOf(m);
    quiz = { view: "chuong", mon: ma, khu: khu };
    render('<p class="loading">Đang tải câu hỏi...</p>', "loading");
    taiRoi(getSubject(m), function (d) {
      if (khu === "toeic") return toeicSubject(m, d);
      var groups = [];
      d.chuong.forEach(function (ch) {
        var g = groups.filter(function (x) { return x.name === ch.nhom; })[0];
        if (!g) { g = { name: ch.nhom || "Khác", items: [] }; groups.push(g); }
        g.items.push(ch);
      });
      var ex = examProgress(d), nOn = denHan(ma).length, lich = load("on-nho:" + ma) || {}, lan = soLan(ma);
      /* Chương nên làm bây giờ: đang làm dở, không có thì chương đầu tiên chưa làm hoặc có câu mới */
      var toi = d.chuong.filter(function (c) { return tState(d, c).prog; })[0] || d.chuong.filter(function (c) { return c.cau.length && tState(d, c).state !== "xong"; })[0];
      var h = '<div class="crumbs"><button class="link-btn" id="ve-mon">' + LUI + 'Tất cả môn</button></div><header class="dau' + (toi ? " gon" : "") + '" style="--c:' + monMau(m) + '">' + (toi ? "" : hinhMon(m))
        + "<h1>" + esc(d.mon) + '</h1><span class="po-sub">' + tienDo(d) + '</span><div class="dau-nut"><button class="btn' + (toi ? "" : " primary") + '" id="thi-thu">' + (ex ? "Làm tiếp bài thi" : "Thi thử") + "</button>"
        + (nOn ? '<button class="btn" id="on-nay">Ôn hôm nay: ' + nOn + " câu</button>" : "")
        + nutXao() + "</div></header>";
      if (toi) {
        var dang = tState(d, toi).prog;
        h += '<section class="tiep" style="--c:' + monMau(m) + '">' + hinhMon(m) + '<b class="oc-so' + (chapLabel(toi, chapPos(d, toi)).length > 2 ? " dai" : "") + '" aria-hidden="true">' + esc(chapLabel(toi, chapPos(d, toi))) + "</b><div><h2>" + esc(chapShort(toi)) + "</h2><p>" + (dang ? "Đang ở câu " + (dang.cur + 1) + "/" + dang.ids.length : toi.cau.length + " câu") + nhanLan(lan[toi.ten])
          + '</p><div class="tiep-nut"><button class="btn" id="hoc-tiep">' + PLAY + (dang ? "Làm tiếp" : "Bắt đầu") + "</button>" + docsOfChapter(m, toi.id).slice(0, 1).map(function (t) { return nutTaiLieu(t, "btn phu", "Đọc tóm tắt"); }).join("") + "</div></div></section>";
      }
      groups.forEach(function (g) {
        h += '<section class="stack">' + (groups.length > 1 ? '<h2 class="nhom">' + esc(g.name) + "</h2>" : "") + '<div class="ocs" style="--c:' + monMau(m) + '">';
        g.items.forEach(function (ch) {
          var n = ch.cau.length, s = tState(d, ch), done = s.prog ? s.prog.picks.filter(function (x) { return x !== null; }).length : 0;
          var le = s.prog || s.last ? 0 : ch.cau.filter(function (q) { return lich[q.id]; }).length;   /* làm trong lượt Ôn hôm nay */
          h += oChuong({ so: chapLabel(ch, chapPos(d, ch)), ten: chapShort(ch), attr: 'data-ch="' + esc(ch.id) + '" title="' + esc(ch.ten + (n ? ", " + n + " câu" : "")) + '"', tat: !n, trang: s.prog || le ? "do" : s.last ? "xong" : "",
            pt: s.prog ? done * 100 / s.prog.ids.length : s.last ? s.last.dung * 100 / s.last.tong : le * 100 / (n || 1),
            sub: !n ? "Chưa có câu hỏi" : "<span>" + (s.prog ? "Câu " + (s.prog.cur + 1) + "/" + s.prog.ids.length : s.last ? "Đúng " + s.last.dung + "/" + s.last.tong : le ? "Đã làm " + le + "/" + n : n + " câu") + "</span>" + nhanLan(lan[ch.ten]),
            nut: docsOfChapter(m, ch.id).map(function (t) { return nutTaiLieu(t, "oc-ben to"); }).join("") });
        });
        h += "</div></section>";
      });
      render(h, "chuong:" + ma);
      document.getElementById("ve-mon").onclick = function () { subjectsView(khu); top(); };
      document.getElementById("thi-thu").onclick = function () { examSetup(ma); top(); };
      if (nOn) document.getElementById("on-nay").onclick = function () { onHomNay(ma); };
      noiXao();
      if (toi) document.getElementById("hoc-tiep").onclick = function () { lamTiep(d, toi); top(); };
      main.querySelectorAll("[data-ch]").forEach(function (b) {
        b.addEventListener("click", function () { openChapter(d, findChapter(d, b.getAttribute("data-ch"))); top(); });
      });
    }, function (e) {
      render('<div class="crumbs"><button class="link-btn" id="ve-mon">' + LUI + 'Tất cả môn</button></div>' + errorBox(e), "err");
      document.getElementById("ve-mon").onclick = function () { subjectsView(khu); };
    });
  }

  /* ----- Phiên làm bài -----
     s = { d, kind: "chuong" | "thi", ch (khi theo chương), title, mode: "luyen" | "that", retry,
           items: [{ q, chId, order, pick }], cur, streak, ms (thời gian làm), exam: { chs, n, minutes, left }, key } */
  function progKey(d, ch) { return "tien-do:" + d.ma_mon + ":" + ch.id; }
  function examKey(d) { return "thi-thu:" + d.ma_mon; }
  /* Bài dở trừ phần thời gian. Chỉ thời gian chạy thì không tính là sửa, để máy để yên không đè bài vừa làm ở máy khác. */
  function dauBai(o) { return JSON.stringify(o && [o.ids, o.orders, o.picks, o.texts, o.cur, o.de, o.phan, o.i, o.g]); }
  /* truoc = dauBai lần lưu trước; trả về dauBai lần này */
  function luuBai(k, o, truoc) {
    var d = dauBai(o);
    if (d !== truoc) store(k, o); else if (dauBai(load(k)) === d) store(k, o, true);
    return d;
  }
  function save() {
    var s = quiz.s; if (!s || s.finished || s.onTap) return;   /* lượt Ôn hôm nay không lưu dở: mở lại là lấy các câu còn đến hạn */
    s.dau = luuBai(s.key, goiBai(s), s.dau);
  }
  function goiBai(s) {
    var o = { ids: s.items.map(function (it) { return it.q.id; }), orders: s.items.map(function (it) { return it.order; }),
      picks: s.items.map(function (it) { return it.pick; }), texts: s.items.map(function (it) { return it.text || null; }), cur: s.cur, retry: s.retry, streak: s.streak, ms: s.ms || 0 };
    if (s.kind === "thi") { o.kind = "thi"; o.mode = s.mode; o.title = s.title; o.exam = s.exam; }
    return o;
  }
  /* Thứ tự đáp án đã lưu còn hợp với câu hiện tại không (câu bị sửa số đáp án hoặc thu_tu thì bỏ câu đó khỏi bài dở). */
  function orderOk(q, o) { return !!o && o.length === (isFill(q) ? 2 : q.dap_an.length) && (!q.thu_tu || o.join() === q.thu_tu.join()); }
  function validProgress(d, ch) {
    var p = load(progKey(d, ch));
    if (!p || !Array.isArray(p.ids) || !p.ids.length) return null;
    var byId = {}; ch.cau.forEach(function (q) { byId[q.id] = q; });
    var keep = p.ids.map(function (id, i) { return byId[id] && orderOk(byId[id], p.orders[i]) ? i : -1; }).filter(function (i) { return i >= 0; });
    if (!keep.length) return null;
    if (keep.length !== p.ids.length) {
      p.ids = keep.map(function (i) { return p.ids[i]; });
      p.orders = keep.map(function (i) { return p.orders[i]; });
      p.picks = keep.map(function (i) { return p.picks[i]; });
      if (p.texts) p.texts = keep.map(function (i) { return p.texts[i]; });
      p.cur = Math.min(p.cur, p.ids.length - 1);
    }
    if (p.picks.every(function (x) { return x !== null; })) {
      /* Bài làm hết câu ở bản web cũ nhưng chưa được ghi điểm */
      if (!p.retry) store("diem:" + d.ma_mon + ":" + ch.id, { dung: p.picks.filter(function (x, i) { return p.orders[i][x] === 0; }).length, tong: p.ids.length });
      store(progKey(d, ch), null);
      return null;
    }
    return p;
  }
  function questionIndex(d) {
    var byId = {};
    d.chuong.forEach(function (ch) { ch.cau.forEach(function (q) { byId[q.id] = { q: q, chId: ch.id }; }); });
    return byId;
  }
  function examProgress(d) {
    var p = load(examKey(d));
    if (!p || p.kind !== "thi" || !Array.isArray(p.ids)) return null;
    var byId = questionIndex(d), keep = p.ids.map(function (id, i) { return byId[id] && orderOk(byId[id].q, p.orders[i]) ? i : -1; }).filter(function (i) { return i >= 0; });
    if (!keep.length) return null;
    p.ids = keep.map(function (i) { return p.ids[i]; }); p.orders = keep.map(function (i) { return p.orders[i]; }); p.picks = keep.map(function (i) { return p.picks[i]; });
    if (p.texts) p.texts = keep.map(function (i) { return p.texts[i]; });
    p.cur = Math.min(p.cur, p.ids.length - 1);
    if (p.mode !== "that" && p.picks.every(function (x) { return x !== null; })) return null;
    return p;
  }
  function sessionFrom(d, p, kind, ch) {
    var byId = questionIndex(d);
    var s = { d: d, kind: kind, ch: ch, title: kind === "thi" ? p.title : ch.ten + (p.retry ? " (làm lại câu sai)" : ""), mode: p.mode || "luyen", retry: !!p.retry,
      cur: p.cur, streak: p.streak || 0, ms: p.ms || 0, exam: p.exam, key: kind === "thi" ? examKey(d) : progKey(d, ch),
      items: p.ids.map(function (id, i) { return { q: byId[id].q, chId: byId[id].chId, order: p.orders[i], pick: p.picks[i], text: p.texts ? p.texts[i] : null }; }) };
    s.dau = dauBai(goiBai(s));
    return s;
  }

  function resumeView(d, ch, p) {
    quiz = { view: "chuong", mon: d.ma_mon, khu: khuOfCode(d.ma_mon), ch: ch.id };
    var done = p.picks.filter(function (x) { return x !== null; }).length;
    var h = '<div class="crumbs"><button class="link-btn" id="ve-chuong">' + LUI + esc(d.mon) + "</button><span>/</span><span>" + esc(chapShort(ch)) + "</span></div>"
      + '<section class="dau" style="--c:' + monMau(findSubject(d.ma_mon)) + '">' + hinhMon(findSubject(d.ma_mon)) + "<h1>" + esc(chapShort(ch)) + "</h1>"
      + "<p>" + (p.retry ? "Đang làm lại câu sai, tới câu " : "Đang ở câu ") + (p.cur + 1) + "/" + p.ids.length + nhanLan(soLan(d.ma_mon)[ch.ten]) + "</p>"
      + '<span class="meter prog"><i style="width:' + (done * 100 / p.ids.length) + '%"></i></span>'
      + '<div class="dau-nut"><button class="btn primary" id="lam-tiep">' + PLAY + "Làm tiếp</button>"
      + '<button class="btn" id="lam-lai">Làm lại từ đầu</button></div></section>';
    render(h, "resume");
    document.getElementById("ve-chuong").onclick = function () { chapters(d.ma_mon); };
    document.getElementById("lam-tiep").onclick = function () { lamTiep(d, ch); };
    document.getElementById("lam-lai").onclick = function () { store(progKey(d, ch), null); start(d, ch); };
  }

  /* Vào thẳng câu đang làm dở, chưa làm thì bắt đầu lượt mới */
  function lamTiep(d, ch) {
    var p = validProgress(d, ch); tRemember(d, ch);
    if (!p) return start(d, ch);
    quiz = { view: "quiz", mon: d.ma_mon, khu: khuOfCode(d.ma_mon), s: sessionFrom(d, p, "chuong", ch) };
    renderQuiz(0);
  }
  function openChapter(d, ch) { tRemember(d, ch); var prog = validProgress(d, ch); if (prog) resumeView(d, ch, prog); else start(d, ch); }
  /* Thứ tự đáp án hiện ra: "thu_tu" cố định (TOEIC Part 1-2, lựa chọn được đọc trong audio) hoặc đảo ngẫu nhiên. */
  function orderOf(q) { return isFill(q) ? [0, 1] : q.thu_tu ? q.thu_tu.slice() : shuffle(q.dap_an.map(function (a, i) { return i; })); }
  /* ================= TOEIC =================
     Trang TOEIC có 4 kỹ năng (Nghe, Đọc, Nói, Viết) và 2 phần nền tảng. Mỗi trang chỉ hiện một việc:
     toeicHome (chọn kỹ năng) -> toeicSubject (bài của một phần) -> lessonView (một mục lý thuyết, từ vựng hoặc bài luyện) -> practiceView (nói, viết). */
  var TOEIC = {
    "toeic-nghe": { de: "100 câu trong 45 phút", diem: "5 đến 495 điểm", mau: 0 },
    "toeic-doc": { de: "100 câu trong 75 phút", diem: "5 đến 495 điểm", mau: 1 },
    "toeic-noi": { de: "11 câu trong khoảng 20 phút", diem: "0 đến 200 điểm", mau: 2 },
    "toeic-viet": { de: "8 câu trong khoảng 60 phút", diem: "0 đến 200 điểm", mau: 3 },
    "toeic-ngu-phap": { de: "Học trước để làm Part 5, 6 và viết đúng câu", mau: 4 },
    "toeic-tu-vung": { de: "Học theo chủ đề, dùng cho cả 4 kỹ năng", mau: 5 }
  };
  function tName(m) { return (m.ten || m.mon).replace(/^TOEIC - /, ""); }
  function tColor(ma) { return MAU[(TOEIC[ma] || { mau: 0 }).mau]; }
  function tRemember(d, ch) { if (khuOfCode(d.ma_mon) === "toeic") store("toeic:gan-day", { ma: d.ma_mon, ch: ch.id }); }
  function tPart(nhom) { var m = /^(.+?)\s+-\s+(.+)$/.exec(nhom || "Khác"); return m ? { ma: m[1], ten: m[2] } : { ma: "", ten: nhom || "Khác" }; }
  function tParts(d) {
    var ps = [];
    d.chuong.forEach(function (ch) {
      var p = ps.filter(function (x) { return x.name === (ch.nhom || "Khác"); })[0];
      if (!p) { p = { name: ch.nhom || "Khác", items: [] }; ps.push(p); }
      p.items.push(ch);
    });
    return ps;
  }
  /* Bài luyện nói, viết đã làm: "luyen:<ma>" = { <id>: { diem: [mỗi lượt], bai: [chữ đã viết], xong } } */
  function pracAll(ma) { return load("luyen:" + ma) || {}; }
  function pracSave(ma, id, o) { var a = pracAll(ma), k; a[id] = a[id] || {}; for (k in o) a[id][k] = o[k]; store("luyen:" + ma, a); }
  /* Kết quả một chương: lượt làm trọn gần nhất. Chưa làm trọn mà câu nào cũng đã trả lời (qua Hôm nay, Thi thử) thì lấy lần trả lời gần nhất của từng câu.
     Chương thêm câu sau khi làm trọn: moi = số câu mới chưa làm. */
  function diemChuong(d, ch) {
    var n = ch.cau.length, l = load("diem:" + d.ma_mon + ":" + ch.id), a = load("on-nho:" + d.ma_mon) || {}, lam = ch.cau.filter(function (q) { return a[q.id]; });
    var dung = lam.filter(function (q) { return a[q.id][0]; }).length;
    if (!n || l && l.tong >= n) return l;
    if (lam.length === n) return { dung: dung, tong: n };
    return l && { dung: Math.max(l.dung, dung), tong: n, moi: n - Math.max(l.tong, lam.length) };
  }
  /* Tiến độ một bài: "xong" | "do" | "" */
  function tState(d, ch) {
    var bt = ch.bai_tap || [], a = bt.length ? pracAll(d.ma_mon) : {}, n = bt.filter(function (b) { return a[b.id] && a[b.id].xong; }).length;
    var prog = ch.cau.length ? validProgress(d, ch) : null, last = diemChuong(d, ch);
    var all = (!ch.cau.length || last && !last.moi) && n === bt.length;
    return { state: all ? "xong" : (last || prog || n) ? "do" : "", last: last, prog: prog, bt: bt.length, btDone: n };
  }
  function tTrail(d) {
    return '<span class="tw-trail" aria-hidden="true">' + d.chuong.map(function (ch) { return '<i class="' + tState(d, ch).state + '"></i>'; }).join("") + "</span>";
  }

  function toeicHome() {
    quiz = { view: "mon", khu: "toeic" };
    var list = registry.mon.filter(function (m) { return khuOf(m) === "toeic" && !m.de; });
    var base = ["toeic-ngu-phap", "toeic-tu-vung"], skills = Object.keys(TOEIC).filter(function (k) { return base.indexOf(k) < 0; });
    function card(ma) {
      var m = list.filter(function (x) { return x.ma_mon === ma; })[0]; if (!m) return "";
      return oMon(m, { attr: 'data-mon="' + esc(ma) + '"', ten: tName(m), tat: !m.file_cau_hoi, sub: m.file_cau_hoi ? "" : "Sắp có" });
    }
    render('<h1>Ôn TOEIC 4 kỹ năng</h1><div id="tw-tiep"></div>'
      + '<div class="pos" data-n="4">' + skills.map(card).join("") + "</div>" + deCards()
      + '<section class="stack"><h2>Nền tảng</h2><div class="pos nho">' + base.map(card).join("") + "</div></section>", "toeic");
    main.querySelectorAll("[data-mon]").forEach(function (b) { b.addEventListener("click", function () { chapters(b.getAttribute("data-mon")); top(); }); });
    main.querySelectorAll("[data-de]").forEach(function (b) { b.onclick = function () { deView(+b.getAttribute("data-de")); top(); }; });
    wireOn(main);
    var recent = load("toeic:gan-day");
    list.filter(function (m) { return m.file_cau_hoi; }).forEach(function (m) {
      getSubject(m).then(function (d) {
        var el = main.querySelector('[data-mon="' + m.ma_mon + '"] .po-sub'); if (!el) return;
        el.innerHTML = tienDo(d);
        var ch = recent && recent.ma === m.ma_mon && findChapter(d, recent.ch), box = document.getElementById("tw-tiep");
        if (!ch || !box) return;
        box.innerHTML = '<button class="tw-resume" style="--c:' + tColor(m.ma_mon) + '"><i>' + PLAY + '</i><span><small>Học tiếp</small>' + esc(chapShort(ch)) + "</span></button>";
        box.firstChild.onclick = function () { lessonView(d, ch); top(); };
      }).catch(function (e) {
        var el = main.querySelector('[data-mon="' + m.ma_mon + '"] .po-sub'); if (el) el.textContent = "Lỗi tải dữ liệu: " + (e.message || e);
      });
    });
  }

  /* ================= ĐỀ THI THỬ TOEIC =================
     Môn có trường "de" (số đề) và "phan" ("nghe" | "doc") trong danh-sach-mon.json là nửa đề 100 câu, không hiện thành môn riêng.
     Đang làm: "toeic:de-lam". Lần thi gần nhất của mỗi nửa: "toeic:de-kq" = { "1-nghe": { t, giay, picks, orders, dung, yeu: [[on, sai, tong]] } }. */
  var PHAN = { nghe: { ten: "Nghe", phut: 45, tu: 0, part: "1, 2, 3, 4" }, doc: { ten: "Đọc", phut: 75, tu: 100, part: "5, 6, 7" } };
  var PART = { 1: "Mô tả tranh", 2: "Hỏi đáp", 3: "Hội thoại ngắn", 4: "Bài nói ngắn", 5: "Hoàn thành câu", 6: "Hoàn thành đoạn văn", 7: "Đọc hiểu" };
  /* Số câu đúng trên 100 -> khoảng điểm. ETS không công bố bảng quy đổi, đây là bảng ước lượng (lumetest.com, 2026). */
  var DIEM = [[95, 465, 495], [90, 430, 465], [85, 400, 430], [80, 370, 400], [75, 340, 370], [70, 310, 345], [60, 255, 310], [50, 205, 255], [40, 155, 205], [30, 110, 155], [20, 65, 110], [0, 5, 65]];
  function deDiem(n) { return DIEM.filter(function (r) { return n >= r[0]; })[0].slice(1); }
  function deMon(n, p) { return registry.mon.filter(function (m) { return m.de === n && m.phan === p && m.file_cau_hoi; })[0]; }
  function deSo() { return [1, 2, 3, 4, 5].filter(function (n) { return deMon(n, "nghe") || deMon(n, "doc"); }); }
  function deCau(d) { return d.chuong[0].cau; }
  function deLam() { var p = load("toeic:de-lam"); return p && p.phan && deMon(p.de, p.phan[p.i]) ? p : null; }
  /* Các câu chung audio hoặc đoạn văn hiện cùng lúc; Part 5 hiện 5 câu một lần. Trả về mảng các mảng số thứ tự câu. */
  function deNhom(cau) {
    var out = [], last = null;
    cau.forEach(function (q, i) {
      var k = q.nghe ? q.nghe.file : q.doan ? JSON.stringify(q.doan) : "p" + q.part + "-" + Math.floor(i / 5);
      if (k === last) out[out.length - 1].push(i); else out.push([i]);
      last = k;
    });
    return out;
  }
  function deTen(n, phan) { return "Đề " + n + (phan.length === 1 ? ", phần " + PHAN[phan[0]].ten : ""); }
  /* Bài cần ôn của các nửa đề đã thi, nhiều câu sai nhất lên trước. */
  function deYeu(keys) {
    var kq = load("toeic:de-kq") || {}, by = {};
    keys.forEach(function (k) { (kq[k] ? kq[k].yeu : []).forEach(function (y) { var b = by[y[0]] || (by[y[0]] = [y[0], 0, 0]); b[1] += y[1]; b[2] += y[2]; }); });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b[1] - a[1] || b[1] / b[2] - a[1] / a[2]; });
  }
  function onHTML(list) {
    return '<div class="panel list">' + list.map(function (y) {
      return '<button class="item" data-on="' + esc(y[0]) + '"><span class="item-body"><span class="item-name" data-on-ten>Đang tải...</span><span class="item-meta">Sai ' + y[1] + "/" + y[2] + ' câu trong đề thi</span></span><span class="item-go">Ôn bài này</span></button>';
    }).join("") + "</div>";
  }
  function wireOn(root) {
    root.querySelectorAll("[data-on]").forEach(function (b) {
      var a = b.getAttribute("data-on").split(":"), m = findSubject(a[0]); if (!m) { b.remove(); return; }
      getSubject(m).then(function (d) {
        var ch = findChapter(d, a[1]); if (!ch) { b.remove(); return; }
        b.querySelector("[data-on-ten]").textContent = tName(m) + ", " + ch.ten.replace(" - ", ": ");
        b.onclick = function () { lessonView(d, ch); top(); };
      }).catch(function () { b.remove(); });
    });
  }
  function deDiemText(ks) {
    var kq = load("toeic:de-kq") || {}, r = ks.map(function (k) { return kq[k] && deDiem(kq[k].dung); });
    if (r.some(function (x) { return !x; })) return "";
    return r.reduce(function (s, x) { return s + x[0]; }, 0) + " đến " + r.reduce(function (s, x) { return s + x[1]; }, 0);
  }
  function deCards() {
    var lam = deLam(), so = deSo(); if (!so.length) return "";
    var yeu = deYeu([].concat.apply([], so.map(function (n) { return [n + "-nghe", n + "-doc"]; }))).slice(0, 3);
    return '<section class="stack"><h2>Thi thử</h2><div class="pos nho">' + so.map(function (n) {
      var diem = deDiemText([n + "-nghe", n + "-doc"].filter(function (k) { return deMon(n, k.split("-")[1]); }));
      return oMon(null, { attr: 'data-de="' + n + '"', ten: "Đề " + n, mau: "var(--save)", hinh: '<span class="mh po-so" aria-hidden="true">' + n + "</span>",
        sub: lam && lam.de === n ? '<span class="resume">Đang làm dở</span>' : diem ? "Ước tính " + diem + " điểm" : "Chưa thi" });
    }).join("") + "</div></section>" + (yeu.length ? '<section class="stack"><h2>Nên ôn tiếp</h2>' + onHTML(yeu) + "</section>" : "");
  }

  function deView(n) {
    quiz = { view: "de", khu: "toeic", de: n };
    var lam = deLam(), kq = load("toeic:de-kq") || {}, co = ["nghe", "doc"].filter(function (p) { return deMon(n, p); });
    function row(act, ten, meta, go) { return '<div class="item-row tw-row"><button class="item" data-act="' + act + '"><span class="item-body"><span class="item-name">' + ten + '</span><span class="item-meta">' + meta + '</span></span><span class="item-go">' + go + "</span></button></div>"; }
    var h = '<div class="crumbs"><button class="link-btn" id="ve-mon">' + LUI + 'Ôn TOEIC</button><span>/</span><span>Đề ' + n + '</span></div><div class="stack"><h1>Đề thi thử ' + n + '</h1><p class="muted">Nên ngồi một chỗ yên tĩnh, đeo tai nghe và làm liền một mạch.</p></div>';
    if (lam && lam.de === n) h += '<section class="panel resume-box"><h2>Đang làm dở ' + deTen(n, lam.phan) + "</h2><p>Đang ở phần " + PHAN[lam.phan[lam.i]].ten + (lam.phan[lam.i] === "doc" ? ", còn " + clock(lam.left) : "") + '. Đồng hồ đang dừng.</p><div class="row-actions"><button class="btn primary" id="de-tiep">Làm tiếp</button><button class="btn" id="de-bo">Bỏ bài này</button></div></section>';
    h += '<section class="stack"><h2>Nghe và Đọc</h2><div class="panel list">'
      + (co.length === 2 ? row("nghe,doc", "Thi cả Nghe và Đọc", "200 câu, 2 giờ" + (deDiemText([n + "-nghe", n + "-doc"]) ? ". Ước tính " + deDiemText([n + "-nghe", n + "-doc"]) + " điểm" : ""), "Thi") : "")
      + co.map(function (p) { var k = kq[n + "-" + p]; return row(p, "Chỉ phần " + PHAN[p].ten, "Part " + PHAN[p].part + ". 100 câu, " + PHAN[p].phut + " phút" + (k ? ". Lần trước đúng " + k.dung + "/100" : ""), "Thi"); }).join("")
      + '</div></section><section class="stack" id="de-sw"></section>'
      + (co.some(function (p) { return kq[n + "-" + p]; }) ? '<div class="row-actions"><button class="btn" id="de-kq">Xem kết quả lần trước</button></div>' : "");
    render(h, "toeic:de:" + n);
    document.getElementById("ve-mon").onclick = function () { toeicHome(); top(); };
    main.querySelectorAll("[data-act]").forEach(function (b) {
      b.onclick = function () {
        var phan = b.getAttribute("data-act").split(",");
        function go() { deRun({ de: n, phan: phan, i: 0, g: 0, picks: {}, orders: {}, giay: {}, left: PHAN.doc.phut * 60 }); }
        if (deLam()) modal({ title: "Bỏ đề đang làm dở?", body: "<p>Bắt đầu bài mới sẽ bỏ đề đang làm dở.</p>", okText: "Bắt đầu bài mới", onOk: go }); else go();
      };
    });
    var b = document.getElementById("de-tiep"); if (b) b.onclick = function () { deRun(deLam()); };
    b = document.getElementById("de-bo"); if (b) b.onclick = function () { modal({ title: "Bỏ đề này?", body: "<p>Phần đã làm sẽ bị xóa.</p>", okText: "Bỏ đề", danger: true, onOk: function () { store("toeic:de-lam", null); deView(n); } }); };
    b = document.getElementById("de-kq"); if (b) b.onclick = function () { deKetQua(n, co.filter(function (p) { return kq[n + "-" + p]; })); };
    /* Đề Nói, Viết là bài "Ôn đề thi" thứ n của môn Nói, Viết. */
    Promise.all(["toeic-noi", "toeic-viet"].map(function (ma) { var m = findSubject(ma); return m && m.file_cau_hoi ? getSubject(m) : null; })).then(function (ds) {
      var box = document.getElementById("de-sw"); if (!box) return;
      var rows = ds.map(function (d) { return d && { d: d, ch: d.chuong.filter(function (c) { return c.nhom === "Ôn đề thi"; })[n - 1] }; }).filter(function (x) { return x && x.ch; });
      if (!rows.length) return;
      box.innerHTML = "<h2>Nói và Viết</h2>" + '<div class="panel list">' + rows.map(function (x, i) {
        var s = tState(x.d, x.ch); return row("sw" + i, "Phần " + tName(x.d), TOEIC[x.d.ma_mon].de + (s.btDone ? ". Đã làm " + s.btDone + "/" + s.bt + " bài" : ""), "Thi");
      }).join("") + "</div>";
      rows.forEach(function (x, i) { box.querySelector('[data-act="sw' + i + '"]').onclick = function () { lessonView(x.d, x.ch, "bt"); top(); }; });
    }).catch(function () {});
  }

  function deRun(P) {
    quiz = { view: "de", khu: "toeic", de: P.de };
    P.xong = false;
    var phan = P.phan[P.i], nghe = phan === "nghe", m = deMon(P.de, phan);
    render('<p class="loading">Đang tải đề...</p>', "loading");
    taiRoi(getSubject(m), function (d) {
      var cau = deCau(d), nhom = deNhom(cau), picks = P.picks[phan] || (P.picks[phan] = {}), orders = P.orders[phan] || (P.orders[phan] = cau.map(orderOf));
      var tu = PHAN[phan].tu, dead = false, last = Date.now(), cho = null, au = nghe ? new Audio() : null;
      var dau = dauBai(load("toeic:de-lam"));
      function luu() { dau = luuBai("toeic:de-lam", P, dau); }
      function daChon() { return Object.keys(picks).length; }
      render('<div class="quiz-top"><button class="link-btn" id="de-thoat">Tạm dừng</button><button class="link-btn" id="de-nop">' + (nghe && P.i < P.phan.length - 1 ? "Sang phần Đọc" : "Nộp bài") + "</button></div>"
        + '<div class="quiz-head"><div class="stack"><h2>' + deTen(P.de, [phan]) + '</h2><div class="counter" id="de-dem"></div></div>' + (nghe ? "" : '<span class="timer" id="de-gio" role="timer"><b>' + clock(P.left) + "</b></span>") + "</div>"
        + (nghe ? '<div class="panel dt-au"><button class="btn" id="de-phat" hidden>Phát</button><span id="de-tt" aria-live="polite"></span><span class="meter prog"><i id="de-bar" style="width:0;animation:none"></i></span></div>' : '<details class="dt-luoi"><summary>Danh sách câu</summary><div id="de-o"></div></details>')
        + '<div id="de-nhom"></div><div class="nav">' + (nghe ? "<span></span>" : '<button class="btn" id="de-truoc">Trước</button>') + '<button class="btn primary" id="de-sau">Tiếp</button></div>', "toeic:de-lam");
      stopPractice = function () { dead = true; clearInterval(tick); clearInterval(cho); if (au) { au.onended = au.ontimeupdate = au.onerror = null; au.pause(); } if (!P.xong) luu(); };
      /* Đồng hồ chỉ chạy khi đang mở trang này; phần Nghe đi theo audio nên không đếm ngược. */
      var tick = setInterval(function () {
        var now = Date.now(), dt = document.visibilityState === "hidden" ? 0 : Math.min(now - last, 5000) / 1000; last = now;
        P.giay[phan] = (P.giay[phan] || 0) + dt;
        if (nghe) return;
        P.left = Math.max(0, P.left - dt);
        var el = document.getElementById("de-gio"); el.querySelector("b").textContent = clock(P.left); el.classList.toggle("low", P.left <= 300);
        if (Math.floor(now / 5000) !== Math.floor((now - 1000) / 5000)) luu();
        if (!P.left) xong();
      }, 1000);
      function dem() {
        document.getElementById("de-dem").textContent = "Part " + cau[nhom[P.g][0]].part + ": " + PART[cau[nhom[P.g][0]].part] + ". Đã chọn " + daChon() + "/" + cau.length + " câu";
        var o = document.getElementById("de-o"); if (!o) return;
        o.innerHTML = nhom.map(function (g, gi) { return g.map(function (i) { return '<button class="chip' + (gi === P.g ? " on" : "") + (picks[i] != null ? " xong" : "") + '" data-g="' + gi + '" aria-label="Câu ' + (tu + i + 1) + (picks[i] != null ? ", đã chọn" : "") + '">' + (tu + i + 1) + "</button>"; }).join(""); }).join("");
        o.querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { P.g = +b.getAttribute("data-g"); ve(); top(); }; });
      }
      function ve() {
        var g = nhom[P.g], q0 = cau[g[0]], fig = g.map(function (i) { return cau[i]; }).filter(function (q) { return q.hinh; })[0];
        var de = doanHTML(q0) + (fig ? qfig(fig) : "");
        document.getElementById("de-nhom").innerHTML = '<div class="' + (de ? "tw-prac" : "") + '">' + (de ? '<div class="tw-de">' + de + "</div>" : "") + '<div class="dt-cau">' + g.map(function (i) {
          var q = cau[i];
          return '<section class="panel dt-q' + (q.an_lua_chon ? " gon" : "") + '" data-i="' + i + '"><p class="dt-hoi" lang="en"><b>' + (tu + i + 1) + ".</b> " + bold(q.hoi.replace(/^\d+\.\s*/, "")) + '</p><div class="opts" lang="en">' + orders[i].map(function (x, pos) {
            return '<button class="opt' + (picks[i] === pos ? " chosen" : "") + '" data-p="' + pos + '" aria-pressed="' + (picks[i] === pos) + '"><span class="key">' + KEYS[pos] + "</span>" + (q.an_lua_chon ? "" : '<span class="txt">' + rich(q.dap_an[x]) + "</span>") + "</button>";
          }).join("") + "</div></section>";
        }).join("") + "</div></div>";
        main.querySelectorAll(".dt-q .opt").forEach(function (b) {
          b.onclick = function () {
            var s = b.closest(".dt-q"); picks[s.getAttribute("data-i")] = +b.getAttribute("data-p"); luu(); dem();
            s.querySelectorAll(".opt").forEach(function (o) { var on = o === b; o.classList.toggle("chosen", on); o.setAttribute("aria-pressed", on); });
          };
        });
        var cuoi = P.g === nhom.length - 1, t = document.getElementById("de-truoc"); if (t) t.disabled = !P.g;
        document.getElementById("de-sau").textContent = !cuoi ? "Tiếp" : nghe && P.i < P.phan.length - 1 ? "Sang phần Đọc" : "Nộp bài";
        dem(); luu(); if (nghe) phat(q0.nghe.file, g.length);
      }
      /* Nghe: tự phát một lần, hết audio thì chờ 5 giây (hoặc 8 giây mỗi câu của nhóm Part 3, 4) rồi sang câu sau, không quay lại. */
      function phat(file, n) {
        var tt = document.getElementById("de-tt"), bar = document.getElementById("de-bar"), nut = document.getElementById("de-phat");
        clearInterval(cho); nut.hidden = true; bar.style.width = 0; au.onended = null; au.pause();
        function cho1(sec, chu, roi) {
          var end = Date.now() + sec * 1000; clearInterval(cho);
          cho = setInterval(function () {
            var l = Math.max(0, Math.ceil((end - Date.now()) / 1000)); tt.textContent = chu + l + " giây";
            if (!l) { clearInterval(cho); roi(); }
          }, 250);
        }
        au.ontimeupdate = function () { if (au.duration) bar.style.width = au.currentTime * 100 / au.duration + "%"; };
        function loi() { tt.textContent = "Chưa phát được audio."; nut.hidden = false; nut.onclick = bat; }
        function bat() {
          nut.hidden = true; tt.textContent = "Đang phát, chỉ nghe một lần";
          au.onended = function () { bar.style.width = "100%"; cho1(n === 1 ? 5 : 8 * n, "Câu tiếp theo sau ", function () { if (P.g < nhom.length - 1) { P.g++; ve(); } else xong(); }); };
          au.onerror = loi; au.src = file;
          var p = au.play(); if (p && p.catch) p.catch(function (e) { if (!dead && e.name !== "AbortError") loi(); });
        }
        /* Part 3, 4: cho đọc trước câu hỏi 5 giây rồi mới phát. */
        if (n > 1) cho1(5, "Đọc trước câu hỏi, audio phát sau ", bat); else bat();
      }
      function hoiNop() {
        var con = cau.length - daChon(), sang = nghe && P.i < P.phan.length - 1;
        modal({ title: sang ? "Sang phần Đọc?" : "Nộp bài?", body: con ? "<p>Còn <b>" + con + "</b> câu chưa chọn. Câu bỏ trống tính là sai." + (sang ? " Bạn không quay lại phần Nghe được." : "") + "</p>" : "<p>Bạn đã chọn đủ " + cau.length + " câu.</p>", okText: sang ? "Sang phần Đọc" : "Nộp bài", cancelText: "Làm tiếp", onOk: function () { if (!dead) xong(); } });
      }
      function xong() {
        if (P.i < P.phan.length - 1) { P.i++; P.g = 0; luu(); deNghi(P); return; }
        luu(); P.xong = true; deCham(P);
      }
      document.getElementById("de-thoat").onclick = function () { deView(P.de); top(); };
      document.getElementById("de-nop").onclick = hoiNop;
      document.getElementById("de-sau").onclick = function () { if (P.g === nhom.length - 1) return hoiNop(); P.g++; ve(); top(); };
      var t = document.getElementById("de-truoc"); if (t) t.onclick = function () { P.g--; ve(); top(); };
      ve(); top();
    });
  }
  function deNghi(P) {
    render('<div class="panel tw-stage"><h2>Xong phần Nghe</h2><p>Phần Đọc có 100 câu trong ' + PHAN.doc.phut + ' phút. Bạn được quay lại câu trước trong phần này.</p><button class="btn primary" id="de-doc">Bắt đầu phần Đọc</button></div>', "toeic:de-nghi");
    document.getElementById("de-doc").onclick = function () { deRun(P); }; top();
  }

  /* Chấm: lưu kết quả từng nửa đề, ghi lịch sử và Sổ ôn tập (câu bỏ trống không đưa vào sổ). Có kết quả rồi mới xóa bài đang làm. */
  function deCham(P) {
    render('<p class="loading">Đang chấm bài...</p>', "loading");
    taiRoi(Promise.all(P.phan.map(function (p) { return getSubject(deMon(P.de, p)); })), function (ds) {
      var kq = load("toeic:de-kq") || {}, dung = 0;
      ds.forEach(function (d, j) {
        var p = P.phan[j], picks = P.picks[p] || {}, by = {}, n = 0;
        deCau(d).forEach(function (q, i) {
          var chon = picks[i], ok = chon != null && P.orders[p][i][chon] === 0, b = by[q.on] || (by[q.on] = [q.on, 0, 0]);
          b[2]++; if (ok) n++; else b[1]++;
          if (chon != null) recordAnswer(d.ma_mon, q.id, ok);
        });
        dung += n;
        kq[P.de + "-" + p] = { t: Date.now(), giay: P.giay[p] || 0, picks: picks, orders: P.orders[p], dung: n, yeu: Object.keys(by).map(function (k) { return by[k]; }).filter(function (b) { return b[1]; }) };
      });
      store("toeic:de-kq", kq); store("toeic:de-lam", null);
      logHistory({ d: { ma_mon: ds[0].ma_mon, mon: "TOEIC - Thi thử" }, title: deTen(P.de, P.phan), kind: "thi", mode: "that", ms: P.phan.reduce(function (s, p) { return s + (P.giay[p] || 0); }, 0) * 1000 }, dung, ds.length * 100);
      deKetQua(P.de, P.phan);
    }, function (e) {
      render(errorBox(e) + '<p>Bài làm vẫn được lưu. Có mạng lại thì bấm chấm lại.</p><div class="row-actions"><button class="btn primary" id="cham-lai">Chấm lại</button></div>', "err");
      document.getElementById("cham-lai").onclick = function () { deCham(P); };
    });
  }
  function deKetQua(n, phan) {
    quiz = { view: "de", khu: "toeic", de: n };
    var kq = load("toeic:de-kq") || {}, ks = phan.map(function (p) { return n + "-" + p; });
    taiRoi(Promise.all(phan.map(function (p) { return getSubject(deMon(n, p)); })), function (ds) {
      var parts = [];
      ds.forEach(function (d, j) {
        var k = kq[ks[j]];
        deCau(d).forEach(function (q, i) {
          var P = parts[parts.length - 1]; if (!P || P.part !== q.part) { P = { part: q.part, d: d, sai: [], dung: 0, tong: 0 }; parts.push(P); }
          var chon = k.picks[i], ok = chon != null && k.orders[i] && k.orders[i][chon] === 0;
          P.tong++; if (ok) P.dung++; else P.sai.push({ q: q, so: PHAN[phan[j]].tu + i + 1, chon: chon != null && k.orders[i] ? k.orders[i][chon] : null });
        });
      });
      var yeu = deYeu(ks).slice(0, 5);
      render('<div class="crumbs"><button class="link-btn" id="ve-de">' + LUI + 'Đề ' + n + '</button><span>/</span><span>Kết quả</span></div>'
        + '<section class="panel score"><h2>' + deTen(n, phan) + '</h2><div class="dt-diem"><b>' + deDiemText(ks) + '</b><span>điểm ước tính, trên ' + 495 * phan.length + '</span></div>'
        + '<p>' + phan.map(function (p, j) { return PHAN[p].ten + ": đúng " + kq[ks[j]].dung + "/100, khoảng " + deDiem(kq[ks[j]].dung).join(" đến ") + " điểm, làm trong " + duration(kq[ks[j]].giay); }).join("<br>") + "</p>"
        + '<p class="small muted">ETS không công bố bảng quy đổi điểm, nên con số này chỉ để tham khảo.</p>'
        + '<ul class="by-chap">' + parts.map(function (x) { return '<li><span class="badge sm">P' + x.part + '</span><span class="by-name">' + PART[x.part] + '</span><span class="by-score">' + x.dung + "/" + x.tong + '</span><span class="meter"><i style="width:' + x.dung * 100 / x.tong + '%"></i></span></li>'; }).join("") + "</ul></section>"
        + (yeu.length ? '<section class="stack"><h2>Nên ôn trước</h2>' + onHTML(yeu) + "</section>" : "")
        + (parts.some(function (x) { return x.sai.length; }) ? '<section class="stack"><h2>Xem lại câu sai</h2>' + parts.map(function (x, i) { return x.sai.length ? '<details class="panel dt-xem" data-x="' + i + '"><summary>Part ' + x.part + ", " + x.sai.length + ' câu</summary><div class="review"></div></details>' : ""; }).join("") + "</section>" : ""), "toeic:de-kq:" + n);
      document.getElementById("ve-de").onclick = function () { deView(n); top(); };
      wireOn(main); top();
      main.querySelectorAll(".dt-xem").forEach(function (el) {
        el.addEventListener("toggle", function () {
          var box = el.querySelector(".review"), x = parts[+el.getAttribute("data-x")]; if (!el.open || box.innerHTML) return;
          box.innerHTML = x.sai.map(function (s) {
            var q = s.q;
            return '<div class="panel review-item"><div class="review-top"><div class="review-q"><b>' + s.so + ".</b> " + bold(q.hoi.replace(/^\d+\.\s*/, "")) + "</div>" + heartBtn(x.d.ma_mon, q.id) + "</div>" + qbody(q, true, "")
              + '<div class="small ans-bad">' + (s.chon === null ? "Bỏ trống" : "Bạn chọn: " + fixedKey(q, s.chon) + rich(q.dap_an[s.chon])) + '</div><div class="small ans-ok">Đáp án đúng: ' + fixedKey(q, 0) + rich(q.dap_an[0]) + '</div><div class="small">' + bold(q.giai_thich) + "</div>" + loiHTML(q) + "</div>";
          }).join("");
          wireHearts(box);
        });
      });
    });
  }

  /* Thanh mục bên trái (điện thoại: hàng ngang vuốt được). items: [{ html, on, done }] */
  function railHTML(label, items) {
    return '<nav class="tw-rail" aria-label="' + esc(label) + '">' + items.map(function (x, i) {
      return '<button class="tw-tab' + (x.on ? " on" : "") + '" data-r="' + i + '"' + (x.on ? ' aria-current="true"' : "") + ">" + x.html + "</button>";
    }).join("") + "</nav>";
  }
  function wireRail(fn) {
    main.querySelectorAll(".tw-tab[data-r]").forEach(function (b) { b.addEventListener("click", function () { fn(+b.getAttribute("data-r")); }); });
    var on = main.querySelector(".tw-tab.on"), r = main.querySelector(".tw-rail");
    if (on && r && r.scrollWidth > r.clientWidth) r.scrollLeft = on.offsetLeft - 16;
  }

  function toeicSubject(m, d) {
    var ma = d.ma_mon, parts = tParts(d), cur = Math.min(load("toeic:phan:" + ma) || 0, parts.length - 1), p = parts[cur], info = tPart(p.name);
    var ex = examProgress(d), nQ = d.chuong.reduce(function (s, c) { return s + c.cau.length; }, 0);
    var h = '<div class="crumbs"><button class="link-btn" id="ve-mon">' + LUI + 'Ôn TOEIC</button><span>/</span><span>' + esc(tName(d)) + "</span></div>"
      + '<div class="tw-head"><div class="stack"><h1>' + esc(tName(d)) + '</h1><p class="muted">' + esc(TOEIC[ma] ? TOEIC[ma].de + (TOEIC[ma].diem ? ", " + TOEIC[ma].diem : "") : "") + "</p></div>"
      + (nQ ? '<button class="btn" id="thi-thu">' + (ex ? "Làm tiếp bài thi thử" : /-(noi|viet)$/.test(ma) ? "Thi thử trắc nghiệm" : "Thi thử") + "</button>" : "") + "</div>"
      + '<div class="tw-grid" style="--c:' + tColor(ma) + '">' + railHTML("Các phần", parts.map(function (x, i) {
        var t = tPart(x.name), done = x.items.filter(function (ch) { return tState(d, ch).state === "xong"; }).length;
        return { on: i === cur, html: "<span>" + (/^Part/.test(t.ma) ? esc(t.ma) + ". " : "") + esc(t.ten) + "</span><small>" + (done ? done + "/" : "") + x.items.length + "</small>" };
      }))
      + '<section class="tw-main"><h2>' + esc(info.ten) + '</h2><div class="ocs">';
    var lan = soLan(ma);
    p.items.forEach(function (ch) {
      var s = tState(d, ch), n = ch.cau.length, meta, go;
      if (s.bt) { meta = s.btDone ? "Đã luyện " + s.btDone + "/" + s.bt : s.bt + " bài luyện"; go = ch.bai_tap[0].kieu === "viet" ? "Luyện viết" : "Luyện nói"; }
      else { meta = s.prog ? '<span class="resume">Câu ' + (s.prog.cur + 1) + "/" + s.prog.ids.length + "</span>" : s.last ? "Đúng " + s.last.dung + "/" + s.last.tong : n + " câu"; meta = "<span>" + meta + "</span>" + nhanLan(lan[ch.ten]); go = s.prog ? "Làm tiếp" : "Làm bài"; }
      h += oChuong({ so: chapLabel(ch, chapPos(d, ch)), ten: chapShort(ch), attr: 'data-bai="' + esc(ch.id) + '"', trang: s.state, sub: meta,
        pt: s.last ? s.last.dung * 100 / s.last.tong : s.bt ? s.btDone * 100 / s.bt : s.prog ? s.prog.cur * 100 / s.prog.ids.length : 0,
        nut: n || s.bt ? '<button class="oc-ben" data-go="' + esc(ch.id) + '">' + PLAY + "<span>" + go + "</span></button>" : "" });
    });
    h += "</div>"
      + (nQ ? nutXao() : "") + "</section></div>";
    render(h, "toeic:" + ma);
    document.getElementById("ve-mon").onclick = function () { toeicHome(); top(); };
    var b = document.getElementById("thi-thu"); if (b) b.onclick = function () { examSetup(ma); top(); };
    noiXao();
    wireRail(function (i) { store("toeic:phan:" + ma, i); toeicSubject(m, d); });
    main.querySelectorAll("[data-bai]").forEach(function (x) { x.addEventListener("click", function () { lessonView(d, findChapter(d, x.getAttribute("data-bai"))); top(); }); });
    main.querySelectorAll("[data-go]").forEach(function (x) {
      x.addEventListener("click", function () {
        var ch = findChapter(d, x.getAttribute("data-go")), a;
        if (ch.bai_tap && ch.bai_tap.length) { a = pracAll(ma); practiceView(d, ch, Math.max(0, ch.bai_tap.map(function (q) { return !!(a[q.id] && a[q.id].xong); }).indexOf(false))); }
        else openChapter(d, ch);
        top();
      });
    });
  }

  function plain(t) { return String(t).replace(/\*\*/g, "").replace(/\\\$/g, "$"); }
  function listHTML(a) { return "<ul>" + a.map(function (x) { return "<li>" + bold(x) + "</li>"; }).join("") + "</ul>"; }
  function vdHTML(a) {
    return '<ul class="lt-vd">' + a.map(function (v) {
      return '<li><span class="lt-en" lang="en">' + bold(v.en) + speakBtn(plain(v.en)) + "</span>" + (v.vi ? '<span class="muted">' + bold(v.vi) + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
  }
  function bangHTML(b) {
    return '<div class="lt-bang" tabindex="0"><table><thead><tr>' + b.cot.map(function (c) { return "<th>" + bold(c) + "</th>"; }).join("") + "</tr></thead><tbody>"
      + b.dong.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + bold(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  /* Các mục nhỏ của lý thuyết, mỗi lần chỉ hiện một mục. */
  function lessonParts(lt) {
    var a = (lt.muc || []).map(function (m) {
      return { ten: m.tieu_de, html: (m.bang ? bangHTML(m.bang) : "") + (m.dong && m.dong.length ? listHTML(m.dong) : "") + (m.vi_du && m.vi_du.length ? vdHTML(m.vi_du) : "") };
    });
    if (lt.vi_du && lt.vi_du.length) a.push({ ten: "Ví dụ", html: vdHTML(lt.vi_du) });
    if (lt.loi_sai && lt.loi_sai.length) a.push({ ten: "Lỗi hay gặp", html: '<ul class="lt-loi">' + lt.loi_sai.map(function (x) {
      return '<li><span class="ans-bad" lang="en">' + MARK_BAD + "<span>" + bold(x.sai) + '</span></span><span class="ans-ok" lang="en">' + MARK_OK + "<span>" + bold(x.dung) + "</span></span>" + (x.vi ? '<span class="muted">' + bold(x.vi) + "</span>" : "") + "</li>";
    }).join("") + "</ul>" });
    if (lt.meo_toeic && lt.meo_toeic.length) a.push({ ten: "Mẹo làm bài", html: listHTML(lt.meo_toeic) });
    return a;
  }

  /* Trang một bài TOEIC: tab Lý thuyết ("ly_thuyet"), Từ vựng ("tu_vung"), Luyện nói / viết ("bai_tap"); nút làm câu hỏi ở đầu trang. */
  function lessonView(d, ch, tab, step) {
    var ma = d.ma_mon, lt = ch.ly_thuyet || {}, tv = ch.tu_vung || [], bt = ch.bai_tap || [], n = ch.cau.length, prog = n ? validProgress(d, ch) : null;
    var secs = lessonParts(lt), tabs = [];
    if (secs.length) tabs.push(["lt", (lt.muc || []).length ? "Lý thuyết" : "Mẹo làm bài"]);
    if (tv.length) tabs[(lt.muc || []).length ? "push" : "unshift"](["tv", "Từ vựng"]);
    if (bt.length) tabs.push(["bt", bt[0].kieu === "viet" ? "Luyện viết" : "Luyện nói"]);
    if (!tabs.some(function (t) { return t[0] === tab; })) tab = tabs.length ? tabs[0][0] : "";
    step = Math.min(step || 0, Math.max(0, secs.length - 1));
    quiz = { view: "bai", mon: ma, khu: khuOfCode(ma), ch: ch.id, tab: tab, step: step };
    tRemember(d, ch);
    var h = '<div class="crumbs"><button class="link-btn" id="ve-ds">' + LUI + esc(tName(d)) + "</button><span>/</span><span>" + esc(ch.nhom || "") + "</span></div>"
      + '<div class="tw-head"><div class="stack"><h1>' + esc(chapShort(ch)) + "</h1>" + (lt.y_chinh ? '<p class="lt-lead">' + bold(lt.y_chinh) + "</p>" : "") + "</div>"
      + (n ? '<button class="btn' + (bt.length ? "" : " primary") + '" id="lam-bai">' + (prog ? "Làm tiếp câu " + (prog.cur + 1) + "/" + prog.ids.length : "Làm " + n + " câu hỏi") + "</button>" : "")
      + (n && ch.thoi_gian ? '<button class="btn" id="thi-de">Thi thử ' + ch.thoi_gian + " phút</button>" : "") + "</div>"
      + (tabs.length > 1 ? '<div class="tw-tabs">' + tabs.map(function (t) { return '<button class="' + (t[0] === tab ? "on" : "") + '" data-tab="' + t[0] + '"' + (t[0] === tab ? ' aria-current="true"' : "") + ">" + t[1] + "</button>"; }).join("") + "</div>" : "")
      + '<div style="--c:' + tColor(ma) + '" id="tw-body">';
    if (tab === "lt") {
      var s = secs[step];
      h += '<div class="tw-grid">' + railHTML("Các mục của bài", secs.map(function (x, i) { return { on: i === step, html: "<span>" + esc(x.ten) + "</span>" }; }))
        + '<article class="panel lt-sec tw-main"><h2>' + esc(s.ten) + "</h2>" + s.html
        + '<div class="nav"><button class="btn" id="muc-truoc"' + (step ? "" : " disabled") + ">Mục trước</button>"
        + (step < secs.length - 1 ? '<button class="btn primary" id="muc-sau">Tiếp: ' + esc(secs[step + 1].ten) + "</button>" : "") + "</div></article></div>";
    } else if (tab === "tv") h += '<div id="tw-tv"></div>';
    else if (tab === "bt") {
      var a = pracAll(ma);
      h += '<div class="panel list">' + bt.map(function (b, i) {
        var r = a[b.id] || {}, diem = (r.diem || []).filter(function (x) { return x != null; });
        return '<button class="item" data-bt="' + i + '"><span class="badge' + (r.xong ? " xong" : "") + '">' + (i + 1) + '</span><span class="item-body"><span class="item-name">' + esc(b.ten || b.dang) + '</span><span class="item-meta">'
          + esc(b.dang) + (b.kho ? ", khó" : "") + (diem.length ? ". Tự chấm " + diem.join(", ") + " trên " + b.diem_max : r.xong ? ". Đã luyện" : "") + '</span></span><span class="item-go">' + (r.xong ? "Luyện lại" : "Luyện") + "</span></button>";
      }).join("") + "</div>";
    }
    render(h + "</div>", "toeic:" + ma + ":" + ch.id);
    document.getElementById("ve-ds").onclick = function () { chapters(ma); top(); };
    var b = document.getElementById("lam-bai"); if (b) b.onclick = function () { openChapter(d, ch); top(); };
    b = document.getElementById("thi-de"); if (b) b.onclick = function () { startPaper(d, ch); };
    main.querySelectorAll("[data-tab]").forEach(function (x) { x.addEventListener("click", function () { lessonView(d, ch, x.getAttribute("data-tab")); }); });
    main.querySelectorAll("[data-bt]").forEach(function (x) { x.addEventListener("click", function () { practiceView(d, ch, +x.getAttribute("data-bt")); top(); }); });
    function toStep(i) {
      lessonView(d, ch, "lt", i);
      var g = main.querySelector(".tw-grid"); if (g && g.getBoundingClientRect().top < 0) g.scrollIntoView({ block: "start" });
    }
    if (tab === "lt") {
      wireRail(toStep);
      document.getElementById("muc-truoc").onclick = function () { toStep(step - 1); };
      b = document.getElementById("muc-sau"); if (b) b.onclick = function () { toStep(step + 1); };
    }
    if (tab === "tv") vocabView(d, ch);
  }

  /* Từ vựng: thẻ ghi nhớ (mặc định) hoặc danh sách. Từ đã nhớ lưu ở "tu-nho:<ma>:<bài>". */
  function vocabView(d, ch) {
    var box = document.getElementById("tw-tv"), tv = ch.tu_vung, key = "tu-nho:" + d.ma_mon + ":" + ch.id, mode = load("toeic:tu-vung") === "ds" ? "ds" : "the";
    var known = (load(key) || []).filter(function (w) { return tv.some(function (x) { return x.tu === w; }); });
    var queue = tv.filter(function (w) { return known.indexOf(w.tu) < 0; }), open = false;
    function word(w) {
      return '<span class="vc-word"><b lang="en">' + esc(w.tu) + "</b>" + (w.loai ? '<span class="vc-pos">' + esc(w.loai) + "</span>" : "") + (w.ipa ? '<span class="vc-ipa">' + esc(w.ipa) + "</span>" : "") + speakBtn(plain(w.tu)) + "</span>";
    }
    function extra(w) {
      return (w.vi_du ? '<div class="vc-ex"><span lang="en">' + bold(w.vi_du) + "</span>" + speakBtn(plain(w.vi_du)) + (w.vi_du_nghia ? '<span class="muted">' + bold(w.vi_du_nghia) + "</span>" : "") + "</div>" : "")
        + (w.dong_nghia ? '<div class="small">Đồng nghĩa: <span lang="en">' + bold(w.dong_nghia) + "</span></div>" : "");
    }
    function paint() {
      var h = '<div class="tw-vbar"><span class="muted">' + (known.length ? "Đã nhớ " + known.length + "/" + tv.length + " từ" : tv.length + " từ") + '</span><div class="chips">'
        + [["the", "Thẻ ghi nhớ"], ["ds", "Danh sách"]].map(function (m) { return '<button class="chip' + (mode === m[0] ? " on" : "") + '" data-mode="' + m[0] + '" aria-pressed="' + (mode === m[0]) + '">' + m[1] + "</button>"; }).join("") + "</div></div>";
      if (mode === "ds") h += '<div class="panel vocab">' + tv.map(function (w) {
        return '<details class="vc-row"><summary>' + word(w) + '<span class="vc-mean">' + bold(w.nghia) + "</span></summary>" + extra(w) + "</details>";
      }).join("") + "</div>";
      else if (!queue.length) h += '<div class="panel tw-card"><p>Bạn đã nhớ hết ' + tv.length + ' từ của bài này.</p><button class="btn" id="tv-lai">Học lại từ đầu</button></div>';
      else {
        var w = queue[0];
        h += '<div class="panel tw-card">' + word(w)
          + (open ? '<div class="tw-mean">' + bold(w.nghia) + "</div>" + extra(w) + '<div class="nav"><button class="btn" id="tv-chua">Chưa nhớ</button><button class="btn primary" id="tv-nho">Đã nhớ</button></div>'
            : '<p class="muted">Đoán nghĩa trước rồi lật thẻ.</p><button class="btn primary" id="tv-lat">Xem nghĩa</button>') + "</div>";
      }
      box.innerHTML = h;
      box.querySelectorAll("[data-mode]").forEach(function (b) { b.onclick = function () { mode = b.getAttribute("data-mode"); store("toeic:tu-vung", mode); paint(); }; });
      function on(id, fn) { var b = document.getElementById(id); if (b) b.onclick = function () { fn(); paint(); var f = document.getElementById("tv-lat") || document.getElementById("tv-nho"); if (f) f.focus({ preventScroll: true }); }; }
      on("tv-lat", function () { open = true; });
      on("tv-chua", function () { queue.push(queue.shift()); open = false; });
      on("tv-nho", function () { known.push(queue.shift().tu); store(key, known); open = false; });
      on("tv-lai", function () { known = []; store(key, null); queue = tv.slice(); });
    }
    paint();
  }

  /* ----- Luyện nói, viết ("bai_tap", xem DINH-DANG.md mục 9) -----
     Nói: đếm giờ chuẩn bị rồi ghi âm từng lượt như thi thật, bản ghi chỉ nằm trong trang đang mở. Viết: gõ bài, đếm từ, bản nháp lưu trên trình duyệt.
     Làm xong mới mở bài mẫu để tự chấm. */
  var stopPractice = null;   /* render() gọi để tắt đồng hồ và micro khi rời trang */
  function countWords(t) { return (t.match(/[A-Za-z0-9\u00C0-\u024F]+(?:['\u2019.-][A-Za-z0-9]+)*/g) || []).length; }
  /* Từ bắt buộc của Viết Q1-5: chấp nhận dạng chia có đuôi (order, orders, ordered); động từ bất quy tắc thì không nhận ra nên chỉ nhắc, không chặn. */
  function usesWord(t, w) {
    var g = w.toLowerCase().replace(/[^a-z0-9 ]/g, ".").replace(/ +/g, "\\s+");
    return new RegExp("\\b(?:" + g + "|" + g.replace(/(e|y)$/, "") + "[a-z]?(?:s|es|ed|ies|ied|ing))\\b").test(t.toLowerCase());
  }
  function beep() {
    try {
      var C = window.AudioContext || window.webkitAudioContext, c = new C(), o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.25); o.onended = function () { c.close(); };
    } catch (e) {}
  }
  function practiceView(d, ch, i) {
    var ma = d.ma_mon, bt = ch.bai_tap, b = bt[i], viet = b.kieu === "viet", saved = pracAll(ma)[b.id] || {}, diem = (saved.diem || []).slice(), so1 = +(/^Câu (\d+)-/.exec(b.ten || "") || [0, 1])[1];   /* "Câu 8-10 - ..." thì đánh số từ 8 */
    quiz = { view: "luyen", mon: ma, khu: khuOfCode(ma), ch: ch.id, bt: i };
    tRemember(d, ch);
    var h = '<div class="crumbs"><button class="link-btn" id="ve-bai">' + LUI + esc(chapShort(ch)) + "</button><span>/</span><span>Bài luyện " + (i + 1) + "/" + bt.length + "</span></div>"
      + '<div class="stack"><h1>' + esc(b.ten || b.dang) + '</h1><p class="muted">' + esc(b.dang) + "</p></div>"
      + '<div class="tw-prac" style="--c:' + tColor(ma) + '"><div class="tw-de">' + (b.boi_canh ? '<p lang="en">' + bold(b.boi_canh) + "</p>" : "") + doanHTML(b) + qfig(b)
      + (b.cum_tu && b.cum_tu.length ? '<details class="tw-cum"><summary>Cụm từ gợi ý</summary>' + vdHTML(b.cum_tu) + "</details>" : "") + '</div><div class="tw-lam" id="tw-lam"></div></div>'
      + '<div class="nav"><button class="btn" id="bt-truoc"' + (i ? "" : " disabled") + '>Bài trước</button><button class="btn" id="bt-sau"' + (i < bt.length - 1 ? "" : " disabled") + ">Bài sau</button></div>";
    render(h, "toeic:luyen:" + b.id);
    document.getElementById("ve-bai").onclick = function () { lessonView(d, ch, "bt"); top(); };
    document.getElementById("bt-truoc").onclick = function () { practiceView(d, ch, i - 1); top(); };
    document.getElementById("bt-sau").onclick = function () { practiceView(d, ch, i + 1); top(); };
    var box = document.getElementById("tw-lam"), timer = null, stream = null, rec = null, urls = [], dead = false;
    function clear() { clearInterval(timer); timer = null; }
    stopPractice = function () {
      dead = true; clear();
      if (CAN_SPEAK) speechSynthesis.cancel();
      if (rec && rec.state === "recording") rec.stop();
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      urls.forEach(function (u) { if (u) URL.revokeObjectURL(u); });
    };
    function countdown(sec, paint, done) {
      var end = Date.now() + sec * 1000;
      clear(); paint(sec);
      timer = setInterval(function () { var left = Math.max(0, (end - Date.now()) / 1000); paint(left); if (!left) { clear(); done(); } }, 250);
    }
    function reviewHTML(answer) {
      return b.luot.map(function (t, k) {
        return '<section class="panel tw-rv"><h2>' + (b.luot.length > 1 ? "Câu " + (so1 + k) + ". " : "") + '<span lang="en">' + bold(t.hoi) + "</span></h2>" + answer(k)
          + t.mau.map(function (m, j) {
            var gio = j === 0 && t.nghe ? '<audio controls preload="none" src="' + esc(t.nghe) + '"></audio>' : speakBtn(plain(m.bai));
            return '<div class="tw-mau"><b>' + esc(m.ten || "Bài mẫu") + "</b>" + gio + m.bai.split("\n").map(function (l) { return '<p lang="en">' + bold(l) + "</p>"; }).join("")
              + (m.dich ? "<details><summary>Bản dịch</summary>" + m.dich.split("\n").map(function (l) { return "<p>" + bold(l) + "</p>"; }).join("") + "</details>" : "") + "</div>";
          }).join("") + (t.goi_y && t.goi_y.length ? listHTML(t.goi_y) : "")
          + '<div class="tw-cham"><span>Tự chấm</span><div class="chips" role="group" aria-label="Tự chấm">' + Array.apply(null, Array(b.diem_max + 1)).map(function (_, x) {
            return '<button class="chip' + (diem[k] === x ? " on" : "") + '" data-k="' + k + '" data-x="' + x + '" aria-pressed="' + (diem[k] === x) + '">' + x + "</button>"; }).join("") + "</div></div></section>";
      }).join("") + (ch.tieu_chi && ch.tieu_chi.length ? '<section class="tw-tc"><b>Khi tự chấm, hãy kiểm tra</b>' + listHTML(ch.tieu_chi) + "</section>" : "")
        + '<div class="row-actions"><button class="btn" id="bt-lai">' + (viet ? "Sửa bài viết" : "Nói lại") + "</button></div>";
    }
    function wireReview(again) {
      box.querySelectorAll("[data-x]").forEach(function (c) {
        c.onclick = function () {
          diem[+c.getAttribute("data-k")] = +c.getAttribute("data-x"); pracSave(ma, b.id, { diem: diem });
          c.parentNode.querySelectorAll("[data-x]").forEach(function (o) { var on = o === c; o.classList.toggle("on", on); o.setAttribute("aria-pressed", on); });
        };
      });
      document.getElementById("bt-lai").onclick = again;
    }

    /* --- Nói --- */
    function speakIdle(note) {
      var t0 = b.luot[0], many = b.luot.length > 1;
      box.innerHTML = '<div class="panel tw-stage">' + (many ? "<p>" + b.luot.length + " câu hỏi, lần lượt từng câu.</p>" : '<p class="tw-q" lang="en">' + bold(t0.hoi) + "</p>")
        + '<p class="muted">' + (b.doc_truoc ? "Đọc thông tin " + b.doc_truoc + " giây. " : "") + "Chuẩn bị " + (t0.chuan_bi || 0) + " giây, nói " + b.luot.map(function (t) { return t.lam; }).join(", ") + " giây.</p>"
        + (note ? '<p class="warn">' + note + "</p>" : "")
        + '<button class="btn primary" id="noi-bat-dau">Bắt đầu ghi âm</button><p class="small muted">Bản ghi chỉ nằm trên máy bạn và mất khi rời trang này.</p></div>';
      document.getElementById("noi-bat-dau").onclick = function () {
        this.disabled = true;
        var ask = navigator.mediaDevices && window.MediaRecorder ? navigator.mediaDevices.getUserMedia({ audio: true }) : Promise.reject();
        ask.then(function (s) { if (dead) { s.getTracks().forEach(function (t) { t.stop(); }); return; } stream = s; run(); }, function () { if (!dead) run(); });
      };
    }
    function stage(label, q, sec, left, btn, live) {
      box.innerHTML = '<div class="panel tw-stage' + (live ? " live" : "") + '"><p class="tw-phase" aria-live="polite">' + label + '</p><b class="tw-clock" id="tw-clock">' + clock(left) + '</b><span class="meter prog"><i id="tw-bar" style="width:0"></i></span>'
        + (q ? '<p class="tw-q" lang="en">' + q + "</p>" : "") + '<button class="btn" id="noi-qua">' + btn + "</button></div>";
      document.getElementById("tw-bar").style.animation = "none";
      return function (l) { var c = document.getElementById("tw-clock"); if (!c) return; c.textContent = clock(l); document.getElementById("tw-bar").style.width = (100 - l * 100 / sec) + "%"; };
    }
    function phase(label, q, sec, btn, live, done) {
      if (!sec) return done();
      countdown(sec, stage(label, q, sec, sec, btn, live), done);
      document.getElementById("noi-qua").onclick = function () { clear(); done(); };
    }
    function run() {
      urls.forEach(function (u) { if (u) URL.revokeObjectURL(u); });
      urls = [];
      phase("Đọc thông tin", "", b.doc_truoc || 0, "Đọc xong", false, function () { turn(0); });
    }
    function turn(k) {
      if (dead) return;
      if (k >= b.luot.length) return speakDone();
      var t = b.luot[k], many = b.luot.length > 1, q = t.chi_nghe && CAN_SPEAK ? '<span class="muted">Nghe câu hỏi ' + (so1 + k) + "</span>" : bold(t.hoi), pre = many ? "Câu " + (so1 + k) + ": " : "";
      var asked = false;
      function prep() {
        if (asked || dead) return; asked = true; clear();
        phase(pre + "chuẩn bị", q, t.chuan_bi || 0, "Nói luôn", false, function () { beep(); record(k, pre, q, t); });
      }
      if (!many || !CAN_SPEAK) return prep();
      /* Nhiều câu: đọc câu hỏi trước như thi thật; giọng đọc lỗi thì chờ theo độ dài câu rồi vẫn chạy tiếp. */
      box.innerHTML = '<div class="panel tw-stage"><p class="tw-phase">' + pre + 'nghe câu hỏi</p><p class="tw-q" lang="en">' + (t.chi_nghe ? SPEAK_ICON : bold(t.hoi)) + '</p><button class="btn" id="noi-qua">Bỏ qua</button></div>';
      document.getElementById("noi-qua").onclick = function () { speechSynthesis.cancel(); prep(); };
      var wait = Date.now() + 2500 + plain(t.hoi).length * 90 * (t.lap || 1);
      timer = setInterval(function () { if (Date.now() > wait) { q = bold(t.hoi); prep(); } }, 250);
      speak(Array.apply(null, Array(t.lap || 1)).map(function () { return plain(t.hoi); }).join(" ... "), prep);
    }
    function record(k, pre, q, t) {
      if (dead) return;
      var chunks = [];
      function next() { clear(); if (rec && rec.state === "recording") rec.stop(); else turn(k + 1); }
      rec = null;
      if (stream) try {
        rec = new MediaRecorder(stream);
        rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
        rec.onstop = function () { if (dead) return; urls[k] = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); turn(k + 1); };
        rec.start();
      } catch (e) { rec = null; }
      phase(pre + (rec ? "đang ghi âm" : "nói"), q, t.lam, "Nói xong", true, next);
    }
    function speakDone() {
      if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
      pracSave(ma, b.id, { xong: true });
      box.innerHTML = (urls.length ? "" : '<p class="warn">Không ghi âm được vì trình duyệt chưa cho dùng micro. Bấm biểu tượng ổ khóa cạnh địa chỉ web để cho phép, rồi nói lại.</p>')
        + reviewHTML(function (k) { return urls[k] ? '<div class="tw-ban"><b>Bản ghi của bạn</b><audio controls src="' + urls[k] + '"></audio></div>' : ""; });
      wireReview(function () { speakIdle(); });
    }

    /* --- Viết --- */
    function write() {
      var bai = (saved.bai || []).slice(), total = b.luot.reduce(function (s, t) { return s + t.lam; }, 0), begun = false;
      box.innerHTML = b.luot.map(function (t, k) {
        return '<div class="tw-w"><label class="tw-q" for="w' + k + '" lang="en">' + (b.luot.length > 1 ? (k + 1) + ". " : "") + bold(t.hoi) + "</label>"
          + (t.tu_bat_buoc ? '<div class="tw-tu">' + t.tu_bat_buoc.map(function (w) { return '<span data-w="' + esc(w) + '" lang="en">' + esc(w) + "</span>"; }).join("") + "</div>" : "")
          + '<textarea id="w' + k + '" lang="en" spellcheck="false" rows="' + (t.lam > 900 ? 16 : t.lam > 300 ? 9 : 3) + '">' + esc(bai[k] || "") + '</textarea><span class="small muted" id="wn' + k + '"></span></div>';
      }).join("") + '<div class="tw-wbar"><span id="w-gio" class="muted">Thời gian ' + clock(total) + ', tính từ lúc bạn gõ</span><button class="btn primary" id="w-xong">Xong, xem bài mẫu</button></div>';
      b.luot.forEach(function (t, k) {
        var el = document.getElementById("w" + k);
        function info() {
          var n = countWords(el.value);
          document.getElementById("wn" + k).textContent = n + " từ" + (t.so_tu ? ", nên viết " + t.so_tu[0] + " đến " + t.so_tu[1] + " từ" : "");
          el.parentNode.querySelectorAll("[data-w]").forEach(function (s) { s.classList.toggle("on", usesWord(el.value, s.getAttribute("data-w"))); });
        }
        info();
        el.addEventListener("input", function () {
          bai[k] = el.value; saved.bai = bai; pracSave(ma, b.id, { bai: bai }); info();
          if (begun) return; begun = true;
          countdown(total, function (l) { var g = document.getElementById("w-gio"); if (g) g.textContent = l ? "Còn " + clock(l) : "Hết giờ, bạn vẫn viết tiếp được"; }, function () {});
        });
      });
      document.getElementById("w-xong").onclick = function () {
        clear(); pracSave(ma, b.id, { xong: true });
        box.innerHTML = reviewHTML(function (k) { return '<div class="tw-ban"><b>Bài của bạn</b>' + (bai[k] ? bai[k].split("\n").map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") : '<p class="muted">Bạn chưa viết câu này.</p>') + "</div>"; });
        wireReview(write); box.scrollIntoView({ block: "start" });
      };
    }
    if (viet) write(); else speakIdle();
  }

  /* Xáo trộn nhưng giữ các câu chung một đoạn văn (hoặc một file nghe) đi liền nhau, đúng thứ tự. */
  function mix(list) {
    var by = {}, groups = [];
    list.forEach(function (x) {
      var q = x.q || x, k = q.doan ? JSON.stringify(q.doan) : q.nghe ? q.nghe.file : "";
      if (k && by[k]) by[k].push(x);
      else { var g = [x]; if (k) by[k] = g; groups.push(g); }
    });
    return [].concat.apply([], shuffle(groups));
  }

  function start(d, ch, onlyIds) {
    var qs = onlyIds ? ch.cau.filter(function (q) { return onlyIds.indexOf(q.id) >= 0; }) : ch.cau.slice();
    if (load("xao-tron") === true) qs = mix(qs);
    quiz = { view: "quiz", mon: d.ma_mon, khu: khuOfCode(d.ma_mon), s: { d: d, kind: "chuong", ch: ch, title: ch.ten + (onlyIds ? " (làm lại câu sai)" : ""), mode: "luyen",
      cur: 0, retry: !!onlyIds, streak: 0, ms: 0, key: progKey(d, ch),
      items: qs.map(function (q) { return { q: q, chId: ch.id, order: orderOf(q), pick: null }; }) } };
    save();
    renderQuiz(0);
  }

  /* ================= THI THỬ ================= */
  /* Chia số câu đều cho các chương (chương không đủ câu thì phần thừa chuyển sang chương khác),
     mỗi chương lấy nửa câu khó (làm tròn lên), thiếu câu khó thì bù câu thường. */
  function examPlan(d, chIds, n) {
    var chs = chIds.map(function (id) { return findChapter(d, id); }).filter(function (c) { return c && c.cau.length; });
    var cap = chs.map(function (c) { return c.cau.length; }), alloc = chs.map(function () { return 0; });
    var total = cap.reduce(function (a, b) { return a + b; }, 0), left = Math.min(n, total);
    while (left > 0) {
      var open = chs.map(function (c, i) { return i; }).filter(function (i) { return alloc[i] < cap[i]; });
      if (!open.length) break;
      var share = Math.floor(left / open.length);
      if (!share) { open.slice(0, left).forEach(function (i) { alloc[i]++; }); left = 0; break; }
      open.forEach(function (i) { var add = Math.min(share, cap[i] - alloc[i]); alloc[i] += add; left -= add; });
    }
    return chs.map(function (c, i) {
      var a = alloc[i], hardAll = c.cau.filter(function (q) { return q.kho; }).length, normAll = c.cau.length - hardAll;
      var want = Math.ceil(a / 2), hard = Math.min(want, hardAll), norm = Math.min(a - hard, normAll);
      if (hard + norm < a) hard = Math.min(a - norm, hardAll);
      return { ch: c, n: a, hard: hard, norm: norm, short: hard < want };
    }).filter(function (x) { return x.n > 0; });
  }
  function buildExam(d, cfg) {
    var plan = examPlan(d, cfg.chs, cfg.n), items = [];
    plan.forEach(function (p) {
      var hard = shuffle(p.ch.cau.filter(function (q) { return q.kho; })).slice(0, p.hard);
      var norm = shuffle(p.ch.cau.filter(function (q) { return !q.kho; })).slice(0, p.norm);
      p.ch.cau.filter(function (q) { return hard.indexOf(q) >= 0 || norm.indexOf(q) >= 0; }).forEach(function (q) { items.push({ q: q, chId: p.ch.id, order: orderOf(q), pick: null }); });
    });
    items = mix(items);
    var title = "Thi thử: " + items.length + " câu, " + plan.length + " " + unitOf(d.ma_mon) + (cfg.mode === "that" ? ", " + cfg.minutes + " phút" : "");
    return { d: d, kind: "thi", title: title, mode: cfg.mode, retry: false, cur: 0, streak: 0, ms: 0, key: examKey(d),
      exam: { chs: cfg.chs, n: cfg.n, minutes: cfg.minutes, left: cfg.minutes * 60 }, items: items };
  }
  function startExam(d, cfg) {
    store("thi-cai-dat:" + d.ma_mon, cfg);
    quiz = { view: "quiz", mon: d.ma_mon, khu: khuOfCode(d.ma_mon), s: buildExam(d, cfg) };
    save(); renderQuiz(0); top();
  }
  /* Đề trọn vẹn (chương có thoi_gian): đủ câu, đúng thứ tự đề, đếm ngược, nộp mới biết điểm. */
  function startPaper(d, ch) {
    function go() {
      quiz = { view: "quiz", mon: d.ma_mon, khu: khuOfCode(d.ma_mon), s: { d: d, kind: "thi", title: "Thi thử: " + chapShort(ch) + ", " + ch.thoi_gian + " phút", mode: "that", retry: false,
        cur: 0, streak: 0, ms: 0, key: examKey(d), exam: { de: ch.id, chs: [ch.id], n: ch.cau.length, minutes: ch.thoi_gian, left: ch.thoi_gian * 60 },
        items: ch.cau.map(function (q) { return { q: q, chId: ch.id, order: orderOf(q), pick: null }; }) } };
      save(); renderQuiz(0); top();
    }
    if (examProgress(d)) modal({ title: "Bỏ bài thi đang làm dở?", body: "<p>Bắt đầu bài mới sẽ bỏ bài thi đang làm dở. Bài bỏ dở không ghi vào lịch sử.</p>", okText: "Bắt đầu bài mới", onOk: go });
    else go();
  }
  function startRetryList(d, items, from) {
    var list = items.map(function (it) { return { q: it.q, chId: it.chId, order: orderOf(it.q), pick: null }; });
    if (load("xao-tron") === true) list = mix(list);
    quiz = { view: "quiz", mon: d.ma_mon, khu: khuOfCode(d.ma_mon), s: { d: d, kind: "thi", title: "Thi thử: làm lại " + list.length + " câu sai", mode: "luyen", retry: true,
      cur: 0, streak: 0, ms: 0, key: examKey(d), exam: from.exam, items: list } };
    save(); renderQuiz(0); top();
  }

  function examSetup(ma) {
    var m = findSubject(ma), tuLich = quiz.tuLich; if (!m) return subjectsView(quiz.khu);
    quiz = { view: "thi", mon: ma, khu: khuOf(m) };
    render('<p class="loading">Đang tải câu hỏi...</p>', "loading");
    taiRoi(getSubject(m), function (d) {
      var chs = d.chuong.filter(function (c) { return c.cau.length; }), u = unitOf(ma);
      var prev = load("thi-cai-dat:" + ma) || {};
      var cfg = { chs: (prev.chs || []).filter(function (id) { return findChapter(d, id); }), n: prev.n || 30, mode: prev.mode || "that", minutes: prev.minutes || 45 };
      /* Mở từ trang Hôm nay, hoặc chưa chọn lần nào: chọn sẵn các chương sẽ thi */
      if (tuLich || !cfg.chs.length) { var bo = (load("hoc:bo") || {})[ma] || {}; cfg.chs = chs.map(function (c) { return c.id; }).filter(function (id) { return !bo[id]; }); }
      var ex = examProgress(d);
      var h = '<div class="crumbs"><button class="link-btn" id="ve-chuong">' + LUI + esc(d.mon) + '</button><span>/</span><span>Thi thử</span></div>'
        + "<h1>Thi thử</h1>";
      if (ex) {
        var done = ex.picks.filter(function (x) { return x !== null; }).length;
        h += '<section class="panel resume-box"><h2>Bài thi đang làm dở</h2><p>' + esc(ex.title) + ". Đã " + (ex.mode === "that" ? "chọn" : "trả lời") + " " + done + "/" + ex.ids.length + " câu"
          + (ex.mode === "that" ? ", còn <b>" + clock(ex.exam.left) + "</b>. Đồng hồ đang dừng." : ".") + "</p>"
          + '<div class="row-actions"><button class="btn primary" id="thi-tiep">Làm tiếp</button><button class="btn" id="thi-bo">Bỏ bài này</button></div></section>';
      }
      h += '<section class="panel form"><div class="field"><div class="field-head"><b>' + (u === "bài" ? "Bài" : "Chương") + '</b><button class="link-btn" id="chon-het"></button></div><div class="checks">';
      chs.forEach(function (c) {
        h += '<label class="check"><input type="checkbox" value="' + esc(c.id) + '"' + (cfg.chs.indexOf(c.id) >= 0 ? " checked" : "") + '><span class="check-box" aria-hidden="true"></span>'
          + '<span class="badge sm">' + esc(chapLabel(c, chapPos(d, c))) + '</span><span class="check-text"><span>' + esc(chapShort(c)) + "</span></span></label>";
      });
      h += '</div></div>'
        + '<div class="field"><label class="field-head" for="so-cau"><b>Số câu</b></label><div class="inline"><input type="number" id="so-cau" min="1" inputmode="numeric" value="' + cfg.n + '">'
        + '<div class="chips" data-for="so-cau">' + [20, 30, 40, 50].map(function (x) { return '<button class="chip" data-v="' + x + '">' + x + "</button>"; }).join("") + "</div></div></div>"
        + '<div class="field"><div class="field-head"><b>Chế độ</b></div><div class="modes">'
        + '<label class="mode"><input type="radio" name="che-do" value="luyen"' + (cfg.mode === "luyen" ? " checked" : "") + '><span><b>Luyện tập</b><span class="small muted">Biết đúng sai ngay, không giới hạn giờ</span></span></label>'
        + '<label class="mode"><input type="radio" name="che-do" value="that"' + (cfg.mode === "that" ? " checked" : "") + '><span><b>Thi thật</b><span class="small muted">Đếm ngược, nộp bài mới biết điểm</span></span></label>'
        + "</div></div>"
        + '<div class="field" id="field-time"><label class="field-head" for="thoi-gian"><b>Thời gian (phút)</b></label><div class="inline"><input type="number" id="thoi-gian" min="1" max="300" inputmode="numeric" value="' + cfg.minutes + '">'
        + '<div class="chips" data-for="thoi-gian">' + [15, 30, 45, 60, 90].map(function (x) { return '<button class="chip" data-v="' + x + '">' + x + "</button>"; }).join("") + "</div></div></div>"
        + '<div class="plan" id="plan" aria-live="polite"></div>'
        + '<div class="row-actions"><button class="btn primary" id="bat-dau">Bắt đầu</button></div></section>';
      render(h, "thi:" + ma);
      var boxes = main.querySelectorAll(".check input"), nIn = document.getElementById("so-cau"), tIn = document.getElementById("thoi-gian");
      function read() {
        cfg.chs = [].filter.call(boxes, function (b) { return b.checked; }).map(function (b) { return b.value; });
        cfg.n = Math.max(1, parseInt(nIn.value, 10) || 0);
        cfg.mode = main.querySelector('input[name="che-do"]:checked').value;
        cfg.minutes = Math.min(300, Math.max(1, parseInt(tIn.value, 10) || 0));
      }
      function paint() {
        read();
        document.getElementById("field-time").hidden = cfg.mode !== "that";
        var all = [].every.call(boxes, function (b) { return b.checked; });
        document.getElementById("chon-het").textContent = all ? "Bỏ chọn tất cả" : "Chọn tất cả";
        main.querySelectorAll(".chips").forEach(function (g) { var v = document.getElementById(g.getAttribute("data-for")).value; g.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-v") === String(v)); }); });
        var pl = document.getElementById("plan"), go = document.getElementById("bat-dau");
        if (!cfg.chs.length) { pl.innerHTML = '<p class="warn">Chọn ít nhất một ' + u + ".</p>"; go.disabled = true; return; }
        var plan = examPlan(d, cfg.chs, cfg.n), got = plan.reduce(function (a, p) { return a + p.n; }, 0);
        var hardT = plan.reduce(function (a, p) { return a + p.hard; }, 0);
        var bu = plan.filter(function (p) { return p.short; });
        pl.innerHTML = '<p class="plan-so"><b>' + got + "</b> câu" + (cfg.mode === "that" ? " <b>" + cfg.minutes + "</b> phút" : "") + '</p><p class="muted">' + (got - hardT) + " câu thường, " + hardT + " câu khó</p>"
          + (got < cfg.n ? '<p class="warn">Các ' + u + " đã chọn chỉ có " + got + " câu.</p>" : "")
          + (bu.length ? '<p class="note">Thiếu câu khó ở ' + u + " " + bu.map(function (p) { return esc(chapLabel(p.ch, chapPos(d, p.ch))); }).join(", ") + ", đã bù câu thường.</p>" : "");
        go.disabled = false;
      }
      boxes.forEach(function (b) { b.addEventListener("change", paint); });
      main.querySelectorAll('input[name="che-do"]').forEach(function (r) { r.addEventListener("change", paint); });
      nIn.addEventListener("input", paint); tIn.addEventListener("input", paint);
      main.querySelectorAll(".chip").forEach(function (c) { c.addEventListener("click", function () { document.getElementById(c.parentNode.getAttribute("data-for")).value = c.getAttribute("data-v"); paint(); }); });
      document.getElementById("chon-het").onclick = function () { var all = [].every.call(boxes, function (b) { return b.checked; }); boxes.forEach(function (b) { b.checked = !all; }); paint(); };
      document.getElementById("ve-chuong").onclick = function () { chapters(ma); top(); };
      document.getElementById("bat-dau").onclick = function () {
        read(); if (!cfg.chs.length) return;
        function go() { store(examKey(d), null); startExam(d, { chs: cfg.chs, n: cfg.n, mode: cfg.mode, minutes: cfg.minutes }); }
        if (ex) modal({ title: "Bỏ bài thi đang làm dở?", body: "<p>Bắt đầu bài mới sẽ bỏ bài thi đang làm dở. Bài bỏ dở không ghi vào lịch sử.</p>", okText: "Bắt đầu bài mới", onOk: go });
        else go();
      };
      if (ex) {
        document.getElementById("thi-tiep").onclick = function () { quiz = { view: "quiz", mon: ma, khu: khuOf(m), s: sessionFrom(d, ex, "thi") }; renderQuiz(0); top(); };
        document.getElementById("thi-bo").onclick = function () {
          modal({ title: "Bỏ bài thi này?", body: "<p>Bài làm dở sẽ bị xóa và không ghi vào lịch sử.</p>", okText: "Bỏ bài", danger: true, onOk: function () { store(examKey(d), null); examSetup(ma); } });
        };
      }
      paint();
    });
  }

  /* ---------- Đồng hồ: đếm thời gian làm bài, và đếm ngược khi thi thật ----------
     Chỉ chạy khi đang ở màn làm bài và tab đang mở; rời màn hình là dừng và lưu lại. */
  var clockId = null, clockSaved = 0;
  function addElapsed(s) {
    if (!s || !s.tickAt) return;
    var dt = Math.min(Date.now() - s.tickAt, 5000);
    s.ms = (s.ms || 0) + dt;
    if (s.mode === "that" && s.exam) s.exam.left = Math.max(0, s.exam.left - dt / 1000);
    s.tickAt = Date.now();
  }
  function startClock() {
    stopClock();
    var s = quiz.s; if (!s || s.finished) return;
    s.tickAt = document.visibilityState === "hidden" ? null : Date.now();
    clockId = setInterval(tick, 1000);
  }
  function tick() {
    var s = quiz.s;
    if (!s || s.finished || lastView !== "quiz") { pauseClock(); return; }
    if (document.visibilityState === "hidden") s.tickAt = null;
    else if (!s.tickAt) s.tickAt = Date.now();
    else addElapsed(s);
    if (s.mode === "that" && s.exam) {
      paintTimer();
      if (s.exam.left <= 0) { stopClock(); submitExam(true); return; }
    }
    if (Date.now() - clockSaved > 5000) { clockSaved = Date.now(); save(); }
  }
  function stopClock() { if (clockId) { clearInterval(clockId); clockId = null; } }
  function pauseClock() {
    if (!clockId) return;
    var s = quiz.s;
    if (s && !s.finished) { addElapsed(s); s.tickAt = null; save(); }
    stopClock();
  }
  document.addEventListener("visibilitychange", function () {
    var s = quiz.s; if (!s || !clockId) return;
    if (document.visibilityState === "hidden") { addElapsed(s); s.tickAt = null; save(); }
    else s.tickAt = Date.now();
  });
  window.addEventListener("pagehide", function () { pauseClock(); });
  function paintTimer() {
    var el = document.getElementById("timer"), s = quiz.s; if (!el || !s.exam) return;
    el.querySelector("b").textContent = clock(s.exam.left);
    el.classList.toggle("low", s.exam.left <= 300);
  }

  /* ---------- Màn làm bài ---------- */
  function isExam(s) { return s.mode === "that"; }
  function answered() { return quiz.s.items.filter(function (it) { return it.pick !== null; }).length; }
  function counterText() { var s = quiz.s; return "Câu " + (s.cur + 1) + "/" + s.items.length + (isExam(s) ? ", đã chọn " : ", đã làm ") + answered(); }
  function streakHTML() { var n = quiz.s.streak || 0; return '<span class="streak' + (n >= 2 ? " on" : "") + '" id="streak" aria-live="polite">Chuỗi đúng <b>' + n + "</b></span>"; }
  function timerHTML() { var s = quiz.s; return '<span class="timer' + (s.exam.left <= 300 ? " low" : "") + '" id="timer" role="timer"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg><b>' + clock(s.exam.left) + "</b></span>"; }
  function hopClass(x, i) {
    var c = "hop";
    if (x.pick !== null) c += isExam(quiz.s) ? " done" : (x.order[x.pick] === 0 ? " ok" : " bad");
    if (i === quiz.s.cur) c += " cur";
    if (x.q.kho) c += " hard";
    return c;
  }
  function explainHTML(it) {
    var q = it.q, ok = it.order[it.pick] === 0;
    return '<div class="explain ' + (ok ? "yes" : "no") + '" role="status"><span class="verdict">' + (ok ? "Chính xác!" : isFill(q) ? "Chưa đúng. Đáp án: " + rich(q.dap_an[0]) : "Chưa đúng. Đáp án đúng là " + KEYS[it.order.indexOf(0)] + ".") + "</span>" + (isFill(q) ? fillAlt(q) : "")
      + "<span>" + bold(q.giai_thich) + "</span>" + loiHTML(q, !sameAudioLeft(it)) + (q.nguon ? '<span class="source">Nguồn: ' + esc(q.nguon) + "</span>" : "") + "</div>";
  }
  /* Part 3-4: một audio cho nhiều câu, lời thoại mở sẵn sẽ lộ đáp án các câu cùng đoạn chưa làm. */
  /* Câu có thu_tu (lựa chọn đọc trong audio): ghi kèm chữ cái như audio đọc, vd "(B) ". */
  function fixedKey(q, dIdx) { return q.thu_tu ? "(" + KEYS[q.thu_tu.indexOf(dIdx)] + ") " : ""; }
  function sameAudioLeft(it) {
    var f = it.q.nghe && it.q.nghe.file;
    return !!f && quiz.s.items.some(function (x) { return x !== it && x.pick === null && x.q.nghe && x.q.nghe.file === f; });
  }
  function chapTag(s, it) {
    if (s.kind !== "thi") return "";
    var ch = findChapter(s.d, it.chId);
    return ch ? '<span class="tag ch">' + esc(chapLabel(ch, chapPos(s.d, ch)) + " · " + chapShort(ch)) + "</span>" : "";
  }

  function viTri(i, n) { return n > 1 ? i * 100 / (n - 1) : 0; }
  /* Vừa trả lời xong: đoạn dây của câu này đổi màu, nút Câu sau sáng lên */
  function daTraLoi(it) {
    var s = quiz.s, d = main.querySelectorAll(".day-cau i")[s.cur], b = document.getElementById("sau");
    if (d) d.className = hopClass(it, s.cur).replace("hop", "");
    if (b) b.classList.toggle("sang", it.pick !== null);
  }
  /* dir: 1 = sang câu sau, -1 = về câu trước, 0 = mở lần đầu */
  function renderQuiz(dir) {
    var s = quiz.s, it = s.items[s.cur], q = it.q, total = s.items.length, ex = isExam(s), picked = it.pick !== null, locked = picked && !ex;
    var hide = q.an_lua_chon && !locked, fill = isFill(q), txt = '<div class="qtext">' + qrich(q.hoi) + "</div>";
    quiz.view = "quiz";
    var h = '<div class="quiz-top"><button class="btn q-ve" id="ve-chuong">' + LUI + '<span>Các ' + unitOf(s.d.ma_mon) + '<span class="an-dt"> ' + esc(s.d.mon) + "</span></span></button>"
      + '<button class="link-btn" id="nop-bai">Nộp bài</button></div>'
      + '<div class="quiz-side"><div class="quiz-head"><div class="stack"><h2>' + esc(s.title) + "</h2>"
      + '<div class="counter" id="counter">' + counterText() + "</div>" + (s.kind === "chuong" && !s.retry ? nhanLan(soLan(s.d.ma_mon)[s.ch.ten]) : "") + "</div>" + (ex ? timerHTML() : streakHTML()) + "</div>"
      + '<div class="q-map" id="q-map"><div class="route" id="route"><div class="route-inner">';
    s.items.forEach(function (x, i) {
      h += '<button class="' + hopClass(x, i) + '" data-i="' + i + '"' + (x.q.kho ? ' title="Câu khó"' : "") + ' aria-label="Câu ' + (i + 1) + (x.q.kho ? ", câu khó" : "") + '"></button>';
    });
    h += '</div></div></div></div><div class="day-cau" style="--n:' + total + '" aria-hidden="true">' + s.items.map(function (x, i) { return '<i class="' + hopClass(x, i).replace("hop", "") + '"></i>'; }).join("") + '<b style="--v:' + viTri(s.cur, total) + '%">' + (s.cur + 1) + '</b></div><article class="panel qcard' + (dir > 0 ? " from-next" : dir < 0 ? " from-prev" : "") + '" id="qcard">'
      + '<div class="qtags"><span class="qnum">Câu <b>' + (s.cur + 1) + "</b></span>" + (q.kho ? '<span class="tag">Khó</span>' : "") + chapTag(s, it)
      + heartBtn(s.d.ma_mon, q.id) + "</div>"
      + (q.doan ? '<div class="q-de">' + doanHTML(q) + qfig(q) + '</div><div class="q-lam">' + txt + qaudio(q)
        : q.hinh || q.hoi.indexOf("\n") >= 0 ? '<div class="q-de">' + txt + qaudio(q) + qfig(q) + '</div><div class="q-lam">' : '<div class="q-lam">' + txt + qaudio(q))
      + '<div class="opts' + (!fill && !hide && q.dap_an.every(function (a) { return a.length <= 45; }) ? " ngan" : "") + '">';
    if (fill) h += '<div class="fill' + (locked ? (it.pick === 0 ? " right" : " wrong") : "") + '"><input id="dien" type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Đáp án điền" placeholder="Gõ đáp án"'
      + ' value="' + esc(it.text || "") + '"' + (locked ? " disabled" : "") + ">" + (ex || locked ? "" : '<button class="btn primary" id="dien-ok">Kiểm tra</button>') + "</div>";
    if (!fill) it.order.forEach(function (dIdx, pos) {
      var c = "opt";
      if (locked) c += dIdx === 0 ? " right" : (pos === it.pick ? " wrong" : " dim");
      else if (ex && pos === it.pick) c += " chosen";
      h += '<button class="' + c + '" data-p="' + pos + '"' + (locked ? " disabled" : "") + (ex ? ' aria-pressed="' + (pos === it.pick) + '"' : "") + '><span class="key">' + KEYS[pos] + '</span><span class="txt">' + (hide ? '<span class="muted">Lựa chọn ' + KEYS[pos] + " (nghe trong bài)</span>" : rich(q.dap_an[dIdx])) + "</span>"
        + (ex ? "" : (dIdx === 0 ? MARK_OK : MARK_BAD)) + "</button>";
    });
    var lastBtn = ex ? '<button class="btn primary" id="nop-cuoi">Nộp bài</button>' : '<button class="btn primary" id="xem-kq">Xem kết quả</button>';
    h += "</div>" + (locked ? explainHTML(it) : "") + "</div></article>"
      + '<div class="nav"><button class="btn" id="truoc"' + (s.cur === 0 ? " disabled" : "") + ">" + LUI + "Câu trước</button>"
      + '<button class="btn q-mo" id="mo-map" aria-expanded="false" aria-label="Mở bảng câu hỏi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/></svg>' + (s.cur + 1) + "/" + total + "</button>"
      + (s.cur === total - 1 ? lastBtn : '<button class="btn sau' + (picked ? " sang" : "") + '" id="sau">Câu sau' + TOI + "</button>") + "</div>"
      + '<p class="hint">' + (ex ? "Thi thật: bấm đáp án khác để đổi. Đúng sai và điểm hiện sau khi nộp bài. " : "") + (fill ? (ex ? "Chữ bạn gõ được lưu ngay. " : "Gõ xong nhấn Enter. ") + "Không phân biệt chữ hoa, chữ thường.</p>"
        : "Phím tắt: " + KEYS.slice(0, it.order.length).join(", ") + " (hoặc 1-" + it.order.length + ") để chọn; mũi tên trái, phải để chuyển câu.</p>");
    var cu = dir && !REDUCED ? main.querySelector("#qcard") : null, bong = null;
    if (cu) {
      var o0 = cu.getBoundingClientRect(), t0 = main.querySelector(".page").getBoundingClientRect(); bong = cu.cloneNode(true);
      bong.querySelectorAll("[id]").forEach(function (e) { e.removeAttribute("id"); });
      bong.removeAttribute("id"); bong.setAttribute("aria-hidden", "true"); bong.inert = true;
      bong.className = "panel qcard bong"; bong.style.cssText = "left:" + (o0.left - t0.left) + "px;top:" + (o0.top - t0.top) + "px;width:" + o0.width + "px";
    }
    var nghe = main.querySelector("#qcard audio");
    render(h, "quiz");
    /* Câu sau chung audio: giữ nguyên thanh phát để không dừng, không về đầu */
    var ngheMoi = main.querySelector("#qcard audio");
    if (nghe && ngheMoi && nghe.getAttribute("src") === ngheMoi.getAttribute("src")) ngheMoi.replaceWith(nghe);
    if (bong && bong.animate) {
      main.querySelector(".page").appendChild(bong);
      bong.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(" + -dir * 90 + "px) rotate(" + -dir * 1.5 + "deg)" }], { duration: 140, easing: "ease-in", fill: "forwards" }).onfinish = function () { bong.remove(); };
    }
    if (dir && !REDUCED && s.o != null && s.o !== s.cur) {
      var goi = main.querySelector(".day-cau b");
      if (goi.animate) goi.animate([{ left: viTri(s.o, total) + "%", transform: "translateX(-" + viTri(s.o, total) + "%)" }, { left: viTri(s.cur, total) + "%", transform: "translateX(-" + viTri(s.cur, total) + "%)" }], { duration: 420, easing: "cubic-bezier(.3,1.35,.5,1)" });
    }
    s.o = s.cur;
    // Khi xem lại câu đã làm thì không chạy lại hiệu ứng đúng/sai
    if (locked) main.querySelectorAll(".opt").forEach(function (o) { o.style.animation = "none"; o.querySelectorAll("path").forEach(function (p) { p.style.animation = "none"; p.style.strokeDashoffset = "0"; }); });
    if (locked) { var exb = main.querySelector(".explain"); if (exb) exb.style.animation = "none"; }
    document.getElementById("ve-chuong").onclick = function () { chapters(s.d.ma_mon); top(); };
    document.getElementById("nop-bai").onclick = ex ? confirmSubmit : results;
    document.getElementById("truoc").onclick = function () { go(-1); };
    var b = document.getElementById("sau"); if (b) b.onclick = function () { go(1); };
    b = document.getElementById("xem-kq"); if (b) b.onclick = results;
    b = document.getElementById("nop-cuoi"); if (b) b.onclick = confirmSubmit;
    document.getElementById("mo-map").onclick = function () { var on = document.getElementById("q-map").classList.toggle("mo"); this.setAttribute("aria-expanded", on); if (on) centerHop(false); };
    document.getElementById("q-map").onclick = function (e) { if (e.target === this) document.getElementById("mo-map").click(); };
    main.querySelectorAll(".opt").forEach(function (o) { o.addEventListener("click", function () { choose(+o.getAttribute("data-p")); }); });
    var inp = document.getElementById("dien");
    if (inp && !locked) {
      if (ex) inp.addEventListener("input", submitFill);
      else inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submitFill(); } });
      b = document.getElementById("dien-ok"); if (b) b.onclick = submitFill;
      if (window.matchMedia && matchMedia("(pointer: fine)").matches) inp.focus({ preventScroll: true });
    }
    main.querySelectorAll(".hop").forEach(function (o) {
      o.addEventListener("click", function () { var i = +o.getAttribute("data-i"); if (i === s.cur) return; var d = i > s.cur ? 1 : -1; s.cur = i; save(); renderQuiz(d); });
    });
    wireHearts(main);
    centerHop(false);
    if (!clockId) startClock();
  }
  function centerHop(smooth) {
    var cur = main.querySelector(".hop.cur"), r = document.getElementById("route");
    if (!cur || !r) return;
    if (r.scrollHeight > r.clientHeight + 4) r.scrollTop = cur.offsetTop - r.clientHeight / 2;   /* máy tính: bảng câu hỏi cuộn dọc */
    var x = cur.offsetLeft - r.clientWidth / 2 + 10;
    if (smooth && !REDUCED && r.scrollTo) r.scrollTo({ left: x, behavior: "smooth" }); else r.scrollLeft = x;
  }

  /* Chọn đáp án: cập nhật ngay trên trang (không vẽ lại) để hiệu ứng chạy mượt. */
  function choose(pos) {
    var s = quiz.s, it = s.items[s.cur];
    if (!main.querySelector(".qcard") || pos >= it.order.length || isFill(it.q)) return;
    if (isExam(s)) {
      /* Thi thật: chỉ ghi lựa chọn, đổi được, chưa cho biết đúng sai */
      it.pick = pos; save();
      main.querySelectorAll(".opt").forEach(function (o) { var on = +o.getAttribute("data-p") === pos; o.classList.toggle("chosen", on); o.setAttribute("aria-pressed", on); });
      var hp = main.querySelector('.hop[data-i="' + s.cur + '"]'); if (hp) hp.className = hopClass(it, s.cur);
      daTraLoi(it);
      document.getElementById("counter").textContent = counterText();
      return;
    }
    if (it.pick !== null) return;
    it.pick = pos;
    var ok = it.order[pos] === 0;
    s.streak = ok ? (s.streak || 0) + 1 : 0;
    recordAnswer(s.d.ma_mon, it.q.id, ok);
    save(); xongLuyen(s);
    main.querySelectorAll(".opt").forEach(function (o) {
      var p = +o.getAttribute("data-p");
      o.disabled = true;
      if (it.order[p] === 0) o.classList.add("right");
      else if (p === pos) o.classList.add("wrong");
      else o.classList.add("dim");
      if (it.q.an_lua_chon) o.querySelector(".txt").innerHTML = rich(it.q.dap_an[it.order[p]]);
    });
    main.querySelector(".opts").insertAdjacentHTML("afterend", explainHTML(it));
    var hop = main.querySelector('.hop[data-i="' + s.cur + '"]');
    if (hop) { hop.className = hopClass(it, s.cur) + " pop"; }
    daTraLoi(it);
    document.getElementById("counter").textContent = counterText();
    var st = document.getElementById("streak");
    st.querySelector("b").textContent = s.streak;
    st.classList.toggle("on", s.streak >= 2);
    if (s.streak >= 2) { st.classList.remove("bump"); void st.offsetWidth; st.classList.add("bump"); }
    var ex = main.querySelector(".explain");
    setTimeout(function () {
      if (ex && ex.getBoundingClientRect().bottom > window.innerHeight - 84) ex.scrollIntoView({ block: "nearest", behavior: REDUCED ? "auto" : "smooth" });
    }, 120);
  }
  function submitFill() {
    var s = quiz.s, it = s.items[s.cur], inp = document.getElementById("dien"), t = inp ? inp.value.trim() : "";
    if (!inp || !isFill(it.q)) return;
    if (isExam(s)) {
      /* Thi thật: lưu chữ đang gõ, chưa cho biết đúng sai */
      it.text = t || null; it.pick = t ? fillPick(it.q, t) : null; save();
      var hp = main.querySelector('.hop[data-i="' + s.cur + '"]'); if (hp) hp.className = hopClass(it, s.cur);
      daTraLoi(it);
      document.getElementById("counter").textContent = counterText();
      return;
    }
    if (it.pick !== null || !t) { inp.focus(); return; }
    it.text = t; it.pick = fillPick(it.q, t);
    var ok = it.pick === 0;
    s.streak = ok ? (s.streak || 0) + 1 : 0;
    recordAnswer(s.d.ma_mon, it.q.id, ok);
    save(); xongLuyen(s); renderQuiz(0);
    var ex = main.querySelector(".explain"); if (ex && ex.getBoundingClientRect().bottom > window.innerHeight - 84) ex.scrollIntoView({ block: "nearest" });
  }
  function go(d) {
    var s = quiz.s, n = s.cur + d;
    if (n < 0 || n >= s.items.length) return;
    s.cur = n; save(); renderQuiz(d);
    var hd = main.querySelector(".quiz-head"); if (hd && hd.getBoundingClientRect().top < 70) top();
  }

  /* Điện thoại: vuốt ngang thẻ câu hỏi để sang câu trước, câu sau. Chừa mép màn hình cho thao tác quay lại của máy. */
  var vuot = null;
  main.addEventListener("touchstart", function (e) {
    var t = e.touches[0], the = e.target.closest(".qcard:not(.bong)"); vuot = null;
    if (!the || quiz.view !== "quiz" || e.touches.length > 1 || t.clientX < 24 || t.clientX > window.innerWidth - 24 || e.target.closest("input,audio")) return;
    for (var x = e.target; x !== the; x = x.parentElement) if (x.scrollWidth > x.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(x).overflowX)) return;   /* code, công thức dài cần cuộn ngang */
    vuot = { x: t.clientX, y: t.clientY, the: the, dx: 0, ngang: null };
  }, { passive: true });
  main.addEventListener("touchmove", function (e) {
    if (!vuot) return;
    var dx = e.touches[0].clientX - vuot.x, dy = e.touches[0].clientY - vuot.y, n = quiz.s.cur + (dx < 0 ? 1 : -1);
    if (vuot.ngang === null) { if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; vuot.ngang = Math.abs(dx) > Math.abs(dy) * 1.4; }
    if (!vuot.ngang) { vuot = null; return; }
    if (e.cancelable) e.preventDefault();
    vuot.dx = dx; vuot.co = n >= 0 && n < quiz.s.items.length;
    vuot.the.style.animation = "none";
    vuot.the.style.transform = "translateX(" + dx * (vuot.co ? .9 : .2) + "px) rotate(" + dx * (vuot.co ? .012 : 0) + "deg)";
  }, { passive: false });
  function thaVuot() {
    var v = vuot; vuot = null; if (!v || !v.ngang) return;
    if (v.co && Math.abs(v.dx) > 64) return go(v.dx < 0 ? 1 : -1);
    if (v.the.animate && !REDUCED) v.the.animate([{ transform: v.the.style.transform }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.3,1.4,.5,1)" });
    v.the.style.transform = "";
  }
  main.addEventListener("touchend", thaVuot);
  main.addEventListener("touchcancel", function () { if (vuot) { vuot.dx = 0; thaVuot(); } });

  function confirmSubmit() {
    var s = quiz.s, blank = s.items.length - answered();
    modal({ title: "Nộp bài?", body: blank ? "<p>Còn <b>" + blank + "</b> câu chưa chọn. Câu bỏ trống tính là sai.</p>" : "<p>Bạn đã chọn đủ " + s.items.length + " câu.</p>",
      okText: "Nộp bài", cancelText: "Làm tiếp", onOk: function () { submitExam(false); } });
  }
  /* Nộp bài thi thật: tính điểm, đếm câu sai (bỏ trống cũng là sai), ghi lịch sử. */
  function submitExam(timeUp) {
    var s = quiz.s; if (!s || s.finished) return;
    pauseClock();
    var right = 0;
    s.items.forEach(function (it) { var ok = it.pick !== null && it.order[it.pick] === 0; if (ok) right++; recordAnswer(s.d.ma_mon, it.q.id, ok, it.pick === null); });
    logHistory(s, right, s.items.length);
    s.finished = true; s.timeUp = timeUp;
    store(s.key, null);
    results();
  }

  function scoreMsg(p) {
    if (p >= 90) return "Rất tốt, gần như đã thuộc phần này.";
    if (p >= 70) return "Khá chắc rồi. Xem lại vài câu sai là ổn.";
    if (p >= 50) return "Nắm được hơn nửa. Nên làm lại các câu sai.";
    return unitOf(quiz.s.d.ma_mon) === "bài" ? "Nên đọc lại phần Lý thuyết rồi làm lại." : "Nên đọc lại bản tóm tắt rồi làm lại.";
  }
  function countUp(el, to) {
    if (REDUCED || to === 0) { el.textContent = to; return; }
    var t0 = null, dur = 800;
    function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* Luyện tập trả lời đủ câu = đã xong: ghi lịch sử và điểm, xóa tiến độ ngay, không chờ bấm "Xem kết quả" */
  function xongLuyen(s) {
    if (s.finished || s.items.some(function (it) { return it.pick === null; })) return;
    pauseClock();
    var dung = s.items.filter(function (it) { return it.order[it.pick] === 0; }).length, tong = s.items.length;
    logHistory(s, dung, tong);
    s.finished = true;
    store(s.key, null);
    if (s.kind === "chuong" && !s.retry) store("diem:" + s.d.ma_mon + ":" + s.ch.id, { dung: dung, tong: tong });
  }
  function results() {
    var s = quiz.s;
    pauseClock();
    quiz.view = "ketqua";
    var ex = isExam(s), total = s.items.length;
    var right = s.items.filter(function (it) { return it.pick !== null && it.order[it.pick] === 0; });
    var wrong = s.items.filter(function (it) { return it.pick !== null && it.order[it.pick] !== 0; });
    var skip = s.items.filter(function (it) { return it.pick === null; });
    var pr = total ? right.length * 100 / total : 0, pw = total ? (ex ? wrong.length + skip.length : wrong.length) * 100 / total : 0;
    veSoOn();
    var con = s.onTap ? denHan(s.d.ma_mon).length : 0;
    var redo = ex ? wrong.concat(skip) : s.onTap ? [] : wrong, review = ex ? redo : wrong;
    var h = '<div class="quiz-top"><button class="btn q-ve" id="ve-chuong">' + LUI + "<span>Các " + unitOf(s.d.ma_mon) + " " + esc(s.d.mon) + "</span></button></div>"
      + '<section class="panel score"><h2>' + esc(s.title) + "</h2>"
      + (s.timeUp ? '<p class="warn">Hết giờ, bài đã được nộp tự động.</p>' : "")
      + '<div class="score-vong" style="--ok-p:' + pr + ";--bad-p:" + (pr + pw) + '"><b id="so-dung">0</b><span>/' + total + " câu</span></div>"
      + '<p class="score-msg">' + scoreMsg(pr) + "</p>"
      + '<div class="stats"><span class="ans-ok"><b>' + right.length + "</b>đúng</span>"
      + (ex ? '<span class="ans-bad"><b>' + (wrong.length + skip.length) + "</b>sai" + (skip.length ? " (bỏ trống " + skip.length + ")" : "") + "</span>"
            : '<span class="ans-bad"><b>' + wrong.length + "</b>sai</span>" + (skip.length ? '<span class="muted"><b>' + skip.length + "</b>chưa làm</span>" : ""))
      + (s.finished && s.ms ? '<span class="muted"><b>' + Math.max(1, Math.round(s.ms / 60000)) + "</b>phút</span>" : "") + "</div>";
    if (s.kind === "thi") {
      var by = {};
      s.items.forEach(function (it) { var b = by[it.chId] || (by[it.chId] = { d: 0, t: 0 }); b.t++; if (it.pick !== null && it.order[it.pick] === 0) b.d++; });
      h += '<div class="stack"><b class="small">Theo ' + unitOf(s.d.ma_mon) + '</b><ul class="by-chap">' + s.d.chuong.filter(function (c) { return by[c.id]; }).map(function (c) {
        var b = by[c.id];
        return '<li><span class="badge sm">' + esc(chapLabel(c, chapPos(s.d, c))) + '</span><span class="by-name">' + esc(chapShort(c)) + '</span><span class="by-score">' + b.d + "/" + b.t + '</span><span class="meter"><i style="width:' + (b.d * 100 / b.t) + '%"></i></span></li>';
      }).join("") + "</ul></div>";
    }
    h += '<div class="row-actions">'
      + (redo.length ? '<button class="btn primary" id="lai-sai">Làm lại ' + redo.length + " câu sai</button>" : "")
      + (!ex && skip.length ? '<button class="btn' + (redo.length ? "" : " primary") + '" id="lam-tiep">Làm tiếp ' + skip.length + " câu chưa làm</button>" : "")
      + (s.onTap ? (con ? '<button class="btn primary" id="on-tiep">Ôn tiếp ' + Math.min(con, LUOT_ON) + " câu</button>" : "") + '<a class="btn' + (con ? "" : " primary") + '" href="#hom-nay">Về Hôm nay</a>'
        : s.kind === "thi" ? '<button class="btn" id="thi-lai">' + (s.exam && s.exam.de ? "Thi lại đề này" : "Thi lại đề mới") + '</button>' : '<button class="btn" id="lai-het">Làm lại cả ' + unitOf(s.d.ma_mon) + "</button>") + "</div></section>";
    function xemLai(it) {
        var q = it.q, sk = it.pick === null;
        return '<div class="review-item"><div class="review-top"><div class="review-q">' + qrich(q.hoi) + "</div>" + heartBtn(s.d.ma_mon, q.id) + "</div>" + qbody(q, true, "")
          + (sk ? (ex ? '<div class="ans-bad">Bỏ trống, tính là sai</div>' : "") : '<div class="da ans-bad">' + MARK_BAD + '<span><span class="an-doc">Bạn chọn: </span>' + (isFill(q) ? esc(it.text || "") : fixedKey(q, it.order[it.pick]) + rich(q.dap_an[it.order[it.pick]])) + "</span></div>")
          + '<div class="da ans-ok">' + MARK_OK + '<span><span class="an-doc">Đáp án đúng: </span>' + fixedKey(q, 0) + rich(q.dap_an[0]) + "</span></div>" + (isFill(q) ? fillAlt(q) : "") + '<div class="muted">' + bold(q.giai_thich) + "</div>" + loiHTML(q) + "</div>";
    }
    if (review.length) h += '<section class="stack"><h2>Cần xem lại</h2><div class="review">' + review.map(xemLai).join("") + "</div></section>";
    if (!ex && skip.length) h += '<details class="chua-lam"><summary>Xem đáp án ' + skip.length + ' câu chưa làm</summary><div class="review">' + skip.map(xemLai).join("") + "</div></details>";
    render(h, "ketqua"); top();
    wireHearts(main);
    countUp(document.getElementById("so-dung"), right.length);
    document.getElementById("ve-chuong").onclick = function () { chapters(s.d.ma_mon); top(); };
    var b = document.getElementById("lai-het"); if (b) b.onclick = function () { start(s.d, s.ch); top(); };
    b = document.getElementById("on-tiep"); if (b) b.onclick = function () { onHomNay(s.d.ma_mon); };
    b = document.getElementById("thi-lai");
    if (b) b.onclick = function () { var c = load("thi-cai-dat:" + s.d.ma_mon); if (s.exam && s.exam.de && findChapter(s.d, s.exam.de)) startPaper(s.d, findChapter(s.d, s.exam.de)); else if (c) startExam(s.d, c); else examSetup(s.d.ma_mon); };
    b = document.getElementById("lai-sai");
    if (b) b.onclick = function () {
      function lai() {
        if (s.kind === "thi") startRetryList(s.d, redo, s);
        else { start(s.d, s.ch, redo.map(function (it) { return it.q.id; })); top(); }
      }
      if (s.finished) lai();
      else modal({ title: "Bỏ lượt đang làm dở?", body: "<p>Còn <b>" + skip.length + "</b> câu chưa làm. Làm lại câu sai bây giờ sẽ bỏ lượt này.</p>", okText: "Làm lại câu sai", onOk: lai });
    };
    b = document.getElementById("lam-tiep");
    if (b) b.onclick = function () { quiz.view = "quiz"; s.cur = s.items.indexOf(skip[0]); save(); renderQuiz(0); top(); };
  }

  /* ================= TÀI LIỆU ================= */
  var docsMon = null;
  function docs() {
    render('<p class="loading">Đang tải...</p>', "loading");
    taiRoi(getRegistry(), function (reg) {
      if (docsMon && findSubject(docsMon)) return docsSubject(docsMon);
      var h = "<h1>Tài liệu môn học</h1>";
      var ky = kyHoc().mon;
      [1, 0].forEach(function (k) {
        var list = reg.mon.filter(function (m) { return khuOf(m) !== "toeic" && ky.indexOf(m.ma_mon) >= 0 === !!k; });
        if (!list.length) return;
        h += '<section class="stack"><h2 class="nhom">' + (k ? "Môn học kỳ này" : ky.length ? "Các môn khác" : "Tất cả môn") + '</h2><div class="pos nho">'
          + list.map(function (m) { var n = (m.tai_lieu || []).length; return oMon(m, { attr: 'data-mon="' + esc(m.ma_mon) + '"', tat: !n, sub: n ? n + " tài liệu" : "Chưa có tài liệu" }); }).join("") + "</div></section>";
      });
      render(h, "tai-lieu");
      main.querySelectorAll("[data-mon]").forEach(function (b) { b.addEventListener("click", function () { docsSubject(b.getAttribute("data-mon")); top(); }); });
    });
  }
  function docsSubject(ma) {
    var m = findSubject(ma); docsMon = ma;
    var p = m.file_cau_hoi ? getSubject(m).catch(function () { return null; }) : Promise.resolve(null);
    taiRoi(p, function (d) {
      var list = m.tai_lieu || [];
      var h = '<div class="crumbs"><button class="link-btn" id="ve-tl">' + LUI + 'Tài liệu</button><span>/</span><span>' + esc(m.ten) + "</span></div>"
        + '<header class="dau" style="--c:' + monMau(m) + '">' + hinhMon(m) + "<h1>" + esc(m.ten) + '</h1><span class="po-sub">' + list.length + ' tài liệu</span></header><div class="ocs giay" style="--c:' + monMau(m) + '">';
      list.forEach(function (t) {
        var ch = d && t.chuong ? findChapter(d, t.chuong) : null;
        h += oChuong({ href: t.file, so: ch ? chapLabel(ch, chapPos(d, ch)) : "PDF", ten: ch && t.loai === "Tóm tắt" ? chapShort(ch) : t.ten, sub: t.loai && t.loai !== "Tóm tắt" ? esc(t.loai) : "" });
      });
      h += "</div>";
      render(h, "tai-lieu:" + ma);
      document.getElementById("ve-tl").onclick = function () { docsMon = null; docs(); top(); };
    });
  }

  /* ================= HÔM NAY =================
     Trang mở đầu của người đã học: việc hôm nay, đường tới kỳ thi và lịch từng ngày. Phần tính nằm ở ke-hoach.js.
     "hoc:ngay" = { ngày: { mã máy: { ma_mon: số câu } } }; "hoc:thi" = { ma_mon: "2026-12-31" }; "hoc:bo" = { ma_mon: { id chương không thi: 1 } };
     "hoc:cai-dat" = { cap: phút học mỗi ngày, ava: ma_mon của hình đại diện } */
  /* mo = môn đang mở trên đường tới kỳ thi (null: máy tự chọn, "": đã đóng), sua = đang chọn chương thi, ke = điện thoại đang mở lịch, tu = ngày đầu của 7 ngày đang xem */
  var hn = { mo: null, sua: false, ngay: null }, MUC_TIEU = 5, THI_TU = "2026-12-01", THI_DEN = "2030-12-31";
  function maMay() { var m = load("dong-bo:may"); if (!m) { m = Math.random().toString(36).slice(2, 8); store("dong-bo:may", m); } return m; }
  /* Ngày đầu có bộ đếm "hoc:ngay". Từ hôm đó về trước lấy thêm theo Lịch sử; sau đó thì không, vì Lịch sử tính cả lượt làm vào ngày làm xong và cả câu bỏ trống. */
  var DEM_TU = Date.UTC(2026, 11, 26) / 864e5;
  function demCau(ma) {
    var a = load("hoc:ngay") || {}, n = homNay(), may = maMay(), d = a[n] || (a[n] = {}), x = d[may] || (d[may] = {});
    x[ma] = (x[ma] || 0) + 1; store("hoc:ngay", a);
  }
  /* Số câu đã làm trong ngày n, của một môn hoặc mọi môn. */
  function cauNgay(n, ma) {
    var d = (load("hoc:ngay") || {})[n] || {}, t = 0;
    Object.keys(d).forEach(function (may) { Object.keys(d[may]).forEach(function (k) { if (!ma || k === ma) t += d[may][k]; }); });
    return ma || n > DEM_TU ? t : Math.max(t, (load("lich-su") || []).reduce(function (s, r) { return s + (ngaySo(new Date(r.t)) === n ? r.tong : 0); }, 0));
  }
  /* Ngày đã lưu nằm ngoài THI_TU - THI_DEN coi như chưa đặt: kế hoạch chia theo từng ngày, năm 202612 là treo web */
  function ngayThi(ma) { if (khuOfCode(ma) !== "toeic" && kyHoc().mon.indexOf(ma) < 0) return 0; var s = (load("hoc:thi") || {})[ma], p = s && s.length === 10 && s >= THI_TU && s <= THI_DEN && s.split("-"); return p ? Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5 : 0; }
  function daHoc() { return !!(load("lich-su") || load("hoc:ngay") || load("hoc:thi") || load("hoc:ky")); }
  function caiDat(o) {
    var c = load("hoc:cai-dat") || {}, k;
    if (o) { for (k in o) c[k] = o[k]; store("hoc:cai-dat", c); }
    return { cap: c.cap || 60, ava: c.ava || "" };
  }
  /* Phút cho một câu mới, theo tốc độ các bài đã làm xong */
  function phutCau() {
    var g = 0, n = 0; (load("lich-su") || []).forEach(function (r) { if (r.giay) { g += r.giay; n += r.tong; } });
    return n < 50 ? .7 : Math.min(2, Math.max(.3, g / n / 60));
  }
  /* Tình hình một môn: từng chương, câu mới (chương nên học trước lên đầu), câu cũ cần ôn, số phút việc còn lại */
  /* Chương hoàn thành khi đúng từ 80% số câu: lấy lần làm trọn chương gần nhất, hoặc số câu mà lần trả lời gần nhất là đúng (làm lại câu sai cũng được cộng). */
  function tinhHinh(m, d) {
    var ma = m.ma_mon, nay = homNay(), thi = ngayThi(ma), con = thi ? thi - nay : 0, lich = load("on-nho:" + ma) || {}, sai = statsAll()[ma] || {}, bo = (load("hoc:bo") || {})[ma] || {}, den = {}, t = phutCau();
    var x = { m: m, d: d, con: con, thi: thi, ch: [], moi: [], cu: denHan(ma), ht: 0, tong: 0 }, chua = [], sapToi = 0, idBo = {}, coCau = {};
    x.cu.forEach(function (id) { den[id] = 1; });
    d.chuong.forEach(function (ch) {
      if (!ch.cau.length) return;
      var c = { ch: ch, n: ch.cau.length, dung: 0, moi: [], bo: !!bo[ch.id], p: load(progKey(d, ch)) }, xong = load("diem:" + ma + ":" + ch.id), lam = {}, trong = [];
      if (c.p) c.p.ids.forEach(function (id, i) { if (c.p.picks[i] !== null) lam[id] = 1; });
      ch.cau.forEach(function (q) {
        var r = lich[q.id]; coCau[q.id] = 1;
        if (c.bo) idBo[q.id] = 1;
        if (r && r[0]) c.dung++;                       /* sai thì giãn cách về 0 */
        if (!r && !sai[q.id] && !lam[q.id]) { trong.push(q.id); return; }
        if (c.bo) return;
        if (!r && !sai[q.id]) chua.push(q.id);          /* làm từ trước khi có lịch ôn */
        else if (r && !den[q.id] && con > 0 && KeHoach.han(r, thi, nay) < nay + Math.max(1, con - 1)) sapToi++;
      });
      /* Câu chưa có lịch ôn: là câu mới, trừ khi chương đã làm trọn từ trước khi có lịch ôn. Chương thêm câu sau đó thì câu mới nằm cuối. */
      var k = xong ? Math.max(0, trong.length - Math.max(0, c.n - xong.tong)) : 0;
      c.moi = trong.slice(k);
      if (!c.bo) chua = chua.concat(trong.slice(0, k));
      if (xong) c.dung = Math.max(c.dung, Math.min(c.n, xong.dung));
      c.pt = Math.floor(c.dung * 100 / c.n); c.ht = c.pt >= 80;
      x.ch.push(c);
      if (!c.bo) { x.tong++; if (c.ht) x.ht++; }
    });
    x.cu = x.cu.filter(function (id) { return coCau[id] && !idBo[id]; }).concat(chua);
    var hoc = x.ch.filter(function (c) { return !c.bo && c.moi.length; });
    /* chương chưa hoàn thành học trước: đang làm dở, rồi đã làm một phần, rồi chưa đụng tới */
    function bac(c) { return (c.ht ? 3 : 0) + (c.p ? 0 : c.moi.length < c.n ? 1 : 2); }
    hoc.sort(function (a, b) { return bac(a) - bac(b) || x.ch.indexOf(a) - x.ch.indexOf(b); });
    x.tiep = hoc[0] || null;
    if (x.tiep) x.moi = x.tiep.moi;
    hoc.forEach(function (c) { if (c !== x.tiep) x.moi = x.moi.concat(c.moi); });
    x.nay = x.moi.length * t + x.cu.length * t * .6;
    x.viec = x.nay + (sapToi + (con > 2 ? x.moi.length : 0)) * t * .6;
    x.xong = cauNgay(nay, ma) * t;
    return x;
  }
  /* Các câu cho một lượt: khoảng 1/3 thời gian ôn câu cũ, còn lại là câu mới */
  function luotOn(x, phut) {
    var t = phutCau(), nCu = Math.min(x.cu.length, Math.round(phut * (x.moi.length ? .3 : 1) / (t * .6))), nMoi = Math.min(x.moi.length, Math.round((phut - nCu * t * .6) / t));
    nCu = Math.min(x.cu.length, Math.max(nCu, Math.round((phut - nMoi * t) / (t * .6))));
    return { cu: x.cu.slice(0, nCu), moi: x.moi.slice(0, nMoi) };
  }
  /* "phan-hom-nay" = { dau: các lựa chọn lúc chia, v: [{ ma, thu, p: phút }] } */
  function dauPhan() { return JSON.stringify([homNay(), caiDat().cap, load("hoc:thi"), load("hoc:bo"), kyHoc().mon]); }
  /* Số phút còn lại của một phần, 0 = xong; còn lẻ vài câu thì coi như xong */
  function conPhan(v) {
    var da = cauNgay(homNay(), v.ma) * phutCau(), con = v.p - da;
    return da && con < (v.thu ? v.p / 2 : 2.5) ? 0 : con;
  }
  function tron(p) { return Math.max(5, Math.round(p / 5) * 5); }
  function gioPhut(p) { p = tron(p); return p < 60 ? p + "\u00a0phút" : Math.floor(p / 60) + "\u00a0giờ" + (p % 60 ? " " + p % 60 + "\u00a0phút" : ""); }
  function tenMon(m) { return khuOf(m) === "toeic" ? "TOEIC " + tName(m) : m.ten; }
  /* Tên gọn trong ô lịch: OOP giữ nguyên, Mạng máy tính thành MMT, Toán học tổ hợp thành TTH */
  function tenGon(m) { var t = tenMon(m).split(/[\s-]+/).filter(function (w) { return w !== "học"; }); return t.length < 2 ? t[0].slice(0, 6) : t.map(function (w) { return /^\d/.test(w) ? w : w[0].toUpperCase(); }).join("").slice(0, 6); }

  function homNayView() {
    if (lastView !== "hom-nay") render('<p class="loading">Đang tải...</p>', "loading");
    taiRoi(getRegistry(), function (reg) {
      var ky = kyHoc().mon, ms = reg.mon.filter(function (m) { return ky.indexOf(m.ma_mon) >= 0; });
      return taiRoi(Promise.all(ms.map(getSubject)), function (ds) { veHomNay(ms, ds); });
    });
  }
  /* Hai phần: việc hôm nay và đường tới kỳ thi (hàng ngày với số phút học, rồi mỗi môn một hàng: còn mấy ngày, tiến độ). Bấm ngày hay môn mới hiện chi tiết. */
  function veHomNay(ms, ds) {
    var same = lastView === "hom-nay", y = window.scrollY, mo = same && document.getElementById("hn-chon") && !document.getElementById("hn-chon").hidden, xs, ke, viec, thi;
    var THU = ["Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"], T = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], nay = homNay();
    function $(id) { return document.getElementById(id); }
    render('<header class="hn-dau"><button class="hn-ava" id="hn-ava" aria-expanded="' + !!mo + '" aria-controls="hn-chon" aria-label="Đổi ảnh đại diện" title="Đổi ảnh đại diện"></button><div class="hn-chao"><p class="muted" id="hn-ngay"></p><h1 id="hn-loi"></h1></div>'
      + '<div class="hn-tuan"><div id="hn-tuan"></div><p class="small muted" id="hn-muc"></p></div></header><div class="hn-chon" id="hn-chon"' + (mo ? "" : " hidden") + "></div>"
      + '<section class="hn-nay" aria-label="Việc hôm nay"><ul class="hn-viec" id="hn-viec"></ul><div class="hn-nut" id="hn-nut"></div></section>'
      + '<section class="hn-duong"' + (ms.length ? "" : " hidden") + '><div class="hn-muc-dau"><h2>Đường tới kỳ thi</h2><p id="hn-bao" role="status"></p><label class="hn-moi" id="hn-cap-khung"><span>Mỗi ngày học</span><select id="hn-cap"></select></label><button class="btn" id="hn-nhap" data-nhap></button></div>'
      + '<div id="hn-tuyen-khung"><div class="hn-tuyen" id="hn-tuyen"></div></div><div class="hn-xem" id="hn-xem" aria-live="polite"></div><ul class="hn-ds" id="hn-ds"></ul><p class="hn-doi"><button class="link-btn" data-chon-mon>Đổi môn kỳ này</button></p></section>', "hom-nay");

    function mau(m) { return "--c:" + monMau(m); }
    function thuNgay(n) { return THU[(n + 3) % 7]; }                /* 1/1/1970 là thứ năm */
    function thuoc(d) { return d ? thuNgay(nay + d) : "Hôm nay"; }
    function dauTrang() {
      var c = DongBo.chu(), ava = caiDat().ava, am = ava && findSubject(ava), thu = (nay + 3) % 7, so = 0, h = "", i, n;
      var ten = c && c.ten ? c.ten.trim().split(/\s+/) : ["bạn"];
      $("hn-ngay").textContent = "Chào " + (ten.length > 2 ? ten[ten.length - 1] : ten.join(" ")) + ", " + thuNgay(nay).toLowerCase() + " " + ngayThang(nay);
      for (i = 0; i < 7; i++) {
        n = i > thu ? 0 : cauNgay(nay - thu + i); if (n) so++;
        h += '<span class="hn-n' + (n ? " co" : "") + (i === thu ? " nay" : i > thu ? " toi" : "") + '"' + (i > thu ? "" : ' title="' + n + ' câu"') + "><b>" + (n || "") + "</b>" + T[i] + "</span>";
      }
      $("hn-tuan").innerHTML = h;
      $("hn-muc").innerHTML = so >= MUC_TIEU ? "<b>Đủ " + MUC_TIEU + " ngày tuần này</b>" : "<b>" + so + "/" + MUC_TIEU + " ngày</b> tuần này";
      $("hn-ava").className = "hn-ava ava"; $("hn-ava").innerHTML = anhTk(c, am && ava);
      $("hn-ava").style.cssText = am ? "--c:" + monMau(am) : "";
      veTaiKhoan();
      $("hn-chon").innerHTML = '<p class="small muted">' + (c || !DongBo.bat() ? "Chọn ảnh đại diện." : 'Chọn một hình, hoặc <button class="link-btn" data-tk>đăng nhập</button> để dùng ảnh Google của bạn.') + "</p>"
        + (c && c.anh ? '<button class="ava" data-ava="" aria-pressed="' + !am + '" aria-label="Ảnh Google">' + anhTk(c) + "</button>" : "")
        + registry.mon.filter(function (m) { return (window.MINH_HOA || {})[m.ma_mon]; }).map(function (m) { return '<button data-ava="' + esc(m.ma_mon) + '" style="--c:' + monMau(m) + '" aria-pressed="' + (ava === m.ma_mon) + '" aria-label="' + esc(tenMon(m)) + '">' + anhTk(c, m.ma_mon) + "</button>"; }).join("");
    }
    /* Môn chưa có ngày thi: con = null, kế hoạch chia cho một ít mỗi ngày */
    function choKe(xs, dau) { return xs.map(function (x) { return { con: x.thi ? x.con : null, viec: x.viec + (dau ? x.xong : 0), xong: dau ? 0 : x.xong, nay: x.nay + (dau ? x.xong : 0) }; }); }
    function tinh() {
      xs = ms.map(function (m, i) { return tinhHinh(m, ds[i]); });
      ke = KeHoach.chia(choKe(xs), caiDat().cap, nay);
      thi = xs.map(function (x, i) { return i; }).filter(function (i) { return xs[i].thi && xs[i].con >= 0; }).sort(function (a, b) { return xs[a].con - xs[b].con || a - b; });
      /* Phần của hôm nay chia một lần rồi giữ tới hết ngày (chỉ chia lại khi đổi lịch thi, chương thi hay số phút), trừ dần theo số câu đã làm.
         Tính lại mỗi lần mở trang thì học xong một môn lại hiện thêm việc. */
      var phan = load("phan-hom-nay"), dau = dauPhan();
      if (!phan || phan.dau !== dau) {
        phan = { dau: dau, v: (KeHoach.chia(choKe(xs, true), caiDat().cap, nay).lich[0] || []).map(function (v) { return { ma: ms[v.i].ma_mon, thu: v.thu, le: v.p, p: tron(v.p) }; }) };
        /* làm tròn 5 phút thì tổng bị lệch: dồn phần lệch vào phần dài nhất */
        var dai = phan.v.slice().sort(function (a, b) { return b.p - a.p; })[0];
        if (dai) dai.p = Math.max(5, dai.p + Math.round(phan.v.reduce(function (s, v) { return s + v.le - v.p; }, 0) / 5) * 5);
        store("phan-hom-nay", phan);
      }
      viec = [];
      phan.v.forEach(function (v) {
        var i = ms.map(function (m) { return m.ma_mon; }).indexOf(v.ma), con = i < 0 ? 0 : conPhan(v);
        if (!con || !v.thu && !xs[i].moi.length && !xs[i].cu.length) return;
        viec.push({ i: i, thu: v.thu, p: tron(con) });
      });
    }
    /* Chưa có ngày thi, hoặc hôm nay đã xong phần: gợi ý bài đang dở, rồi môn vừa học gần nhất */
    function macDinh() {
      var gan = (load("lich-su") || [])[0];
      function hang(i) { return (xs[i].con > 0 ? xs[i].con : 1e3) + (xs[i].tiep && xs[i].tiep.p ? -.5 : 0) + (gan && gan.ma === ms[i].ma_mon ? -.2 : 0); }
      return xs.map(function (x, i) { return i; }).filter(function (i) { return (!xs[i].thi || xs[i].con > 0) && (xs[i].moi.length || xs[i].cu.length); }).sort(function (a, b) { return hang(a) - hang(b); }).slice(0, 4).map(function (i) { return { i: i, p: 20 }; });
    }
    function moLuot(x, p) {
      var l = luotOn(x, p);
      if (l.cu.length + l.moi.length) batDauOn(x.m, x.d, l.cu.concat(l.moi)); else toast("Môn này hôm nay không còn câu cần ôn.");
    }
    function moThi(m) { quiz = { view: "thi", mon: m.ma_mon, khu: khuOf(m), tuLich: 1 }; location.hash = KHU[quiz.khu].hash; }

    /* ----- Việc hôm nay ----- */
    function veViec() {
      var xong = xs.map(function (x, i) { return i; }).filter(function (i) { return (xs[i].con > 0 || !xs[i].thi) && xs[i].xong && !viec.some(function (v) { return v.i === i; }); });
      var homThi = thi.filter(function (i) { return !xs[i].con; }), goiY = !viec.length, dsV = goiY ? macDinh().filter(function (v) { return xong.indexOf(v.i) < 0; }) : viec, tong = viec.reduce(function (s, v) { return s + v.p; }, 0), soMon = viec.filter(function (v, k) { return viec.findIndex(function (w) { return w.i === v.i; }) === k; }).length;
      var h1 = homThi.length ? "Hôm nay thi " + homThi.map(function (i) { return esc(tenMon(ms[i])); }).join(" và ") + "." : !goiY ? (xong.length ? "Còn " : "Hôm nay học ") + gioPhut(tong) + ", " + soMon + " môn." : xong.length ? "Xong phần hôm nay." : thi.length ? "Hôm nay được nghỉ." : ms.length ? "Hôm nay học gì?" : "Kỳ này bạn học môn nào?";
      $("hn-loi").innerHTML = h1;
      $("hn-viec").style.setProperty("--n", dsV.length + xong.length);
      $("hn-viec").innerHTML = dsV.map(function (v, k) {
        var x = xs[v.i], l = luotOn(x, v.p), n = l.cu.length + l.moi.length;
        return '<li style="' + mau(x.m) + '"><button data-viec="' + k + '">' + hinhMon(x.m) + "<b>" + (v.thu ? "Thi thử " : "") + esc(tenMon(x.m)) + '</b><span class="hn-gi">' + (v.thu ? "Trộn câu của mọi chương sẽ thi" : esc(x.tiep && l.moi.length ? chapShort(x.tiep.ch) : "Ôn lại câu cũ"))
          + "</span><em>" + (goiY ? n + " câu" : v.p + " phút") + "</em>" + PLAY + "</button></li>";
      }).join("") + xong.map(function (i) {
        return '<li class="xong" style="' + mau(ms[i]) + '"><p>' + hinhMon(ms[i]) + "<b>" + esc(tenMon(ms[i])) + '</b><em>Xong, ' + cauNgay(nay, ms[i].ma_mon) + ' câu</em><svg class="hn-tich" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg></p></li>';
      }).join("");
      $("hn-nut").innerHTML = (ms.length ? "" : '<button class="btn primary" data-chon-mon>Chọn môn</button>') + (dsV.length ? '<button class="btn primary" data-viec="0">' + PLAY + (goiY ? "Học thêm" : "Bắt đầu học") + "</button>" : "")
        + (dsV.length && !dsV[0].thu && dsV[0].p > 10 ? '<button class="btn" data-nhanh>Chỉ có 10 phút</button>' : "")
        + "<p>" + (thi.length ? "" : ms.length ? "Có lịch thi thì điền vào, web sẽ chia việc tới hôm thi." : "Web sẽ chia việc mỗi ngày cho các môn bạn chọn.") + "</p>";
      viec.ds = dsV;
    }

    /* ----- Đường tới kỳ thi ----- */
    function veDuong() {
      var cd = caiDat(), b = $("hn-bao"), can;
      $("hn-cap").innerHTML = [30, 60, 90, 120, cd.cap].filter(function (p, k, a) { return a.indexOf(p) === k; }).map(function (p) { return '<option value="' + p + '"' + (cd.cap === p ? " selected" : "") + ">" + gioPhut(p) + "</option>"; }).join("");
      $("hn-xem").hidden = $("hn-tuyen-khung").hidden = !thi.length;
      $("hn-nhap").textContent = thi.length ? "Sửa lịch thi" : "Nhập lịch thi";
      if (!thi.length) b.innerHTML = "";
      else if (ke.thieu.length) {
        can = KeHoach.canPhut(choKe(xs));
        b.innerHTML = '<b class="ans-bad">Chưa kịp ' + (ke.thieu.length > 2 ? ke.thieu.length + " môn" : ke.thieu.map(function (t) { return esc(tenMon(ms[t.i])); }).join(", ")) + ".</b> " + (can && can <= 180 ? 'Cần <button class="link-btn" data-cap="' + can + '">học ' + gioPhut(can) + " mỗi ngày</button>." : "Hãy bỏ bớt chương không thi.");
      } else { can = thi.filter(function (i) { return xs[i].con; }).length; b.innerHTML = can ? '<b class="ans-ok">Kịp hết ' + can + " môn</b>" : ""; }
      veTuyen(); veXem(); veDs();
    }
    /* Từng ngày từ hôm nay tới ngày thi cuối (ít nhất 16 ngày), ngày thi tô màu môn; bên dưới là số phút học, các ngày bằng nhau gộp một khúc.
       shortcut: vẽ tối đa 120 ngày; cần xem xa hơn thì chuyển sang vẽ theo tuần. */
    function veTuyen() {
      if (!thi.length) { $("hn-tuyen").innerHTML = ""; return; }
      var n = Math.min(120, Math.max(16, xs[thi[thi.length - 1]].con + 1)), h = "", thang = "", hoc = "", tu = 0, dau = 0, d;
      function phut(d) { return Math.round(viecNgay(d).reduce(function (s, v) { return s + v.p; }, 0) / 5) * 5; }
      if (hn.ngay >= n) hn.ngay = null;
      for (d = 0; d < n; d++) {
        var ho = thi.filter(function (i) { return xs[i].con === d; }), ng = new Date((nay + d) * 864e5), t = (nay + d + 3) % 7;
        if (d === n - 1 || new Date((nay + d + 1) * 864e5).getUTCDate() === 1) { if (d - tu) thang += '<span style="grid-column:' + (tu + 1) + "/" + (d + 2) + '"><b>Tháng ' + (ng.getUTCMonth() + 1) + "</b></span>"; tu = d + 1; }
        h += '<button class="hn-o' + (d ? "" : " nay") + (ho.length ? " thi" : "") + (t === 6 ? " cn" : "") + '" data-ngay="' + d + '" aria-pressed="' + (hn.ngay === d) + '" title="' + thuoc(d) + '" aria-label="' + thuoc(d) + " " + ngayThang(nay + d) + ho.map(function (i) { return ", thi " + esc(tenMon(ms[i])); }).join("") + '"' + (ho.length ? ' style="' + mau(ms[ho[0]]) + '"' : "") + "><b>" + ng.getUTCDate() + (ho.length ? "<small>" + ho.map(function (i) { return esc(tenGon(ms[i])); }).join(" ") + "</small>" : "") + "</b></button>";
        if (d === n - 1 || phut(d + 1) !== phut(d)) {
          if (phut(d)) hoc += '<span style="grid-column:' + (dau + 1) + "/" + (d + 2) + '"><b>' + (d - dau > 5 ? "Học " + gioPhut(phut(d)) + " mỗi ngày" : phut(d) + "'") + "</b></span>";
          dau = d + 1;
        }
      }
      $("hn-tuyen").style.cssText = "--n:" + n;
      $("hn-tuyen").innerHTML = '<div class="hn-hang hn-thang" aria-hidden="true">' + thang + '</div><div class="hn-hang" role="group" aria-label="Chọn ngày để xem việc">' + h + '</div><div class="hn-hang hn-hoc">' + hoc + "</div>";
    }
    /* Việc của ngày đang chọn, ngay dưới lịch */
    function veXem() {
      var d = hn.ngay;

      $("hn-xem").innerHTML = d === null ? '<p class="muted">Bấm một ngày để xem hôm đó học gì.</p>' : "<p><b>" + thuoc(d) + "</b> " + ngayThang(nay + d) + "</p>" + theNgay(d);
    }
    /* Mỗi môn một hàng: còn mấy ngày, hoàn thành mấy chương (mỗi khúc của thanh là một chương), hôm nay học bao lâu. Môn chưa có ngày thi thì bấm để thêm ngày. */
    function veDs() {
      function hang(i) { var x = xs[i]; return !x.thi ? 1e4 : x.con < 0 ? 1e5 : x.con; }
      $("hn-ds").innerHTML = ms.map(function (m, i) { return i; }).sort(function (a, b) { return hang(a) - hang(b) || a - b; }).map(function (i) {
        var x = xs[i], ma = esc(x.m.ma_mon), mo = x.thi && hn.mo === x.m.ma_mon, p = viec.reduce(function (s, v) { return s + (v.i === i ? v.p : 0); }, 0);
        return '<li style="' + mau(x.m) + '"><button class="hn-m" ' + (x.thi ? 'data-mo="' + ma + '" aria-expanded="' + mo + '"' : 'data-nhap="' + ma + '"') + ">" + hinhMon(x.m) + '<span class="hn-m-ten"><b>' + esc(tenMon(x.m)) + "</b><small>" + (x.thi ? "Thi " + thuNgay(x.thi).toLowerCase() + ", " + ngayThang(x.thi) : "Chưa có ngày thi") + "</small></span>"
          + '<span class="hn-m-con">' + (!x.thi ? '<em class="btn">Thêm ngày</em>' : x.con < 0 ? "Đã thi" : x.con ? "<b>" + x.con + "</b> ngày nữa" : "<b>Thi</b> hôm nay") + "</span>"
          + '<span class="hn-m-tien"><span class="hn-thanh">' + x.ch.filter(function (c) { return !c.bo; }).map(function (c) { return '<i class="' + (c.ht ? "ht" : "") + '" style="--p:' + c.pt + '%"></i>'; }).join("") + "</span><small>" + (x.tong ? "Hoàn thành <b>" + x.ht + "/" + x.tong + "</b> " + unitOf(x.m.ma_mon) : "Chưa chọn " + unitOf(x.m.ma_mon) + " nào") + "</small></span>"
          + '<span class="hn-m-nay">' + (x.thi && x.con <= 0 ? "" : (p ? "<b>" + gioPhut(p) + "</b>" : x.xong ? "<b>Xong</b>" : "<b>Nghỉ</b>") + " hôm nay") + "</span></button>" + (mo ? chiTiet(x, i) : "") + "</li>";
      }).join("");
    }
    /* Môn đang mở: các chương sẽ thi, vòng quanh số chương là phần trăm câu đúng */
    function chiTiet(x, i) {
      var dv = unitOf(x.m.ma_mon), b = x.ch.filter(function (c) { return !c.bo; });
      return '<div class="hn-ct"><div class="hn-ch-dau"><h3>' + (hn.sua ? "Chọn " + dv + " sẽ thi" : b.length + " " + dv + " sẽ thi") + "</h3>" + (hn.sua ? '<button class="link-btn" data-het>' + (b.length === x.ch.length ? "Bỏ hết" : "Chọn hết") + '</button><button class="btn" data-sua>Xong</button>'
          : '<button class="link-btn" data-sua>Chọn ' + dv + "</button>" + (x.con > 0 ? '<span class="row-actions"><button class="btn" data-thu="' + i + '">Thi thử</button><button class="btn primary" data-hoc="' + i + '">' + PLAY + "Học</button></span>" : "")) + "</div>"
        + '<div class="hn-ch">' + (hn.sua ? x.ch : b).map(function (c) {
          var so = esc(chapLabel(c.ch, chapPos(x.d, c.ch))), t = "<b" + (so.length > 3 ? ' class="dai"' : "") + ">" + so + "</b><span>" + esc(chapShort(c.ch)) + "</span>";
          return hn.sua ? '<label class="' + (c.bo ? "bo" : "") + '"><input type="checkbox" data-ch="' + esc(c.ch.id) + '"' + (c.bo ? "" : " checked") + ">" + t + "</label>"
            : '<p style="--p:' + c.pt + '" class="' + (c === x.tiep ? "hn-toi" : "") + '">' + t + (c.ht ? '<em class="ans-ok">Hoàn thành</em>' : "<em>" + (c.moi.length < c.n ? "Đúng " + c.pt + "%" : "") + "</em>") + "</p>";
        }).join("") + "</div>" + (b.length ? hn.sua ? "" : '<p class="small muted">Đúng từ 80% số câu thì ' + dv + " được tính là hoàn thành.</p>" : '<p class="muted">Chưa chọn ' + dv + " nào.</p>") + "</div>";
    }

    function viecNgay(d) { return d ? ke.lich[d] || [] : viec; }
    function theNgay(d) {
      var o = viecNgay(d), ho = thi.filter(function (i) { return xs[i].con === d; });
      return ho.map(function (i) { return '<span class="hn-the thi" style="' + mau(ms[i]) + '">Thi ' + esc(tenMon(ms[i])) + "</span>"; }).join("")
        + o.map(function (v) { var m = ms[v.i]; return '<span class="hn-the' + (v.thu ? " thu" : "") + '" style="' + mau(m) + '"><b>' + (v.thu ? "Thi thử " : "") + esc(tenMon(m)) + "</b><em>" + tron(v.p) + "'</em>" + (v.thu ? "" : "<small>" + esc(chuongNgay(v.i, d)) + "</small>") + "</span>"; }).join("")
        + (ho.length || o.length ? "" : '<small class="muted">' + (d > xs[thi[thi.length - 1]].con ? "Đã thi xong" : "Nghỉ") + "</small>");
    }
    /* Phần câu mới của môn i rơi vào ngày d, tính theo số phút môn đó đã học từ đầu kế hoạch */
    function chuongNgay(i, d) {
      var x = xs[i], tong = 0, tu = 0, p = 0, id = {}, ten = [];
      ke.lich.forEach(function (o, k) { o.forEach(function (v) { if (v.i === i && !v.thu) { tong += v.p; if (k < d) tu += v.p; if (k === d) p = v.p; } }); });
      if (!x.thi) tong = Math.max(tong, x.viec);       /* chưa có ngày thi: kế hoạch chỉ gồm một phần số câu mới */
      x.moi.slice(Math.floor(tu / tong * x.moi.length), Math.ceil((tu + p) / tong * x.moi.length)).forEach(function (q) { id[q] = 1; });
      x.ch.forEach(function (c) { if (c.moi.some(function (q) { return id[q]; })) ten.push(c.ch); });
      return ten.length ? (/^(Tuần|Bài) /.exec(ten[0].ten) || ["Chương "])[0] + ten.map(function (c) { return chapLabel(c, chapPos(x.d, c)); }).join(", ") : "Ôn câu cũ";
    }

    /* ----- Lịch thi: chọn một môn rồi gõ hay bấm ngày trên lịch, hoặc dán một lần nhiều môn; bấm Lưu mới ghi. Chỉ có các môn của kỳ này; chương sẽ thi cũng chọn ở đây ----- */
    function moLich(chon) {
      var cu = load("hoc:thi") || {}, cuBo = load("hoc:bo"), bo = load("hoc:bo") || {}, xemCh = false, tay = {}, doc = {}, tuDau = Math.max(nay, Date.parse(THI_TU) / 864e5), toi = Date.parse(THI_DEN) / 864e5, th;
      ms.forEach(function (m) { var n = ngayThi(m.ma_mon); if (n) tay[m.ma_mon] = n; });
      if (!chon) chon = (ms.filter(function (m) { return !tay[m.ma_mon]; })[0] || ms[0]).ma_mon;
      var w = modal({ title: "Lịch thi", okText: "Lưu lịch thi", cancelText: "Hủy", onOk: luu,
        body: '<input class="hn-go" id="hn-go" aria-label="Tìm môn hoặc dán lịch thi" placeholder="Tìm môn, hoặc dán lịch: xstk 11/1, mmt 14/1" autocomplete="off" spellcheck="false"><p class="small" id="hn-go-bao" role="status"></p>'
          + '<div class="hn-hai"><div class="hn-o-mon">' + ms.map(function (m) {
            return '<div data-m="' + esc(m.ma_mon) + '" style="' + mauL(m) + '"><button data-chon="' + esc(m.ma_mon) + '">' + hinhMon(m) + "<span><b>" + esc(tenMon(m)) + '</b><small></small></span></button><button class="icon-btn" data-xoa="' + esc(m.ma_mon) + '" aria-label="Bỏ ngày thi ' + esc(tenMon(m)) + '" title="Bỏ ngày thi">' + THUNG_RAC + "</button></div>";
          }).join("") + '<p class="muted" id="hn-khong" hidden>Không có môn nào tên như vậy.</p></div><div class="hn-phai" id="hn-phai"><label class="hn-nn"><span>Ngày thi <b id="hn-nn-ten"></b></span><input id="hn-nn" inputmode="numeric" placeholder="ngày/tháng" maxlength="10" autocomplete="off" aria-describedby="hn-nn-bao"></label><p class="small ans-bad" id="hn-nn-bao" role="status"></p><button class="hn-nut-ch" id="hn-nut-ch" data-xem-ch></button><div id="hn-lich-thang"></div></div></div>' });
      w.classList.add("hn-hop");
      var oNgay = w.querySelector("#hn-nn"), baoNgay = w.querySelector("#hn-nn-bao"), monMoi = "";
      function mauL(m) { return "--c:" + monMau(m); }
      function gop(ma) { return doc[ma] || tay[ma] || 0; }
      function dauThang(n) { var d = new Date(n * 864e5); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 864e5; }
      function thangSau(k) { var d = new Date(th * 864e5); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + k, 1) / 864e5; }
      function chonNgay(n) { delete doc[chon]; if (n) { tay[chon] = n; th = dauThang(n); } else delete tay[chon]; }
      /* vừa thêm ngày cho một môn: nhảy sang môn kế tiếp chưa có ngày để nhập liền tay */
      function sangMon() {
        var m = ms.slice(ms.indexOf(findSubject(chon))).concat(ms).filter(function (m) { return !gop(m.ma_mon) && !w.querySelector('[data-m="' + m.ma_mon + '"]').hidden; })[0];
        if (m) { chon = m.ma_mon; w.querySelector('[data-chon="' + chon + '"]').scrollIntoView({ block: "nearest" }); }
      }
      /* dangGo: đang gõ ngày thì không đụng vào ô đó */
      function ve(dangGo) {
        var m = findSubject(chon), dau = (th + 3) % 7, het = thangSau(1), h = "", n, o, d = new Date(th * 864e5);
        w.querySelectorAll("[data-m]").forEach(function (r) {
          var v = gop(r.dataset.m);
          r.className = (v ? "co" : "") + (r.dataset.m === chon ? " on" : "");
          r.querySelector("small").textContent = v ? thuNgay(v) + ", " + ngayThang(v) : "Chưa có ngày";
          r.querySelector("button").setAttribute("aria-pressed", r.dataset.m === chon);
        });
        for (n = th; n < het; n++) {
          o = ms.filter(function (k) { return gop(k.ma_mon) === n; }).sort(function (a, b) { return (b === m) - (a === m); });
          h += '<button data-n="' + n + '"' + (n === th ? ' style="grid-column:' + (dau + 1) + '"' : "") + (n < tuDau || n > toi ? " disabled" : "") + ' class="' + (n === nay ? "nay" : "") + (o[0] === m ? " on" : "") + '" aria-label="' + thuNgay(n) + " " + ngayThang(n) + o.map(function (k) { return ", thi " + esc(tenMon(k)); }).join("") + '"' + (o.length ? ' title="' + o.map(function (k) { return esc(tenMon(k)); }).join(", ") + '"' : "") + ">" + new Date(n * 864e5).getUTCDate()
            + "<span>" + o.map(function (k) { return '<i style="' + mauL(k) + '"></i>'; }).join("") + "</span></button>";
        }
        w.querySelector("#hn-phai").style.cssText = mauL(m);
        w.querySelector("#hn-nn-ten").textContent = tenMon(m);
        if (!dangGo) { n = gop(chon); oNgay.value = n ? ngayThang(n) + "/" + new Date(n * 864e5).getUTCFullYear() : ""; baoNgay.textContent = ""; w.querySelector("#modal-ok").disabled = false; }
        o = ds[ms.indexOf(m)].chuong.filter(function (c) { return c.cau.length; }); n = o.filter(function (c) { return !(bo[chon] || {})[c.id]; }).length;
        w.querySelector("#hn-nut-ch").innerHTML = "<span>Thi " + (n === o.length ? "cả " + n : n + "/" + o.length) + " chương</span><b>" + (xemCh ? "Xem lịch" : "Chọn chương") + "</b>";
        if (xemCh) {
          w.querySelector("#hn-lich-thang").innerHTML = '<div class="hn-chg">' + o.map(function (c) { var so = esc(chapLabel(c, chapPos(ds[ms.indexOf(m)], c))); return '<label><input type="checkbox" data-bc="' + esc(c.id) + '"' + ((bo[chon] || {})[c.id] ? "" : " checked") + "><b>" + so + "</b><span>" + esc(chapShort(c)) + "</span></label>"; }).join("") + "</div>";
          return;
        }
        w.querySelector("#hn-lich-thang").innerHTML = '<div class="hn-lt-dau"><button class="icon-btn" data-th="-1" aria-label="Tháng trước"' + (th <= tuDau ? " disabled" : "") + ">" + LUI + "</button><b>Tháng " + (d.getUTCMonth() + 1) + ", " + d.getUTCFullYear() + '</b><button class="icon-btn" data-th="1" aria-label="Tháng sau"' + (het > toi ? " disabled" : "") + ">" + LUI + '</button></div><div class="hn-lt">' + T.map(function (t) { return "<small>" + t + "</small>"; }).join("") + h + "</div>";
      }
      /* mở đúng tháng của môn đang chọn, chưa có ngày thì mở tháng của môn thi gần nhất */
      th = dauThang(gop(chon) >= tuDau ? gop(chon) : Object.keys(tay).map(function (ma) { return tay[ma]; }).filter(function (n) { return n >= tuDau; }).sort(function (a, b) { return a - b; })[0] || tuDau); ve();
      w.querySelector('[data-chon="' + chon + '"]').scrollIntoView({ block: "nearest" });
      w.addEventListener("click", function (e) {
        var b = e.target.closest("button"), g = b && b.dataset, moi, tim; if (!b) return;
        if ("xemCh" in g) { xemCh = !xemCh; tim = "#hn-nut-ch"; }
        else if (g.chon) { chon = g.chon; xemCh = false; if (gop(chon) >= tuDau) th = dauThang(gop(chon)); }
        else if (g.xoa) { delete doc[g.xoa]; delete tay[g.xoa]; chon = g.xoa; tim = '[data-chon="' + chon + '"]'; }
        else if (g.th) { th = thangSau(+g.th); tim = '[data-th="' + g.th + '"]:not(:disabled),[data-th]:not(:disabled)'; }
        else if (g.n) {
          moi = !gop(chon); chonNgay(+g.n); tim = '[data-n="' + g.n + '"]';
          if (moi) sangMon();
        } else return;
        ve(); b = tim && w.querySelector(tim); if (b) b.focus({ preventScroll: true });
      });
      w.addEventListener("change", function (e) {
        var id = e.target.dataset.bc, y = w.querySelector(".hn-chg"); if (!id) return;
        y = y.scrollTop; bo[chon] = Object.assign({}, bo[chon]);
        if (e.target.checked) delete bo[chon][id]; else bo[chon][id] = 1;
        if (!Object.keys(bo[chon]).length) delete bo[chon];
        ve(); w.querySelector(".hn-chg").scrollTop = y; w.querySelector('[data-bc="' + id + '"]').focus({ preventScroll: true });
      });
      /* Gõ ngày của môn đang chọn: 11/1, 11-1-2027 hay 1101 đều được; Enter thì sang môn chưa có ngày */
      function docNgay() { return KeHoach.docLich("x " + oNgay.value.trim().replace(/[\s.\/-]+/g, "/"), [{ ma: "x", ten: "x", tat: "x" }], tuDau, toi).x || 0; }
      function kiemNgay() { baoNgay.textContent = oNgay.value.trim() && !docNgay() ? "Gõ như 11/1 hoặc 11/1/2027, từ hôm nay tới hết năm 2030." : ""; return !baoNgay.textContent; }
      oNgay.addEventListener("input", function (e) {
        var v = oNgay.value, n;
        if (/^insert/.test(e.inputType) && oNgay.selectionStart === v.length) oNgay.value = v.replace(/^(\d\d)$/, "$1/").replace(/^(\d\d)(\d)/, "$1/$2").replace(/^(\d\d?\/\d\d)(\d)/, "$1/$2").replace(/\/{2,}/g, "/");
        n = docNgay();
        if (n || !oNgay.value.trim()) { if (n && !gop(chon)) monMoi = chon; chonNgay(n); }
        w.querySelector("#modal-ok").disabled = !n && !!oNgay.value.trim();   /* ngày gõ dở thì chưa cho lưu, kẻo mất mà không biết */
        baoNgay.textContent = ""; ve(true);
      });
      oNgay.addEventListener("change", kiemNgay);
      oNgay.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" || !kiemNgay() || !oNgay.value.trim()) return;
        if (monMoi === chon) sangMon();
        monMoi = ""; ve(); oNgay.select();
      });
      w.querySelector("#hn-go").addEventListener("input", function (e) {
        var chu = e.target.value, bao = w.querySelector("#hn-go-bao"), loc = KeHoach.boDau(chu).trim(), thay, chua, ngoai, hien = 0;
        doc = KeHoach.docLich(chu, registry.mon.filter(function (m) { return m.file_cau_hoi && khuOf(m) !== "toeic"; }).map(function (m) { return { ma: m.ma_mon, ten: tenMon(m), tat: tenGon(m) }; }), tuDau, toi);
        ngoai = Object.keys(doc).filter(function (ma) { return !ms.some(function (m) { return m.ma_mon === ma; }); });
        thay = ms.filter(function (m) { return doc[m.ma_mon]; }); chua = ms.filter(function (m) { return doc[m.ma_mon] === 0; });
        if (/[\d,;]/.test(loc)) loc = "";                       /* chỉ một tên thì lọc các môn bên dưới */
        w.querySelectorAll("[data-m]").forEach(function (r) { r.hidden = !!loc && doc[r.dataset.m] === undefined && KeHoach.boDau(r.querySelector("b").textContent).indexOf(loc) < 0; if (!r.hidden && !hien++ && loc) chon = r.dataset.m; });
        w.querySelector("#hn-khong").hidden = hien > 0;
        bao.innerHTML = (thay.length ? '<b class="ans-ok">Nhận ra ' + thay.length + " môn:</b> " + thay.map(function (m) { return esc(tenMon(m)) + " " + ngayThang(doc[m.ma_mon]); }).join(", ") + ". " : "") + (chua.length && !loc ? "Chưa thấy ngày của " + chua.map(function (m) { return esc(tenMon(m)); }).join(", ") + "." : "")
          + (ngoai.length ? " Chưa có trong kỳ này: " + ngoai.map(function (ma) { return esc(tenMon(findSubject(ma))); }).join(", ") + '. <button class="link-btn" data-chon-mon>Chọn thêm môn</button>' : "")
          + (!thay.length && !chua.length && !ngoai.length && /\d\s*[\/-]\s*\d/.test(chu) ? "Chưa nhận ra môn nào, thử gõ tên môn trước ngày." : "");
        if (thay.length) th = dauThang(doc[thay[0].ma_mon]);
        ve();
      });
      function luu() {
        var a = {}, so = 0;
        Object.keys(cu).forEach(function (ma) { if (!ms.some(function (m) { return m.ma_mon === ma; })) a[ma] = cu[ma]; });   /* ngày thi của môn không hiện ở đây (TOEIC) thì giữ nguyên */
        ms.forEach(function (m) { var v = gop(m.ma_mon); if (v) { a[m.ma_mon] = ngayISO(v); so++; } });
        function ghi(o, b) { store("hoc:thi", Object.keys(o).length ? o : null); store("hoc:bo", b && Object.keys(b).length ? b : null); veSoOn(); if (lastView === "hom-nay") homNayView(); }
        ghi(a, bo); toast("Đã lưu lịch thi " + so + " môn.", function () { ghi(cu, cuBo); });
      }
    }

    function ve() { tinh(); dauTrang(); veViec(); veDuong(); veSoOn(); }
    ve();
    if (same) window.scrollTo(0, y);
    main.firstChild.addEventListener("click", function (e) {
      var b = e.target.closest("button"), x, tim = "", a; if (!b) return;
      var g = b.dataset;
      if (b.id === "hn-ava") { $("hn-chon").hidden = !$("hn-chon").hidden; b.setAttribute("aria-expanded", !$("hn-chon").hidden); return; }
      if ("nhap" in g) return moLich(g.nhap);
      if (g.viec) { a = viec.ds[g.viec]; return a.thu ? moThi(ms[a.i]) : moLuot(xs[a.i], a.p); }
      if ("nhanh" in g) return moLuot(xs[viec.ds[0].i], 10);
      if (g.hoc) { a = viec.filter(function (v) { return v.i === +g.hoc && !v.thu; })[0]; return moLuot(xs[g.hoc], a ? a.p : 20); }
      if (g.thu) return moThi(ms[g.thu]);
      if (g.ngay) { hn.ngay = hn.ngay === +g.ngay ? null : +g.ngay; $("hn-tuyen").querySelectorAll("[data-ngay]").forEach(function (o) { o.setAttribute("aria-pressed", +o.dataset.ngay === hn.ngay); }); return veXem(); }
      if (g.mo) { hn.sua = false; hn.mo = hn.mo === g.mo ? null : g.mo; veDs(); return $("hn-ds").querySelector('[data-mo="' + g.mo + '"]').focus({ preventScroll: true }); }
      if ("sua" in g) { hn.sua = !hn.sua; veDs(); return $("hn-ds").querySelector("[data-sua]").focus({ preventScroll: true }); }
      if ("het" in g) {
        x = xs.filter(function (k) { return k.m.ma_mon === hn.mo; })[0];
        boChuong(x.ch.some(function (c) { return c.bo; }) ? [] : x.ch.map(function (c) { return c.ch.id; })); tim = "[data-het]";
      } else if ("ava" in g) { caiDat({ ava: g.ava }); tim = '[data-ava="' + g.ava + '"]'; }
      else if (g.cap) { caiDat({ cap: +g.cap }); tim = "#hn-cap"; }
      else return;
      ve();
      b = main.querySelector(tim); if (b) b.focus({ preventScroll: true });
    });
    /* ids = các chương không thi của môn đang mở */
    function boChuong(ids) {
      var a = load("hoc:bo") || {}; delete a[hn.mo];
      if (ids.length) { a[hn.mo] = {}; ids.forEach(function (id) { a[hn.mo][id] = 1; }); }
      store("hoc:bo", Object.keys(a).length ? a : null);
    }
    main.firstChild.addEventListener("change", function (e) {
      if (e.target.id === "hn-cap") { caiDat({ cap: +e.target.value }); ve(); return $("hn-cap").focus({ preventScroll: true }); }
      if (!e.target.dataset.ch) return;
      boChuong([].slice.call($("hn-ds").querySelectorAll("[data-ch]:not(:checked)")).map(function (o) { return o.dataset.ch; }));
      ve(); $("hn-ds").querySelector('[data-ch="' + e.target.dataset.ch + '"]').focus({ preventScroll: true });
    });
  }
  function ngayISO(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function ngayThang(n) { var d = new Date(n * 864e5); return d.getUTCDate() + "/" + (d.getUTCMonth() + 1); }

  /* ================= SỔ ÔN TẬP ================= */
  var nbTab = "nay";
  function notebook(keepTab) {
    if (!keepTab) nbTab = "nay";                      /* mở trang là vào phần Hôm nay */
    if (lastView !== "so-on-tap") render('<p class="loading">Đang tải...</p>', "loading");
    getRegistry().then(function (reg) {
      var saved = savedAll(), stats = statsAll();
      var codes = reg.mon.filter(function (m) { return m.file_cau_hoi && (saved[m.ma_mon] || stats[m.ma_mon]); });
      return Promise.all(codes.map(function (m) { return getSubject(m).catch(function () { return null; }); })).then(function (ds) {
        if (mucHienTai() !== "so-on-tap") return;
        var data = [], nLuu = 0, nSai = 0;
        codes.forEach(function (m, i) {
          var d = ds[i]; if (!d) return;
          var chs = [];
          d.chuong.forEach(function (ch) {
            var luu = [], sai = [];
            ch.cau.forEach(function (q) {
              if (saved[m.ma_mon] && saved[m.ma_mon][q.id]) luu.push(q);
              var r = stats[m.ma_mon] && stats[m.ma_mon][q.id]; if (r && r.sai >= 2) sai.push({ q: q, n: r.sai });
            });
            sai.sort(function (a, b) { return b.n - a.n; });
            nLuu += luu.length; nSai += sai.length;
            if (luu.length || sai.length) chs.push({ ch: ch, luu: luu, sai: sai });
          });
          if (chs.length) data.push({ m: m, d: d, chs: chs });
        });
        drawNotebook(data, nLuu, nSai);
      });
    }).catch(function (e) { render(errorBox(e), "err"); });
  }
  /* Tên ổ trong sổ: ["XSTK - Chương 1", "Đại cương về xác suất"] */
  function tenO(m, d, ch) {
    var p = /^(.{1,16}?)\s+-\s+(.+)$/.exec(ch.ten), mon = khuOf(m) === "toeic" ? tenMon(m) : tenGon(m);
    return p ? [mon + " - " + p[1], p[2]] : /^Bài tập/.test(ch.ten) ? [mon + " - Bài tập ôn", ch.ten] : [mon + " - Chương " + chapPos(d, ch), ch.ten];
  }
  function drawNotebook(data, nLuu, nSai) {
    var isNay = nbTab === "nay", isLuu = nbTab === "luu", on = monOn(), nOn = tongOn(), count = isNay ? nOn : isLuu ? nLuu : nSai, y = window.scrollY, soO = 0, cu = {};
    var h = '<h1>Sổ ôn tập</h1>'
      + '<div class="nb-bar"><div class="seg" role="tablist" aria-label="Phần của Sổ ôn tập">'
      + '<button role="tab" class="seg-btn' + (isNay ? " on" : "") + '" aria-selected="' + isNay + '" data-tab="nay">Hôm nay <b id="nb-on">' + nOn + "</b></button>"
      + '<button role="tab" class="seg-btn' + (isLuu ? " on" : "") + '" aria-selected="' + isLuu + '" data-tab="luu"><span class="seg-heart">' + HEART + "</span>Đã lưu <b>" + nLuu + "</b></button>"
      + '<button role="tab" class="seg-btn' + (nbTab === "sai" ? " on" : "") + '" aria-selected="' + (nbTab === "sai") + '" data-tab="sai">Hay sai <b>' + nSai + "</b></button></div>"
      + "</div>";
    if (isNay) {
      h += count ? '<p class="muted">Câu sắp quên hoặc vừa sai. Mỗi lượt ' + LUOT_ON + ' câu.</p><div class="pos nho">'
          + on.map(function (x) { return oMon(x.m, { attr: 'data-on="' + esc(x.m.ma_mon) + '"', ten: khuOf(x.m) === "toeic" ? "TOEIC " + tName(x.m) : x.m.ten, sub: x.n + " câu" }); }).join("") + "</div>"
        : '<div class="panel empty"><p><b>Hôm nay không có câu cần ôn.</b></p><p class="muted">Câu bạn đã làm sẽ tự quay lại đây đúng lúc sắp quên.</p><a class="btn" href="#trac-nghiem">Làm trắc nghiệm</a></div>';
      if (DongBo.bat() && !DongBo.chu()) h += '<p class="small muted">Tiến độ đang chỉ lưu trên máy này. <button class="link-btn" data-tk>Đăng nhập</button> để ôn tiếp trên máy khác.</p>';
    } else if (!count) {
      h += '<div class="panel empty"><p><b>' + (isLuu ? "Chưa có câu nào được lưu." : "Chưa có câu hay sai.") + '</b></p><p class="muted">'
        + (isLuu ? "Khi làm bài, bấm hình trái tim ở góc câu hỏi để lưu câu cần nhớ." : "Câu nào bạn trả lời sai từ 2 lần trở lên sẽ hiện ở đây.") + '</p><a class="btn" href="#trac-nghiem">Làm trắc nghiệm</a></div>';
    }
    if (!isNay && count) h += '<p class="muted nb-nhac">' + (isLuu ? "Bấm vào câu để xem đáp án. Bỏ tick là bỏ lưu, lỡ tay thì tick lại." : "Bấm vào câu để xem đáp án. Bỏ tick câu bạn đã nắm chắc.") + "</p>";
    if (!isNay) data.forEach(function (g) {
      g.chs.forEach(function (c) {
        var xs = isLuu ? c.luu.map(function (q) { return { q: q, n: wrongCount(g.m.ma_mon, q.id) }; }) : c.sai, ten = tenO(g.m, g.d, c.ch);
        if (!xs.length) return;
        h += '<section class="nb-o" style="--c:' + monMau(g.m) + '"><label class="nb-tick"><input type="checkbox" checked data-tick-o aria-label="Giữ cả ' + esc(ten[0]) + '"></label>'
          + "<details" + (count <= 10 || !soO++ ? " open" : "") + '><summary class="nb-ten" title="' + esc(g.m.ten) + '"><b>' + esc(ten[0]) + "</b><span>" + esc(ten[1]) + '</span><em><i data-dem>' + xs.length + '</i> câu</em></summary><div class="nb-ds">';
        xs.forEach(function (x) {
          var q = x.q;
          h += '<div class="nb-cau"><label class="nb-tick"><input type="checkbox" checked data-tick="' + esc(g.m.ma_mon) + "|" + esc(q.id) + '" aria-label="Giữ câu này trong danh sách"></label><details><summary><div class="nb-hoi">' + qrich(q.hoi) + "</div>"
            + (x.n >= 2 ? '<span class="tag bad">Sai ' + x.n + " lần</span>" : "") + (q.kho ? '<span class="tag">Khó</span>' : "") + '</summary><div class="nb-noi">'
            + qbody(q, true, "") + '<div class="nb-ans">' + MARK_OK + '<span class="nb-ans-txt">' + fixedKey(q, 0) + rich(q.dap_an[0]) + "</span></div>"
            + '<div class="nb-gt"><span>' + bold(q.giai_thich) + "</span>" + loiHTML(q) + (q.nguon ? '<span class="source">Nguồn: ' + esc(q.nguon) + "</span>" : "") + "</div></div></details>"
            + (isLuu ? "" : heartBtn(g.m.ma_mon, q.id)) + "</div>";
        });
        h += "</div></details></section>";
      });
    });
    var same = lastView === "so-on-tap";
    render(h, "so-on-tap");
    if (same) window.scrollTo(0, y);
    main.querySelectorAll("[data-on]").forEach(function (b) { b.addEventListener("click", function () { onHomNay(b.getAttribute("data-on")); }); });
    main.querySelectorAll(".seg-btn").forEach(function (b) { b.addEventListener("click", function () { nbTab = b.getAttribute("data-tab"); notebook(true); }); });
    wireHearts(main);
    /* Bỏ tick: câu vẫn nằm đó để tick lại, lần sau mở danh sách mới không còn */
    function tick(o) {
      var p = o.getAttribute("data-tick").split("|"), ma = p[0], id = p[1], a;
      if (isLuu) setSaved(ma, id, o.checked);
      else {
        a = statsAll(); a[ma] = a[ma] || {};
        if (o.checked) { if (cu[id]) a[ma][id] = cu[id]; } else { cu[id] = a[ma][id]; delete a[ma][id]; }
        if (!Object.keys(a[ma]).length) delete a[ma];
        store("so-on-tap:sai", a);
      }
      o.closest(".nb-cau").classList.toggle("bo", !o.checked);
    }
    main.querySelectorAll(".nb-o").forEach(function (g) {
      var o = g.querySelector("[data-tick-o]"), ds = [].slice.call(g.querySelectorAll("[data-tick]"));
      g.addEventListener("change", function (e) {
        if (e.target === o) ds.forEach(function (x) { if (x.checked !== o.checked) { x.checked = o.checked; tick(x); } });
        else if (ds.indexOf(e.target) >= 0) tick(e.target); else return;
        var n = ds.filter(function (x) { return x.checked; }).length;
        o.checked = n === ds.length; o.indeterminate = n > 0 && n < ds.length;
        g.querySelector("[data-dem]").textContent = n;
        main.querySelector(".seg-btn.on b").textContent = main.querySelectorAll("[data-tick]:checked").length;
        document.getElementById("nb-on").textContent = tongOn(); veSoOn();
      });
    });
  }

  /* ================= LỊCH SỬ ================= */
  var lsTab = "bai";                                 /* "bai" = các lần làm bài, "ky" = các kỳ */
  function historyView() {
    if (lastView !== "lich-su") render('<p class="loading">Đang tải...</p>', "loading");
    taiRoi(getRegistry(), function () {
      var list = load("lich-su") || [], ky = kyHoc();
      var h = '<div class="ky-dau"><h1>Lịch sử</h1><div class="seg" role="group" aria-label="Xem">' + [["bai", "Làm bài"], ["ky", "Các kỳ"]].map(function (t) { return '<button class="seg-btn' + (lsTab === t[0] ? " on" : "") + '" data-ls="' + t[0] + '" aria-pressed="' + (lsTab === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div></div>";
      function xem(h) {
        render(h, "lich-su");
        main.querySelectorAll("[data-ls]").forEach(function (b) { b.onclick = function () { lsTab = b.dataset.ls; historyView(); top(); }; });
      }
      if (lsTab === "ky") return taiRoi(Promise.all(ky.mon.map(function (ma) { return getSubject(findSubject(ma)); })), function (ds) { xem(h + cacKy(ky, ds)); });
      if (!list.length) h += '<div class="panel empty"><p><b>Chưa có lần làm bài nào.</b></p><p class="muted">Làm xong một chương hoặc một bài thi thử thì kết quả sẽ hiện ở đây.</p><a class="btn" href="#trac-nghiem">Làm trắc nghiệm</a></div>';
      var day = "", today = new Date(), yest = new Date(Date.now() - 864e5);
      function dayName(d) {
        var s = pad2(d.getDate()) + "/" + pad2(d.getMonth() + 1) + "/" + d.getFullYear();
        if (d.toDateString() === today.toDateString()) return "Hôm nay, " + s;
        if (d.toDateString() === yest.toDateString()) return "Hôm qua, " + s;
        return ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"][d.getDay()] + ", " + s;
      }
      list.forEach(function (r) {
        var d = new Date(r.t), dn = dayName(d);
        if (dn !== day) { if (day) h += "</div></section>"; day = dn; h += '<section class="stack"><h2 class="nhom">' + esc(dn) + '</h2><div class="chs">'; }
        var p = r.tong ? Math.round(r.dung * 100 / r.tong) : 0;
        var m = findSubject(r.ma);
        h += '<div class="ch"><div class="item hist" style="--c:' + (m ? monMau(m) : "var(--accent)") + '">' + vong(p + "%", p, " xong") + '<span class="item-body"><span class="item-name">' + esc(r.ten.replace(/^(Chương|Bài|Tuần) [^-]+ - /, "")) + '</span><span class="item-meta">'
          + esc(r.mon) + (r.che_do === "chuong" ? "" : ", " + esc((MODE_NAME[r.che_do] || r.che_do).toLowerCase())) + '</span></span><span class="hist-score"><b>' + r.dung + "/" + r.tong + "</b><small>" + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + "</small></span></div></div>";
      });
      if (day) h += "</div></section>";
      xem(h);
    });
  }

  /* ---------- Phím tắt khi làm bài ---------- */
  document.addEventListener("keydown", function (e) {
    if (!quiz.s || quiz.view !== "quiz" || !main.querySelector(".qcard") || e.ctrlKey || e.metaKey || e.altKey || document.querySelector(".modal-wrap")) return;
    var t = e.target; if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || (t.tagName === "AUDIO" && /^Arrow/.test(e.key)))) return;   /* mũi tên ở thanh audio là tua */
    var map = { A: 0, B: 1, C: 2, D: 3, "1": 0, "2": 1, "3": 2, "4": 3 }, k = e.key.toUpperCase();
    if (k in map) { choose(map[k]); e.preventDefault(); }
    else if (e.key === "ArrowRight") { go(1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); }
  });

  /* ---------- Sáng / tối ----------
     Lần đầu theo cài đặt của máy. Bấm nút thì chọn hẳn sáng hoặc tối và nhớ lựa chọn trên máy này. */
  var mqDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function currentTheme() { var t = document.documentElement.getAttribute("data-theme"); return t || (mqDark && mqDark.matches ? "dark" : "light"); }
  function paintThemeButtons() {
    var dark = currentTheme() === "dark";
    document.querySelectorAll("[data-theme-btn]").forEach(function (b) {
      b.setAttribute("aria-pressed", dark);
      b.title = dark ? "Chuyển sang nền sáng" : "Chuyển sang nền tối";
      var l = b.querySelector(".theme-label"); if (l) l.textContent = dark ? "Nền tối" : "Nền sáng";
    });
  }
  var savedTheme = load("giao-dien");
  if (savedTheme === "dark" || savedTheme === "light") document.documentElement.setAttribute("data-theme", savedTheme);
  document.querySelectorAll("[data-theme-btn]").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      store("giao-dien", next);
      paintThemeButtons();
    });
  });
  if (mqDark && mqDark.addEventListener) mqDark.addEventListener("change", paintThemeButtons);
  paintThemeButtons();

  /* ---------- Ngăn kéo menu bên trái (điện thoại, khi đang làm bài) ---------- */
  var drawer = document.getElementById("ngan-keo");
  function openDrawer() {
    if (!drawer) return;
    drawer.hidden = false; void drawer.offsetWidth; drawer.classList.add("open");
    var f = drawer.querySelector(".dtab[aria-current]") || drawer.querySelector(".dtab"); if (f) f.focus();
  }
  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove("open");
    setTimeout(function () { if (!drawer.classList.contains("open")) drawer.hidden = true; }, REDUCED ? 0 : 220);
  }
  if (drawer) {
    document.getElementById("mo-menu").addEventListener("click", openDrawer);
    drawer.addEventListener("click", function (e) { if (e.target === drawer || e.target.closest(".dtab, .brand") || e.target.closest("[data-close]")) closeDrawer(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
  }

  /* ---------- Tài khoản và đồng bộ (dong-bo.js) ---------- */
  var NGUOI = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></svg>';
  /* Hình của người đang đăng nhập: hình tự chọn, ảnh Google, rồi đến chữ cái đầu tên */
  function chuCai(c) { return "<b>" + esc((c.ten.trim().split(/\s+/).pop() || c.email || "?").charAt(0).toUpperCase()) + "</b>"; }
  function anhTk(c, ma) {
    var h = (window.MINH_HOA || {})[ma];
    return h ? '<svg class="mh" viewBox="0 0 200 140" aria-hidden="true">' + h + "</svg>" : c && c.anh ? '<img src="' + esc(c.anh) + '" alt="" referrerpolicy="no-referrer">' : c && c.ten !== undefined ? chuCai(c) : NGUOI;
  }
  document.addEventListener("error", function (e) { if (e.target.matches && e.target.matches(".ava img")) e.target.outerHTML = chuCai(DongBo.chu() || { ten: "" }); }, true);
  function veTaiKhoan() {
    var c = DongBo.chu(), tt = DongBo.trangThai(), chu = !c ? "Đăng nhập" : tt === "dang" ? "Đang đồng bộ" : tt === "xong" ? "Đã đồng bộ" : tt === "het-phien" ? "Đăng nhập lại" : "Chưa đồng bộ được";
    document.querySelectorAll(".tk-btn").forEach(function (b) {
      b.className = "theme-btn tk-btn" + (c ? " " + tt : ""); b.title = chu;
      b.querySelector(".theme-label").innerHTML = (c && c.ten && b.closest(".drawer") ? "<strong>" + esc(c.ten) + "</strong>" : "") + "<span>" + chu + "</span>";
    });
    var ava = caiDat().ava, m = c && registry && findSubject(ava);
    document.querySelectorAll(".tk-btn .ava, #mo-menu .ava").forEach(function (o) {
      o.className = "ava" + (c ? " co" : ""); o.style.cssText = m ? "--c:" + monMau(m) : ""; o.innerHTML = anhTk(c, m && ava);
    });
    var o = document.getElementById("tk-tt"); if (o) { o.className = tt; o.textContent = chuDongBo(); }
    document.getElementById("mo-menu").classList.toggle("loi", !!c && /^(loi|het-phien)$/.test(tt));
  }
  function chuDongBo() {
    var tt = DongBo.trangThai(), l = DongBo.lanCuoi(), g = l && new Date(l);
    return tt === "dang" ? "Đang đồng bộ..." : tt === "xong" ? "Đã đồng bộ" + (g ? " lúc " + g.getHours() + ":" + pad2(g.getMinutes()) : "") : "Chưa đồng bộ được, web sẽ tự thử lại. Tiến độ vẫn còn trên máy này.";
  }
  function xemTaiKhoan(c) {
    var ava = caiDat().ava, m = registry && findSubject(ava), nay = homNay(), tuan = 0, luu = savedAll(), i;
    for (i = 0; i < 7; i++) tuan += cauNgay(nay - i);
    function so(n, t) { return "<div><b>" + n.toLocaleString("vi-VN") + "</b>" + t + "</div>"; }
    var w = modal({ title: "Tài khoản của bạn", okText: "Đồng bộ ngay", cancelText: "Đóng",
      body: '<div class="tk-ng"><span class="ava"' + (m ? ' style="--c:' + monMau(m) + '"' : "") + ">" + anhTk(c, m && ava) + "</span><div><b>" + esc(c.ten || "Tài khoản Google") + "</b><span>" + esc(c.email) + "</span></div></div>"
        + '<p id="tk-tt" role="status" class="' + DongBo.trangThai() + '">' + chuDongBo() + "</p>"
        + '<div class="tk-so">' + so(cauNgay(nay), "câu hôm nay") + so(tuan, "7 ngày qua") + so(Object.keys(luu).reduce(function (s, k) { return s + Object.keys(luu[k]).length; }, 0), "câu đã lưu") + "</div>"
        + '<p class="small">Tiến độ, Sổ ôn tập và lịch sử tự đồng bộ giữa các máy đăng nhập tài khoản này.</p>',
      foot: '<div class="tk-thoat"><button class="link-btn">Đăng xuất khỏi máy này</button></div>',
      onOk: function () { DongBo.chay().then(function () { toast(DongBo.trangThai() === "xong" ? "Đã đồng bộ." : "Chưa đồng bộ được. Web sẽ tự thử lại."); }); } });
    w.querySelector(".tk-thoat button").onclick = function () {
      w.querySelector("#modal-cancel").click();
      modal({ title: "Đăng xuất khỏi máy này?", okText: "Đăng xuất", cancelText: "Ở lại", danger: true,
        body: "<p>Tiến độ sẽ được xóa khỏi máy này. Bản trên tài khoản <b>" + esc(c.email) + "</b> vẫn còn, đăng nhập lại là có.</p>",
        onOk: function () { DongBo.dangXuat().then(function () { toast("Đã đăng xuất."); }, function () { toast("Chưa gửi hết tiến độ lên tài khoản nên chưa đăng xuất. Kiểm tra mạng rồi thử lại."); }); } });
    };
  }
  function moTaiKhoan() {
    var c = DongBo.chu();
    if (c && DongBo.trangThai() !== "het-phien") return xemTaiKhoan(c);
    DongBo.tai().then(function (o) {
      modal({ title: "Đăng nhập để đồng bộ", okText: "Tiếp tục với Google",
        body: "<p>Học trên điện thoại rồi làm tiếp trên laptop, không mất tiến độ.</p><p class=\"muted small\">Tiến độ đang có trên máy này sẽ được gộp vào tài khoản. Không đăng nhập thì web vẫn dùng như cũ.</p>",
        onOk: function () {
          DongBo.dangNhap(o).then(function () { if (lastView === "hom-nay") homNayView(); toast(DongBo.trangThai() === "xong" ? "Đã đăng nhập và đồng bộ." : "Đã đăng nhập, nhưng chưa đồng bộ được. Web sẽ tự thử lại."); }, function (e) {
            if (/popup-closed|cancelled-popup/.test(e.code)) return;
            toast(e.code === "khac-chu" ? "Máy này đang giữ tiến độ của " + e.email + ". Đăng nhập lại tài khoản đó rồi đăng xuất trước."
              : e.code === "auth/popup-blocked" ? "Trình duyệt đã chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên rồi thử lại." : "Chưa đăng nhập được. Mở web bằng Chrome hoặc Safari rồi thử lại.");
          });
        } });
    }, function () { toast("Không tải được phần đăng nhập. Kiểm tra mạng rồi thử lại."); });
  }
  /* Máy khác vừa đổi gì đó: cập nhật bài đang mở và vẽ lại trang nếu trang đó hiện tiến độ */
  function mayKhacDoi(ks) {
    veTaiKhoan();
    if (!ks.length) return;
    veSoOn();
    var s = quiz.s, dangLam = lastView === "quiz";
    if (ks[0] === "*") { quiz = { view: "mon" }; return route(); }
    if (lastView === "toeic:de-lam" && ks.indexOf("toeic:de-lam") >= 0) { deView(quiz.de); return toast("Đề này vừa được làm trên máy khác."); }
    if (quiz.view === "quiz" && s && !s.finished && ks.indexOf(s.key) >= 0) {
      var p = s.kind === "thi" ? examProgress(s.d) : validProgress(s.d, s.ch);
      if (p) quiz.s = sessionFrom(s.d, p, s.kind, s.ch); else quiz = { view: "chuong", mon: s.d.ma_mon, khu: khuOfCode(s.d.ma_mon) };
      if (dangLam) { route(); toast(p ? "Đã lấy bài đang làm từ máy khác." : "Bài này đã làm xong trên máy khác."); }
    } else if (/^(mon|hom-nay|so-on-tap|lich-su|chuong:.*|toeic:toeic-.*)$/.test(lastView) && !document.querySelector(".modal-wrap")) { daLui = true; route(); }
  }
  /* Web mở qua đêm: sang ngày mới thì tính lại trang Hôm nay */
  var ngayVe = homNay();
  function sangNgay() {
    if (document.hidden || ngayVe === homNay() || document.querySelector(".modal-wrap")) return;
    ngayVe = homNay(); hn.ngay = null; veSoOn();
    if (lastView === "hom-nay") homNayView();
  }
  setInterval(sangNgay, 60000);
  document.addEventListener("visibilitychange", sangNgay);
  if (DongBo.bat()) {
    document.querySelectorAll("[data-theme-btn]").forEach(function (b) { b.insertAdjacentHTML("beforebegin", '<button class="theme-btn tk-btn" data-tk><span class="ava"></span><span class="theme-label"></span></button>'); });
    document.addEventListener("click", function (e) { if (e.target.closest("[data-tk]")) moTaiKhoan(); });
    veTaiKhoan();
  }
  DongBo.khoiDong(mayKhacDoi);

  /* Tải lại trang: mở lại đúng tầng đang xem */
  if (history.state && history.state.duong) { duongCu = history.state.duong; moTang(duongCu); }
  setTimeout(route, 0);
})();
