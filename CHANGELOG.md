# StudyT v106 — Chạy mượt, nhẹ máy

- Cảnh 3D dùng chung một bộ điều phối: vẽ theo sức máy, dựng nền trong lúc trang vẫn bấm được, nghỉ khi đang cuộn hoặc khi cảnh không hiện trên màn hình. Máy yếu tự hạ độ nét, khi rảnh thì nâng lại.
- Cuộn trang, thu và mở thanh bên, đổi giao diện, mở Không gian học tập đều nhanh hơn. Khi Không gian che kín trang chủ thì trang chủ phía sau không vẽ nữa.
- Máy yếu: thẻ kính dùng nền đặc nhẹ thay cho nhòe nền. Thanh bên và thanh trên vẫn là kính.
- Hiệu ứng trang trí lặp mãi thì dừng sau vài giây, di chuột vào thì chạy lại.
- Bỏ vòng lặp chạy ngầm làm tốn máy cả khi không làm gì. Danh sách ở trang chủ chỉ vẽ lại khi dữ liệu đổi.
- Phông chữ không còn chặn lúc mở trang.
- Sửa: trang hội thoại chia sẻ bị chữ trắng trên nền trắng khi dùng giao diện sáng; khung chào ở giao diện sáng khó đọc khi cảnh 3D nằm phía sau; dòng mô tả Phòng 3D đè lên thẻ.

# StudyT v105 — Giao diện kính lỏng

- Toàn web chuyển sang kiểu kính lỏng: thanh bên, thanh trên, thẻ, nút, ô nhập, hộp thoại trong mờ, viền bắt sáng, nền phía sau nhòe theo. Có ở trang chủ, Bài ôn, Kỳ thi, Không gian học tập, Phòng học AI, tiếng Anh, Trực quan, Đăng ký học phần, Quản trị, trang đăng nhập và trang học không cần mạng.
- Chrome và Edge có thêm hiệu ứng bẻ cong ánh sáng ở mép kính. Trình duyệt khác hiện kính mờ thường.
- Chọn mức kính Trong, Mờ hoặc Tắt trong Cài đặt, mục Giao diện, hoặc ở nút bảng màu. Tắt thì về khối phẳng như bản trước.
- Máy yếu tự chuyển sang kính nhẹ khi đo thấy chạy nhanh hơn rõ. Bật Giảm hiệu ứng thì kính không còn nhòe nền.
- Bảy giao diện đều có kính theo màu riêng. Giao diện tối vẫn nền đen.
- Giao diện tối: nút xanh đậm hơn để chữ trắng dễ đọc. Đáp án đúng, sai trong Bài ôn và kết quả có nền màu rõ hơn.
- Sửa trên điện thoại: thẻ trạng thái làm trang rộng hơn màn hình; mũi tên ở menu bị kéo dài.

# StudyT v104 — Sửa menu Không gian, trang Công cụ có màu

- Mở nhóm Học tập không còn tự mở nhóm Không gian. Hai nhóm đóng mở riêng nhau.
- Trang Công cụ: mỗi công cụ một biểu tượng màu, thẻ cao bằng nhau, hàng nào cũng đầy. Màn rộng dùng gần hết bề ngang.
- Xếp lại nhóm: Câu biến thể sang Với AI; Nhập thẻ từ tệp, Tờ ôn một trang, Học không cần mạng, Sao lưu nằm chung Tài liệu và dữ liệu.

# StudyT v103 — Phòng thi toàn màn hình, bảng trắng nhóm, nhập thẻ, tờ ôn

Cần làm trên Supabase: chạy supabase/migrations/20261225010000_v103.sql sau tệp v101. Chưa chạy thì web vẫn dùng được, riêng trang Học viên cần để ý báo thiếu.

- Phòng thi dựng lại: câu hỏi chiếm hết bề ngang, phiếu trả lời nằm bên phải, đồng hồ ở góc trên. Trên điện thoại phiếu trả lời kéo lên từ cạnh dưới. Màu theo giao diện đang chọn.
- Phòng thi có đề trộn theo tỉ lệ chương, nộp xong xem tỉ lệ đúng của từng chương.
- Lịch sử một câu hỏi: đã sai mấy lần, từng chọn gì, cách nhau bao lâu. Mở từ Sổ lỗi sai, kết quả Bài ôn hoặc Phòng thi.
- Thanh bên của Không gian học tập ghim 5 mục hay dùng, phần còn lại nằm dưới Xem thêm.
- Công cụ mới: Nhập thẻ từ Quizlet, Anki, Excel; Tờ ôn một trang; Bài giải bớt dần; Điểm cần đạt.
- Phòng học nhóm có bảng trắng vẽ chung: bút, hình, chữ, tẩy, phóng to, lưu thành ảnh.
- Quản trị: trang Học viên cần để ý, gồm bạn vắng lâu, tỉ lệ đúng giảm, giờ học giảm.
- Sửa: nút Câu sau của Bài ôn không theo màu giao diện; dấu đóng của hộp thoại quá nhỏ; nút đang chọn trong Phòng thi không đổi màu.

# StudyT v102 — Mục Không gian gọn lại

- Mục Không gian ở thanh bên chỉ còn Không gian học tập và Không gian tiếng Anh. Sáu phòng 3D mở trong Không gian học tập, mục Phòng 3D, hoặc gõ tên ở ô tìm kiếm.
- Hai mục này có icon riêng, không còn trùng nhau.

# StudyT v101 — Công cụ học, sáu phòng 3D, học không cần mạng, nhắc ôn

Cần làm trên Supabase: chạy supabase/migrations/20261224010000_v101.sql, đăng hàm supabase/functions/studyt-remind (tắt Verify JWT). Chưa làm thì web vẫn chạy, riêng chia sẻ bộ thẻ, câu cả lớp hay sai, trang lỗi và nhắc ôn chưa dùng được.

- Trang Công cụ: ôn nhanh 5 phút, trộn dạng bài, câu biến thể, thẻ che hình, sổ công thức, sơ đồ tư duy, so sánh khái niệm, chữa bài viết tay, giảng lại cho AI, bài nghe, phòng thí nghiệm, đấu câu hỏi, chia sẻ bộ thẻ, học không cần mạng, sao lưu.
- Bản đồ kiến thức, đếm ngược ngày thi, giờ trống trong tuần, tổng kết tuần, gợi ý học nhẹ khi mệt. Chọn mức chắc chắn trước khi xem đáp án.
- Sáu phòng 3D mới: phòng thi, thư viện, quán cà phê, cung điện ký ức, dòng thời gian, phòng thuyết trình.
- Tài liệu và PDF: bôi đen để tạo thẻ hoặc hỏi AI ngay tại đoạn. Tài liệu có nút Dễ đọc chỉnh cỡ chữ, giãn dòng, bề rộng cột, kiểu chữ.
- Tiếng Anh: nhại giọng, chép chính tả theo tốc độ, từ chuyên ngành. Tải lại trang thì về đúng mục đang mở.
- Ô tìm kiếm tìm được cả ghi chú và thẻ.
- Chọn giao diện có thêm mức đồ họa 3D và tiết kiệm dữ liệu cho toàn web.
- index.html tách thành các tệp studyt-app-*. Phần tiếng Anh, công cụ và phòng 3D chỉ tải khi mở. sw.js giữ tệp giao diện trên máy; mất mạng thì mở offline.html.
- Quản trị: trang Câu cả lớp hay sai và trang Lỗi trên máy học viên.
- Sửa: chữ xanh tím khó đọc trên thanh trang khách ở giao diện tối; chữ trắng trên nút xanh nhạt ở giao diện tối.

# StudyT v100 — Cổ người 3D, cảm xúc cử động, tiếng Anh cho máy yếu

- Thêm studyt-v100.css, studyt-english-perf.js; gói studyt-models-p.bin dựng lại (phải đưa lên cùng).
- Người 3D: cổ liền với lưng, cúi đầu không còn cục da lồi sau gáy; ve áo ôm quanh cổ.
- Nhật ký: rê chuột vào năm mức cảm xúc thì mỗi khuôn mặt cử động một kiểu, kèm hình nhỏ bay lên. Tắt khi bật Giảm hiệu ứng.
- Không gian tiếng Anh: rê chuột vào thẻ, nút thì icon cử động một nhịp.
- Không gian tiếng Anh có nút tia sét chọn đồ họa Tự động, Nhẹ, Đẹp. Tự động chọn sẵn mức Nhẹ cho máy yếu, đo tốc độ khi chạy rồi hạ độ nét, tắt bóng đổ nếu bị giật.
- Mức Nhẹ: giới hạn 30 khung mỗi giây, bỏ làm mờ và chuyển động lặp, gộp khối trong English City và Thực Anh để giảm lệnh vẽ, ẩn vật ở xa.
- Sửa: bầu trời English City bị đen trên điện thoại và máy yếu; thanh trên của Không gian tiếng Anh tràn khỏi màn hình điện thoại làm mất nút đóng.

# StudyT v99 — Người 3D dễ thương hơn, vào Không gian mượt hơn, Phòng AI dễ đọc

- Thêm studyt-v99.js, studyt-v99.css, study-room-v99.css; gói studyt-models-p.bin dựng lại (phải đưa lên cùng).
- Người trong các cảnh học dựng lại: đầu tròn, mắt to có mí chớp, miệng cười và mở khi nói, tóc chia lọn có vân sợi, vai và cổ gọn hơn.
- Trang năm học, môn, chương, tài liệu, làm bài dùng đúng nền của giao diện đang chọn, không còn mảng tím xanh.
- Vào Không gian học tập và Không gian tiếng Anh: màu giao diện nở ra từ nút vừa bấm rồi nội dung trượt vào. Tắt khi bật Giảm hiệu ứng.
- Thanh bên trong Không gian thu gọn còn cột biểu tượng, rê chuột thì mở tạm, có mấu ở mép như menu ngoài.
- Mấu thu gọn dính liền thanh, không tách ra khi rê chuột.
- Thanh chọn Cây, Bướm, Ếch, Muỗi, Bọ rùa thu lại còn con đang nuôi, rê chuột hoặc chạm thì mở đủ.
- Nhật ký hiện lại biểu tượng cảm xúc cũ. Icon màu ở thẻ thống kê, tính năng, tiêu đề, khung trống.
- Phòng AI: bảng hội thoại, chữ trả lời, bảng, ô nhập làm lại cho dễ đọc ở mọi giao diện.
- Sửa: mở Cài đặt không còn hiện kèm danh sách Học tập; bấm Esc trong hộp Vòng đời không còn đóng cả Không gian; thẻ đồng hồ không che người ở trang Tập trung.

# StudyT v98 — Tải lại đứng yên chỗ đang xem, mô hình 3D chân thật, thẻ gọn khi rê chuột

- Thêm studyt-v98.js, studyt-v98.css, studyt-real3d.js, studyt-animals3d.js, studyt-people3d.js và ba gói hình dựng sẵn studyt-models-a.bin, studyt-models-p.bin, studyt-models-l.bin (phải đưa lên cùng).
- Tải lại trang: không còn nháy màn đăng nhập hay ảnh tĩnh, hiện thẳng khung 3D. Đang ở năm học, môn, chương, tài liệu, bài đang làm hoặc mục nào thì mở lại đúng chỗ đó, cả trang quản trị.
- Con vật dựng lại theo dáng thật: heo bốn chân có lông tơ, bò, cừu, gà, thỏ, vịt; cổ, đầu, chân cử động riêng.
- Người trong các cảnh học có khuôn mặt, tóc, bàn tay, quần áo và tỉ lệ cơ thể thật.
- Vòng đời: gà con lông tơ, gà mái, rùa biển, ong mật, chim cánh cụt và hướng dương làm lại. Cây, đá, cỏ, bầu trời, chuồng gỗ cũng làm lại.
- Cảnh 3D tự giảm chi tiết khi máy yếu; các cảnh xếp hàng dựng lần lượt, khung đang hiện được dựng trước.
- Thẻ trên cảnh 3D thu nhỏ, rê chuột vào thì hiện đủ; trên điện thoại chạm để mở. Bỏ nút Ẩn/Hiện.
- Nhiệm vụ hằng ngày tăng lên 5 việc. Huy hiệu, mốc và thẻ người bạn đồng hành dễ nhìn hơn.
- Biểu tượng màu có chuyển động ở lời chào, nhiệm vụ, con vật.
- Sửa: chữ trong vòng tiến độ bị chìm ở giao diện sáng; menu quản trị thu gọn không còn lộ mục con méo hình.

# StudyT v97 — Logo theo giao diện, nắn cục tuyết, Phòng AI đồng bộ, nhiệm vụ hằng ngày

- Thêm studyt-v97.js, studyt-v97.css, study-room-v97.css.
- Menu thu gọn: các biểu tượng thẳng một cột, logo và nhóm nút cách đều; rê chuột mở tạm thì menu nằm trên ô tìm kiếm.
- Logo chú heo có bản riêng cho Sáng, Tối, Tuyết, Tết, Bản vẽ, Bảng phấn.
- Tuyết và Tết không còn chạy theo con trỏ.
- Tuyết phủ mép trên nhiều loại thẻ; kéo trái phải để lăn cục tuyết to dần, quá mép thì rơi vỡ, tuyết phủ lại sau đó.
- Đổi giao diện loang ra từ nút vừa bấm, kể cả chọn trong Cài đặt. Sửa lỗi đang ở Tết bấm Tuyết thì về Tối.
- Mở Cài đặt không còn làm mất giao diện đang chọn. Menu Cài đặt bỏ mục Không gian, dùng màu của giao diện; thu gọn thì còn cột biểu tượng của các mục cài đặt.
- THÔNG TIN CÁ NHÂN, THÔNG TIN ĐÀO TẠO nằm thành dải sát mép bo tròn của khung.
- Biểu tượng toàn web cùng một kiểu nét, không có khung vuông phía sau.
- Phòng AI lấy màu theo giao diện, bỏ nút quay lại, mũi tên thu gọn chỉ đúng hướng.
- Cuộc trò chuyện trong Phòng AI lưu theo tài khoản (cần đã chạy supabase/migrations/20261204040000_study_workspace_sync.sql). Ảnh và tệp đính kèm vẫn nằm trên máy đã tải lên.
- Trang Không gian học tập có nút sáng/tối, giảm hiệu ứng, chọn giao diện. Thanh đồng bộ phía dưới theo màu giao diện.
- Chuỗi ngày học có ngọn lửa WebGL ba mức: chưa có chuỗi, đang cháy, từ 7 ngày.
- Nút Nông trại cạnh chuỗi mở popup; đổi con vật giữa chừng tối đa 2 lượt.
- Nhiệm vụ hằng ngày trong Hôm nay và Thành tích, nhận XP, đủ bộ có thưởng thêm.
- Trang quản trị: có đủ bộ màu nên thẻ có nền ở mọi giao diện, menu thu gọn thẳng cột, thêm biểu tượng cho Quản lý sinh viên, Giải đấu Free Fire, Quản lý học phần.
- Điện thoại: đầu trang Không gian học tập không tràn ngang, popup Nông trại hai cột.

# StudyT v96 — Menu kiểu Mech, bản điện thoại, bảng lệnh và tiện ích

- Thêm studyt-v96.js và studyt-v96.css; studyt-fx.js lên bản 3.
- Thanh trên chỉ còn một nút sáng/tối; Tuyết chọn trong bảng giao diện.
- Nhóm con trong menu chữ nhỏ hơn, không in đậm, có đường dẫn bên trái; mũi tên Học tập giống Thông tin chung và Khác.
- Không gian mở danh sách ngay trong menu (Không gian học tập, Không gian tiếng Anh), không còn hộp chọn.
- Nút thu gọn là mấu nhỏ ở mép menu như Mech: thu gọn còn cột biểu tượng, rê chuột vào thì menu mở ra tạm.
- Nút có chiều sâu như phím bấm: viền dưới đậm, nhấc lên khi rê chuột, lún khi bấm.
- Bảng giao diện có thêm: màu nhấn (xanh dương, tím, ngọc, cam, hồng) cho Sáng và Tối, tự ghép giao diện (màu nền, màu nhấn, nền động) và chép liên kết gửi bạn, âm thanh nhỏ (mặc định tắt). Tự đổi theo cả giờ: từ 19 giờ đến 6 giờ dùng Tối.
- Điện thoại: gom nút thanh trên vào nút Thêm, thanh bốn nút ở đáy (Trang chủ, Bài ôn, Kỳ thi, Menu), bảng thành thẻ nhỏ, bảng chọn trượt từ dưới lên.
- Ctrl+K mở bảng tìm trang, gõ không dấu cũng được.
- Bấm thẻ ở trang chủ thì thẻ đó phóng thành trang mới.
- Nút xem toàn màn hình trên thẻ có biểu đồ.
- Khung chờ lấp lánh khi đang tải, trang trống có hình cuốn vở và cây bút chuyển động.
- Tiêu đề lớn và con số dùng phông Saira; giao diện tối có quầng sáng nhẹ sau cảnh 3D và mục đang chọn.
- Màn hình mở đầu chỉ hiện lần đầu vào trang; hướng dẫn lần đầu chỉ 3 đến 5 nút chính, bỏ qua được (xem lại trong Ctrl+K).
- Huy hiệu khi đúng 5, 10, 20 câu liên tiếp, có pháo giấy (tắt khi giảm hiệu ứng).
- Nút Tải ảnh kết quả sau khi nộp bài: ảnh 1200 x 630 có điểm, số câu đúng, vòng phần trăm.
- Xem lại bài: câu trượt ra khi cuộn tới, thanh tiến độ bên phải ghi đang ở câu mấy.
- Điện thoại: giữ tay vào câu hỏi hay đáp án thì hiện chữ phóng to.
- Tải lại trang thì về đúng trang và vị trí cuộn đang xem.

# StudyT v95 — Sáu giao diện, chuyển trang mượt, nút giảm hiệu ứng

- Thêm studyt-fx-scenes.js chứa năm cảnh nền vẽ bằng canvas; studyt-fx.js và studyt-fx.css lên bản 2.
- Nút bảng màu trên thanh trên mở bảng chọn sáu giao diện: Sáng, Tối (màu cũ), Tuyết, Bản vẽ, Bảng phấn, Tết.
- Bản vẽ: giấy xanh kẻ ô, khung nét đôi góc vuông, hình dầm, mặt cắt, ống, giàn tự vẽ dần bằng nét trắng, con trỏ có đường gióng và toạ độ.
- Bảng phấn: bảng xanh có vệt khăn lau, menu khung gỗ, khay phấn dưới thanh trên, chữ viết tay; hình và công thức viết dần rồi phai, bụi phấn rơi, con trỏ để lại nét phấn; sang trang thì khăn lau quét ngang.
- Tết: giấy điệp, menu đỏ, lồng đèn dưới thanh trên, cành đào và cành mai đung đưa, cánh hoa rơi theo gió con trỏ, chậu mai, bánh chưng, bao lì xì ở chân menu.
- Tự đổi theo mùa (bật sẵn): 15 đến 26/12 dùng Tuyết, 20 tháng Chạp đến mùng 7 Tết dùng Tết. Chọn tay thì tắt tự đổi.
- Chuyển trang: menu và thanh trên đứng yên, nội dung cũ mờ lên, nội dung mới trượt vào, các khối hiện lần lượt. Áp cho menu chính và Không gian học tập.
- Nút giảm hiệu ứng (tia sét) trên thanh trên và trong bảng chọn: nền đứng yên, tắt lớp tuyết/hoa phía trước, viền sáng, làm mờ và mọi chuyển động lặp. Máy đặt giảm chuyển động cũng được đối xử như vậy.
- Lựa chọn Tuyết cũ ở v94 vẫn được giữ.

# StudyT v94 — Hiệu ứng theo Mech Solver AI

- Thêm studyt-fx.js và studyt-fx.css ở mọi trang chính.
- Nền là tấm lưới ô vuông đàn hồi, võng xuống dưới con trỏ rồi dao động tắt dần.
- Nút Tuyết cạnh nút sáng/tối: đồi thông có đèn, tuyết rơi bị gió con trỏ thổi lệch, bông tuyết sáu cánh, tuyết đọng trên thẻ và nút (rê chuột vào nút thì tuyết rơi), dây đèn dưới thanh trên, người tuyết ở chân menu. Tự bật từ 15 đến 26/12 nếu chưa chọn.
- Đổi sáng/tối hay bật Tuyết: màu mới loang tròn từ nút vừa bấm.
- Viền thẻ sáng lên theo con trỏ; nút nhấc lên khi rê chuột, lún khi bấm. Máy đặt giảm chuyển động thì tắt hết.

# StudyT v93 — Khung giao diện theo Mech Solver AI, giữ màu cũ

- Thêm studyt-mech.css và studyt-mech.js, nạp sau cùng ở mọi trang chính (học viên, quản trị, phòng học, chia sẻ, đăng ký học phần).
- Thẻ phẳng viền mảnh bo 8px, bỏ kính mờ và đổ bóng; nút và ô nhập cao 40px bo 6px; mục điều hướng cao 44px, mục đang chọn tô một màu.
- Icon thanh điều hướng đổi sang nét mảnh một màu thay cho icon 3D và emoji.
- Màu sáng/tối giữ nguyên như bản trước. Trang Trực quan và English chỉ đổi bo góc, không đổi màu.

# StudyT v92 — Gọn hơn, không cho lưu trang, English City sống động, Nông trại bạn đồng hành

- Chuột phải ở mọi trang hiện menu riêng (kính, sáng/tối theo web): Về trang chủ · Quay lại trang trước · Sao chép liên kết trang này · Tải lại trang này. Không còn “Lưu trang / Lưu ảnh / Xem nguồn”; chặn Ctrl+S, Ctrl+U, Ctrl+P và kéo ảnh ra ngoài.
- Nút chỉ có biểu tượng (quay lại, mở tab mới, toàn màn hình, đóng…) bỏ khung bo góc, chỉ còn nền tròn mờ khi rê chuột.
- Biểu mẫu gọn: Ôn tập thông minh có nút “+ Tạo”, Sổ tay “+ Thêm” (các nút lưu cách nhau), Lộ trình ôn thi “+ Tạo”, Nhật ký “+ Viết” — màn hình Nhật ký hiện “Các ngày trước”.
- Tiến độ › Phiên học gần đây: bỏ “Xuất dữ liệu JSON”, thay bằng nút Xóa từng phiên và “Xóa lịch sử phiên học”.
- English City: chọn giọng đọc Nam/Nữ (nút 👩/👨); bản đồ có nút 📍 mở danh sách điểm đến thay vì liệt kê hết; cửa kính tự trượt mở khi lại gần, đi thẳng vào cửa là vào (không cần phím E); nhà riêng: mua đồ xong phải chờ thời gian lắp đặt (giàn giáo + thanh tiến độ); ánh sáng phản chiếu môi trường, bóng mềm hơn, da/vải/tóc nhân vật dùng vật liệu vật lý.
- Thành tích: mỗi lúc nuôi một bạn đồng hành; phải nuôi trưởng thành mới chọn được bạn mới; bạn cũ vẫn giữ, chọn lại là bắt đầu vòng đời tiếp. Thêm “Nông trại của bạn” gom mọi bạn đã nuôi — bấm vào để xem mô hình 3D xoay 360° và lịch sử các vòng đời. Cảnh 3D có phản chiếu môi trường cho chất liệu thật hơn.

# StudyT v91 — Bài ôn có thêm “Trực quan”

- Trong mỗi môn ở Bài ôn › Tài liệu đọc có thêm tab **Trực quan** ngay cạnh Trắc nghiệm và Tài liệu.
- Ba trang ôn tập trực quan được đưa vào web (thư mục `truc-quan/`): Thực hành Mạng máy tính (NetLab), Thực hành Cơ sở dữ liệu, Cơ sở dữ liệu. Trang mở trong khung toàn trang (nút quay lại, mở tab mới, toàn màn hình), tự gắn vào môn có tên tương ứng.
- Giao diện ba trang đồng bộ web chính: cùng phông Be Vietnam Pro, màu xanh chủ đạo, chế độ tối nền đen; đổi sáng/tối ở web chính thì trang trực quan đổi theo và ngược lại.
- Mặc định **chưa công bố**: chỉ admin thấy. Admin bấm Công bố / Ẩn, Gỡ khỏi môn hoặc Gắn vào môn khác ngay trong tab. Cần chạy `supabase/migrations/20261208010000_study_visuals.sql` một lần để lưu trạng thái công bố.

# StudyT v90 — Sáng/tối khắp nơi, Zen mới, bạn đồng hành nhiều thế hệ, English City siêu lớn

- Giao diện sáng/tối: nút ☀️/🌙 trong Không gian tiếng Anh, trong Không gian học tập (StudyT Pro) và chế độ tập trung; Englishverse không còn bị ép nền tối, có bộ màu sáng riêng (kể cả phòng 3D ở Trung tâm).
- Chế độ tập trung (Zen) làm lại: thanh kính trên cùng (môn đang học, nút toàn màn hình, nút sáng/tối), đồng hồ kính ở giữa dưới có thanh tiến độ, bỏ đồng hồ 3D bị trùng; laptop trong cảnh 3D quay đúng màn hình về phía người học.
- Bạn đồng hành (cây/thú): khi lớn hết có thể “Gieo thế hệ mới” (thế hệ cũ vào Vườn kỷ niệm, khu vườn 3D thêm vật trang trí); sức sống giảm khi bỏ học nhiều ngày (màu nhạt dần, tối thiểu 20%) và hồi lại khi học tiếp — để luôn có lý do học tiếp.
- Nút toàn màn hình ở Zen, ở khu vườn bạn đồng hành và trong English City.
- English City v90:
  - Tạo nhân vật lần đầu vào: Nam/Nữ (dáng người, mặt, tóc khác nhau), đặt tên (hiện trên đầu), màu da, 4 kiểu tóc mỗi giới, màu tóc, áo (phông/hoodie/sơ mi/khoác), quần/short/chân váy, màu, giày; sửa lại bất cứ lúc nào (Điện thoại → 👤 Nhân vật hoặc Style Shop).
  - Thành phố 300 × 300 m, 9 khu (Downtown, Business District, Old Town, Stadium Quarter, University Quarter, West Market, Green Park, Maple Gardens, Harbour) + Sunset Beach; 46 địa điểm vào được (thêm Word Lab, Post Office, History Museum, Bakery, Barber, Bookshop, City Stadium, Sports World, School, Lost & Found, Tourist Info, Ferry, Ice Cream Bar, Pharmacy, City Zoo, Hospital, Bus Station, City Mall, Taxi Rank, Corner Café, Concert Hall, Job Centre, Conference Centre…); hàng trăm tòa nhà, nhà mái ngói, cây, đèn đường, bãi biển, hải đăng, cầu tàu, thuyền, sở thú (voi, hươu, chim cánh cụt), ao vịt, sân chơi.
  - 22 người đi đường biết trò chuyện (10 nhân vật cũ + 12 người dân mới) và đám đông quanh đài phun nước, xe buýt/taxi/ô tô trên 18 làn; nhiều địa điểm mới có nhân vật AI đóng vai riêng.
  - 🧪 Word Lab giao diện kính (sáng/tối): thẻ lật 3D, trắc nghiệm, nghe & chọn, đánh vần, ghép cặp; hộp nhớ 6 ngăn (ôn lại sau 1–16 ngày); từ nhặt trong thành phố tự vào Word Lab.
  - 🚕 Taxi: nói đúng câu “To the …, please.” để đi nhanh ($5). Bản đồ lớn chia theo khu, minimap, tên đường thật.
  - Toàn bộ HUD/bảng/phòng trò chơi chuyển sang kính sáng/tối; camera không còn chui vào tường.

# StudyT v89 — English City: thành phố 3D toàn tiếng Anh

- Nút 🏙️ City cạnh chuỗi ngày học (và ô “English City” trong Trung tâm) mở thành phố 3D đi lại như game: WASD/mũi tên, Shift chạy, kéo chuột xoay, lăn chuột gần/xa, E để vào/trò chuyện; điện thoại có cần điều khiển ảo.
- 21 địa điểm có biển tiếng Anh: Sunny Café, FreshMart, City University, Bright Tech (phỏng vấn), Grand Hotel, Bella Italia, City Airport, City Bank, City Clinic, Star Cinema, Public Library, Power Gym, Tech Store, Police… mỗi nơi mở đúng tình huống học có sẵn, nút quay lại đưa về thành phố.
- Chạm đồ vật (ghế, đèn đường, trạm xe buýt, đài phun nước, taxi…) để nghe từ, xem nghĩa và lưu vào sổ từ.
- 10 người đi đường + người bán hàng chợ đêm: trò chuyện tự do với AI (Gemini qua studyt-tutor, có mẹo sửa lỗi tiếng Việt); chưa đăng nhập thì dùng kịch bản mẫu.
- Ví 💵 (½ XP + thưởng − đã tiêu), 4 nhiệm vụ thành phố mỗi ngày, điện thoại (tin nhắn cần trả lời đúng ngữ pháp, bản đồ bấm để tự đi, nhiệm vụ, từ đã nhặt, ví).
- Ngày/đêm theo giờ thật (đèn đường, cửa sổ sáng, sao), chợ đêm 18:00–04:00, cây thông Noel tháng 12, bí ngô tháng 10; khu mở theo cấp (cấp 3: Bright Tech, City Bank, IELTS Centre; cấp 5: sân bay).
- Style Shop (mũ, kính, áo, quần hiện trên nhân vật) và My Home (đồ nội thất đã mua hiện trong phòng); mua hàng là một đoạn hội thoại thanh toán.
- Trò chơi: Săn từ (6 đồ vật trong 2:30), Mystery House (phòng thoát hiểm 9 câu đố), Grammar Gallery (bảo tàng ngữ pháp, nhận tem), Radio 98.5 FM (nhại giọng/đọc bản tin, ghi âm thật, so từng từ), IELTS Test Centre (Part 1–3, bấm giờ, AI chấm 4 tiêu chí), Debate Hall (tranh biện 3 hiệp với AI, trọng tài AI).
- Nhiều người chơi: Supabase Realtime (presence + broadcast) hiện người chơi khác đã đăng nhập, bong bóng chat có giới hạn tốc độ.
- Không làm tour ảnh 360° thật vì không có bộ ảnh 360° có giấy phép dùng tự do.

# StudyT v88 — Sửa vòng Trung tâm trên trang thật, AI thật khắp nơi, bảng xếp hạng xác thực

- Sửa lỗi màn hình Trung tâm bị bóp thành sợi: quy tắc chung button{max-width:100%} của trang làm nút trong vòng (rộng 0) co lại; đã chặn riêng cho Trung tâm.
- Tổng quan bỏ hàng ô lối tắt; Cài đặt bỏ bảng “Trạng thái tính năng”; Gia sư AI bỏ hướng dẫn bật AI; Xưởng viết bỏ nhãn DEMO.
- Xưởng viết: mô hình AI chấm 4 tiêu chí, liệt kê lỗi, viết lại bản tốt hơn.
- Nói (kịch bản và phòng 3D): AI nhận xét cả buổi sau khi kết thúc.
- Khóa học/Ngữ pháp: “Luyện nâng cao với AI” — A2, B1, B2, C1, C2, IELTS, TOEIC, 5 kỹ năng, mỗi lần một bộ đề mới.
- Nhiệm vụ: bảng xếp hạng XP trên Supabase (bảng ev_leaderboard, hàm ev_submit_xp giới hạn 40 XP/phút thực, khách chưa đăng nhập không ghi được). Migration: supabase/migrations/20261206010000_ev_leaderboard.sql (đã chạy trên dự án).

# StudyT v87 — Vòng Trung tâm kính mờ, kho bài lớn, khu vườn học tập

- Trung tâm trở lại dạng vòng 360°, người xem đứng gần tâm nên mọi màn hình quay mặt về phía mình (hết lỗi màn hình mỏng). Màn hình to hơn, phủ kín hai bên, kính mờ, có số bài và thanh tiến độ. Nút mũi tên không còn khung.
- Kho tài liệu thêm: 100 bài nghe (lọc theo cấp, chia trang), 24 bài đọc (lọc theo cấp), 51 đề viết, 16 tình huống nói, 12 cặp âm và 12 từ trọng âm.
- Tổng quan có Khu vườn học tập: cây 9 giai đoạn lớn theo XP, phút học, bài học, thành tích, cảnh Thực Anh; mỗi ngày học thêm một bông hoa, thành tích thành bụi cây, nhiệm vụ hôm nay thành bướm, 5 bài học có hồ nước; hôm nào chưa học cây hơi héo.

# StudyT v86 — Trung tâm hiện ngay, rõ ràng

- Trung tâm không còn vòng 3D (lỗi các màn hình bị lật mỏng trên màn rộng): toàn bộ 14 mục hiện cùng lúc thành hai tường module hai bên nhân vật, chữ rõ, có thanh tiến độ cho Thực Anh và Vũ trụ từ vựng.
- Hiện ngay khi mở Không gian tiếng Anh. Bỏ thanh mũi tên có khung bo; dùng bấm trực tiếp, phím mũi tên và Enter.
- Điện thoại: tường cuộn dọc, nhân vật ở trên.

# StudyT v85 — Trung tâm 360°, vũ trụ từ vựng 668 từ, nhân vật giống người hơn
- Đăng nhập chỉ bằng email (bỏ chữ "tên đăng nhập cũ"). Không gian tiếng Anh: thanh cuộn tối, bỏ chữ "360°" ở thương hiệu, bỏ nút đổi sáng/tối, đổi tên mục thành "Thực Anh".
- Bỏ thanh điều hướng: màn hình chính là Trung tâm 360° (`studyt-english-hub.js`): 14 màn hình bao quanh một nhân vật, kéo/vuốt/phím mũi tên/cuộn để xoay, bấm để phóng vào mục. Nút "Trung tâm" ở góc trái để quay lại.
- Các sân khấu 3D (phòng, bản đồ thành phố, vũ trụ, thiên hà) tràn ngang, không viền. Phòng 3D có chi tiết mọi hướng (cột, đèn tường, cửa sổ nhìn thành phố, tranh, cây, ghế). Thêm phòng "Nhà" và phòng trung tâm; thành phố thêm đường chân trời, cây, đèn đường, biển hiệu.
- Nhân vật dựng lại: thân có vai, cổ, đầu có mắt (tròng, mi, chớp mắt), mày, mũi, tai, miệng mấp máy, tóc nhiều kiểu, tay hai khúc cử động khi nói, chân và giày.
- Vũ trụ từ vựng (`studyt-english-vocab-extra.js`, `studyt-english-galaxy.js`): 15 vũ trụ, 668 từ có IPA, nghĩa, ví dụ, đồng/trái nghĩa. Bản đồ vũ trụ 3D, thiên hà từng vũ trụ, vật thể 3D xoay cho mỗi từ, lưu từ, kiểm tra trí nhớ, từ trong ngày, sổ từ vựng ôn ngắt quãng, tìm kiếm. Không gian "Hình → Từ" tràn màn hình trong 15 căn phòng 3D khác nhau.

# StudyT v84 — Sống bằng tiếng Anh (English Life Simulation), gỡ hộp thoại xác nhận Gmail
- Gỡ hộp thoại "Xác nhận Gmail để tiếp tục" khỏi ứng dụng học viên (`studyt-v5.js`): không còn chặn người dùng, không còn lỗi "Auth session missing". Trang quản trị (`admin.html`) vẫn giữ cổng cũ.
- Mục mới "Sống bằng tiếng Anh" (`studyt-english-life.js`): bản đồ thành phố 3D (kéo xoay, bấm tòa nhà để vào) và lịch một ngày: 07:45 quán cà phê (gọi cappuccino), 12:30 đại học (trò chuyện với bạn), 16:00 siêu thị (hỏi giá, thanh toán), 19:30 phỏng vấn xin việc. Thêm khu khác: sân bay, khách sạn, nhà hàng, hỏi đường, trường học, người nước ngoài.
- Mỗi cảnh có danh sách nhiệm vụ, nhân vật trong phòng 3D 360°, 3 câu lựa chọn kèm dịch, gõ/nói tự do. Đăng nhập thì bật được "AI nhập vai" (qua `studyt-tutor`, nhận xét tiếng Việt từng lượt); lỗi AI thì tự về kịch bản và ghi nhãn rõ. Hoàn thành cả 4 hoạt động trong ngày nhận thêm 60 XP.
- Phòng 3D (`studyt-english-room.js`): thêm siêu thị (kệ hàng, tủ lạnh, quầy thu ngân, xe đẩy) và sân trường đại học (băng ghế, bảng tin, sinh viên đeo balô); thêm đám đông nền ở đường phố, sân bay, công viên.

# StudyT v83 — Không gian tiếng Anh đen thuần, thế giới đảo bay, gia sư AI thật, phòng nói 360°
- Không gian tiếng Anh: nền đen thuần/đen than toàn bộ (biến màu ghi đè trong `studyt-english-v83.css`).
- Thế giới 3D: các đảo bay trên mây, cầu neon có xung sáng, mặt trời lặn, đồng xu và tàu bay.
- Gia sư AI: nhận cấp độ người học, gọi AI thật qua hàm Supabase `studyt-tutor` (cần đăng nhập, `GEMINI_API_KEY` trong Secrets); lỗi thì tự về DEMO và gắn nhãn AI/DEMO; có hướng dẫn từng bước trong giao diện.
- Mô phỏng nói 360°: phòng 3D cho 9 tình huống (thêm phỏng vấn, trường học, người nước ngoài), kéo để nhìn quanh, chọn câu / gõ / micro.
- Thiên hà từ vựng: quả cầu thẻ 3D xoay được, hình minh họa cho từ, đồng/trái nghĩa.
- Ngữ pháp: sơ đồ trực quan (khối công thức, cây quyết định) cho 6 bài.

# StudyT v82 — Không gian tiếng Anh (Englishverse 360°), chọn không gian, dọn Kết quả thi

- Mục "Không gian tự học" ở thanh bên đổi thành **Không gian**. Bấm vào sẽ hiện lựa chọn: **Không gian học tập** (chức năng cũ) và **Không gian tiếng Anh** (mới).
- Không gian học tập: bỏ mục "Kết quả thi"; tiêu đề "Các cột mốc" căn giữa; thanh trạng thái đồng bộ ở cuối đổi sang đen thuần.
- **Không gian tiếng Anh** (theo đặc tả Englishverse 360°, bản chạy hoàn toàn trên trình duyệt): làm quen + kiểm tra trình độ nội bộ + lộ trình cá nhân; khóa học Pre-A1 → A1 (giải thích tiếng Việt, ví dụ nghe đọc, bài tập, tóm tắt); ngữ pháp 6 chủ điểm có giải thích lỗi sai; từ vựng 92 từ (thẻ lật 3D, SM-2, trắc nghiệm, điền từ, nối từ, nghe, chính tả, bộ sưu tập); nghe, nói (6 kịch bản), phát âm, đọc, viết; gia sư AI ở chế độ DEMO; XP/cấp/streak/nhiệm vụ/thành tích; thống kê; thế giới 3D 6 vùng có bản 2D thay thế.
- Chưa có: A2–C2, thư viện tệp, cộng đồng, bảng xếp hạng, quản trị nội dung, xác thực XP phía máy chủ, AI thật (xem Cài đặt → Trạng thái tính năng).

# StudyT v81 — Nông trại 3D toàn màn hình ở trang đăng nhập, Zen toàn màn hình, ghi lại cuộc trò chuyện
- Chế độ Zen: cảnh 3D tập trung phủ kín toàn màn hình, không còn khung; ẩn ô "Chọn tab đang học" khi đang Zen.
- Phòng học nhóm: giao diện tối đổi sang đen thuần/đen than; ô nhập chat tối màu.
- Nút gọi chỉ còn icon: micro bật/tắt, camera bật/tắt (tắt = đỏ), nút "chỉ nghe" và nút gác máy.
- Chip mã phòng gọn 1 dòng (Mã phòng · mã · icon sao chép); dấu X ở khung bên không còn bo tròn; bỏ dòng ghi chú về micro/camera.
- Mới: Ghi lại cuộc trò chuyện — trộn tiếng mọi người trong cuộc gọi thành 1 file âm thanh (.webm/.m4a) kèm biên bản chat (.txt); báo cho cả phòng khi bắt đầu/dừng ghi, hiện REC + đồng hồ, tự dừng khi rời cuộc gọi.
- Màn hình đăng nhập: nông trại 3D phủ kín toàn màn hình — vườn chính, 8 loại ruộng (lúa mì, oải hương, ngô, hướng dương, bí ngô, tulip, bắp cải, dâu tây), rừng cây, chuồng trại đỏ + silo, cối xay gió, nhà kính, giếng, hồ có vịt, đồng cỏ có bò/cừu/gà/thỏ/heo, đồi núi xa, bầu trời có mây, khinh khí cầu, đàn chim (ban đêm có sao). Kéo lên để ngắm trời, kéo xuống để nhìn toàn cảnh từ trên cao; chữ nằm trên kính mờ.

# StudyT v80 — Vũ trụ 3D ở trang đăng nhập Đăng ký học phần, vòng đời 5 loài mới

- **Đăng ký học phần:** màn đăng nhập là vũ trụ 3D toàn màn hình, kéo để nhìn quanh 360° (cả trên lẫn dưới), cuộn/chụm để phóng to. Bấm vào bất kỳ thiên thể nào để xem thông tin: Mặt Trời, Trái Đất (mây, khí quyển, trạm ISS bay quanh), Mặt Trăng, Sao Hỏa, Sao Mộc, Sao Thổ, Sao Hải Vương, vành đai tiểu hành tinh (từng viên đá), Ceres, Vesta, sao chổi, thiên hà Tiên Nữ, tinh vân Lạp Hộ, hố đen, 10 ngôi sao có tên và hàng nghìn ngôi sao khác. Có sao băng bay qua.
- Sau khi đăng nhập, nút **Đăng ký học phần** mở ngay trong cổng, không phải nhập lại mật khẩu. Dòng MSSV · Giới tính · Trạng thái chỉ hiện ở mục Đăng ký học phần (mục Xem thông tin đã có đủ).
- **Vòng đời** (nút ở ô Hôm nay): 5 loài mới không trùng trang Thành tích: gà, hướng dương, rùa biển, ong mật, chim cánh cụt hoàng đế, mỗi loài 5–6 giai đoạn 3D biến hình liên tục. Popup gần toàn màn hình, màu đen than, tiêu đề chỉ "Vòng đời", nút ✕ không khung.
- Nút ở góc trái các ô 3D chỉ còn **Ẩn / Hiện** với biểu tượng con mắt. Ô 3D không còn viền; ô "Sổ lỗi sai" tách khỏi khung bên dưới.
- Bỏ dòng "Kéo để xoay 360° · cuộn hoặc chụm…" ở trang Thành tích.
- Thanh bên: **Không gian tự học** đưa ra ngoài, nằm ngay dưới nhóm Học tập.
- Phòng học AI (giao diện sáng): bỏ khung viền quanh vùng chat; khung gõ chữ có viền rõ, sáng xanh khi đang gõ.
- File mới: `studyt-life3d.js`, `studyt-space3d.js`.

# StudyT v79 — Phòng học nhóm toàn màn hình, cảnh 3D cho 4 ô, ràng buộc giờ tập trung

- **Học nhóm kiểu Zoom:** nút **+ Phòng** nhỏ ở góc ô "Phòng học nhóm" mở popup Tạo phòng / Vào bằng mã. Vào phòng là sang màn hình phòng toàn trang (cùng tab): thanh trên có LIVE, tên phòng, mã mời, đồng hồ nhỏ và **số người ở góc phải** (bấm để xem chi tiết). Thanh dưới: gọi thoại/video, Trò chuyện (có số tin chưa đọc), Thành viên, Đồng hồ, Mục tiêu, Đố nhanh, Cảm xúc, Mời bạn, Kết thúc / Rời phòng. Các bảng mở ở cột phải như Zoom; trên điện thoại mở thành bảng trượt từ dưới lên. Rời phòng là thoát khỏi màn hình phòng.
- **Ràng buộc giờ tập trung trên máy tính:** rời trang StudyT mà chưa **chọn tab đang học** thì đồng hồ và giờ học tạm dừng. Chọn tab (chia sẻ tab của trình duyệt) thì vẫn tính giờ; ảnh của tab chỉ được so sánh ngay trên máy để biết còn hoạt động, không lưu, không gửi đi. Khoảng 12 phút không thấy hoạt động (không thao tác trên trang, tab đã chọn không đổi) thì dừng và hỏi "Bạn vẫn đang học chứ?", thời gian ngồi im không được cộng.
- **Cảnh 3D xoay 360°** (kéo để xoay) phủ kín 4 ô, có nút **Ẩn chữ / Hiện chữ** ở góc trái trên, chữ nằm trên nền kính mờ:
  - Ô "Hôm nay": nông trại 3D với heo, bò, cừu, gà, thỏ, hoa hướng dương, luống bắp cải và bướm. Nút **Vòng đời** ở góc phải mở popup 3D về sự phát triển của cây, bướm, ếch, bọ rùa, muỗi.
  - Ô "Phòng học nhóm": buổi học nhóm 3D quanh bàn tròn, mọi người giơ tay, trả lời, gật đầu, vỗ tay, vẫy chào.
  - Ô "Phiên tập trung": bạn học đeo băng "Quyết tâm", đồng hồ 3D đếm ngược theo đồng hồ thật.
  - Ô "Sổ lỗi sai": bạn học sửa từng câu sai trên bài kiểm tra (✗ → ✎ → ✓).
- File mới: `studyt-scenes3d.js`, `studyt-scenes3d.css`.

# StudyT v75 — TURN dễ cài hơn

- Hàm `studyt-turn` nhận được **nguyên đoạn "RTCConfiguration snippet" của Metered** dán vào secret `TURN_URLS`; hàm tự lọc ra địa chỉ `turn:`/`turns:`, username và credential. Vẫn nhận kiểu cũ (danh sách địa chỉ cách nhau dấu phẩy + `TURN_USERNAME` + `TURN_CREDENTIAL`).

# StudyT v74 — Sửa gọi thoại/video trong Học nhóm (không nghe được tiếng)

- **Kết nối nhanh và chắc hơn:** gửi địa chỉ kết nối ngay khi tìm thấy (trickle ICE) thay vì chờ 2,5 giây rồi gửi một lần, nên không còn bỏ sót địa chỉ qua STUN trên điện thoại. Thêm STUN của Cloudflare. Mạng chập chờn (đổi wifi ↔ 4G) thì tự khởi động lại đường kết nối. Kết nối treo quá 25 giây thì tự gọi lại.
- **Phát tiếng ổn định hơn:** tiếng của mỗi người phát qua thẻ `<audio>` riêng, còn hình qua `<video>` luôn tắt tiếng; ổn định hơn trên iPhone và Android. Nếu trình duyệt chặn tự phát âm thanh thì hiện nút "🔊 Bấm để nghe mọi người".
- **Báo rõ khi mạng chặn:** khi không nối được 2 lần, ô của người đó ghi "Mạng chặn kết nối trực tiếp" kèm hướng dẫn.
- **Máy chủ chuyển tiếp TURN (cần cho 4G, wifi trường/công ty):** Edge Function mới `supabase/functions/studyt-turn`. Chỉ người đã đăng nhập mới được cấp; khoá bí mật nằm trên máy chủ.

## v78 — Vườn heo / vườn cừu 3D ở trang chủ, ảnh đại diện trong hồ sơ năng lực

- **Ô "Chào bạn!":** khu vườn 3D phủ kín cả ô, xoay 360° (kéo để xoay, tự quay chậm). Có 6 chú heo: heo tóc hồng xoăn đeo kính xanh, cầm sách, mặc yếm xanh áo vàng (giống ảnh cũ), heo đội mũ tốt nghiệp, heo đốm, heo nâu, heo thắt nơ, heo con. Heo tự đi dạo, ăn táo và cà rốt, nhảy cẫng lên. Bấm vào heo thì heo nhảy và kêu "ủn ỉn" (âm thanh tự tạo trong trình duyệt, không tải tệp). Chữ nằm trên nền kính mờ trong suốt.
- **Khu vườn:** ao sen, lối đá, chuồng gỗ đỏ, rơm, cây táo, cây hoa anh đào rơi cánh, luống tulip, nấm, hàng rào trắng. Giao diện tối là ban đêm có đèn lồng, dây đèn và đom đóm. Giao diện sáng là ban ngày có mây trôi.
- **Thẻ StudyT Pro:** giao diện tối là vườn heo ban đêm; giao diện sáng là vườn cừu (cừu đội mũ tốt nghiệp, cừu kem đeo chuông, cừu đen, cừu xám, cừu con). Bấm vào cừu thì cừu nhảy và kêu "be be". Đổi giao diện thì khu vườn tự đổi theo.
- **Hồ sơ năng lực:** vòng tròn chữ cái đầu dùng ảnh đại diện của bạn (nếu đã đặt).
- `studyt-pig3d.js` thành bộ dựng chung `StudyTFarm`; trang đăng nhập vẫn dùng như cũ. Máy không có WebGL thì giữ ảnh heo cũ.

## v77 — Heo 3D trong vườn, nút ≡ đứng yên

- Trang đăng nhập: heo StudyT thành **mô hình 3D xoay 360°** trong một khu vườn nhỏ (cỏ, hàng rào, cây táo, bụi hoa, luống cà rốt). Heo tự đi dạo, tìm táo/cà rốt để ăn, nhảy cẫng lên, vẫy tai, ngoáy đuôi, chớp mắt; bấm vào heo để heo nhảy, kéo để xoay. Không có WebGL thì giữ ảnh heo cũ.
- Bỏ dòng chữ "STUDYT · KHÔNG GIAN HỌC TẬP" phía trên tiêu đề.
- 3 ô tính năng (Học theo môn / Luyện đề / Tiến độ) có nền tối hợp giao diện tối.
- Nút ≡ (thu gọn thanh điều hướng) luôn ở bên trái, ở trang chủ lẫn Cài đặt; khi thu gọn, nút đứng đúng góc trái trên cùng, không bị đẩy ra giữa màn hình.
- Quản trị học phần: Ngành → Khoa (đổi số phiên bản tệp để trình duyệt tải bản mới).

## v76 — Khoa, đợt đăng ký theo hồ sơ, thêm ếch/muỗi/bọ rùa 3D

**Cần chạy SQL một lần:** mở Supabase → SQL Editor → dán toàn bộ `supabase/migrations/20261204050000_round_match_khoa.sql` → Run.

- Đăng ký học phần: sinh viên tự vào đợt theo **Lớp** (2 số đầu = khóa, ví dụ 24DTH01 → khóa 24) và **Khoa** đã kê khai, không cần chờ quản trị viên xác nhận. Khóa được so theo 2 chữ số ("Khóa 24", "K24", "24", "2024" đều khớp).
- "Ngành" đổi thành **Khoa** ở hồ sơ, kê khai, quản trị, đợt đăng ký, đối tượng xem. Quản trị: thêm / **sửa tên** / **xoá** Khoa (đổi tên cập nhật luôn hồ sơ, đợt, đối tượng đang dùng tên cũ).
- Trang Đăng ký học phần: nút **Đăng xuất** nằm cùng hàng tên học viên; **Trạng thái** lấy từ thông tin hồ sơ.
- Thành tích: thêm **Ếch** (trứng → nòng nọc → mọc chân → ếch), **Muỗi** (bè trứng → lăng quăng → cung quăng → bay), **Bọ rùa** (trứng → ấu trùng → nhộng → bọ rùa bay), xoay 360°. Trên điện thoại, khung thông tin thu gọn xuống dưới, bộ chọn chỉ còn biểu tượng.
- Phòng học AI trên điện thoại: khung chat nằm ngay dưới thanh trên, ô nhập nâng lên; khi đã mở "Cuộc hội thoại" thì ẩn nút danh sách trùng lặp cạnh mũi tên.
- Thanh bên Không gian tự học: nền đen thuần, ảnh đại diện thay biểu tượng quyển sách.
- Thẻ tập trung / Zen: giãn cách dòng "Đã học…" và các nút.
- Cài đặt: nút ≡ chuyển sang bên trái. Học nhóm: bỏ chữ "theo thời gian thực".

## Cách bật TURN (một lần)
1. Chọn một nhà cung cấp và đặt bí mật trong Supabase → Edge Functions → Secrets:
   - **Cloudflare Realtime TURN** (dash.cloudflare.com → Realtime → TURN Server → tạo khoá): `CF_TURN_KEY_ID`, `CF_TURN_KEY_API_TOKEN`
   - hoặc **Metered.ca** (metered.ca → TURN Server): `METERED_APP` (tên app trong `<tên>.metered.live`), `METERED_API_KEY`
   - hoặc TURN tự dựng (coturn): `TURN_URLS`, `TURN_USERNAME`, `TURN_CREDENTIAL`
2. Deploy: `supabase functions deploy studyt-turn`
3. Không cần chạy SQL. Chưa bật TURN thì cuộc gọi vẫn chạy được khi hai máy ở mạng cho phép kết nối trực tiếp.

# StudyT v73 — Tài khoản bị xoá thì đăng xuất ngay

- Khi quản trị viên xoá một tài khoản, máy đang đăng nhập tài khoản đó bị đăng xuất ngay, hiện thông báo "Tài khoản đã bị xoá" và xoá dữ liệu cục bộ của tài khoản trên máy.
  - Tức thì: trang quản trị gửi tín hiệu qua Supabase Realtime (kênh `studyt-account`).
  - Dự phòng: cứ 45 giây, khi quay lại tab hoặc khi có mạng lại, ứng dụng tự kiểm tra tài khoản còn tồn tại.
  - An toàn: tín hiệu chỉ là lời nhắc, máy người dùng luôn hỏi lại máy chủ trước khi đăng xuất; mất mạng không bao giờ làm đăng xuất.
- File mới `studyt-guard.js`. Không cần chạy thêm SQL.

# StudyT v72 — Tinh chỉnh giao diện

- **Trang chủ:** thẻ "Trạng thái học hôm nay" nằm hết chiều ngang dưới lời chào, chữ không còn bị bóp thành nhiều dòng.
- **Phòng học AI trên điện thoại:** khung vừa khít màn hình (ô nhập tin nhắn không còn bị lố xuống dưới), ẩn dòng mô tả phụ trên thanh đầu cho gọn. Bỏ chữ "Không gian tự học" và viền bên trong phòng, nền trùng nền trang (đen thuần ở chế độ tối).
- **Phiên tập trung:** bỏ nút "Ghi nhận thời gian học". Đồng hồ tự đếm thời gian đã học thực tế (hiện "Đã học … phút … giây") và tự cộng vào tiến độ khi hết phiên, khi tạm dừng (mỗi phút tròn), khi đặt lại hoặc khi đóng trang.
- **Học nhóm:** thay danh sách tính năng bằng một câu ngắn trong khung bo tròn; huy hiệu LIVE nền đỏ, nhấp nháy như đang phát.
- **Hôm nay:** các gợi ý "Việc nên làm tiếp" bỏ khung bo tròn, nền trùng nền trang.
- **Thành tích:** bỏ khung viền quanh cảnh 3D, cảnh hoà vào nền trang.
- Nút ngay dưới ô trống (ví dụ "Tạo thẻ nhớ") có khoảng cách, không còn dính sát.

# StudyT v71 — Không gian tự học thành trang riêng, Thành tích 3D, gọi thoại/video trong Học nhóm

- **Trang riêng thay cho cửa sổ nổi:** bấm "Không gian tự học" là chuyển sang trang riêng ngay trong tab (địa chỉ `#tu-hoc/<mục>`), nút Quay lại/Tiến của trình duyệt hoạt động, Esc hoặc nút 🏠 để về Trang chủ. Nút bảng điều khiển (cạnh tiêu đề) thu gọn thanh tab bên trái để mục đang xem hiện toàn màn hình, bấm lại để mở thanh tab (nhớ lựa chọn trên máy).
- **Thành tích 3D:** thay lưới huy hiệu bằng bạn đồng hành 3D xoay 360° (kéo để xoay, cuộn/chụm để phóng to, nhấp đúp để đặt lại, tự xoay khi để yên): chọn **🌱 Cây** (hạt → nảy mầm → cây con → cây non → cây trưởng thành → cổ thụ nở hoa, lá đung đưa theo gió, lá rơi) hoặc **🦋 Bướm** (kén xanh ngọc → kén sắp nở → phá kén → dang cánh → bay lượn). Lớn dần theo XP/cấp độ; mỗi huy hiệu thêm một bông hoa / một chú bướm. Dùng three.js tải từ CDN jsDelivr (cần Internet; không có mạng thì hiện thông báo).
- **Tự động sao lưu:** bỏ 3 nút Đồng bộ ngay / Xuất dữ liệu / Nhập bản sao lưu; dữ liệu tự đồng bộ và tự lưu bản sao trên máy mỗi ngày (giữ 3 bản), có nút "Khôi phục" khi cần.
- **Icon không khung:** bỏ khung vuông/tròn quanh icon trong Không gian tự học.
- **Phòng AI:** menu dấu + ở chế độ tối là đen thuần.
- **Học nhóm:**
  - **Gọi thoại & video** (WebRTC, nối thẳng giữa các máy, tối đa 8 người): bật/tắt micro, camera, viền xanh khi ai đó đang nói, "Chỉ nghe". Tín hiệu kết nối đi qua kênh Supabase Realtime của phòng; không lưu âm thanh/hình ảnh. Có thể thêm máy chủ TURN qua `window.STUDYT_TURN = [{ urls, username, credential }]` cho mạng chặn kết nối trực tiếp.
  - **"… đang nhập"** trong trò chuyện realtime.
  - **Phòng không giới hạn thời gian:** bỏ chọn nhịp Pomodoro khi tạo phòng (đồng hồ chung vẫn dùng được trong phòng, tuỳ chọn); đầu phòng hiện "Đã mở h:mm:ss". Phòng mở đến khi mọi người rời đi hoặc **chủ phòng bấm "Kết thúc phòng"** — mọi người được đưa ra khỏi phòng; phòng gần đây ghi "đã kết thúc" và có nút "Mở lại".
- Không cần chạy thêm SQL trên Supabase.

# StudyT v70 — Phòng học nhóm

Tab mới **Học nhóm** trong Không gian tự học (nhóm Học, ngay dưới Phòng học AI).

- **Vào phòng:** tạo phòng (tên, môn, nhịp Pomodoro) → nhận mã 6 ký tự; bạn bè vào bằng mã hoặc link mời `?nhom=MÃ`. Tải lại trang thì tự vào lại phòng. Danh sách "Phòng gần đây" đồng bộ theo tài khoản (`groups`, tối đa 30).
- **Pomodoro chung:** chủ phòng bấm giờ cho cả phòng (có thể cho mọi người cùng điều khiển); tự chuyển học ↔ nghỉ, có chuông báo. Ai ở trong phòng từ đầu phiên thì phiên tập trung được ghi vào Tiến độ của chính người đó (phút, chuỗi ngày, XP).
- **Thành viên:** ai đang tập trung / nghỉ / rời màn hình, đang học môn gì, đã học bao nhiêu phút; chủ phòng rời đi thì người vào sớm nhất tự thành chủ phòng.
- **Trò chuyện & thả cảm xúc**, **mục tiêu chung** (danh sách việc cả phòng cùng tick).
- **Đố nhanh:** chủ phòng tạo 5 câu trắc nghiệm từ thẻ nhớ hoặc Sổ lỗi sai, 20 giây/câu, điểm theo độ đúng và nhanh, bảng xếp hạng; câu trả lời sai tự vào Sổ lỗi sai của từng người (nguồn "Học nhóm").
- **Kỹ thuật:** dùng Supabase Realtime (kênh broadcast) — **không cần chạy SQL**, chỉ cần Realtime đang bật trong dự án Supabase. Nếu không kết nối được, phòng báo "Chỉ trên máy này" và có nút "Thử kết nối lại". Tin nhắn không lưu trên máy chủ, chỉ lưu 60 tin gần nhất trên máy mỗi người. Ai có mã đều vào được phòng.

# StudyT v69 — Sổ lỗi sai tự động

Tab mới **Sổ lỗi sai** trong Không gian tự học (nhóm Học).

- **Tự ghi lỗi:** mỗi câu sai ở Luyện tập (trắc nghiệm, đúng/sai, tự gõ, "Không nhớ"), mỗi thẻ nhớ bấm "Lại" và các chủ đề sai trong kết quả thi thử đều được ghi vào sổ, kèm câu trả lời sai, đáp án đúng, môn và số lần lặp lại. Cùng một câu sai nhiều lần được gộp lại.
- **Nguyên nhân:** tự đoán (vội/hấp tấp, chưa hiểu khái niệm, quên, tính toán, hổng kiến thức…) và cho đổi bằng một chạm; biểu đồ nguyên nhân kèm mẹo khắc phục.
- **Luyện sửa lỗi:** phiên luyện riêng chỉ gồm các lỗi đang chờ sửa; đúng 2 lần liên tiếp là "đã khắc phục" (+5 XP, huy hiệu "Sửa sai" khi sửa 10 lỗi). Trả lời đúng ở Luyện tập/Thẻ nhớ cũng tính.
- **Theo môn:** thanh lỗi theo môn, thêm môn yếu nhất vào Lộ trình ôn thi bằng một nút.
- **Lọc & ghi chú:** Cần sửa / Lặp lại / Đã khắc phục / Tất cả, lọc môn, tìm kiếm, ghi chú riêng, tạo thẻ nhớ từ lỗi, ghi lỗi từ bài trên giấy.
- Hôm nay gợi ý "Sửa N lỗi lặp lại"; chấm số trên thanh bên; đồng bộ Supabase (`mistakes`, tối đa 2000) và có trong sao lưu.

# StudyT v68 — Lộ trình ôn thi

Tab mới **Lộ trình ôn thi** trong Không gian tự học (nhóm Tổ chức).

- **Tạo lộ trình:** chọn kỳ thi có sẵn ở Đếm ngược hoặc tạo kỳ thi mới; dán đề cương (mỗi dòng một chủ đề,
  đầu dòng `!` = khó, `~` = dễ, hoặc lấy tên ghi chú trong Sổ tay của môn); chọn phút học mỗi ngày, ngày nghỉ trong tuần,
  số ngày ôn tổng và buổi thi thử. Có xem trước số ngày học, cảnh báo khi quá tải.
- **Xếp lịch tự động:** chia chủ đề theo độ khó vào các ngày học, chủ đề lớn trải nhiều ngày; chèn ôn nhắc sau 1 và 3 ngày;
  các ngày cuối để ôn tổng; ngày trước kỳ thi để thi thử.
- **Tự xếp lại khi trễ:** lịch luôn tính lại từ hôm nay với những chủ đề chưa xong; báo "Đúng tiến độ", "Vượt tiến độ"
  hoặc "Chậm N chủ đề" so với kế hoạch ban đầu.
- **Hôm nay theo lộ trình:** tích để đánh dấu đã làm; nút ▶ Học mở Tập trung điền sẵn chủ đề, Luyện mở Luyện tập đúng môn, Ôn tổng mở Thẻ nhớ.
- **Đề cương sửa trực tiếp:** đổi tên, độ khó, thứ tự, thêm/xoá chủ đề – lịch xếp lại ngay.
- **Lịch theo tuần** đến ngày thi, chấm màu theo loại việc, bấm vào ngày để xem chi tiết.
- **Đưa việc hôm nay vào Kế hoạch** (không tạo trùng) và **tải lịch .ics** để thêm vào Google Calendar/điện thoại.
- Liên kết: gợi ý ở tab Hôm nay, chấm số trên thanh bên, mục 📍 trên thẻ Trạng thái học ở Trang chủ;
  +8 XP mỗi chủ đề học xong; huy hiệu mới "Về đích đề cương".
- Đồng bộ Supabase (danh sách `roadmaps`, gộp theo từng lộ trình) và có trong bản sao lưu/khôi phục.
  Không cần migration mới.

# StudyT v67 — Một Không gian tự học, màu đồng bộ toàn web

## Không gian tự học (phát triển từ phòng học có sẵn)
- Gộp về **một** mục "Không gian tự học" (trong nhóm Học tập). Đã bỏ nút trùng ở cuối thanh bên.
- Phòng học gốc (gia sư FromtremAI, tải PDF/ảnh/video, ghi chú theo trang) nay là tab **Phòng học AI** trong không gian,
  cạnh Hôm nay, Thẻ nhớ, Luyện tập, Sổ tay, Tập trung, Kế hoạch, Nhật ký, Tiến độ, Thành tích.
- Nút **"Tạo thẻ nhớ"** trong Phòng học AI đưa câu hỏi–trả lời vào bộ Thẻ nhớ (lặp lại ngắt quãng, đồng bộ Supabase).
- Mục "Không gian tự học" trên thanh bên có **chấm số** việc đang chờ (thẻ đến hạn + việc hôm nay/quá hạn).

## Đồng bộ trạng thái học
- Thẻ **"Trạng thái học hôm nay"** trên Trang chủ: % mục tiêu phút học, chuỗi ngày, thẻ đến hạn, việc hôm nay, cấp/XP, ngày đến kỳ thi;
  bấm vào từng mục để mở đúng tab. Tự cập nhật khi lưu, khi đồng bộ xong, khi tab khác thay đổi, khi quay lại trang và khi sang ngày mới.

## Màu sắc
- Tối: **đen thuần / đen than** (#000, #191919, viền #343434) — cùng bộ màu với trang Đăng ký học phần.
- Sáng: trắng – xám trung tính (#f6f7f9, #fff, viền #e4e7ec).
- **Đăng ký học phần** (cổng, đăng ký chính thức, mô phỏng/xếp lịch) theo đúng sáng/tối của trang chính, tự đổi khi trang chính đổi.
- **Phòng học AI** cũng theo sáng/tối của trang chính.

## Thanh điều hướng
- Trang chủ, Thông tin chung, Học tập, Đăng ký học phần, Khác, Cài đặt và các mục con: cùng cỡ chữ, khoảng cách, bo góc,
  **cùng hiệu ứng rê chuột** (đổi màu nền + chữ, dịch nhẹ, icon phóng nhẹ) và cùng kiểu mục đang chọn.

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
