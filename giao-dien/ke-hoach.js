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
     Trả về { lich: [ngày][{ i, p, thu }], thieu: [{ i, p }] } */
  function chia(mon, toiDa) {
    var ms = mon.map(function (x, i) { return { i: i, con: x.con, v: x.viec, xong: x.xong, nay: x.nay }; }).filter(function (x) { return x.con > 0; }).sort(function (a, b) { return a.con - b.con; });
    var lich = [], daHoc = ms.reduce(function (s, x) { return s + x.xong; }, 0), xa = ms.length ? ms[ms.length - 1].con : -1;
    for (var d = 0; d <= xa; d++) {
      var du = Math.max(0, toiDa - (d ? 0 : daHoc)), o = [];
      ms.forEach(function (x) { if (x.con > 1 && d === x.con - 1 && du) { var p = Math.min(THI_THU, du); du -= p; o.push({ i: x.i, p: p, thu: true }); } });
      ms.forEach(function (x) {
        var het = Math.max(1, x.con - 1), p = d >= het ? 0 : d ? x.v / (het - d) : Math.min(x.nay, (x.v + x.xong) / het - x.xong);
        p = Math.min(p, du, x.v);
        if (p < .5) return;
        x.v -= p; du -= p; o.push({ i: x.i, p: p });
      });
      lich.push(o);
    }
    return { lich: lich, thieu: ms.filter(function (x) { return x.v > 2; }).map(function (x) { return { i: x.i, p: x.v }; }) };
  }
  /* Số phút mỗi ngày ít nhất để kịp hết; quá 10 giờ thì trả về 0 */
  function canPhut(mon) {
    for (var c = 15; c <= 600; c += 5) if (!chia(mon, c).thieu.length) return c;
    return 0;
  }
  return { NHO: NHO, han: han, hen: hen, chia: chia, canPhut: canPhut };
})();
if (typeof module !== "undefined") module.exports = KeHoach;
