# Bản đồ code của web

Dựng từ commit `e9b4196 2027-01-02 Sửa bốn lỗi nặng: lưu lịch thi trên điện thoại, đồng bộ đè bài dở, ôn câu đã bỏ, mất kỳ khi đăng nhập máy thứ hai (#68)`. Số sau dấu `:` là số dòng. File này do `lam-moi-graph.py` tạo, đừng sửa tay.

## Trang

| Địa chỉ | Hàm vẽ |
|---|---|
| `#hom-nay` | `homNayView` app.js:2494 |
| `#trang-chu` | `home` app.js:523 |
| `#trac-nghiem` | `quizRoute` app.js:903 |
| `#toeic` | `quizRoute` app.js:903 |
| `#tai-lieu` | `docs` app.js:2381 |
| `#so-on-tap` | `notebook` app.js:2816 |
| `#lich-su` | `historyView` app.js:2918 |

## Các phần của app.js

| Dòng | Phần |
|---|---|
| 30-293 | Tiện ích |
| 294-327 | Hộp thoại và thông báo |
| 328-350 | Sổ ôn tập: câu đã lưu và số lần sai |
| 351-420 | Ôn hôm nay: hẹn ngày ôn lại từng câu |
| 421-432 | Lịch sử làm bài |
| 433-450 | Điều hướng |
| 451-508 | Quay lại từng tầng |
| 509-901 | TRANG CHỦ |
| 902-950 | TRẮC NGHIỆM |
| 951-1115 | KỲ HỌC |
| 1116-1211 | Phiên làm bài |
| 1212-1278 | TOEIC |
| 1279-1684 | ĐỀ THI THỬ TOEIC |
| 1685-1869 | Luyện nói, viết |
| 1870-2006 | THI THỬ |
| 2007-2053 | Đồng hồ: đếm thời gian làm bài, và đếm ngược khi thi thật |
| 2054-2378 | Màn làm bài |
| 2379-2413 | TÀI LIỆU |
| 2414-2813 | HÔM NAY |
| 2814-2915 | SỔ ÔN TẬP |
| 2916-2948 | LỊCH SỬ |
| 2949-2958 | Phím tắt khi làm bài |
| 2959-2983 | Sáng / tối |
| 2984-3001 | Ngăn kéo menu bên trái |
| 3002-3085 | Tài khoản và đồng bộ |

## Các phần của dong-bo.js

| Dòng | Phần |
|---|---|
| 23-58 | Gộp hai máy |
| 59-130 | Kết nối |
| 131-192 | Đếm lượt truy cập bằng Google Analytics |

## Các phần của style.css

| Dòng | Phần |
|---|---|
| 1-52 | Web học tập - giao diện dùng chung |
| 53-73 | Thanh điều hướng: "patch panel" |
| 74-83 | Khung nội dung |
| 84-95 | Nút |
| 96-97 | Trang chủ |
| 98-133 | Danh sách |
| 134-210 | Làm bài |
| 211-221 | Kết quả |
| 222-223 | Tài liệu |
| 224-335 | Tính năng mới: trái tim lưu câu, tóm tắt theo chương, thi thử, |
| 336-361 | Logo, nút sáng/tối, ngăn kéo menu |
| 362-422 | Trang chủ MichielEdu: giới thiệu web, người làm, lý do làm |
| 423-464 | TOEIC: trình phát nghe, lời thoại, lý thuyết, từ vựng |
| 465-572 | TOEIC 4 kỹ năng: trang kỹ năng, bài học, luyện nói và viết |
| 573-606 | TOEIC đợt 2: câu điền chữ, đoạn văn Reading |
| 607-642 | MÁY TÍNH |
| 643-656 | Thanh bên |
| 657-664 | Danh sách: tự chia cột |
| 665-689 | Làm bài: câu hỏi bên trái, bảng câu hỏi đánh số bên phải |
| 690-695 | Kết quả |
| 696-704 | Thiết lập thi thử: tóm tắt đề ở cột phải |
| 705-711 | Tài liệu, Lịch sử, Sổ ôn tập |
| 712-731 | TOEIC |
| 732-766 | Trang chủ: khung đầu trang chạm mép |
| 767-781 | ĐIỆN THOẠI và cửa sổ hẹp |
| 782-795 | Thanh mục dưới |
| 796-802 | Thêm: tờ trượt từ dưới lên |
| 803-808 | Nút quay lại luôn ở đầu màn hình |
| 809-814 | Danh sách chương |
| 815-850 | Làm bài |
| 851-859 | Thi thử, kết quả |
| 860-867 | TOEIC: 4 kỹ năng vừa một màn hình |
| 868-875 | Sổ ôn tập, trang chủ |
| 876-896 | GIAO DIỆN THOÁNG: ít chữ, ít khung. Hình minh họa và màu của môn nói thay cho chữ; |
| 897-908 | Hình minh họa |
| 909-938 | Ô môn |
| 939-948 | Đầu trang của một môn |
| 949-961 | Chương: vòng tiến độ và tên |
| 962-1014 | Chọn chương |
| 1015-1059 | Làm bài |
| 1060-1080 | Kết quả |
| 1081-1092 | Thi thử |
| 1093-1104 | TOEIC |
| 1105-1111 | Sổ ôn tập, Lịch sử |
| 1112-1307 | Trang chủ |
| 1308-1380 | Máy tính: gọn lại một bậc; Câu trước, Câu sau luôn nằm ở đáy màn hình |
| 1381-1391 | Đường kẻ mảnh: chia các phần đặt trên nền trống, không đóng khung |
| 1392-1418 | Đồng bộ và Ôn hôm nay |
| 1419-1440 | Thẻ người tạo web |
| 1441-1479 | Sổ ôn tập: ổ "môn - chương", mỗi câu một ô tick |
| 1480-1495 | Bảng tài khoản |
| 1496-1788 | Trang giới thiệu |
| 1789-2015 | Trang Hôm nay |
| 2016-2105 | Kỳ học: trang Môn học, chọn môn, phần Các kỳ trong Lịch sử |

## Dữ liệu lưu trên máy

Mọi khóa có tiền tố `hoc-tap:v1:`. `*` là phần ghép thêm (mã môn, mã chương). Khóa có đồng bộ thì `motLuot` của dong-bo.js cũng đọc và ghi.

| Khóa | Khi đồng bộ | Hàm đọc | Hàm ghi |
|---|---|---|---|
| `diem:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | tState:1242, tinhHinh:2453 | validProgress:1156, xongLuyen:2314 |
| `dong-bo:*` | chỉ trên máy này | - | DongBo.dangXuat:178 |
| `dong-bo:chu` | chỉ trên máy này | chu:72 | nhoChu:73 |
| `dong-bo:may` | chỉ trên máy này | maMay:2420 | maMay:2420 |
| `dong-bo:moc` | chỉ trên máy này | motLuot:87 | chay:123, motLuot:101 |
| `dong-bo:t` | chỉ trên máy này | lucSua:83 | lucSua:83 |
| `giao-dien` | chỉ trên máy này | app.js:2971 | app.js:2977 |
| `hoc:bo` | đồng bộ, gộp 2 tầng | boChuong:2800, chonMon:1007, moLich:2667, tinh:2540, tinhHinh:2448 | boChuong:2802, chonMon:1015, ghi:2769 |
| `hoc:cai-dat` | đồng bộ, gộp 1 tầng | caiDat:2436 | caiDat:2437 |
| `hoc:ky` | đồng bộ, gộp 1 tầng | cacKy:1037, chonMon:1006, daHoc:2434, kyHoc:956 | chonMon:1018 |
| `hoc:ngay` | đồng bộ, gộp 3 tầng | cauNgay:2427, daHoc:2434, demCau:2422, kyHoc:962, tongKet:1027 | demCau:2423 |
| `hoc:thi` | đồng bộ, gộp 1 tầng | chonMon:1007, daHoc:2434, kyHoc:956, moLich:2667, ngayThi:2433, tinh:2540 | chonMon:1015, ghi:2769 |
| `lich-su` | đồng bộ, nối hai danh sách | cauNgay:2430, daHoc:2434, historyView:2921, kyHoc:962, logHistory:426, macDinh:2557, phutCau:2442, tongKet:1031 | logHistory:430 |
| `luyen:*` | đồng bộ, gộp 1 tầng | pracAll:1237 | pracSave:1238 |
| `on-nho:*` | đồng bộ, gộp 1 tầng | chapters:1077, denHan:364, henOn:358, onHomNay:384, tinhHinh:2448 | henOn:360, onHomNay:386 |
| `phan-hom-nay` | chỉ trên máy này | tinh:2540 | tinh:2546 |
| `so-on-tap:luu` | đồng bộ, gộp 2 tầng | savedAll:331 | setSaved:338 |
| `so-on-tap:sai` | đồng bộ, gộp 2 tầng | statsAll:332 | onHomNay:386, recordAnswer:347, tick:2898 |
| `thi-cai-dat:*` | chỉ trên máy này | examSetup:1933, results:2365 | startExam:1904 |
| `thi-thu:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | examProgress:1168, luuBai:1126 | examSetup:2000, go:1993, luuBai:1126, submitExam:2289, xongLuyen:2313 |
| `tien-do:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | luuBai:1126, tinhHinh:2453, validProgress:1142 | luuBai:1126, resumeView:1199, submitExam:2289, validProgress:1157, xongLuyen:2313 |
| `toc-do-nghe` | chỉ trên máy này | audioRate:125 | app.js:161 |
| `toeic:de-kq` | đồng bộ, gộp 1 tầng | deCham:1470, deDiemText:1324, deKetQua:1491, deView:1340, deYeu:1304 | deCham:1481 |
| `toeic:de-lam` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | deLam:1290, deRun:1381, luuBai:1126 | deCham:1481, deView:1359, luuBai:1126 |
| `toeic:gan-day` | chỉ trên máy này | toeicHome:1264 | tRemember:1225 |
| `toeic:phan:*` | chỉ trên máy này | toeicSubject:1539 | toeicSubject:1563 |
| `toeic:tu-vung` | chỉ trên máy này | vocabView:1651 | paint:1675 |
| `tu-nho:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | vocabView:1652 | paint:1679 |
| `xao-tron` | chỉ trên máy này | chapters:1071, start:1862, startRetryList:1921, toeicSubject:1558 | chapters:1105, toeicSubject:1562 |

Chỗ gọi với khóa tính lúc chạy, không đoán được: `giao-dien/app.js:1019 store(k)`.

## app.js gọi sang file khác

| Hàm | Nơi gọi trong app.js |
|---|---|
| `DongBo.bat` | app.js, dauTrang, drawNotebook |
| `DongBo.chay` | xemTaiKhoan |
| `DongBo.chu` | app.js, dauTrang, drawNotebook, gtCuoi, moTaiKhoan, veTaiKhoan |
| `DongBo.dangNhap` | moTaiKhoan |
| `DongBo.dangXuat` | xemTaiKhoan |
| `DongBo.demXem` | render |
| `DongBo.doi` | store |
| `DongBo.gop` | - (không gọi) |
| `DongBo.khoiDong` | app.js |
| `DongBo.lanCuoi` | chuDongBo |
| `DongBo.tai` | moTaiKhoan |
| `DongBo.trangThai` | chuDongBo, moTaiKhoan, veTaiKhoan, xemTaiKhoan |
| `KeHoach.boDau` | app.js, moLich |
| `KeHoach.canPhut` | gtChay, veDuong |
| `KeHoach.chia` | gtChay, tinh |
| `KeHoach.docLich` | docNgay, moLich |
| `KeHoach.han` | denHan, tinhHinh |
| `KeHoach.hen` | datLai, henOn |

## Hàm được nhiều nơi gọi nhất (sửa là ảnh hưởng rộng)

`esc` (77), `load` (44), `store` (28), `render` (27), `top` (26), `findSubject` (25), `bold` (20), `monMau` (19), `khuOf` (18), `getSubject` (16), `khuOfCode` (14), `chapShort` (14), `hinhMon` (12), `renderQuiz` (12), `ngayThang` (12), `chapPos` (12), `taiRoi` (11), `chapLabel` (11), `save` (11), `rich` (10)
