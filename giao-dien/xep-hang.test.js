/* Chạy: node giao-dien/xep-hang.test.js */
var assert = require("assert"), X = require("./xep-hang.js"), eq = assert.deepStrictEqual;
/* 28/12/2026 là thứ Hai: 5:59 còn tuần cũ, 6:00 sang tuần mới */
var moc = Date.parse("2026-12-28T06:00:00+07:00"), n = X.tuan(moc);
eq(X.tuan(moc - 1), n - 1); eq(X.het(n - 1), moc); eq(X.het(n) - moc, 7 * 864e5);
function ds(diem) { return diem.map(function (d, i) { return { id: i, ten: "n" + i, diem: d }; }); }
eq(X.xep(ds([5, 9, 5, 0, 2])).map(function (x) { return [x.id, x.hang]; }), [[1, 1], [0, 2], [2, 2], [4, 4]]);
var a = X.xep(ds(Array.from({ length: 30 }, function (_, i) { return 100 - i; })));
function ids(id) { return X.rut(a, id).map(function (x) { return x && x.id; }); }
eq(ids(4), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); eq(ids(undefined).length, 10);
eq(ids(10), [0, 1, 2, null, 7, 8, 9, 10, 11, 12, 13]); eq(ids(29), [0, 1, 2, null, 23, 24, 25, 26, 27, 28, 29]);
eq(X.truoc(X.xep(ds([9, 5, 5])), 2), { ten: "n0", can: 5 }); eq(X.truoc(X.xep(ds([9, 5])), 0), null);
console.log("ok");
