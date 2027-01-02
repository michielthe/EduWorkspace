# Bản đồ code của web

Dựng từ commit `20238e8 2027-01-02 Hình cho câu hỏi OOP, nút Xáo trộn rõ bật tắt, số lần làm mỗi chương (#70)` và phần đang sửa chưa commit. Số sau dấu `:` là số dòng. File này do `lam-moi-graph.py` tạo, đừng sửa tay.

## Trang

| Địa chỉ | Hàm vẽ |
|---|---|
| `#hom-nay` | `homNayView` app.js:2551 |
| `#trang-chu` | `home` app.js:556 |
| `#trac-nghiem` | `quizRoute` app.js:936 |
| `#toeic` | `quizRoute` app.js:936 |
| `#tai-lieu` | `docs` app.js:2426 |
| `#so-on-tap` | `notebook` app.js:2873 |
| `#lich-su` | `historyView` app.js:2975 |

## Các phần của app.js

| Dòng | Phần |
|---|---|
| 30-298 | Tiện ích |
| 299-332 | Hộp thoại và thông báo |
| 333-355 | Sổ ôn tập: câu đã lưu và số lần sai |
| 356-433 | Ôn hôm nay: hẹn ngày ôn lại từng câu |
| 434-465 | Lịch sử làm bài |
| 466-483 | Điều hướng |
| 484-541 | Quay lại từng tầng |
| 542-934 | TRANG CHỦ |
| 935-983 | TRẮC NGHIỆM |
| 984-1149 | KỲ HỌC |
| 1150-1245 | Phiên làm bài |
| 1246-1321 | TOEIC |
| 1322-1728 | ĐỀ THI THỬ TOEIC |
| 1729-1913 | Luyện nói, viết |
| 1914-2051 | THI THỬ |
| 2052-2098 | Đồng hồ: đếm thời gian làm bài, và đếm ngược khi thi thật |
| 2099-2423 | Màn làm bài |
| 2424-2458 | TÀI LIỆU |
| 2459-2870 | HÔM NAY |
| 2871-2972 | SỔ ÔN TẬP |
| 2973-3005 | LỊCH SỬ |
| 3006-3015 | Phím tắt khi làm bài |
| 3016-3040 | Sáng / tối |
| 3041-3058 | Ngăn kéo menu bên trái |
| 3059-3151 | Tài khoản và đồng bộ |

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
| 98-128 | Danh sách |
| 129-205 | Làm bài |
| 206-216 | Kết quả |
| 217-218 | Tài liệu |
| 219-330 | Tính năng mới: trái tim lưu câu, tóm tắt theo chương, thi thử, |
| 331-356 | Logo, nút sáng/tối, ngăn kéo menu |
| 357-417 | Trang chủ MichielEdu: giới thiệu web, người làm, lý do làm |
| 418-459 | TOEIC: trình phát nghe, lời thoại, lý thuyết, từ vựng |
| 460-565 | TOEIC 4 kỹ năng: trang kỹ năng, bài học, luyện nói và viết |
| 566-599 | TOEIC đợt 2: câu điền chữ, đoạn văn Reading |
| 600-635 | MÁY TÍNH |
| 636-649 | Thanh bên |
| 650-656 | Danh sách: tự chia cột |
| 657-681 | Làm bài: câu hỏi bên trái, bảng câu hỏi đánh số bên phải |
| 682-687 | Kết quả |
| 688-696 | Thiết lập thi thử: tóm tắt đề ở cột phải |
| 697-703 | Tài liệu, Lịch sử, Sổ ôn tập |
| 704-723 | TOEIC |
| 724-758 | Trang chủ: khung đầu trang chạm mép |
| 759-773 | ĐIỆN THOẠI và cửa sổ hẹp |
| 774-787 | Thanh mục dưới |
| 788-794 | Thêm: tờ trượt từ dưới lên |
| 795-800 | Nút quay lại luôn ở đầu màn hình |
| 801-805 | Danh sách chương |
| 806-841 | Làm bài |
| 842-850 | Thi thử, kết quả |
| 851-858 | TOEIC: 4 kỹ năng vừa một màn hình |
| 859-866 | Sổ ôn tập, trang chủ |
| 867-887 | GIAO DIỆN THOÁNG: ít chữ, ít khung. Hình minh họa và màu của môn nói thay cho chữ; |
| 888-899 | Hình minh họa |
| 900-929 | Ô môn |
| 930-937 | Đầu trang của một môn |
| 938-950 | Chương: vòng tiến độ và tên |
| 951-1003 | Chọn chương |
| 1004-1048 | Làm bài |
| 1049-1069 | Kết quả |
| 1070-1081 | Thi thử |
| 1082-1093 | TOEIC |
| 1094-1100 | Sổ ôn tập, Lịch sử |
| 1101-1295 | Trang chủ |
| 1296-1368 | Máy tính: gọn lại một bậc; Câu trước, Câu sau luôn nằm ở đáy màn hình |
| 1369-1379 | Đường kẻ mảnh: chia các phần đặt trên nền trống, không đóng khung |
| 1380-1406 | Đồng bộ và Ôn hôm nay |
| 1407-1428 | Thẻ người tạo web |
| 1429-1467 | Sổ ôn tập: ổ "môn - chương", mỗi câu một ô tick |
| 1468-1483 | Bảng tài khoản |
| 1484-1776 | Trang giới thiệu |
| 1777-2003 | Trang Hôm nay |
| 2004-2094 | Kỳ học: trang Môn học, chọn môn, phần Các kỳ trong Lịch sử |
| 2095-2121 | Nút Xáo trộn |

## Dữ liệu lưu trên máy

Mọi khóa có tiền tố `hoc-tap:v1:`. `*` là phần ghép thêm (mã môn, mã chương). Khóa có đồng bộ thì `motLuot` của dong-bo.js cũng đọc và ghi.

| Khóa | Khi đồng bộ | Hàm đọc | Hàm ghi |
|---|---|---|---|
| `diem:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | diemChuong:1276, tinhHinh:2499 | validProgress:1190, xongLuyen:2359 |
| `dong-bo:*` | chỉ trên máy này | - | DongBo.dangXuat:178 |
| `dong-bo:chu` | chỉ trên máy này | chu:72 | nhoChu:73 |
| `dong-bo:may` | chỉ trên máy này | maMay:2465 | maMay:2465 |
| `dong-bo:moc` | chỉ trên máy này | motLuot:87 | chay:123, motLuot:101 |
| `dong-bo:t` | chỉ trên máy này | lucSua:83 | lucSua:83 |
| `giao-dien` | chỉ trên máy này | app.js:3028 | app.js:3034 |
| `hoc:bo` | đồng bộ, gộp 2 tầng | boChuong:2857, chonMon:1040, dauPhan:2539, examSetup:1980, moLich:2724, soHomNay:377, tinhHinh:2494 | boChuong:2859, chonMon:1049, ghi:2826 |
| `hoc:cai-dat` | đồng bộ, gộp 1 tầng | caiDat:2482 | caiDat:2483 |
| `hoc:ky` | đồng bộ, gộp 1 tầng | cacKy:1071, chonMon:1039, daHoc:2480, kyHoc:989 | chonMon:1052 |
| `hoc:ngay` | đồng bộ, gộp 3 tầng | cauNgay:2474, daHoc:2480, demCau:2469, kyHoc:995, tongKet:1061 | demCau:2470 |
| `hoc:thi` | đồng bộ, gộp 1 tầng | chonMon:1040, daHoc:2480, dauPhan:2539, kyHoc:989, moLich:2724, ngayThi:2479 | chonMon:1049, ghi:2826 |
| `lich-su` | đồng bộ, nối hai danh sách | cauNgay:2476, daHoc:2480, historyView:2978, kyHoc:995, logHistory:439, macDinh:2614, phutCau:2488, soLan:450, tongKet:1065 | logHistory:443 |
| `luyen:*` | đồng bộ, gộp 1 tầng | pracAll:1271 | pracSave:1272 |
| `on-nho:*` | đồng bộ, gộp 1 tầng | chapters:1111, denHan:369, diemChuong:1276, henOn:363, onHomNay:397, tinhHinh:2494 | henOn:365, onHomNay:399 |
| `phan-hom-nay` | chỉ trên máy này | soHomNay:377, tinh:2597 | tinh:2603 |
| `so-on-tap:luu` | đồng bộ, gộp 2 tầng | savedAll:336 | setSaved:343 |
| `so-on-tap:sai` | đồng bộ, gộp 2 tầng | statsAll:337 | onHomNay:399, recordAnswer:352, tick:2955 |
| `thi-cai-dat:*` | chỉ trên máy này | examSetup:1977, results:2410 | startExam:1948 |
| `thi-thu:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | examProgress:1202, luuBai:1160 | examSetup:2045, go:2038, luuBai:1160, submitExam:2334, xongLuyen:2358 |
| `tien-do:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | luuBai:1160, tinhHinh:2499, validProgress:1176 | luuBai:1160, resumeView:1233, submitExam:2334, validProgress:1191, xongLuyen:2358 |
| `toc-do-nghe` | chỉ trên máy này | audioRate:125 | app.js:161 |
| `toeic:de-kq` | đồng bộ, gộp 1 tầng | deCham:1513, deDiemText:1367, deKetQua:1534, deView:1383, deYeu:1347 | deCham:1524 |
| `toeic:de-lam` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | deLam:1333, deRun:1424, luuBai:1160 | deCham:1524, deView:1402, luuBai:1160 |
| `toeic:gan-day` | chỉ trên máy này | toeicHome:1307 | tRemember:1259 |
| `toeic:phan:*` | chỉ trên máy này | toeicSubject:1582 | toeicSubject:1607 |
| `toeic:tu-vung` | chỉ trên máy này | vocabView:1695 | paint:1719 |
| `tu-nho:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | vocabView:1696 | paint:1723 |
| `xao-tron` | chỉ trên máy này | nutXao:283, start:1906, startRetryList:1965 | noiXao:285 |

Chỗ gọi với khóa tính lúc chạy, không đoán được: `giao-dien/app.js:1053 store(k)`.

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

`esc` (77), `load` (48), `store` (28), `render` (27), `top` (26), `findSubject` (25), `bold` (20), `monMau` (19), `khuOf` (18), `getSubject` (16), `khuOfCode` (14), `homNay` (14), `chapShort` (14), `hinhMon` (12), `renderQuiz` (12), `ngayThang` (12), `chapPos` (12), `taiRoi` (11), `chapLabel` (11), `save` (11)
