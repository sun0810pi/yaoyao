# YaoYao

Web đọc truyện tĩnh. Không có máy chủ, không gọi API: mọi trang được dựng sẵn thành HTML, ảnh nén sẵn WebP.

## Đưa lên Vercel

Cần Node 20.11 trở lên. Mở terminal trong thư mục này:

```
npx vercel --prod
```

Lần đầu nó hỏi đăng nhập và tên dự án, cứ Enter theo mặc định. Hoặc đẩy thư mục lên GitHub rồi vào vercel.com/new chọn repo, sau này mỗi lần push là web tự cập nhật.

## Xem thử trên máy

```
npm run dev
```

Mở http://localhost:3000

## Thêm chương mới

Chạy `npm install` một lần duy nhất trước đã. Sau đó:

```
npm run them-chuong -- --phan thanh-giong --so 3 --ten "Tên chương" --mota "Một câu giới thiệu" chuong-3.pdf
```

- Thay file PDF bằng một thư mục ảnh (001.jpg, 002.jpg...) cũng được.
- Ảnh bìa chương mặc định cắt từ trang 1. Chọn trang khác: `--anh 14`. Dùng ảnh riêng: `--anh bia.jpg`. Ảnh ngang 16:9, chữ tên chương web tự đặt lên.
- Muốn cắt đúng một khung trong trang: `--cat trái,trên,rộng,cao` (tính bằng pixel).
- Chạy lại với cùng `--so` là thay chương cũ.

Rồi deploy lại.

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
