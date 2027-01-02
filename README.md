# MichielEdu - web ôn tập bằng trắc nghiệm

Dự án học tập phi lợi nhuận của Nguyễn Xuân Tùng. Web tĩnh chạy trên GitHub Pages: đưa nguyên thư mục này lên GitHub là chạy. Tên file và thư mục không dấu, phân biệt chữ hoa/thường.

Các mục: Hôm nay, Giới thiệu (bấm logo), Môn học (người dùng tự chọn môn cho từng kỳ), TOEIC, Tài liệu, Sổ ôn tập, Lịch sử (các lần làm bài và các kỳ).

## Cấu trúc

```
web-hoc-tap/
├─ index.html              trang web duy nhất
├─ giao-dien/
│  ├─ style.css            giao diện dùng chung (có nền sáng và tối)
│  ├─ app.js               code dùng chung cho mọi môn
│  ├─ dong-bo.js           đăng nhập Google, đồng bộ tiến độ giữa các máy
│  ├─ ke-hoach.js          lịch ôn từng câu, chia việc theo ngày thi, đọc lịch thi gõ hoặc dán (kiểm tra: node giao-dien/ke-hoach.test.js)
│  └─ dong-bo.test.js      kiểm tra phần gộp dữ liệu: node giao-dien/dong-bo.test.js
├─ du-lieu/
│  ├─ danh-sach-mon.json   danh sách môn học
│  └─ <ma-mon>.json        câu hỏi của từng môn (vd: mang-may-tinh.json)
├─ tai-lieu/<ma-mon>/      file PDF tóm tắt của môn đó
├─ hinh/
│  ├─ logo.svg             logo MichielEdu (biểu tượng tab trình duyệt)
│  ├─ mon/<ma-mon>.svg     biểu tượng của từng môn
│  └─ gioi-thieu/          ảnh trang tóm tắt dùng ở trang Giới thiệu
├─ docs/
│  ├─ Quy tac mindmap.md   cách làm trang mindmap đầu bản tóm tắt
│  ├─ BAN-DO.md            bản đồ code: trang, phần, dữ liệu lưu trên máy (đọc trước khi sửa code)
│  ├─ graph.html           graph các hàm, mở bằng trình duyệt
│  └─ lam-moi-graph.py     dựng lại hai file trên sau khi sửa code
├─ mau/mindmap/            khuôn, công cụ và nội dung nguồn của mindmap
├─ images/                 ảnh cá nhân dùng ở trang chủ (anh-dai-dien.jpg)
├─ thu-vien/katex/         thư viện vẽ công thức toán (không cần mạng)
└─ thu-vien/firebase/      Firebase JS SDK 13.5.1 (Apache-2.0), chỉ tải khi đăng nhập
```

## Thêm hoặc sửa nội dung
- Sửa câu hỏi: sửa file `du-lieu/<ma-mon>.json`, giữ nguyên `id` câu, tăng `phien_ban`.
- Thêm môn: đặt `<ma-mon>.json` vào `du-lieu/`, khai báo trong `danh-sach-mon.json` (`ma_mon`, `ten`, `khu`, `file_cau_hoi`, `icon`, `tai_lieu`).
- Thêm tài liệu: chép PDF vào `tai-lieu/<ma-mon>/`, thêm một dòng vào `tai_lieu` của môn, dạng
  `{ "ten": "Chương 1 - ...", "loai": "Tóm tắt", "chuong": "c1", "file": "tai-lieu/<ma-mon>/tt-chuong-01-....pdf" }`.
  `chuong` là id chương để hiện nút “Tóm tắt” cạnh chương đó.
- Bài thử TOEIC ở trang Giới thiệu: mã câu nằm trong `GT_KY` của `app.js`. Đổi mã câu đó trong dữ liệu thì sửa cả ở đây.
- Biểu tượng môn: hình SVG nét một màu trong `hinh/mon/`, web tự tô màu. Chi tiết trong “Quy định tổng cho website”.

## Lưu ý
- Mở `index.html` bằng cách bấm đúp sẽ KHÔNG đọc được file .json (trình duyệt chặn). Xem trên GitHub Pages hoặc chạy server nhỏ (vd: VS Code + Live Server).
- Tiến độ, điểm, Sổ ôn tập và lịch sử lưu trong trình duyệt; ai đăng nhập Google thì được đồng bộ qua Firestore (gói miễn phí). Lựa chọn sáng/tối chỉ lưu trên từng máy.
- `firebaseConfig` nằm ở đầu `giao-dien/dong-bo.js`; để `null` thì web tắt đăng nhập. Rules của Firestore phải giữ: mỗi người chỉ đọc, ghi `nguoi-dung/<uid của mình>`.
