/* Chạy: node giao-dien/ke-hoach.test.js */
var assert = require("assert"), K = require("./ke-hoach.js"), eq = assert.deepStrictEqual;
/* chưa có ngày thi: lịch như cũ */
var r = null, nay = 100, moc = [];
for (var i = 0; i < 6; i++) { r = K.hen(r, true, nay); moc.push(r[0]); nay = r[1]; }
eq(moc, [3, 8, 20, 50, 125, 180]);
eq(K.hen([8, 105], false, 100), [0, 100]); eq(K.hen([0, 100], true, 100), [1, 101]); eq(K.hen([3, 103], true, 101), [3, 103]);
/* còn 10 ngày thi: gặp lại ở ngày 3 và ngày 7, không câu nào bị hẹn ra sau hôm thi */
r = K.hen(null, true, 100, 110); eq(K.han(r, 110, 100), 103);
r = K.hen(r, true, 103, 110); eq(r, [8, 111]); eq(K.han(r, 110, 103), 107);
r = K.hen(r, true, 107, 110); eq(r, [10, 117]); eq(K.han(r, 110, 107), 117);
/* học mới 3 ngày trước hôm thi thì vẫn gặp lại một lần; thi xong thì về lịch thường */
r = K.hen(null, true, 107, 110); eq(K.han(r, 110, 107), 109); eq(K.han(r, 110, 111), 110);

function tong(k, i) { return k.lich.reduce(function (s, o) { return s + o.filter(function (x) { return x.i === i && !x.thu; }).reduce(function (a, x) { return a + x.p; }, 0); }, 0); }
function mon(con, viec, xong, nay) { return { con: con, viec: viec, xong: xong || 0, nay: nay == null ? viec : nay }; }
/* đủ giờ: làm hết việc, không ngày nào quá giờ, không học môn đã thi */
var ds = [mon(10, 100), mon(4, 120), mon(-2, 50), mon(20, 200)], k = K.chia(ds, 60);
eq(k.thieu, []); [100, 120, 0, 200].forEach(function (v, i) { assert(Math.abs(tong(k, i) - v) < 1, i); });
k.lich.forEach(function (o, d) { assert(o.reduce(function (s, x) { return s + x.p; }, 0) <= 60.01); o.forEach(function (x) { assert(d < ds[x.i].con); }); });
/* làm xong phần hôm nay thì hôm nay hết việc, không đẻ thêm */
eq(K.chia([mon(11, 90, 10)], 60).lich[0], []);
/* câu chưa đến hạn thì hôm nay không có việc */
eq(K.chia([mon(11, 90, 0, 0)], 60).lich[0], []);
/* không kịp thì báo thiếu, và số phút gợi ý là vừa đủ */
ds = [mon(4, 300), mon(6, 60)]; eq(K.chia(ds, 60).thieu.length > 0, true);
var c = K.canPhut(ds); eq(K.chia(ds, c).thieu, []); assert(K.chia(ds, c - 5).thieu.length);
/* mai thi: hôm nay vẫn học */
assert(tong(K.chia([mon(1, 20)], 60), 0) > 19); eq(K.chia([], 60).lich, []);
/* chưa có ngày thi: không có môn nào sắp thi thì dùng hết giờ hôm nay, mỗi ngày đổi môn */
var td = function (viec, xong) { return { con: null, viec: viec, xong: xong || 0, nay: viec }; }, phut = function (o) { return o.reduce(function (s, x) { return s + x.p; }, 0); };
k = K.chia([td(500), td(500), td(500), td(500)], 60, 0); eq(k.lich.length, 1); eq(k.lich[0].map(function (x) { return [x.i, x.p]; }), [[0, 20], [1, 20], [2, 20]]);
eq(K.chia([td(500), td(500), td(500), td(500)], 60, 1).lich[0].map(function (x) { return x.i; }), [3, 0, 1]); eq(k.thieu, []);
eq(K.chia([td(500, 60)], 60).lich[0], []); eq(K.chia([td(0)], 60).lich[0], []);
/* có môn sắp thi: để dành 1/4, không quá giờ, môn thi vẫn học đủ */
ds = [mon(11, 300), td(500), td(500)]; k = K.chia(ds, 60, 0); eq(k.thieu, []); assert(Math.abs(tong(k, 0) - 300) < 1);
k.lich.slice(0, 10).forEach(function (o) { assert(phut(o) <= 60.01); eq(o.filter(function (x) { return x.i > 0; }).map(function (x) { return Math.round(x.p); }), [15]); }); assert(tong(k, 1) && tong(k, 2));
/* môn thi cần gần hết giờ thì nhường lại, thêm môn chưa có ngày không làm môn thi bị thiếu */
ds = [mon(11, 590), td(500)]; k = K.chia(ds, 60); eq(k.thieu, []); assert(tong(k, 1) < 90); eq(K.canPhut(ds), K.canPhut([ds[0]]));
/* đọc lịch thi: 27/12/2026, năm bỏ trống thì hiểu là lần tới gần nhất */
var N = Date.UTC(2026, 11, 27) / 864e5, ng = function (y, m, d) { return Date.UTC(y, m - 1, d) / 864e5; }, M = require("../du-lieu/danh-sach-mon.json").mon.filter(function (m) { return !m.de; }).map(function (m) { return { ma: m.ma_mon, ten: m.ten, tat: m.ten.split(/[\s-]+/).map(function (w) { return w[0]; }).join("") }; });
M.filter(function (m) { return m.ten === "OOP"; })[0].tat = "OOP";
function doc(t) { return K.docLich(t, M, N, ng(2030, 12, 31)); }
eq(doc("xstk 11/1, mạng máy tính 14/1/2027; OOP 23-1-2027"), { "xac-suat-thong-ke": ng(2027, 1, 11), "mang-may-tinh": ng(2027, 1, 14), "oop": ng(2027, 1, 23) });
eq(doc("Lịch thi từ 5/1 đến 25/1\nMTH101\tToán học tổ hợp\t18/01/2027\t7:30\tE.201\ntriet 30 tháng 12\nVLĐC2\n20/1"), { "toan-hoc-to-hop": ng(2027, 1, 18), "triet-hoc": ng(2026, 12, 30), "vat-ly-dai-cuong-2": ng(2027, 1, 20) });
eq(doc("11/1 TTH 14/1 MMT, hóa đại cương 2"), { "toan-hoc-to-hop": ng(2027, 1, 11), "mang-may-tinh": ng(2027, 1, 14), "hoa-dai-cuong-2": ng(2027, 1, 14) });
eq(doc("sinh hóa, 31/2 sinh học phân tử 5/1/2020 toeic"), { "sinh-hoa-co-so": 0, "sinh-hoc-phan-tu": 0 }); eq(doc("vị trí 12/1, đại cương"), {});
console.log("ok");
