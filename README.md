# YaoYao

Web đọc truyện tĩnh. Không có máy chủ, không gọi API: mọi trang được dựng sẵn thành HTML, ảnh nén sẵn WebP.

## Đưa lên Vercel

1. Tạo repo trên GitHub, bấm "uploading an existing file".
2. Mở thư mục này, chọn hết mọi thứ bên trong rồi kéo thả lên, bấm Commit. (File `vercel.json` phải nằm ngoài cùng của repo.)
3. Vào vercel.com/new, chọn repo, bấm Deploy. Từ đó mỗi lần sửa repo là web tự cập nhật.

Hoặc không cần GitHub: mở terminal ở đây, chạy `npx vercel --prod` (cần Node 20.11 trở lên).

## Xem thử trên máy

```
npm run dev
```

Mở http://localhost:3000

## Thêm chương mới

Chạy `npm install` một lần duy nhất trước đã. Sau đó:

```
npm run them-chuong -- --phan vang-nien-so-khoi --so 3 --ten "Tên chương" --mota "Một câu giới thiệu" chuong-3.pdf
```

- Thay file PDF bằng một thư mục ảnh (001.jpg, 002.jpg...) cũng được.
- Ảnh bìa chương mặc định cắt từ trang 1. Chọn trang khác: `--anh 14`. Dùng ảnh riêng: `--anh bia.jpg`. Ảnh ngang 16:9, chữ tên chương web tự đặt lên.
- Muốn cắt đúng một khung trong trang: `--cat trái,trên,rộng,cao` (tính bằng pixel).
- Chạy lại với cùng `--so` là thay chương cũ.

Rồi đưa thay đổi lên GitHub: kéo lên lại hai thư mục `anh` và `data`.

## Thêm phần mới

```
npm run them-phan -- --so 2 --ten "Tên phần" --bia bia.jpg --nen nen.jpg --mota "Giới thiệu phần"
```

- `--bia`: ảnh dọc 2:3. Web tự đặt logo và tên phần lên. Bìa đã có chữ sẵn thì thêm `--bia-co-chu co`.
- `--nen`: ảnh ngang cho màn đầu trang chủ, bỏ trống thì dùng luôn ảnh bìa.
- Phần chỉ hiện trên web khi đã có ít nhất một chương. Trang chủ luôn lấy phần mới nhất làm màn đầu.

## Sửa chữ

Tên web, tác giả, lời giới thiệu nằm hết trong `data/truyen.json`. Màu và kiểu dáng ở `src/style.css`.

Mascot A Yao nằm trong `src/ayao/` (đủ 8 tư thế và bản động `idle`), đã viền kem để nổi trên nền tối.

Logo web là `src/web.webp`, logo truyện là `src/logo.webp`, icon tab là `src/icon.png`. Thay file cùng tên là đổi.
