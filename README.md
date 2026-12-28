# Portfolio

Site tĩnh, không cần cài thư viện (chỉ cần Node.js 20 trở lên).

    npm run dev     # xem thử tại http://localhost:4173, tự dựng lại khi sửa file
    npm run build   # tạo thư mục dist/ để đưa lên hosting

| File | Nội dung |
| --- | --- |
| `content.mjs` | Toàn bộ chữ, ảnh, dự án, email, mạng xã hội |
| `gallery.mjs` | Đủ ảnh và video từng dự án theo Behance (trang dự án của `voss/`) |
| `src/pages.mjs` | Bố cục HTML của từng trang |
| `src/styles.css` | Giao diện, tablet (dưới 1200px), di động (dưới 810px) |
| `src/main.js` | Hiệu ứng và tương tác |

## Trước khi đăng

- Xem lại chữ, dự án và số liệu Behance trong `content.mjs`. Muốn hiện lời nhận xét của khách thì điền `testimonials`.
- Điền `formEndpoint` nếu muốn form gửi thẳng; để trống thì form mở ứng dụng mail.
- Ảnh đang tải từ Behance; gỡ dự án trên Behance thì ảnh trên trang cũng mất. Đặt ảnh của bạn vào `public/media/` rồi ghi `"/media/ten-anh.jpg"`.
- Đẩy lên nhánh `main` trên GitHub là trang tự đăng (`.github/workflows/pages.yml`). Đặt ở nơi khác trong thư mục con thì dựng với biến môi trường `BASE_PATH=/ten-thu-muc` để trang 404 đúng đường dẫn.

## Giao diện thứ hai: `voss/`

Đây là bản đang đăng trên GitHub Pages (giao diện gốc vẫn giữ trong `src/`). Nền ánh sáng chuyển động, chữ lớn, logo cáo pixel 3D. Dùng chung dự án, kinh nghiệm, email với `content.mjs`.

    npm run dev:voss     # http://localhost:4174
    npm run build:voss   # tạo voss/dist/

Nút mặt trời/mặt trăng ở góc phải đổi chế độ sáng và tối (mặc định tối, trình duyệt nhớ lựa chọn). Màu của chế độ sáng nằm ở các dòng `.light` trong `voss/src/styles.css`.

Chữ riêng của giao diện này (trang chủ, trích dẫn, ảnh trang About) nằm trong `voss/content.mjs`; logo cáo nằm trong `voss/src/fox.js`.
