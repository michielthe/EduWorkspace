/* Lịch ôn từng câu và chia việc theo ngày thi. Chỉ tính toán, không đụng tới trang. Ngày là số ngày từ 1/1/1970, việc tính bằng phút. */
var KeHoach = (function () {
  "use strict";
  var NHO = 8, THI_THU = 30;

  /* Ngày nên ôn lại câu r = [số ngày giãn cách, ngày hẹn]. Hẹn rơi vào sau hôm thi thì kéo về giữa lần ôn trước và hôm thi, trừ khi vừa ôn sát hôm thi. */
  function han(r, thi, nay) {
    if (!thi || thi < nay || r[1] < thi) return r[1];
    var truoc = r[1] - r[0], con = thi - truoc;
    return con <= (r[0] < NHO ? 1 : 3) ? r[1] : truoc + Math.ceil(con / 2);
  }
  /* Sai: ôn lại ngay hôm đó, đúng lại thì hôm sau. Đúng: 3, 8, 20, 50, 125, 180 ngày. Làm đúng khi chưa đến hạn thì giữ lịch cũ.
     Ôn sớm vì sắp thi thì giãn cách tăng theo số ngày thật đã cách, không theo số đã hẹn. */
  function hen(r, ok, nay, thi) {
    if (!ok) return [0, nay];
    if (r && han(r, thi, nay) > nay) return r;
    var iv = !r ? 3 : r[0] ? Math.min(180, Math.max(r[0], Math.round(Math.min(r[0], nay - r[1] + r[0]) * 2.5))) : 1;
    return [iv, nay + iv];
  }

  /* Chia việc từng ngày. mon = [{ con: số ngày tới hôm thi, viec: tổng phút, xong: phút đã học hôm nay, nay: phút còn làm được ngay hôm nay }], toiDa = phút mỗi ngày.
     Môn thi trước lấy phần trước, mỗi môn chỉ lấy đủ phần cần mỗi ngày để kịp. Ngày cuối trước hôm thi dành cho thi thử.
     Môn chưa có ngày thi (con = null): để dành 1/4 thời gian mỗi ngày (không có môn nào sắp thi thì cả ngày), luân phiên theo ngày nay để mỗi lượt đủ dài.
     Môn có ngày thi mà không kịp vì phần để dành đó thì bớt còn 10 phút, vẫn không kịp thì chỉ học những lúc còn dư.
     Trả về { lich: [ngày][{ i, p, thu }], thieu: [{ i, p }] } */
  function chia(mon, toiDa, nay) {
    var coTuDo = mon.some(function (x) { return x.con === null; }), k;
    [Math.max(10, Math.round(toiDa / 20) * 5), 10, 0].some(function (giu) { k = chiaThu(mon, toiDa, nay || 0, giu); return !k.thieu.length || !coTuDo; });
    return k;
  }
  function chiaThu(mon, toiDa, nay, deDanh) {
    var tuDo = mon.map(function (x, i) { return { i: i, v: x.viec, xong: x.xong, nay: x.nay }; }).filter(function (x) { return mon[x.i].con === null; });
    var ms = mon.map(function (x, i) { return { i: i, con: x.con, v: x.viec, xong: x.xong, nay: x.nay }; }).filter(function (x) { return x.con > 0; }).sort(function (a, b) { return a.con - b.con; });
    var lich = [], daTuDo = tuDo.reduce(function (s, x) { return s + x.xong; }, 0), daHoc = daTuDo + ms.reduce(function (s, x) { return s + x.xong; }, 0), xa = ms.length ? ms[ms.length - 1].con : tuDo.length ? 0 : -1, phan = ms.length ? deDanh || 10 : toiDa;
    for (var d = 0; d <= xa; d++) {
      var du = Math.max(0, toiDa - (d ? 0 : daHoc)), o = [], conTD = tuDo.filter(function (x) { return x.v >= .5; }), giu = Math.min(du, conTD.length ? Math.max(0, phan - (d ? 0 : daTuDo)) : 0), hut = giu;
      if (!deDanh) giu = 0;
      du -= giu;
      ms.forEach(function (x) { if (x.con > 1 && d === x.con - 1 && du) { var p = Math.min(THI_THU, du); du -= p; o.push({ i: x.i, p: p, thu: true }); } });
      ms.forEach(function (x) {
        var het = Math.max(1, x.con - 1), p = d >= het ? 0 : d ? x.v / (het - d) : Math.min(x.nay, (x.v + x.xong) / het - x.xong);
        p = Math.min(p, du, x.v);
        if (p < .5) return;
        x.v -= p; du -= p; o.push({ i: x.i, p: p });
      });
      du += giu;
      hut = Math.min(hut, du);
      for (var k = Math.min(conTD.length, Math.max(1, Math.floor(phan / 20))), j = 0; j < k; j++) {
        var y = conTD[((nay + d) * k + j) % conTD.length], q = Math.min(phan / k - (d ? 0 : y.xong), hut, y.v, d ? y.v : y.nay);
        if (q < .5) continue;
        y.v -= q; hut -= q; o.push({ i: y.i, p: q });
      }
      lich.push(o);
    }
    return { lich: lich, thieu: ms.filter(function (x) { return x.v > 2; }).map(function (x) { return { i: x.i, p: x.v }; }) };
  }
  /* Số phút mỗi ngày ít nhất để kịp hết; quá 10 giờ thì trả về 0 */
  function canPhut(mon) {
    for (var c = 15; c <= 600; c += 5) if (!chia(mon, c).thieu.length) return c;
    return 0;
  }

  /* Đọc lịch thi gõ tay hoặc dán từ trang trường: "xstk 11/1, mạng máy tính 14/1/2027". ds = [{ ma, ten, tat }], nay và den là số ngày.
     Nhận tên đầy đủ, phần đầu của tên và chữ viết tắt, không cần dấu; cách gọi trùng nhiều môn thì bỏ qua. Trả về { ma: số ngày, hoặc 0 khi chưa thấy ngày }. */
  function boDau(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase(); }
  function docLich(chu, ds, nay, den) {
    var ten = {}, du = {}, kq = {}, cho = [];
    function them(k, ma) { ten[k] = k in ten && ten[k] !== ma ? "" : ma; }
    ds.forEach(function (m) {
      var w = boDau(m.ten).match(/[a-z0-9]+/g) || [], i;
      them(boDau(m.tat), m.ma); du[w.join(" ")] = m.ma;
      [w, w.filter(function (x) { return x !== "hoc"; })].forEach(function (v) {
        var tat = v.map(function (x) { return x[0]; }).join("");
        for (i = 1; i <= v.length; i++) {
          if (i > 1 || v[0].length > 4) them(v.slice(0, i).join(" "), m.ma);
          if (i > 2) them(tat.slice(0, i), m.ma);
        }
      });
    });
    Object.keys(du).forEach(function (k) { ten[k] = du[k]; });
    function ngay(d, m, y) {
      var nam = new Date(nay * 864e5).getUTCFullYear(), n;
      function so(y) { var t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === +d ? t / 864e5 : 0; }
      n = y ? so(+y < 100 ? 2000 + +y : +y) : so(nam) >= nay ? so(nam) : so(nam + 1);
      return n >= nay && n <= den ? n : 0;
    }
    boDau(chu).replace(/(\d\d?) *thang *(\d\d?)/g, "$1/$2").split("\n").forEach(function (dong) {
      var o = [], re = /(\d{4})-(\d\d?)-(\d\d?)|(\d\d?)\/(\d\d?)(?:\/(\d{4}|\d\d))?|(\d\d?)[.-](\d\d?)[.-](\d{4})|[a-z0-9]+/g, x, v = [], i, n, k, co, dau;
      while ((x = re.exec(dong))) v.push(x[1] ? ngay(x[3], x[2], x[1]) : x[4] ? ngay(x[4], x[5], x[6]) : x[7] ? ngay(x[7], x[8], x[9]) : x[0]);
      for (i = 0; i < v.length; i++) {
        if (typeof v[i] === "number") { if (v[i]) o.push(v[i]); continue; }
        for (n = 8; n; n--) { k = v.slice(i, i + n).join(" "); if (ten[k]) { o.push(ten[k]); i += n - 1; break; } }
      }
      co = o.some(function (y) { return typeof y === "string"; }); dau = co && typeof o[0] === "number" ? o[0] : 0;
      if (co) cho = [];
      o.forEach(function (y) {
        if (typeof y === "string") { if (!kq[y]) kq[y] = dau; if (!dau) cho.push(y); }
        else if (dau) dau = y;
        else { cho.forEach(function (ma) { kq[ma] = kq[ma] || y; }); cho = []; }
      });
    });
    return kq;
  }
  return { NHO: NHO, han: han, hen: hen, chia: chia, canPhut: canPhut, boDau: boDau, docLich: docLich };
})();
if (typeof module !== "undefined") module.exports = KeHoach;
