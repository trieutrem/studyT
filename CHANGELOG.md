# StudyT v66 — Giao diện Nova & Không gian tự học toàn diện

## Giao diện mới (`studyt-nova.css`, `studyt-nova.js`)
- Phông **Be Vietnam Pro**, bảng màu xanh dương · xanh ngọc · san hô · vàng, nền lưới màu nhẹ; chế độ tối đầy đủ.
- Thẻ, nút, ô nhập, thanh điều hướng, trang giới thiệu và hộp đăng nhập được làm lại; nút có hiệu ứng gợn sóng khi nhấn,
  thẻ nhấc nhẹ khi rê chuột, nội dung màn hình đầu hiện dần khi vào trang. Tôn trọng cài đặt "giảm chuyển động".
- Không gian tự học mở toàn màn hình, có thanh bên chia nhóm, cấp độ/XP, chuỗi ngày học và phút học hôm nay trên đầu trang.
  Trên điện thoại thanh bên thành ngăn kéo trượt.

## Không gian tự học (`studyt-learn.js`)
- **Hôm nay**: vòng tiến độ mục tiêu, số liệu nhanh, gợi ý việc nên làm tiếp, việc hôm nay, biểu đồ 7 ngày, đếm ngược kỳ thi.
- **Luyện tập (Quiz)**: trắc nghiệm, gõ đáp án (chấp nhận gõ không dấu, sai chính tả nhẹ), đúng/sai; ưu tiên thẻ sắp quên;
  làm lại câu sai, đưa câu sai vào ôn tập; lịch sử bài làm; phím 1–4.
- **Kế hoạch**: danh sách việc (Hôm nay / Sắp tới / Quá hạn / Đã xong), mức ưu tiên, kỳ thi với đếm ngược.
- **Nhật ký học**: tâm trạng, câu hỏi gợi ý kiểu Feynman, biến "kế hoạch ngày mai" thành việc cần làm.
- **Thành tích**: XP, cấp độ, 14 huy hiệu kèm thông báo và pháo giấy.
- **Tập trung**: âm thanh nền (mưa, sóng biển, quán cà phê, tiếng ồn trắng) có chỉnh âm lượng; **chế độ Zen** toàn màn hình.
- **Sổ tay**: ghi chú dạng `{{điền khuyết}}` tạo thẻ nhớ chỉ với một nút.
- Dữ liệu mới (việc, kỳ thi, nhật ký, lịch sử quiz, huy hiệu) được đồng bộ Supabase như v65 và nằm trong bản sao lưu.

> Không cần migration mới: vẫn dùng `supabase/migrations/20261204040000_study_workspace_sync.sql` của v65.

# StudyT v64 — Cải tiến

## Sửa lỗi
- **Sổ tay kiến thức bị crash khi tải trang** (`renderNotes` đọc `filter.value` thay vì `filter.input.value`).
  Lỗi này làm dừng cả script nên 4 tab *Ôn tập thông minh, Phiên học, Tiến độ cá nhân, Kết quả thi* không bao giờ được tạo.
- **Nút "Sổ tay kiến thức" trên trang chủ không mở được gì**: `studyt-v5.js/.css` đã xoá nút ST PRO và ẩn hẳn
  `#stpro-shell`. Giờ không gian này mở qua `window.StudyTPro.open(tab)`, có thêm mục **"Sổ tay & thẻ nhớ"** trên thanh điều hướng
  (phím tắt cũ Ctrl+Shift+P cũng chạy lại). Nút nổi cũ vẫn ẩn như ý v5.

## Đăng nhập & tài khoản (`studyt-plus.js`, `studyt-plus.css`)
- Nhấn **Enter** để đăng nhập / tạo tài khoản.
- Nút **hiện/ẩn mật khẩu**, cảnh báo **Caps Lock**.
- **Quên mật khẩu tự phục vụ**: gửi liên kết khôi phục về Gmail (`resetPasswordForEmail`), chờ 60 giây giữa các lần gửi,
  thông báo không tiết lộ Gmail có tồn tại hay không.
- Mở liên kết từ Gmail → hộp thoại **Đặt mật khẩu mới** (ít nhất 8 ký tự, thanh độ mạnh, không cho dùng `studyt123`).
  Báo rõ khi liên kết hết hạn và cho gửi lại.

> ⚠️ Cần làm 1 lần trong Supabase: **Authentication → URL Configuration → Redirect URLs** thêm địa chỉ trang
> (ví dụ `https://<ten-mien-cua-ban>/index.html` và `https://<ten-mien-cua-ban>/`). Nếu không, liên kết trong email sẽ về Site URL mặc định.

## Ôn tập thông minh (flashcard)
- Chế độ **học từng thẻ**: phím **Space/Enter** hiện đáp án, **1–4** chấm Lại/Khó/Tốt/Dễ; mỗi nút hiện trước khoảng ôn lại (vd "Tốt · 2 ngày").
- **Nhập hàng loạt**: mỗi dòng `câu hỏi | đáp án` (nhận cả Tab – dán thẳng 2 cột từ Excel/Sheets – và `;`), tự bỏ dòng trùng.
- Danh sách **Tất cả thẻ** có tìm kiếm, **Sửa**, **Ôn ngay**, **Xoá**.
- **Đọc to** câu hỏi (tự chọn giọng Việt/Anh), nút **Bỏ qua** (dời 10 phút).

## Phiên học (Pomodoro)
- Tuỳ chỉnh **thời lượng tập trung** và **nghỉ**, tự chuyển Tập trung ⇄ Nghỉ.
- Đếm theo đồng hồ thực (không bị chậm khi tab chạy nền), hiện thời gian còn lại trên **tiêu đề tab**.
- Chuông báo + thông báo trình duyệt khi hết phiên; tuỳ chọn **tự ghi nhận** phiên vào tiến độ.

## Tiến độ cá nhân
- **Chuỗi ngày học** liên tiếp, tổng/TB phút 7 ngày qua.
- **Bản đồ nhiệt 12 tuần** (đậm dần theo mức đạt mục tiêu ngày).
- **Thời gian theo môn** trong 30 ngày.

## Khác
- `sw.js`: thêm 2 file mới vào cache, nâng phiên bản cache lên `...-v64`.

## v65 — Đồng bộ Sổ tay & thẻ nhớ lên Supabase
- File mới `studyt-sync.js` + migration `supabase/migrations/20261204040000_study_workspace_sync.sql`.
- Sổ tay, flashcard (kèm lịch ôn), phiên học, kết quả thi tự ghi, cài đặt Pomodoro/mục tiêu được lưu theo **tài khoản**,
  dùng chung trên mọi thiết bị.
- **Gộp 3 chiều** theo từng mục: sửa/xoá/thêm ở máy nào cũng được giữ; nếu 2 máy cùng sửa một mục thì giữ bản mới hơn;
  mục bị xoá ở máy này nhưng vừa được sửa ở máy kia thì giữ bản đã sửa.
- Chống ghi đè giữa thiết bị bằng `rev` (optimistic locking) — máy lưu sau sẽ tự đọc lại và gộp.
- Tự đồng bộ: khi đăng nhập, 2,5 giây sau mỗi lần lưu, khi quay lại tab, khi có mạng lại, mỗi 5 phút; có nút **☁ Đồng bộ ngay**.
  Đăng xuất sẽ đồng bộ lần cuối trước.
- Dữ liệu trên máy tách riêng theo tài khoản; dữ liệu đã nhập khi chưa đăng nhập được chuyển vào tài khoản đầu tiên đăng nhập.
  Đăng xuất/đổi tài khoản không còn thấy dữ liệu của người trước.
- Sửa lỗi cũ: mảng mặc định của không gian học tập bị dùng chung tham chiếu (có thể làm lộ ghi chú sang phiên sau).
- Bảo mật: bảng `studyt_workspaces` bật RLS và thu hồi mọi quyền trực tiếp; client chỉ gọi 2 hàm `studyt_workspace_get`,
  `studyt_workspace_save` (security definer, chỉ thao tác trên `auth.uid()`), giới hạn 4 MB/tài khoản.

### Cài đặt (1 lần)
Supabase → **SQL Editor** → dán toàn bộ nội dung `supabase/migrations/20261204040000_study_workspace_sync.sql` → **Run**.
Khi chưa chạy, web vẫn hoạt động bình thường và báo "Chưa bật đồng bộ" trong không gian học tập.
