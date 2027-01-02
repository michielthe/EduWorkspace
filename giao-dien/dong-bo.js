/* Đồng bộ tiến độ giữa các máy bằng tài khoản Google (Firebase). Không đăng nhập thì web chạy như cũ, chỉ lưu trên máy.
   Trên tài khoản: nguoi-dung/<uid>/muc/<khóa> = { v: giá trị dạng chữ JSON, t: lúc sửa theo giờ máy, luc: giờ máy chủ }.
   Trên máy, cạnh dữ liệu cũ: "dong-bo:goc:<khóa>" = bản đã khớp lần trước, để biết bên nào vừa đổi. */
var DongBo = (function () {
  "use strict";
  /* firebaseConfig của project michieledu. Không phải mật khẩu: dữ liệu được giữ riêng bằng Rules của Firestore. null = tắt đồng bộ. */
  var CAU_HINH = {
    apiKey: "AIzaSyDZISD-Ne_OGxvKpf8zy-kWAtjY13kf1RE",
    authDomain: "michieledu-bf6f9.firebaseapp.com",
    projectId: "michieledu-bf6f9",
    storageBucket: "michieledu-bf6f9.firebasestorage.app",
    messagingSenderId: "695787728172",
    appId: "1:695787728172:web:719dd3f9ae976779c9d089",
    measurementId: "G-2C61T7DS8P"
  };
  var PREFIX = "hoc-tap:v1:", GOC = "dong-bo:goc:", CHO = 15000;
  var DUOC = /^(so-on-tap:|lich-su$|tien-do:|thi-thu:|diem:|luyen:|tu-nho:|on-nho:|hoc:|toeic:de-)/;

  function doc(k) { try { return JSON.parse(localStorage.getItem(PREFIX + k)); } catch (e) { return null; } }
  /* Không nuốt lỗi như store() của app.js: ghi hỏng mà vẫn ghi mốc thì lần sau dữ liệu cũ sẽ đè dữ liệu mới. */
  function ghi(k, v) { if (v == null) localStorage.removeItem(PREFIX + k); else localStorage.setItem(PREFIX + k, JSON.stringify(v)); }

  /* ---------- Gộp hai máy ---------- */
  function bang(a, b) { return JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b); }
  /* Số tầng gộp theo từng mục; 0 = cả khóa là một khối, máy sửa sau thắng. */
  function tang(k) { return k === "hoc:ngay" ? 3 : /^(so-on-tap:|hoc:bo$)/.test(k) ? 2 : /^(luyen:|on-nho:|hoc:|toeic:de-kq$)/.test(k) ? 1 : 0; }
  function gopTang(goc, may, xa, n, mayMoi) {
    if (bang(may, goc)) return xa;
    if (bang(xa, goc) || bang(may, xa)) return may;
    if (!n) return mayMoi ? may : xa;
    var g = goc || {}, m = may || {}, x = xa || {}, ra = {}, co = false;
    Object.keys(Object.assign({}, x, m)).forEach(function (i) {
      var r = gopTang(g[i], m[i], x[i], n - 1, mayMoi);
      if (r != null) { ra[i] = r; co = true; }
    });
    return co ? ra : null;
  }
  /* Cùng một lượt làm bài, mỗi máy làm thêm vài câu: máy sửa sau thắng, nhưng giữ câu chỉ máy kia vừa làm. */
  function gopBai(goc, may, xa, mayMoi) {
    function cungLuot(a, b) { return a && b && a.ids && bang(a.ids, b.ids) && bang(a.orders, b.orders); }
    var moi = mayMoi ? may : xa, cu = mayMoi ? xa : may;
    if (bang(may, goc) || bang(xa, goc) || !cungLuot(moi, cu)) return gopTang(goc, may, xa, 0, mayMoi);
    var g = cungLuot(goc, moi) ? goc.picks : [], ra = Object.assign({}, moi, { picks: moi.picks.slice() });
    if (moi.texts) ra.texts = moi.texts.slice();
    cu.picks.forEach(function (x, i) {
      if (x == null || moi.picks[i] != null || x === g[i]) return;
      ra.picks[i] = x; if (ra.texts && cu.texts) ra.texts[i] = cu.texts[i];
    });
    return ra;
  }
  function gop(k, goc, may, xa, mayMoi) {
    if (/^(tien-do|thi-thu):/.test(k)) return gopBai(goc, may, xa, mayMoi);
    if (k !== "lich-su") return gopTang(goc, may, xa, tang(k), mayMoi);
    var thay = {};
    var ds = (may || []).concat(xa || []).filter(function (r) { var id = r.t + "|" + r.ma; if (thay[id]) return false; thay[id] = 1; return true; });
    return ds.length ? ds.sort(function (a, b) { return b.t - a.t; }).slice(0, 300) : null;
  }

  /* ---------- Kết nối ---------- */
  var fb = null, nguoi = null, loi = "", dangChay = null, chayLai = false, hen = null, lanCuoi = 0, bao = function () {};
  function tai() {
    if (!fb) fb = Promise.all([import("../thu-vien/firebase/firebase-app.js"), import("../thu-vien/firebase/firebase-auth.js"), import("../thu-vien/firebase/firebase-firestore-lite.js")]).then(function (m) {
      var app = m[0].initializeApp(CAU_HINH), auth = m[1].getAuth(app), o = { A: m[1], F: m[2], auth: auth, db: m[2].getFirestore(app) };
      return auth.authStateReady().then(function () {
        m[1].onAuthStateChanged(auth, function (u) { nguoi = u; bao([]); });
        nguoi = auth.currentUser;
        return o;
      });
    }).catch(function (e) { fb = null; throw e; });
    return fb;
  }
  function chu() { return doc("dong-bo:chu"); }                     /* { uid, email, ten, anh }: tiến độ trên máy này thuộc tài khoản nào */
  function nhoChu(u) { ghi("dong-bo:chu", { uid: u.uid, email: u.email, ten: u.displayName || "", anh: u.photoURL || "" }); }
  function khoaMay() {
    var ks = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i); if (k.indexOf(PREFIX) !== 0) continue;
      k = k.slice(PREFIX.length); if (k.indexOf(GOC) === 0) k = k.slice(GOC.length);
      if (DUOC.test(k)) ks[k] = 1;
    }
    return Object.keys(ks);
  }
  function lucSua(k, t) { var a = doc("dong-bo:t") || {}; if (t === undefined) return a[k] || 0; a[k] = t; ghi("dong-bo:t", a); }

  /* Một lượt: kéo phần tài khoản mới đổi về, rồi đẩy phần máy này khác với bản đã khớp. */
  function motLuot(o, uid) {
    var F = o.F, muc = F.collection(o.db, "nguoi-dung", uid, "muc"), moc = doc("dong-bo:moc") || 0, doi = [];
    function nhan(k, goc, may, xa, t) {
      var g = gop(k, goc, may, xa, lucSua(k) > t);
      if (!bang(g, may)) { ghi(k, g); doi.push(k); }
      if (bang(g, xa)) lucSua(k, t);
      ghi(GOC + k, xa);
    }
    /* Lùi 10 giây để không sót mục được ghi cùng lúc với lần kéo trước; gộp lại lần nữa không đổi gì. */
    return F.getDocs(F.query(muc, F.where("luc", ">", F.Timestamp.fromMillis(Math.max(0, moc - 10000))))).then(function (kq) {
      kq.forEach(function (d) {
        var x = d.data();
        if (DUOC.test(d.id)) nhan(d.id, doc(GOC + d.id), doc(d.id), JSON.parse(x.v), x.t);
        moc = Math.max(moc, x.luc.toMillis());
      });
      ghi("dong-bo:moc", moc);
      return khoaMay().filter(function (k) { return !bang(doc(k), doc(GOC + k)); }).reduce(function (p, k) {
        return p.then(function () {
          var goc = doc(GOC + k), may = doc(k), t = lucSua(k), ref = F.doc(muc, k);
          return F.runTransaction(o.db, function (tx) {
            return tx.get(ref).then(function (d) {
              var x = d.exists() ? d.data() : { v: "null", t: 0 }, xa = JSON.parse(x.v), g = gop(k, goc, may, xa, t > x.t), tg = Math.max(t, x.t);
              if (!bang(g, xa)) tx.set(ref, { v: JSON.stringify(g), t: tg, luc: F.serverTimestamp() });
              return { g: g, t: tg };
            });
          }).then(function (r) { nhan(k, may, doc(k), r.g, r.t); });     /* trong lúc gửi có thể đã làm thêm câu mới */
        });
      }, Promise.resolve());
    }).then(function () { return doi; });
  }
  function chay() {
    if (!CAU_HINH || !chu()) return Promise.resolve();
    if (dangChay) { chayLai = true; return dangChay; }
    clearTimeout(hen); hen = null;
    var doi = [], veLai = false;
    dangChay = tai().then(function (o) {
      if (!nguoi || nguoi.uid !== chu().uid) throw { code: "het-phien" };
      if (chu().ten === undefined) { nhoChu(nguoi); ghi("dong-bo:moc", null); veLai = true; }     /* đăng nhập từ bản cũ, bản đó bỏ qua các mục hoc:* nên kéo lại từ đầu */
      bao([]);
      return motLuot(o, nguoi.uid);
    }).then(function (d) { doi = veLai ? d.concat("dong-bo:chu") : d; loi = ""; lanCuoi = Date.now(); }, function (e) { loi = e && e.code || "loi"; if (window.console) console.warn("Đồng bộ:", e); })
      .then(function () { dangChay = null; bao(doi); if (chayLai) { chayLai = false; return chay(); } });
    return dangChay;
  }

  /* ---------- Đếm lượt truy cập bằng Google Analytics ----------
     Chỉ gửi tên trang đang xem. Không gửi email, bài làm hay điểm; tắt phần quảng cáo. Chạy thử trên máy (localhost) thì không đếm. */
  function demXem(ten) {
    var ma = CAU_HINH && CAU_HINH.measurementId;
    if (!ma || /^(localhost|127\.)/.test(location.hostname)) return;
    if (!window.dataLayer) {
      window.dataLayer = [];
      gui("js", new Date());
      gui("config", ma, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      var t = document.createElement("script"); t.async = true; t.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ma);
      document.head.appendChild(t);
    }
    gui("event", "page_view", { page_title: ten });
  }
  function gui() { window.dataLayer.push(arguments); }     /* gtag chỉ nhận đúng đối tượng arguments, không nhận mảng */

  return {
    gop: gop,
    demXem: demXem,
    bat: function () { return !!CAU_HINH; },
    chu: chu,
    trangThai: function () { return dangChay ? "dang" : loi ? (loi === "het-phien" ? "het-phien" : "loi") : "xong"; },
    lanCuoi: function () { return lanCuoi; },
    tai: tai,
    chay: chay,
    /* app.js gọi mỗi lần lưu. Gom lại, tối đa 15 giây gửi một lần để không tốn lượt ghi miễn phí. */
    doi: function (k) {
      if (!CAU_HINH || !DUOC.test(k)) return;
      try { lucSua(k, Date.now()); } catch (e) {}
      if (chu() && !hen) hen = setTimeout(chay, CHO);
    },
    /* Gọi ngay trong lúc bấm nút, sau khi tai() đã xong: Safari chặn cửa sổ đăng nhập mở trễ. */
    dangNhap: function (o) {
      return o.A.signInWithPopup(o.auth, new o.A.GoogleAuthProvider()).then(function (r) {
        var c = chu(), u = r.user;
        if (c && c.uid !== u.uid) return o.A.signOut(o.auth).then(function () { throw { code: "khac-chu", email: c.email }; });
        nguoi = u; nhoChu(u);
        return chay();
      });
    },
    /* Chỉ xóa tiến độ khỏi máy khi đã gửi hết lên tài khoản. */
    dangXuat: function () {
      return chay().then(function () { return dangChay; }).then(function () {
        if (loi || khoaMay().some(function (k) { return !bang(doc(k), doc(GOC + k)); })) throw { code: "chua-gui-het" };
        return tai();
      }).then(function (o) { return o.A.signOut(o.auth); }).then(function () {
        khoaMay().forEach(function (k) { ghi(k, null); ghi(GOC + k, null); });
        ["chu", "moc", "t", "may"].forEach(function (x) { ghi("dong-bo:" + x, null); });
        bao(["*"]);
      });
    },
    /* f(khóa vừa đổi do máy khác, rỗng nếu chỉ đổi trạng thái) */
    khoiDong: function (f) {
      bao = f;
      if (!CAU_HINH) return;
      chay();
      document.addEventListener("visibilitychange", function () { if (document.hidden ? hen : Date.now() - lanCuoi > CHO) chay(); });
      window.addEventListener("online", chay);
    }
  };
})();
if (typeof module !== "undefined") module.exports = DongBo;
