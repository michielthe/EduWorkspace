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
/* cùng lượt, hai máy làm thêm câu khác nhau: giữ cả hai; câu máy sửa sau đã xóa thì không sống lại */
var B = function (p, cur) { return { ids: ["a", "b", "c", "d"], orders: [[0], [0], [0], [0]], picks: p, cur: cur }; }, N = null;
eq(gop("tien-do:m:c1", B([1, N, N, N], 1), B([1, 2, N, N], 1), B([1, N, 3, N], 2), true), B([1, 2, 3, N], 1));
eq(gop("tien-do:m:c1", B([1, N, N, N], 1), B([1, 2, N, N], 1), B([1, 0, 3, N], 2), false), B([1, 0, 3, N], 2));
eq(gop("thi-thu:m", B([1, 2, N, N], 1), B([1, 2, N, N], 2), B([N, N, N, N], 0), false), B([N, N, N, N], 0));
/* lịch sử: gộp, không trùng, mới lên trước */
eq(gop("lich-su", null, [{ t: 3, ma: "a" }, { t: 1, ma: "a" }], [{ t: 2, ma: "b" }, { t: 1, ma: "a" }], true).map(function (r) { return r.t; }), [3, 2, 1]);
/* số câu mỗi ngày: mỗi máy giữ phần của mình, cộng được với nhau */
eq(gop("hoc:ngay", { 1: { a: { m: 2 } } }, { 1: { a: { m: 5 } } }, { 1: { a: { m: 2 }, b: { m: 3 } } }, false), { 1: { a: { m: 5 }, b: { m: 3 } } });
/* ngày thi hai môn khác nhau đặt ở hai máy */
eq(gop("hoc:thi", null, { m: "2026-12-31" }, { n: "2027-01-02" }, false), { n: "2027-01-02", m: "2026-12-31" });
console.log("ok");
