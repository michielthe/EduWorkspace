/* Chạy: node giao-dien/dong-bo.test.js */
var assert = require("assert"), gop = require("./dong-bo.js").gop, eq = assert.deepStrictEqual;
var L = "so-on-tap:luu";
/* hai máy cùng thêm câu */
eq(gop(L, { m: { a: 1 } }, { m: { a: 1, b: 2 } }, { m: { a: 1, c: 3 } }, true), { m: { a: 1, c: 3, b: 2 } });
/* máy này bỏ lưu, máy kia thêm câu khác: câu bỏ lưu không sống lại */
eq(gop(L, { m: { a: 1 } }, null, { m: { a: 1, c: 3 } }, false), { m: { c: 3 } });
/* cả hai xóa hết */
eq(gop(L, { m: { a: 1 } }, null, { m: {} }, false), null);
/* lần đầu đăng nhập, chưa có bản đã khớp: giữ cả hai */
eq(gop(L, null, { m: { a: 1 } }, { n: { b: 2 } }, false), { m: { a: 1 }, n: { b: 2 } });
/* cùng một câu đổi ở cả hai: máy sửa sau thắng */
eq(gop("on-nho:m", { a: [1, 5] }, { a: [3, 9] }, { a: [0, 5] }, false), { a: [0, 5] });
/* bài đang làm là một khối */
eq(gop("tien-do:m:c1", { cur: 1 }, { cur: 5 }, { cur: 3 }, true), { cur: 5 });
eq(gop("tien-do:m:c1", { cur: 1 }, { cur: 1 }, null, true), null);
/* lịch sử: gộp, không trùng, mới lên trước */
eq(gop("lich-su", null, [{ t: 3, ma: "a" }, { t: 1, ma: "a" }], [{ t: 2, ma: "b" }, { t: 1, ma: "a" }], true).map(function (r) { return r.t; }), [3, 2, 1]);
console.log("ok");
