# Bản đồ code của web

Dựng từ commit `af92bce 2027-01-02 Merge remote-tracking branch 'origin/main' into claude/project-thread-4ogfnd`. Số sau dấu `:` là số dòng. File này do `lam-moi-graph.py` tạo, đừng sửa tay.

## Trang

| Địa chỉ | Hàm vẽ |
|---|---|
| `#hom-nay` | `homNayView` app.js:2520 |
| `#trang-chu` | `home` app.js:548 |
| `#trac-nghiem` | `quizRoute` app.js:928 |
| `#toeic` | `quizRoute` app.js:928 |
| `#tai-lieu` | `docs` app.js:2407 |
| `#so-on-tap` | `notebook` app.js:2842 |
| `#lich-su` | `historyView` app.js:2944 |

## Các phần của app.js

| Dòng | Phần |
|---|---|
| 30-298 | Tiện ích |
| 299-332 | Hộp thoại và thông báo |
| 333-355 | Sổ ôn tập: câu đã lưu và số lần sai |
| 356-425 | Ôn hôm nay: hẹn ngày ôn lại từng câu |
| 426-457 | Lịch sử làm bài |
| 458-475 | Điều hướng |
| 476-533 | Quay lại từng tầng |
| 534-926 | TRANG CHỦ |
| 927-975 | TRẮC NGHIỆM |
| 976-1140 | KỲ HỌC |
| 1141-1236 | Phiên làm bài |
| 1237-1303 | TOEIC |
| 1304-1710 | ĐỀ THI THỬ TOEIC |
| 1711-1895 | Luyện nói, viết |
| 1896-2032 | THI THỬ |
| 2033-2079 | Đồng hồ: đếm thời gian làm bài, và đếm ngược khi thi thật |
| 2080-2404 | Màn làm bài |
| 2405-2439 | TÀI LIỆU |
| 2440-2839 | HÔM NAY |
| 2840-2941 | SỔ ÔN TẬP |
| 2942-2974 | LỊCH SỬ |
| 2975-2984 | Phím tắt khi làm bài |
| 2985-3009 | Sáng / tối |
| 3010-3027 | Ngăn kéo menu bên trái |
| 3028-3111 | Tài khoản và đồng bộ |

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
| `diem:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | tState:1267, tinhHinh:2479 | validProgress:1181, xongLuyen:2340 |
| `dong-bo:*` | chỉ trên máy này | - | DongBo.dangXuat:178 |
| `dong-bo:chu` | chỉ trên máy này | chu:72 | nhoChu:73 |
| `dong-bo:may` | chỉ trên máy này | maMay:2446 | maMay:2446 |
| `dong-bo:moc` | chỉ trên máy này | motLuot:87 | chay:123, motLuot:101 |
| `dong-bo:t` | chỉ trên máy này | lucSua:83 | lucSua:83 |
| `giao-dien` | chỉ trên máy này | app.js:2997 | app.js:3003 |
| `hoc:bo` | đồng bộ, gộp 2 tầng | boChuong:2826, chonMon:1032, moLich:2693, tinh:2566, tinhHinh:2474 | boChuong:2828, chonMon:1040, ghi:2795 |
| `hoc:cai-dat` | đồng bộ, gộp 1 tầng | caiDat:2462 | caiDat:2463 |
| `hoc:ky` | đồng bộ, gộp 1 tầng | cacKy:1062, chonMon:1031, daHoc:2460, kyHoc:981 | chonMon:1043 |
| `hoc:ngay` | đồng bộ, gộp 3 tầng | cauNgay:2453, daHoc:2460, demCau:2448, kyHoc:987, tongKet:1052 | demCau:2449 |
| `hoc:thi` | đồng bộ, gộp 1 tầng | chonMon:1032, daHoc:2460, kyHoc:981, moLich:2693, ngayThi:2459, tinh:2566 | chonMon:1040, ghi:2795 |
| `lich-su` | đồng bộ, nối hai danh sách | cauNgay:2456, daHoc:2460, historyView:2947, kyHoc:987, logHistory:431, macDinh:2583, phutCau:2468, soLan:442, tongKet:1056 | logHistory:435 |
| `luyen:*` | đồng bộ, gộp 1 tầng | pracAll:1262 | pracSave:1263 |
| `on-nho:*` | đồng bộ, gộp 1 tầng | chapters:1102, denHan:369, henOn:363, onHomNay:389, tinhHinh:2474 | henOn:365, onHomNay:391 |
| `phan-hom-nay` | chỉ trên máy này | tinh:2566 | tinh:2572 |
| `so-on-tap:luu` | đồng bộ, gộp 2 tầng | savedAll:336 | setSaved:343 |
| `so-on-tap:sai` | đồng bộ, gộp 2 tầng | statsAll:337 | onHomNay:391, recordAnswer:352, tick:2924 |
| `thi-cai-dat:*` | chỉ trên máy này | examSetup:1959, results:2391 | startExam:1930 |
| `thi-thu:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | examProgress:1193, luuBai:1151 | examSetup:2026, go:2019, luuBai:1151, submitExam:2315, xongLuyen:2339 |
| `tien-do:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | luuBai:1151, tinhHinh:2479, validProgress:1167 | luuBai:1151, resumeView:1224, submitExam:2315, validProgress:1182, xongLuyen:2339 |
| `toc-do-nghe` | chỉ trên máy này | audioRate:125 | app.js:161 |
| `toeic:de-kq` | đồng bộ, gộp 1 tầng | deCham:1495, deDiemText:1349, deKetQua:1516, deView:1365, deYeu:1329 | deCham:1506 |
| `toeic:de-lam` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | deLam:1315, deRun:1406, luuBai:1151 | deCham:1506, deView:1384, luuBai:1151 |
| `toeic:gan-day` | chỉ trên máy này | toeicHome:1289 | tRemember:1250 |
| `toeic:phan:*` | chỉ trên máy này | toeicSubject:1564 | toeicSubject:1589 |
| `toeic:tu-vung` | chỉ trên máy này | vocabView:1677 | paint:1701 |
| `tu-nho:*` | đồng bộ, cả khóa là một khối, máy sửa sau thắng | vocabView:1678 | paint:1705 |
| `xao-tron` | chỉ trên máy này | nutXao:283, start:1888, startRetryList:1947 | noiXao:285 |

Chỗ gọi với khóa tính lúc chạy, không đoán được: `giao-dien/app.js:1044 store(k)`.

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

`esc` (77), `load` (46), `store` (28), `render` (27), `top` (26), `findSubject` (25), `bold` (20), `monMau` (19), `khuOf` (18), `getSubject` (16), `khuOfCode` (14), `chapShort` (14), `hinhMon` (12), `renderQuiz` (12), `ngayThang` (12), `chapPos` (12), `homNay` (11), `taiRoi` (11), `chapLabel` (11), `save` (11)
