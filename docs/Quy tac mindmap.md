# Quy tắc làm mindmap đầu bài tóm tắt

Mỗi bản tóm tắt PDF mở đầu bằng một trang mindmap riêng, sau đó mới tới nội dung chính. Mục đích: khi đã thuộc bài, chỉ nhìn một trang là nhớ lại cả chương; quên mục nào thì lật đúng số mục đó trong bản tóm tắt.

## Bố cục
- Một trang A4 **dọc**. Chỉ môn Triết học Mác-Lênin được tối đa 2 trang.
- Trang mindmap không đánh số; nội dung chính vẫn bắt đầu từ Trang 1.
- Cây đi từ trái sang phải: cột nhánh lớn, cột mục, cột nội dung. Mỗi nhánh một màu.
- 3 đến 5 nhánh theo mạch của chương, nhánh cuối là **Dễ nhầm** (màu đỏ).
- Số mục trong mindmap **trùng số mục của bản tóm tắt**, liệt kê đủ mọi mục.
- Ô vàng là công thức, ô xanh lá là ví dụ, ô trắng là ý thường.
- Có 1 đến 4 hình nhỏ khi hình giúp nhớ nhanh hơn chữ (đồ thị, sơ đồ khối, gói tin, sơ đồ lớp).

## Nội dung
- Chỉ lấy từ bản tóm tắt, không thêm kiến thức mới.
- Viết cụm từ ngắn, mỗi ô tối đa khoảng 3 dòng. Giữ từ khóa, công thức, điều kiện áp dụng, con số cần nhớ. Bỏ chứng minh, lời dẫn, bài giải chi tiết.
- Nhánh Dễ nhầm ghi các cặp hay lẫn và lỗi hay mắc, ưu tiên phần "Các cặp dễ nhầm" của bản tóm tắt.
- Chữ không vừa trang thì bỏ bớt ý phụ, không thu nhỏ chữ dưới cỡ `small`.

## Cách làm
Khuôn và công cụ nằm ở `mau/mindmap/`:

| File | Dùng để |
|---|---|
| `nguon/<mon>/<chuong>.txt` | nội dung mindmap, chỉ cần sửa file này |
| `tao-mindmap.py` | dựng trang mindmap rồi ghép vào đầu PDF tóm tắt |
| `khuon-mindmap.tex` | màu, cỡ ô, kiểu nhánh |

1. Đọc hết bản tóm tắt, ghi danh sách số mục.
2. Viết `nguon/<mon>/<chuong>.txt` (xem một file có sẵn, ví dụ `nguon/xstk/c5.txt`).
3. Chạy:
   ```
   python3 tao-mindmap.py nguon/xstk/c5.txt --tom-tat tom-tat-chua-co-mindmap.pdf -o tom-tat-moi.pdf
   ```
   `--tom-tat` phải là bản **chưa** có mindmap, nếu không sẽ thành hai trang mindmap. Công cụ tự chọn cỡ chữ và khoảng cách cho vừa trang, và báo lỗi khi LaTeX sai, thiếu ký tự hoặc quá dài.
4. Xuất ảnh và nhìn tận mắt trang mindmap cùng từng trang nội dung.

Cài trên Ubuntu: `apt-get install texlive-xetex texlive-latex-extra texlive-pictures fonts-crosextra-carlito fonts-dejavu qpdf poppler-utils`.

## Cú pháp file nguồn

```
= Chương 5: Ước lượng tham số thống kê
%% \newsavebox\hbA\sbox\hbA{...hình tikz...}
# A. Tên nhánh lớn
## 1. Tên mục
- ý thường, **chữ đậm**, `code`
* công thức, ví dụ $E(\bar X)=\mu$
+ ví dụ
// ghi chú, không in ra
---
```

- `---` sang trang mới (chỉ dùng cho môn được 2 trang).
- `\\` xuống dòng trong ô. Ký tự `% & # _` ngoài công thức được tự xử lý.
- Hình: vẽ vào hộp ở dòng `%%` rồi gọi `\haicot{chữ bên trái}{\usebox\hbA}`. Không đặt `tikzpicture` thẳng trong ô, chữ trong hình sẽ biến mất.
- Font Carlito thiếu một số ký tự (ví dụ dấu phẩy trên của đạo hàm): dùng dấu nháy `'` hoặc viết trong `$...$`.

## Kiểm tra trước khi đưa lên web
- [ ] Đúng 1 trang mindmap (Triết học tối đa 2), chữ không tràn ô, không đè hình.
- [ ] Đủ mọi mục, số mục khớp bản tóm tắt.
- [ ] Công thức và con số khớp bản tóm tắt; tính lại các ví dụ có số.
- [ ] Các trang nội dung: không có tiêu đề nằm trơ cuối trang, chữ trong hình không đè lên nét vẽ, bảng không tràn lề.
- [ ] Mở được PDF trên web, nút "Tóm tắt" của chương trỏ đúng file.

## Đưa lên web
- Ghi đè file cùng tên trong `tai-lieu/<ma-mon>/`, như vậy bản cũ mất khỏi web và `danh-sach-mon.json` không phải sửa. Môn chưa có tài liệu thì thêm dòng vào `tai_lieu`.
- Nếu đổi số mục của bản tóm tắt thì sửa trường `nguon` của các câu hỏi trỏ tới mục đó.
- Trên máy: chép bản mới vào thư mục Tóm tắt của môn, bản cũ chuyển vào `_to_delete`, không xóa.
