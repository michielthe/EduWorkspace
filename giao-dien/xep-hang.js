/* Bảng xếp hạng tuần: tính tuần và thứ hạng. Chỉ tính toán, không đụng tới trang.
   Tuần chạy từ 6:00 thứ Hai đến 6:00 thứ Hai sau theo giờ Việt Nam, máy đặt múi giờ nào cũng như nhau. */
var XepHang = (function () {
  "use strict";
  var TUAN = 6048e5, LECH = 3 * 864e5 + 36e5;     /* 1/1/1970 là thứ Năm; 6:00 thứ Hai ở Việt Nam là 23:00 Chủ nhật giờ UTC */
  function tuan(t) { return Math.floor((t + LECH) / TUAN); }
  function het(n) { return (n + 1) * TUAN - LECH; }
  /* ds = [{ id, ten, diem }]. Bằng điểm thì đồng hạng, hạng kế tiếp nhảy số: 1, 2, 2, 4. */
  function xep(ds) {
    var a = ds.filter(function (x) { return x.diem > 0; }).sort(function (x, y) { return y.diem - x.diem || x.ten.localeCompare(y.ten, "vi"); }), h = 0;
    return a.map(function (x, i) { if (!i || a[i - 1].diem !== x.diem) h = i + 1; return Object.assign({}, x, { hang: h }); });
  }
  /* 10 dòng đáng xem: mười người đầu, hoặc ba người đầu và những người quanh mình. null là chỗ lược bớt. */
  function rut(a, id) {
    var i = a.findIndex(function (x) { return x.id === id; });
    if (i < 10) return a.slice(0, 10);
    var dau = Math.min(i - 3, a.length - 7);
    return a.slice(0, 3).concat(dau > 3 ? [null] : [], a.slice(dau, dau + 7));
  }
  /* Người ngay trên mình và số câu cần để vượt */
  function truoc(a, id) {
    var toi = a.filter(function (x) { return x.id === id; })[0], tren = toi && a.filter(function (x) { return x.diem > toi.diem; }).pop();
    return tren ? { ten: tren.ten, can: tren.diem - toi.diem + 1 } : null;
  }
  return { tuan: tuan, het: het, xep: xep, rut: rut, truoc: truoc };
})();
if (typeof module !== "undefined") module.exports = XepHang;
