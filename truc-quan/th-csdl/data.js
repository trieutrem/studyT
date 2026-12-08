/* Ngân hàng đề Thực hành CSDL — KT1 (45 phút) và KT2 (60 phút).
   Đề 04 và 21 là đề mẫu của Khoa; các đề còn lại là đề luyện tập theo đúng cấu trúc. */
window.EXAMS = [
/* ===================================================== KT1 — ĐỀ 04 (mẫu) */
{ id:'04', kt:1, official:true, db:'QL_GIAIBONGDA', topic:'Giải bóng đá phong trào', time:45,
  tags:['LIKE theo họ','JOIN 4 bảng','GROUP BY + HAVING','View theo tháng','ALTER ADD · UPDATE · DELETE theo thứ tự khóa ngoại'],
  schema:[
    {t:'DOIBONG', a:'MaDoi,TenDoi,SanNha,HLV', pk:'MaDoi', fk:'', d:'Mỗi đội bóng có mã đội, tên đội, sân nhà và họ tên huấn luyện viên.'},
    {t:'CAUTHU', a:'MaCT,HoTen,ViTri,SoAo,NamSinh,MaDoi', pk:'MaCT', fk:'MaDoi', d:'Cầu thủ có vị trí “Thủ môn”, “Hậu vệ”, “Tiền vệ”, “Tiền đạo”, số áo, năm sinh và thuộc một đội bóng.'},
    {t:'TRANDAU', a:'MaTD,VongDau,NgayDau,SanDau', pk:'MaTD', fk:'', d:'Mỗi trận đấu thuộc một vòng đấu, diễn ra vào một ngày tại một sân.'},
    {t:'BANTHANG', a:'MaBT,MaTD,MaCT,PhutGhi,LoaiBT', pk:'MaBT', fk:'MaTD,MaCT', d:'Bàn thắng được ghi trong một trận bởi một cầu thủ tại phút thứ PhutGhi; loại “Thường”, “Phạt đền” hoặc “Đánh đầu”.'}
  ],
  qs:[
  {n:'1', pts:'2.0', clo:'CLO1.1', task:'Viết lệnh tạo cơ sở dữ liệu, tạo bảng, khóa chính, khóa ngoại.',
   note:'Tạo bảng <b>cha trước, con sau</b>: DOIBONG → CAUTHU, TRANDAU → BANTHANG. Mã dùng <code>VARCHAR</code>, chữ có dấu dùng <code>NVARCHAR</code>.',
   sol:`CREATE DATABASE QL_GIAIBONGDA;
GO
USE QL_GIAIBONGDA;
GO
CREATE TABLE DOIBONG (
    MaDoi   VARCHAR(10)  NOT NULL,
    TenDoi  NVARCHAR(50) NOT NULL,
    SanNha  NVARCHAR(50),
    HLV     NVARCHAR(50),
    CONSTRAINT PK_DOIBONG PRIMARY KEY (MaDoi)
);
CREATE TABLE CAUTHU (
    MaCT    VARCHAR(10)  NOT NULL,
    HoTen   NVARCHAR(50) NOT NULL,
    ViTri   NVARCHAR(20),
    SoAo    INT,
    NamSinh INT,
    MaDoi   VARCHAR(10),
    CONSTRAINT PK_CAUTHU PRIMARY KEY (MaCT),
    CONSTRAINT FK_CAUTHU_DOIBONG FOREIGN KEY (MaDoi) REFERENCES DOIBONG(MaDoi)
);
CREATE TABLE TRANDAU (
    MaTD    VARCHAR(10)  NOT NULL,
    VongDau INT,
    NgayDau DATE,
    SanDau  NVARCHAR(50),
    CONSTRAINT PK_TRANDAU PRIMARY KEY (MaTD)
);
CREATE TABLE BANTHANG (
    MaBT    VARCHAR(10)  NOT NULL,
    MaTD    VARCHAR(10),
    MaCT    VARCHAR(10),
    PhutGhi INT,
    LoaiBT  NVARCHAR(20),
    CONSTRAINT PK_BANTHANG PRIMARY KEY (MaBT),
    CONSTRAINT FK_BANTHANG_TRANDAU FOREIGN KEY (MaTD) REFERENCES TRANDAU(MaTD),
    CONSTRAINT FK_BANTHANG_CAUTHU  FOREIGN KEY (MaCT) REFERENCES CAUTHU(MaCT)
);`},
  {n:'2', pts:'1.0', clo:'CLO1.1', task:'Nhập liệu mỗi bảng ít nhất 3 dòng dữ liệu (đúng dữ liệu thực hiện các yêu cầu câu 3, 4, 5).',
   note:'Dữ liệu được chọn để mọi câu sau đều ra kết quả: có cầu thủ họ Nguyễn ghi bàn ở vòng 2 sau phút 60, có cầu thủ ghi ≥ 2 bàn, có bàn thắng tháng 10/2026, có CT004, BT0002 và TD02.',
   sol:`INSERT INTO DOIBONG VALUES
('D01', N'Sao Mai',   N'Sân Thống Nhất', N'Trần Văn Hùng'),
('D02', N'Phượng Đỏ', N'Sân Hoa Lư',     N'Lê Quang Vũ'),
('D03', N'Hải Âu',    N'Sân Quân khu 7', N'Phạm Thành Công');

INSERT INTO CAUTHU VALUES
('CT001', N'Nguyễn Văn An',     N'Tiền đạo', 9,  2000, 'D01'),
('CT002', N'Lê Minh Tâm',       N'Thủ môn',  1,  1998, 'D01'),
('CT003', N'Nguyễn Hoàng Phúc', N'Tiền đạo', 10, 2001, 'D02'),
('CT004', N'Trần Quốc Bảo',     N'Tiền vệ',  8,  1999, 'D02'),
('CT005', N'Phạm Đức Huy',      N'Hậu vệ',   4,  2002, 'D03');

INSERT INTO TRANDAU VALUES
('TD01', 1, '2026-10-04', N'Sân Thống Nhất'),
('TD02', 2, '2026-10-11', N'Sân Hoa Lư'),
('TD03', 2, '2026-10-18', N'Sân Thống Nhất'),
('TD04', 3, '2026-11-01', N'Sân Hoa Lư');

INSERT INTO BANTHANG VALUES
('BT0001', 'TD01', 'CT001', 15, N'Thường'),
('BT0002', 'TD02', 'CT003', 67, N'Đánh đầu'),
('BT0003', 'TD03', 'CT001', 75, N'Phạt đền'),
('BT0004', 'TD03', 'CT003', 80, N'Thường'),
('BT0005', 'TD04', 'CT004', 30, N'Thường'),
('BT0006', 'TD02', 'CT001', 88, N'Thường');`},
  {n:'3', pts:'3.0', clo:'CLO1.1', task:'Viết lệnh thực hiện các yêu cầu truy vấn sau:<ol type="a"><li>Liệt kê toàn bộ thông tin của các cầu thủ chơi ở vị trí “Tiền đạo”.</li><li>Lập danh sách bàn thắng (họ tên cầu thủ, tên đội, phút ghi, ngày đấu) được ghi ở vòng đấu thứ 2 bởi các cầu thủ có họ “Nguyễn” sau phút thứ 60.</li><li>Thống kê danh sách cầu thủ đã ghi từ 2 bàn thắng trở lên: mã cầu thủ, họ tên, tên đội, số bàn thắng.</li></ol>',
   sol:`-- a. Truy vấn cơ bản, dùng *
SELECT * FROM CAUTHU WHERE ViTri = N'Tiền đạo';

-- b. Kết 4 bảng, 3 điều kiện
SELECT ct.HoTen, db.TenDoi, bt.PhutGhi, td.NgayDau
FROM BANTHANG bt
JOIN CAUTHU  ct ON bt.MaCT  = ct.MaCT
JOIN DOIBONG db ON ct.MaDoi = db.MaDoi
JOIN TRANDAU td ON bt.MaTD  = td.MaTD
WHERE td.VongDau = 2
  AND ct.HoTen LIKE N'Nguyễn%'
  AND bt.PhutGhi > 60;

-- c. Gom nhóm + HAVING
SELECT ct.MaCT, ct.HoTen, db.TenDoi, COUNT(bt.MaBT) AS SoBanThang
FROM CAUTHU ct
JOIN DOIBONG  db ON ct.MaDoi = db.MaDoi
JOIN BANTHANG bt ON ct.MaCT  = bt.MaCT
GROUP BY ct.MaCT, ct.HoTen, db.TenDoi
HAVING COUNT(bt.MaBT) >= 2;`},
  {n:'4', pts:'2.0', clo:'CLO2', task:'Tạo View hiển thị: mã bàn thắng, vòng đấu, ngày đấu, sân đấu, họ tên cầu thủ, số áo, tên đội, phút ghi, loại bàn thắng của những bàn thắng được ghi trong tháng 10 năm 2026.',
   note:'<code>CREATE VIEW</code> phải đứng đầu một batch, nên có <code>GO</code> trước. View không được chứa <code>ORDER BY</code>.',
   sol:`GO
CREATE VIEW V_BANTHANG_T10_2026 AS
SELECT bt.MaBT, td.VongDau, td.NgayDau, td.SanDau,
       ct.HoTen, ct.SoAo, db.TenDoi, bt.PhutGhi, bt.LoaiBT
FROM BANTHANG bt
JOIN TRANDAU td ON bt.MaTD  = td.MaTD
JOIN CAUTHU  ct ON bt.MaCT  = ct.MaCT
JOIN DOIBONG db ON ct.MaDoi = db.MaDoi
WHERE MONTH(td.NgayDau) = 10 AND YEAR(td.NgayDau) = 2026;
GO
SELECT * FROM V_BANTHANG_T10_2026;`},
  {n:'5', pts:'2.0', clo:'CLO3', task:'Sau vòng 2, ban tổ chức yêu cầu:<ul><li>Giải cho phép cầu thủ nước ngoài nên cần lưu thêm quốc tịch; cập nhật quốc tịch “Brazil” cho cầu thủ CT004.</li><li>Bàn thắng BT0002 do cầu thủ CT004 ghi chứ không phải CT003, cần sửa lại.</li><li>Trận TD02 bị hủy kết quả, cần xóa trận này và các bàn thắng của trận.</li></ul>Phân tích và viết các câu lệnh tương ứng.',
   note:'<b>Phân tích:</b> (1) thay đổi <i>cấu trúc</i> → <code>ALTER TABLE … ADD</code>, rồi <code>UPDATE</code> dữ liệu (phải tách bằng <code>GO</code>, nếu không SQL Server báo “Invalid column name”). (2) sửa <i>dữ liệu</i> khóa ngoại → <code>UPDATE BANTHANG</code>, CT004 phải tồn tại trong CAUTHU. (3) xóa có ràng buộc khóa ngoại → xóa bảng <b>con</b> BANTHANG trước rồi mới xóa bảng <b>cha</b> TRANDAU.',
   sol:`-- (1) Thêm cột quốc tịch
ALTER TABLE CAUTHU ADD QuocTich NVARCHAR(30);
GO
UPDATE CAUTHU SET QuocTich = N'Brazil' WHERE MaCT = 'CT004';

-- (2) Sửa người ghi bàn
UPDATE BANTHANG SET MaCT = 'CT004' WHERE MaBT = 'BT0002';

-- (3) Xóa trận TD02: con trước, cha sau
DELETE FROM BANTHANG WHERE MaTD = 'TD02';
DELETE FROM TRANDAU  WHERE MaTD = 'TD02';`}
  ]},

/* ===================================================== KT1 — ĐỀ 05 */
{ id:'05', kt:1, db:'QL_KHACHSAN', topic:'Đặt phòng khách sạn', time:45,
  tags:['LIKE đầu số','JOIN + điều kiện tháng','HAVING đếm lượt','View có cột tính DATEDIFF','ALTER COLUMN · sp_rename · UPDATE %'],
  schema:[
    {t:'LOAIPHONG', a:'MaLP,TenLP,DonGia', pk:'MaLP', fk:'', d:'Mỗi loại phòng (Standard, Deluxe, VIP…) có đơn giá một đêm.'},
    {t:'PHONG', a:'MaPhong,Tang,TinhTrang,MaLP', pk:'MaPhong', fk:'MaLP', d:'Mỗi phòng nằm ở một tầng, có tình trạng (“Trống”, “Đang ở”) và thuộc một loại phòng.'},
    {t:'KHACHHANG', a:'MaKH,HoTen,SDT,QuocTich', pk:'MaKH', fk:'', d:'Khách hàng có họ tên, số điện thoại và quốc tịch.'},
    {t:'DATPHONG', a:'MaDP,MaKH,MaPhong,NgayNhan,NgayTra', pk:'MaDP', fk:'MaKH,MaPhong', d:'Mỗi lần đặt phòng ghi nhận khách, phòng, ngày nhận và ngày trả phòng.'}
  ],
  qs:[
  {n:'1', pts:'2.0', clo:'CLO1.1', task:'Viết lệnh tạo cơ sở dữ liệu QL_KHACHSAN, tạo bảng, khóa chính, khóa ngoại.',
   sol:`CREATE DATABASE QL_KHACHSAN;
GO
USE QL_KHACHSAN;
GO
CREATE TABLE LOAIPHONG (
    MaLP   VARCHAR(10)  NOT NULL,
    TenLP  NVARCHAR(30) NOT NULL,
    DonGia MONEY,
    CONSTRAINT PK_LOAIPHONG PRIMARY KEY (MaLP)
);
CREATE TABLE PHONG (
    MaPhong   VARCHAR(10) NOT NULL,
    Tang      INT,
    TinhTrang NVARCHAR(20),
    MaLP      VARCHAR(10),
    CONSTRAINT PK_PHONG PRIMARY KEY (MaPhong),
    CONSTRAINT FK_PHONG_LOAIPHONG FOREIGN KEY (MaLP) REFERENCES LOAIPHONG(MaLP)
);
CREATE TABLE KHACHHANG (
    MaKH     VARCHAR(10)  NOT NULL,
    HoTen    NVARCHAR(50) NOT NULL,
    SDT      VARCHAR(10),
    QuocTich NVARCHAR(30),
    CONSTRAINT PK_KHACHHANG PRIMARY KEY (MaKH)
);
CREATE TABLE DATPHONG (
    MaDP     VARCHAR(10) NOT NULL,
    MaKH     VARCHAR(10),
    MaPhong  VARCHAR(10),
    NgayNhan DATE,
    NgayTra  DATE,
    CONSTRAINT PK_DATPHONG PRIMARY KEY (MaDP),
    CONSTRAINT FK_DATPHONG_KHACHHANG FOREIGN KEY (MaKH)    REFERENCES KHACHHANG(MaKH),
    CONSTRAINT FK_DATPHONG_PHONG     FOREIGN KEY (MaPhong) REFERENCES PHONG(MaPhong)
);`},
  {n:'2', pts:'1.0', clo:'CLO1.1', task:'Nhập liệu mỗi bảng ít nhất 3 dòng (đúng dữ liệu cho câu 3, 4, 5).',
   sol:`INSERT INTO LOAIPHONG VALUES
('LP01', N'Standard', 500000),
('LP02', N'Deluxe',   800000),
('LP03', N'VIP',      1500000);

INSERT INTO PHONG VALUES
('P101', 1, N'Trống',  'LP01'),
('P205', 2, N'Đang ở', 'LP02'),
('P301', 3, N'Trống',  'LP03'),
('P302', 3, N'Đang ở', 'LP03');

INSERT INTO KHACHHANG VALUES
('KH01', N'Nguyễn Thị Lan', '0903123456', N'Việt Nam'),
('KH02', N'John Smith',     '0912345678', N'Anh'),
('KH03', N'Trần Văn Nam',   '0908765432', N'Việt Nam'),
('KH04', N'Lê Hoàng Mai',   '0987654321', N'Việt Nam');

INSERT INTO DATPHONG VALUES
('DP01', 'KH01', 'P301', '2026-11-05', '2026-11-08'),
('DP02', 'KH02', 'P302', '2026-11-10', '2026-11-12'),
('DP03', 'KH03', 'P302', '2026-11-20', '2026-11-22'),
('DP04', 'KH01', 'P101', '2026-12-01', '2026-12-03'),
('DP05', 'KH04', 'P205', '2026-12-02', '2026-12-05');`},
  {n:'3', pts:'3.0', clo:'CLO1.1', task:'<ol type="a"><li>Liệt kê toàn bộ thông tin khách hàng có số điện thoại bắt đầu bằng “090”.</li><li>Cho biết danh sách đặt phòng (mã đặt phòng, họ tên khách, mã phòng, tên loại phòng, ngày nhận) của khách hàng quốc tịch “Việt Nam” đặt phòng loại “VIP” trong tháng 11/2026.</li><li>Thống kê số lượt đặt phòng theo từng loại phòng (mã loại, tên loại, số lượt đặt), chỉ hiển thị loại phòng có từ 2 lượt đặt trở lên.</li></ol>',
   sol:`-- a.
SELECT * FROM KHACHHANG WHERE SDT LIKE '090%';

-- b.
SELECT dp.MaDP, kh.HoTen, p.MaPhong, lp.TenLP, dp.NgayNhan
FROM DATPHONG dp
JOIN KHACHHANG kh ON dp.MaKH    = kh.MaKH
JOIN PHONG     p  ON dp.MaPhong = p.MaPhong
JOIN LOAIPHONG lp ON p.MaLP     = lp.MaLP
WHERE kh.QuocTich = N'Việt Nam'
  AND lp.TenLP = N'VIP'
  AND MONTH(dp.NgayNhan) = 11 AND YEAR(dp.NgayNhan) = 2026;

-- c.
SELECT lp.MaLP, lp.TenLP, COUNT(dp.MaDP) AS SoLuotDat
FROM LOAIPHONG lp
JOIN PHONG    p  ON lp.MaLP    = p.MaLP
JOIN DATPHONG dp ON p.MaPhong  = dp.MaPhong
GROUP BY lp.MaLP, lp.TenLP
HAVING COUNT(dp.MaDP) >= 2;`},
  {n:'4', pts:'2.0', clo:'CLO2', task:'Tạo View tạm tính tiền phòng gồm: mã đặt phòng, họ tên khách, mã phòng, tên loại phòng, ngày nhận, ngày trả, số đêm, thành tiền (= số đêm × đơn giá).',
   note:'Cột tính toán trong View <b>bắt buộc</b> phải đặt bí danh (<code>AS SoDem</code>), nếu không sẽ lỗi.',
   sol:`GO
CREATE VIEW V_TAMTINH_TIENPHONG AS
SELECT dp.MaDP, kh.HoTen, p.MaPhong, lp.TenLP, dp.NgayNhan, dp.NgayTra,
       DATEDIFF(DAY, dp.NgayNhan, dp.NgayTra)             AS SoDem,
       DATEDIFF(DAY, dp.NgayNhan, dp.NgayTra) * lp.DonGia AS ThanhTien
FROM DATPHONG dp
JOIN KHACHHANG kh ON dp.MaKH    = kh.MaKH
JOIN PHONG     p  ON dp.MaPhong = p.MaPhong
JOIN LOAIPHONG lp ON p.MaLP     = lp.MaLP;
GO
SELECT * FROM V_TAMTINH_TIENPHONG;`},
  {n:'5', pts:'2.0', clo:'CLO3', task:'Khách sạn đón nhiều khách quốc tế nên yêu cầu:<ul><li>Lưu thêm email của khách hàng; số điện thoại cần lưu được số quốc tế dài tối đa 15 ký tự.</li><li>Đổi tên cột <code>TinhTrang</code> của bảng PHONG thành <code>TrangThai</code>.</li><li>Tăng 10% đơn giá cho loại phòng “VIP”.</li><li>Khách KH04 hủy toàn bộ đặt phòng, cần xóa các đặt phòng của khách này.</li></ul>',
   note:'<b>Phân tích:</b> thêm cột → <code>ADD</code>; đổi kích thước kiểu dữ liệu → <code>ALTER COLUMN</code>; đổi tên cột → thủ tục <code>sp_rename</code>; tăng giá → <code>UPDATE … SET DonGia = DonGia * 1.1</code>; KH04 chỉ hủy đặt phòng nên chỉ xóa ở DATPHONG, <b>không</b> xóa khách hàng.',
   sol:`ALTER TABLE KHACHHANG ADD Email VARCHAR(50);
ALTER TABLE KHACHHANG ALTER COLUMN SDT VARCHAR(15);

EXEC sp_rename 'PHONG.TinhTrang', 'TrangThai', 'COLUMN';

UPDATE LOAIPHONG SET DonGia = DonGia * 1.1 WHERE TenLP = N'VIP';

DELETE FROM DATPHONG WHERE MaKH = 'KH04';`}
  ]},

/* ===================================================== KT1 — ĐỀ 06 */
{ id:'06', kt:1, db:'QL_RAPPHIM', topic:'Rạp chiếu phim', time:45,
  tags:['Bí danh tiếng Việt','JOIN 4 bảng + so sánh giá','SUM + HAVING + ORDER BY','View có LEFT JOIN','DROP COLUMN · UPDATE theo điều kiện ngày'],
  schema:[
    {t:'PHIM', a:'MaPhim,TenPhim,TheLoai,ThoiLuong', pk:'MaPhim', fk:'', d:'Mỗi phim có tên, thể loại và thời lượng (phút).'},
    {t:'PHONGCHIEU', a:'MaPC,TenPC,SoGhe', pk:'MaPC', fk:'', d:'Mỗi phòng chiếu có tên và tổng số ghế.'},
    {t:'SUATCHIEU', a:'MaSC,MaPhim,MaPC,NgayChieu,GioChieu,GiaVe', pk:'MaSC', fk:'MaPhim,MaPC', d:'Mỗi suất chiếu chiếu một phim tại một phòng vào ngày, giờ xác định với giá vé riêng.'},
    {t:'VE', a:'MaVe,MaSC,ViTriGhe,NgayBan', pk:'MaVe', fk:'MaSC', d:'Mỗi vé thuộc một suất chiếu, ghi vị trí ghế và ngày bán.'}
  ],
  qs:[
  {n:'1', pts:'2.0', clo:'CLO1.1', task:'Viết lệnh tạo cơ sở dữ liệu QL_RAPPHIM, tạo bảng, khóa chính, khóa ngoại.',
   sol:`CREATE DATABASE QL_RAPPHIM;
GO
USE QL_RAPPHIM;
GO
CREATE TABLE PHIM (
    MaPhim    VARCHAR(10)   NOT NULL,
    TenPhim   NVARCHAR(100) NOT NULL,
    TheLoai   NVARCHAR(30),
    ThoiLuong INT,
    CONSTRAINT PK_PHIM PRIMARY KEY (MaPhim)
);
CREATE TABLE PHONGCHIEU (
    MaPC   VARCHAR(10)  NOT NULL,
    TenPC  NVARCHAR(30),
    SoGhe  INT,
    CONSTRAINT PK_PHONGCHIEU PRIMARY KEY (MaPC)
);
CREATE TABLE SUATCHIEU (
    MaSC      VARCHAR(10) NOT NULL,
    MaPhim    VARCHAR(10),
    MaPC      VARCHAR(10),
    NgayChieu DATE,
    GioChieu  TIME,
    GiaVe     MONEY,
    CONSTRAINT PK_SUATCHIEU PRIMARY KEY (MaSC),
    CONSTRAINT FK_SUATCHIEU_PHIM       FOREIGN KEY (MaPhim) REFERENCES PHIM(MaPhim),
    CONSTRAINT FK_SUATCHIEU_PHONGCHIEU FOREIGN KEY (MaPC)   REFERENCES PHONGCHIEU(MaPC)
);
CREATE TABLE VE (
    MaVe     VARCHAR(10) NOT NULL,
    MaSC     VARCHAR(10),
    ViTriGhe VARCHAR(5),
    NgayBan  DATE,
    CONSTRAINT PK_VE PRIMARY KEY (MaVe),
    CONSTRAINT FK_VE_SUATCHIEU FOREIGN KEY (MaSC) REFERENCES SUATCHIEU(MaSC)
);`},
  {n:'2', pts:'1.0', clo:'CLO1.1', task:'Nhập liệu mỗi bảng ít nhất 3 dòng (đúng dữ liệu cho câu 3, 4, 5).',
   sol:`INSERT INTO PHIM VALUES
('PH01', N'Biệt đội siêu nhí',  N'Hoạt hình', 95),
('PH02', N'Ký ức mùa đông',     N'Tâm lý',    128),
('PH03', N'Rừng xanh phiêu lưu', N'Hoạt hình', 102),
('PH04', N'Đêm trắng',          N'Kinh dị',   110);

INSERT INTO PHONGCHIEU VALUES
('PC01', N'Phòng 1', 120),
('PC02', N'Phòng 2', 80),
('PC03', N'Phòng 3', 60);

INSERT INTO SUATCHIEU VALUES
('SC01', 'PH01', 'PC01', '2026-12-20', '09:00', 80000),
('SC02', 'PH03', 'PC01', '2026-12-20', '14:00', 90000),
('SC03', 'PH02', 'PC02', '2026-12-20', '19:30', 110000),
('SC04', 'PH04', 'PC03', '2026-12-21', '21:00', 100000),
('SC05', 'PH01', 'PC03', '2026-12-22', '10:00', 70000);

INSERT INTO VE VALUES
('V001', 'SC01', 'A01', '2026-12-18'),
('V002', 'SC01', 'A02', '2026-12-18'),
('V003', 'SC02', 'B05', '2026-12-19'),
('V004', 'SC02', 'B06', '2026-12-19'),
('V005', 'SC02', 'B07', '2026-12-19'),
('V006', 'SC03', 'C10', '2026-12-19'),
('V007', 'SC03', 'C11', '2026-12-20'),
('V008', 'SC04', 'D01', '2026-12-20');`},
  {n:'3', pts:'3.0', clo:'CLO1.1', task:'<ol type="a"><li>Cho biết các phim có thời lượng trên 120 phút, hiển thị với tiêu đề cột tiếng Việt: “Mã phim”, “Tên phim”, “Thời lượng (phút)”.</li><li>Lập danh sách vé (mã vé, tên phim, tên phòng, ngày chiếu, giờ chiếu, vị trí ghế) của các phim thể loại “Hoạt hình” chiếu tại “Phòng 1” có giá vé từ 80.000 trở lên.</li><li>Thống kê doanh thu từng phim (mã phim, tên phim, số vé bán, tổng doanh thu); chỉ hiển thị phim có doanh thu trên 200.000, sắp xếp giảm dần theo doanh thu.</li></ol>',
   sol:`-- a. Bí danh có khoảng trắng đặt trong [ ]
SELECT MaPhim AS [Mã phim], TenPhim AS [Tên phim], ThoiLuong AS [Thời lượng (phút)]
FROM PHIM
WHERE ThoiLuong > 120;

-- b.
SELECT v.MaVe, p.TenPhim, pc.TenPC, sc.NgayChieu, sc.GioChieu, v.ViTriGhe
FROM VE v
JOIN SUATCHIEU  sc ON v.MaSC    = sc.MaSC
JOIN PHIM       p  ON sc.MaPhim = p.MaPhim
JOIN PHONGCHIEU pc ON sc.MaPC   = pc.MaPC
WHERE p.TheLoai = N'Hoạt hình'
  AND pc.TenPC  = N'Phòng 1'
  AND sc.GiaVe >= 80000;

-- c.
SELECT p.MaPhim, p.TenPhim, COUNT(v.MaVe) AS SoVe, SUM(sc.GiaVe) AS DoanhThu
FROM PHIM p
JOIN SUATCHIEU sc ON p.MaPhim = sc.MaPhim
JOIN VE        v  ON sc.MaSC  = v.MaSC
GROUP BY p.MaPhim, p.TenPhim
HAVING SUM(sc.GiaVe) > 200000
ORDER BY DoanhThu DESC;`},
  {n:'4', pts:'2.0', clo:'CLO2', task:'Tạo View lịch chiếu ngày 20/12/2026 gồm: mã suất chiếu, tên phim, thể loại, tên phòng, giờ chiếu, giá vé, số vé đã bán, số ghế còn trống.',
   note:'Dùng <code>LEFT JOIN</code> với VE để suất chiếu chưa bán vé nào vẫn xuất hiện (số vé = 0). <code>COUNT(v.MaVe)</code> không đếm giá trị NULL.',
   sol:`GO
CREATE VIEW V_LICHCHIEU_20122026 AS
SELECT sc.MaSC, p.TenPhim, p.TheLoai, pc.TenPC, sc.GioChieu, sc.GiaVe,
       COUNT(v.MaVe)            AS SoVeDaBan,
       pc.SoGhe - COUNT(v.MaVe) AS SoGheTrong
FROM SUATCHIEU sc
JOIN PHIM       p  ON sc.MaPhim = p.MaPhim
JOIN PHONGCHIEU pc ON sc.MaPC   = pc.MaPC
LEFT JOIN VE    v  ON sc.MaSC   = v.MaSC
WHERE sc.NgayChieu = '2026-12-20'
GROUP BY sc.MaSC, p.TenPhim, p.TheLoai, pc.TenPC, sc.GioChieu, sc.GiaVe, pc.SoGhe;
GO
SELECT * FROM V_LICHCHIEU_20122026;`},
  {n:'5', pts:'2.0', clo:'CLO3', task:'Rạp chiếu phim thay đổi quy trình:<ul><li>Cần lưu phân loại độ tuổi của phim (P, T13, T16, T18); cập nhật “T13” cho phim PH02.</li><li>Đổi tên cột <code>GioChieu</code> thành <code>GioBatDau</code>.</li><li>Phòng PC03 bảo trì: chuyển toàn bộ suất chiếu từ ngày 21/12/2026 trở đi của PC03 sang PC02.</li><li>Cột <code>NgayBan</code> của bảng VE không còn sử dụng, cần loại bỏ.</li></ul>',
   note:'<b>Phân tích:</b> ADD cột + GO + UPDATE; <code>sp_rename</code> cho cột; UPDATE có hai điều kiện (MaPC và NgayChieu); <code>DROP COLUMN</code> — nếu cột có ràng buộc (DEFAULT, CHECK) thì phải DROP CONSTRAINT trước.',
   sol:`ALTER TABLE PHIM ADD DoTuoi VARCHAR(5);
GO
UPDATE PHIM SET DoTuoi = 'T13' WHERE MaPhim = 'PH02';

EXEC sp_rename 'SUATCHIEU.GioChieu', 'GioBatDau', 'COLUMN';

UPDATE SUATCHIEU SET MaPC = 'PC02'
WHERE MaPC = 'PC03' AND NgayChieu >= '2026-12-21';

ALTER TABLE VE DROP COLUMN NgayBan;`}
  ]},

/* ===================================================== KT1 — ĐỀ 07 */
{ id:'07', kt:1, db:'QL_PHONGKHAM', topic:'Phòng khám đa khoa', time:45,
  tags:['Khóa chính ghép','LIKE %…%','JOIN + YEAR()','COUNT + SUM + HAVING','Chuyển dữ liệu rồi xóa cha'],
  schema:[
    {t:'BACSI', a:'MaBS,HoTenBS,ChuyenKhoa,SDT', pk:'MaBS', fk:'', d:'Bác sĩ có họ tên, chuyên khoa (Nhi, Nội tổng quát…) và số điện thoại.'},
    {t:'BENHNHAN', a:'MaBN,HoTenBN,GioiTinh,NgaySinh,DiaChi', pk:'MaBN', fk:'', d:'Bệnh nhân có họ tên, giới tính, ngày sinh và địa chỉ.'},
    {t:'LANKHAM', a:'MaLK,MaBN,MaBS,NgayKham,ChanDoan,TienKham', pk:'MaLK', fk:'MaBN,MaBS', d:'Mỗi lần khám ghi nhận bệnh nhân, bác sĩ khám, ngày khám, chẩn đoán và tiền khám.'},
    {t:'DONTHUOC', a:'MaLK,TenThuoc,SoLuong,DonGia', pk:'MaLK,TenThuoc', fk:'MaLK', d:'Mỗi lần khám có thể kê nhiều thuốc; mỗi thuốc trong một lần khám chỉ ghi một dòng.'}
  ],
  qs:[
  {n:'1', pts:'2.0', clo:'CLO1.1', task:'Viết lệnh tạo cơ sở dữ liệu QL_PHONGKHAM, tạo bảng, khóa chính, khóa ngoại.',
   note:'DONTHUOC có <b>khóa chính ghép</b> (MaLK, TenThuoc) — khai báo ở mức bảng: <code>PRIMARY KEY (MaLK, TenThuoc)</code>.',
   sol:`CREATE DATABASE QL_PHONGKHAM;
GO
USE QL_PHONGKHAM;
GO
CREATE TABLE BACSI (
    MaBS       VARCHAR(10)  NOT NULL,
    HoTenBS    NVARCHAR(50) NOT NULL,
    ChuyenKhoa NVARCHAR(30),
    SDT        VARCHAR(10),
    CONSTRAINT PK_BACSI PRIMARY KEY (MaBS)
);
CREATE TABLE BENHNHAN (
    MaBN     VARCHAR(10)   NOT NULL,
    HoTenBN  NVARCHAR(50)  NOT NULL,
    GioiTinh NVARCHAR(5),
    NgaySinh DATE,
    DiaChi   NVARCHAR(100),
    CONSTRAINT PK_BENHNHAN PRIMARY KEY (MaBN)
);
CREATE TABLE LANKHAM (
    MaLK     VARCHAR(10) NOT NULL,
    MaBN     VARCHAR(10),
    MaBS     VARCHAR(10),
    NgayKham DATE,
    ChanDoan NVARCHAR(50),
    TienKham MONEY,
    CONSTRAINT PK_LANKHAM PRIMARY KEY (MaLK),
    CONSTRAINT FK_LANKHAM_BENHNHAN FOREIGN KEY (MaBN) REFERENCES BENHNHAN(MaBN),
    CONSTRAINT FK_LANKHAM_BACSI    FOREIGN KEY (MaBS) REFERENCES BACSI(MaBS)
);
CREATE TABLE DONTHUOC (
    MaLK     VARCHAR(10)  NOT NULL,
    TenThuoc NVARCHAR(50) NOT NULL,
    SoLuong  INT,
    DonGia   MONEY,
    CONSTRAINT PK_DONTHUOC PRIMARY KEY (MaLK, TenThuoc),
    CONSTRAINT FK_DONTHUOC_LANKHAM FOREIGN KEY (MaLK) REFERENCES LANKHAM(MaLK)
);`},
  {n:'2', pts:'1.0', clo:'CLO1.1', task:'Nhập liệu mỗi bảng ít nhất 3 dòng (đúng dữ liệu cho câu 3, 4, 5).',
   sol:`INSERT INTO BACSI VALUES
('BS01', N'Phạm Thu Hà',    N'Nhi',           '0901111222'),
('BS02', N'Lý Quốc Khánh',  N'Nội tổng quát', '0902222333'),
('BS03', N'Võ Minh Trí',    N'Nội tổng quát', '0903333444');

INSERT INTO BENHNHAN VALUES
('BN01', N'Trần Bảo Ngọc',  N'Nữ',  '2018-03-12', N'12 Lũy Bán Bích, Tân Phú'),
('BN02', N'Lê Gia Huy',     N'Nam', '2021-07-01', N'Gò Vấp'),
('BN03', N'Nguyễn Thị Hoa', N'Nữ',  '1985-09-20', N'45 Tân Kỳ Tân Quý, Tân Phú'),
('BN04', N'Đỗ Văn Lâm',     N'Nam', '1979-01-15', N'Quận 3');

INSERT INTO LANKHAM VALUES
('LK01', 'BN01', 'BS01', '2026-03-10', N'Viêm họng',          150000),
('LK02', 'BN02', 'BS01', '2026-05-22', N'Sốt siêu vi',        150000),
('LK03', 'BN03', 'BS02', '2026-06-01', N'Tăng huyết áp',      200000),
('LK04', 'BN04', 'BS02', '2026-08-14', N'Đau dạ dày',         200000),
('LK05', 'BN01', 'BS01', '2026-10-03', N'Viêm phế quản',      150000),
('LK06', 'BN03', 'BS03', '2026-11-11', N'Tái khám huyết áp', 200000);

INSERT INTO DONTHUOC VALUES
('LK01', N'Paracetamol 500mg', 10, 1500),
('LK01', N'Siro ho',           1,  45000),
('LK03', N'Amlodipin 5mg',     30, 2000),
('LK05', N'Amoxicillin 500mg', 14, 3000);`},
  {n:'3', pts:'3.0', clo:'CLO1.1', task:'<ol type="a"><li>Liệt kê các bệnh nhân nữ có địa chỉ ở “Tân Phú”.</li><li>Cho biết các lần khám (mã lần khám, họ tên bệnh nhân, họ tên bác sĩ, ngày khám, chẩn đoán) do bác sĩ chuyên khoa “Nhi” thực hiện trong năm 2026 cho bệnh nhân sinh từ năm 2015 trở về sau.</li><li>Thống kê số lần khám và tổng tiền khám theo từng bác sĩ; chỉ hiển thị bác sĩ có từ 2 lần khám trở lên, sắp xếp giảm dần theo tổng tiền.</li></ol>',
   sol:`-- a.
SELECT * FROM BENHNHAN
WHERE GioiTinh = N'Nữ' AND DiaChi LIKE N'%Tân Phú%';

-- b.
SELECT lk.MaLK, bn.HoTenBN, bs.HoTenBS, lk.NgayKham, lk.ChanDoan
FROM LANKHAM lk
JOIN BENHNHAN bn ON lk.MaBN = bn.MaBN
JOIN BACSI    bs ON lk.MaBS = bs.MaBS
WHERE bs.ChuyenKhoa = N'Nhi'
  AND YEAR(lk.NgayKham) = 2026
  AND YEAR(bn.NgaySinh) >= 2015;

-- c.
SELECT bs.MaBS, bs.HoTenBS, COUNT(lk.MaLK) AS SoLanKham, SUM(lk.TienKham) AS TongTien
FROM BACSI bs
JOIN LANKHAM lk ON bs.MaBS = lk.MaBS
GROUP BY bs.MaBS, bs.HoTenBS
HAVING COUNT(lk.MaLK) >= 2
ORDER BY TongTien DESC;`},
  {n:'4', pts:'2.0', clo:'CLO2', task:'Tạo View chi tiết đơn thuốc gồm: mã lần khám, họ tên bệnh nhân, họ tên bác sĩ, ngày khám, tên thuốc, số lượng, đơn giá, thành tiền.',
   sol:`GO
CREATE VIEW V_CHITIET_DONTHUOC AS
SELECT lk.MaLK, bn.HoTenBN, bs.HoTenBS, lk.NgayKham,
       dt.TenThuoc, dt.SoLuong, dt.DonGia,
       dt.SoLuong * dt.DonGia AS ThanhTien
FROM DONTHUOC dt
JOIN LANKHAM  lk ON dt.MaLK = lk.MaLK
JOIN BENHNHAN bn ON lk.MaBN = bn.MaBN
JOIN BACSI    bs ON lk.MaBS = bs.MaBS;
GO
SELECT * FROM V_CHITIET_DONTHUOC;`},
  {n:'5', pts:'2.0', clo:'CLO3', task:'Phòng khám áp dụng bảo hiểm y tế và sắp xếp nhân sự:<ul><li>Lưu thêm số thẻ BHYT của bệnh nhân.</li><li>Cột <code>ChanDoan</code> hiện chỉ 50 ký tự, không đủ ghi chẩn đoán chi tiết — tăng lên 200 ký tự.</li><li>Bác sĩ BS02 nghỉ việc: chuyển toàn bộ lần khám của BS02 sang BS03, sau đó xóa BS02.</li><li>Giảm 20% tiền khám cho các lần khám của bệnh nhân dưới 6 tuổi (tính theo năm tại ngày khám).</li></ul>',
   note:'<b>Phân tích:</b> không thể xóa BS02 ngay vì LANKHAM đang tham chiếu → <b>UPDATE</b> chuyển MaBS trước, rồi mới <b>DELETE</b>. Giảm giá dùng <code>UPDATE … FROM … JOIN</code> để lấy ngày sinh ở bảng khác.',
   sol:`ALTER TABLE BENHNHAN ADD SoBHYT VARCHAR(15);

ALTER TABLE LANKHAM ALTER COLUMN ChanDoan NVARCHAR(200);

UPDATE LANKHAM SET MaBS = 'BS03' WHERE MaBS = 'BS02';
DELETE FROM BACSI WHERE MaBS = 'BS02';

UPDATE lk SET lk.TienKham = lk.TienKham * 0.8
FROM LANKHAM lk
JOIN BENHNHAN bn ON lk.MaBN = bn.MaBN
WHERE DATEDIFF(YEAR, bn.NgaySinh, lk.NgayKham) < 6;`}
  ]},

/* ===================================================== KT2 — ĐỀ 21 (mẫu) */
{ id:'21', kt:2, official:true, db:'QL_THUCUNG', topic:'Cửa hàng chăm sóc thú cưng', time:60,
  tags:['So sánh với 1 giá trị (subquery)','HAVING ≥ ALL','DEFAULT · CHECK · UNIQUE','View NOT IN','Trigger 2 bảng'],
  schema:[
    {t:'THUCUNG', a:'MaTC,TenTC,Loai,MaKH', pk:'MaTC', fk:'', d:'Mỗi thú cưng có mã, tên, loại (Chó, Mèo…) và thuộc một khách hàng (MaKH).'},
    {t:'DICHVU', a:'MaDV,TenDV,GiaDV', pk:'MaDV', fk:'', d:'Mỗi dịch vụ có mã, tên dịch vụ và giá dịch vụ.'},
    {t:'PHIEUSUDUNGDV', a:'MaPH,MaTC,MaDV,NgaySD,SoTien,MaNV', pk:'MaPH', fk:'MaTC,MaDV,MaNV', d:'Mỗi lần sử dụng dịch vụ cho thú cưng lập một phiếu: thú cưng, dịch vụ, ngày sử dụng, số tiền, nhân viên lập phiếu.'},
    {t:'NHANVIEN', a:'MaNV,HoTenNV,ChucVu', pk:'MaNV', fk:'', d:'Chức vụ là một trong: Nhân viên chăm sóc thú cưng, Nhân viên kế toán, Nhân viên chăm sóc khách hàng, Trưởng phòng, Ban giám đốc.'}
  ],
  qs:[
  {n:'1', pts:'2.0', clo:'CLO1.1', task:'<b>a.</b> Viết lệnh tạo cơ sở dữ liệu và tạo bảng (khóa chính, khóa ngoại).<br><b>b.</b> Nhập liệu mỗi bảng ít nhất 3 dòng (đúng dữ liệu cho các câu kiểm tra ràng buộc, truy vấn).',
   note:'MaKH trong THUCUNG chỉ là thuộc tính (đề không có bảng KHACHHANG) nên không tạo khóa ngoại. Số tiền mỗi phiếu được nhập lớn hơn giá dịch vụ để thỏa câu 5b.',
   sol:`CREATE DATABASE QL_THUCUNG;
GO
USE QL_THUCUNG;
GO
CREATE TABLE NHANVIEN (
    MaNV    VARCHAR(10)  NOT NULL,
    HoTenNV NVARCHAR(50) NOT NULL,
    ChucVu  NVARCHAR(50),
    CONSTRAINT PK_NHANVIEN PRIMARY KEY (MaNV),
    CONSTRAINT CK_NHANVIEN_ChucVu CHECK (ChucVu IN (
        N'Nhân viên chăm sóc thú cưng', N'Nhân viên kế toán',
        N'Nhân viên chăm sóc khách hàng', N'Trưởng phòng', N'Ban giám đốc'))
);
CREATE TABLE THUCUNG (
    MaTC  VARCHAR(10)  NOT NULL,
    TenTC NVARCHAR(30) NOT NULL,
    Loai  NVARCHAR(20),
    MaKH  VARCHAR(10),
    CONSTRAINT PK_THUCUNG PRIMARY KEY (MaTC)
);
CREATE TABLE DICHVU (
    MaDV  VARCHAR(10)  NOT NULL,
    TenDV NVARCHAR(50) NOT NULL,
    GiaDV MONEY,
    CONSTRAINT PK_DICHVU PRIMARY KEY (MaDV)
);
CREATE TABLE PHIEUSUDUNGDV (
    MaPH   VARCHAR(10) NOT NULL,
    MaTC   VARCHAR(10),
    MaDV   VARCHAR(10),
    NgaySD DATE,
    SoTien MONEY,
    MaNV   VARCHAR(10),
    CONSTRAINT PK_PHIEUSUDUNGDV PRIMARY KEY (MaPH),
    CONSTRAINT FK_PHIEU_THUCUNG FOREIGN KEY (MaTC) REFERENCES THUCUNG(MaTC),
    CONSTRAINT FK_PHIEU_DICHVU  FOREIGN KEY (MaDV) REFERENCES DICHVU(MaDV),
    CONSTRAINT FK_PHIEU_NHANVIEN FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV)
);
GO
-- b. Nhập liệu
INSERT INTO NHANVIEN VALUES
('NV01', N'Nguyễn Thanh An', N'Nhân viên chăm sóc thú cưng'),
('NV02', N'Lê Thị Bích',     N'Nhân viên kế toán'),
('NV03', N'Phạm Minh Đức',   N'Nhân viên chăm sóc khách hàng');

INSERT INTO DICHVU VALUES
('DV01', N'Tắm sấy',         150000),
('DV02', N'Cắt tỉa lông',    200000),
('DV03', N'Khám tổng quát',  300000),
('DV04', N'Tiêm phòng',      250000);

INSERT INTO THUCUNG VALUES
('TC01', N'Mimi',  N'Mèo', 'KH01'),
('TC02', N'Lucky', N'Chó', 'KH02'),
('TC03', N'Bông',  N'Mèo', 'KH03'),
('TC04', N'Mực',   N'Chó', 'KH01');

INSERT INTO PHIEUSUDUNGDV VALUES
('PH01', 'TC01', 'DV01', '2026-11-02', 160000, 'NV01'),
('PH02', 'TC01', 'DV02', '2026-11-10', 220000, 'NV01'),
('PH03', 'TC02', 'DV03', '2026-11-12', 320000, 'NV03'),
('PH04', 'TC03', 'DV01', '2026-11-15', 170000, 'NV01'),
('PH05', 'TC02', 'DV02', '2026-11-20', 210000, 'NV02'),
('PH06', 'TC04', 'DV01', '2026-11-25', 155000, 'NV03'),
('PH07', 'TC01', 'DV03', '2026-12-01', 310000, 'NV01');`},
  {n:'2', pts:'2.0', clo:'CLO1.2', task:'<ol type="a"><li>Hiển thị danh sách phiếu sử dụng dịch vụ (MaPH, NgaySD, SoTien, Loai) của loại thú cưng “Mèo” do nhân viên “Nguyễn Thanh An” lập phiếu.</li><li>Thống kê tổng số tiền dịch vụ đã sử dụng của mỗi thú cưng, sắp xếp giảm dần theo số tiền.</li><li>Cho biết danh sách dịch vụ (MaDV, TenDV) có giá cao hơn dịch vụ “Cắt tỉa lông”.</li><li>Cho biết danh sách thú cưng (MaTC, TenTC, Loai) đã sử dụng nhiều dịch vụ nhất trong cửa hàng.</li></ol>',
   note:'Câu d: “nhiều dịch vụ nhất” → đếm số dịch vụ <b>khác nhau</b> (<code>COUNT(DISTINCT MaDV)</code>) rồi so với mọi nhóm bằng <code>&gt;= ALL</code>. Cách này trả về đủ khi có nhiều thú cưng cùng đạt mức cao nhất (khác với <code>TOP 1</code>).',
   sol:`-- a. Kết 3 bảng, 2 điều kiện
SELECT p.MaPH, p.NgaySD, p.SoTien, tc.Loai
FROM PHIEUSUDUNGDV p
JOIN THUCUNG  tc ON p.MaTC = tc.MaTC
JOIN NHANVIEN nv ON p.MaNV = nv.MaNV
WHERE tc.Loai = N'Mèo' AND nv.HoTenNV = N'Nguyễn Thanh An';

-- b. Gom nhóm + sắp xếp
SELECT tc.MaTC, tc.TenTC, SUM(p.SoTien) AS TongTien
FROM THUCUNG tc
JOIN PHIEUSUDUNGDV p ON tc.MaTC = p.MaTC
GROUP BY tc.MaTC, tc.TenTC
ORDER BY TongTien DESC;

-- c. Truy vấn lồng (trung bình)
SELECT MaDV, TenDV
FROM DICHVU
WHERE GiaDV > (SELECT GiaDV FROM DICHVU WHERE TenDV = N'Cắt tỉa lông');

-- d. Truy vấn lồng (khó)
SELECT tc.MaTC, tc.TenTC, tc.Loai
FROM THUCUNG tc
JOIN PHIEUSUDUNGDV p ON tc.MaTC = p.MaTC
GROUP BY tc.MaTC, tc.TenTC, tc.Loai
HAVING COUNT(DISTINCT p.MaDV) >= ALL (
    SELECT COUNT(DISTINCT MaDV)
    FROM PHIEUSUDUNGDV
    GROUP BY MaTC
);`},
  {n:'3', pts:'1.5', clo:'CLO1.3', task:'<ol type="a"><li>Dùng DEFAULT cài đặt: ngày sử dụng dịch vụ mặc định là ngày hiện tại.</li><li>Dùng CHECK cài đặt: giá dịch vụ &gt; 0.</li><li>Dùng UNIQUE cài đặt: tên dịch vụ là duy nhất.</li></ol>Với mỗi ràng buộc viết lệnh thêm/sửa dữ liệu kiểm tra trường hợp thỏa và không thỏa.',
   sol:`-- a. DEFAULT
ALTER TABLE PHIEUSUDUNGDV
ADD CONSTRAINT DF_PHIEU_NgaySD DEFAULT GETDATE() FOR NgaySD;
-- Thỏa: không nhập NgaySD -> tự lấy ngày hiện tại
INSERT INTO PHIEUSUDUNGDV (MaPH, MaTC, MaDV, SoTien, MaNV)
VALUES ('PH08', 'TC03', 'DV01', 165000, 'NV01');
-- Nhập tường minh -> giá trị mặc định không được dùng
INSERT INTO PHIEUSUDUNGDV VALUES ('PH09', 'TC04', 'DV02', '2026-12-03', 230000, 'NV02');
SELECT * FROM PHIEUSUDUNGDV WHERE MaPH IN ('PH08', 'PH09');

-- b. CHECK
ALTER TABLE DICHVU ADD CONSTRAINT CK_DICHVU_GiaDV CHECK (GiaDV > 0);
INSERT INTO DICHVU VALUES ('DV05', N'Huấn luyện cơ bản', 100000);   -- thỏa
INSERT INTO DICHVU VALUES ('DV06', N'Gửi giữ qua đêm', 0);           -- lỗi: vi phạm CHECK
UPDATE DICHVU SET GiaDV = -50000 WHERE MaDV = 'DV01';                 -- lỗi: vi phạm CHECK

-- c. UNIQUE
ALTER TABLE DICHVU ADD CONSTRAINT UQ_DICHVU_TenDV UNIQUE (TenDV);
INSERT INTO DICHVU VALUES ('DV07', N'Spa thư giãn', 350000);          -- thỏa
INSERT INTO DICHVU VALUES ('DV08', N'Tắm sấy', 120000);               -- lỗi: trùng tên
UPDATE DICHVU SET TenDV = N'Cắt tỉa lông' WHERE MaDV = 'DV07';        -- lỗi: trùng tên`},
  {n:'4', pts:'2.0', clo:'CLO2', task:'<ol type="a"><li>Tạo VIEW thống kê doanh thu dịch vụ theo từng nhân viên: mã nhân viên, họ tên, số phiếu đã lập, tổng số tiền dịch vụ.</li><li>Tạo VIEW hiển thị danh sách dịch vụ (MaDV, TenDV) chưa từng được sử dụng.</li></ol>',
   sol:`GO
CREATE VIEW V_DOANHTHU_NHANVIEN AS
SELECT nv.MaNV, nv.HoTenNV,
       COUNT(p.MaPH) AS SoPhieu,
       SUM(p.SoTien) AS TongTien
FROM NHANVIEN nv
JOIN PHIEUSUDUNGDV p ON nv.MaNV = p.MaNV
GROUP BY nv.MaNV, nv.HoTenNV;
GO
CREATE VIEW V_DICHVU_CHUASUDUNG AS
SELECT MaDV, TenDV
FROM DICHVU
WHERE MaDV NOT IN (SELECT MaDV FROM PHIEUSUDUNGDV);
GO
SELECT * FROM V_DOANHTHU_NHANVIEN;
SELECT * FROM V_DICHVU_CHUASUDUNG;`},
  {n:'5', pts:'2.5', clo:'CLO3', task:'<ol type="a"><li>Khi thêm mới phiếu sử dụng dịch vụ: nếu ngày sử dụng sau ngày hiện tại thì không cho thêm và thông báo lỗi.</li><li>Khi thêm hoặc sửa phiếu sử dụng dịch vụ: số tiền sử dụng phải lớn hơn giá dịch vụ, nếu vi phạm thì hủy thao tác và thông báo lỗi. Phân tích và cài đặt trigger xử lý đầy đủ các trường hợp.</li></ol>',
   note:'<b>a.</b> Bối cảnh: PHIEUSUDUNGDV. Đề chỉ yêu cầu thao tác Thêm → <code>FOR INSERT</code>.<br><b>b.</b> Bối cảnh: PHIEUSUDUNGDV, DICHVU. Bảng tầm ảnh hưởng:<table class="tah"><tr><th>Bảng</th><th>Thêm</th><th>Xóa</th><th>Sửa</th></tr><tr><td>PHIEUSUDUNGDV</td><td>+</td><td>−</td><td>+ (SoTien, MaDV)</td></tr><tr><td>DICHVU</td><td>−</td><td>−</td><td>+ (GiaDV)</td></tr></table>“Đầy đủ các trường hợp” nghĩa là phải có thêm trigger trên DICHVU: tăng giá dịch vụ cũng có thể làm phiếu cũ vi phạm.',
   sol:`-- a. Trigger cho 1 hành động
GO
CREATE TRIGGER TRG_PHIEU_INSERT_NGAYSD ON PHIEUSUDUNGDV
FOR INSERT
AS
BEGIN
    IF EXISTS (SELECT 1 FROM inserted WHERE NgaySD > CAST(GETDATE() AS DATE))
    BEGIN
        RAISERROR (N'Ngày sử dụng dịch vụ không được sau ngày hiện tại!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
-- Kiểm tra
INSERT INTO PHIEUSUDUNGDV VALUES ('PH10', 'TC02', 'DV01', '2026-12-05', 180000, 'NV01'); -- thỏa
INSERT INTO PHIEUSUDUNGDV VALUES ('PH11', 'TC02', 'DV01', '2030-01-01', 180000, 'NV01'); -- lỗi

-- b1. Trigger trên PHIEUSUDUNGDV (thêm, sửa)
GO
CREATE TRIGGER TRG_PHIEU_SOTIEN ON PHIEUSUDUNGDV
FOR INSERT, UPDATE
AS
BEGIN
    IF EXISTS (SELECT 1
               FROM inserted i JOIN DICHVU d ON i.MaDV = d.MaDV
               WHERE i.SoTien <= d.GiaDV)
    BEGIN
        RAISERROR (N'Số tiền sử dụng phải lớn hơn giá dịch vụ!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
-- b2. Trigger trên DICHVU (sửa giá)
CREATE TRIGGER TRG_DICHVU_GIADV ON DICHVU
FOR UPDATE
AS
BEGIN
    IF UPDATE(GiaDV) AND EXISTS (
        SELECT 1
        FROM inserted i JOIN PHIEUSUDUNGDV p ON i.MaDV = p.MaDV
        WHERE p.SoTien <= i.GiaDV)
    BEGIN
        RAISERROR (N'Giá mới làm số tiền của phiếu đã lập không còn lớn hơn giá dịch vụ!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
-- Kiểm tra
INSERT INTO PHIEUSUDUNGDV VALUES ('PH12', 'TC03', 'DV03', '2026-12-06', 350000, 'NV03'); -- thỏa
INSERT INTO PHIEUSUDUNGDV VALUES ('PH13', 'TC03', 'DV03', '2026-12-06', 250000, 'NV03'); -- lỗi
UPDATE PHIEUSUDUNGDV SET SoTien = 100000 WHERE MaPH = 'PH01';                             -- lỗi
UPDATE DICHVU SET GiaDV = 400000 WHERE MaDV = 'DV03';                                     -- lỗi
UPDATE DICHVU SET GiaDV = 140000 WHERE MaDV = 'DV01';                                     -- thỏa`}
  ]},

/* ===================================================== KT2 — ĐỀ 22 */
{ id:'22', kt:2, db:'QL_THUEXE', topic:'Dịch vụ cho thuê xe tự lái', time:60,
  tags:['> trung bình (AVG lồng)','Phép chia: NOT EXISTS lồng 2 tầng','CHECK 2 cột','Trigger dùng cả inserted và deleted','Trigger chống trùng lịch'],
  schema:[
    {t:'KHACHHANG', a:'MaKH,HoTen,CCCD,SDT', pk:'MaKH', fk:'', d:'Khách thuê xe có họ tên, số căn cước công dân và số điện thoại.'},
    {t:'XE', a:'MaXe,BienSo,HangXe,SoCho,GiaThue,TinhTrang', pk:'MaXe', fk:'', d:'Mỗi xe có biển số, hãng, số chỗ, giá thuê một ngày và tình trạng (Sẵn sàng, Đang thuê, Bảo trì).'},
    {t:'NHANVIEN', a:'MaNV,HoTenNV,SDT', pk:'MaNV', fk:'', d:'Nhân viên lập hợp đồng.'},
    {t:'HOPDONG', a:'MaHD,MaKH,MaXe,MaNV,NgayThue,NgayTra,TienCoc', pk:'MaHD', fk:'MaKH,MaXe,MaNV', d:'Mỗi hợp đồng cho một khách thuê một xe từ ngày thuê đến ngày trả, có tiền cọc và nhân viên lập.'}
  ],
  qs:[
  {n:'1', pts:'2.0', clo:'CLO1.1', task:'<b>a.</b> Viết lệnh tạo cơ sở dữ liệu QL_THUEXE và tạo bảng (khóa chính, khóa ngoại).<br><b>b.</b> Nhập liệu mỗi bảng ít nhất 3 dòng.',
   sol:`CREATE DATABASE QL_THUEXE;
GO
USE QL_THUEXE;
GO
CREATE TABLE KHACHHANG (
    MaKH  VARCHAR(10)  NOT NULL,
    HoTen NVARCHAR(50) NOT NULL,
    CCCD  VARCHAR(12),
    SDT   VARCHAR(10),
    CONSTRAINT PK_KHACHHANG PRIMARY KEY (MaKH)
);
CREATE TABLE XE (
    MaXe      VARCHAR(10) NOT NULL,
    BienSo    VARCHAR(15),
    HangXe    NVARCHAR(30),
    SoCho     INT,
    GiaThue   MONEY,
    TinhTrang NVARCHAR(20),
    CONSTRAINT PK_XE PRIMARY KEY (MaXe)
);
CREATE TABLE NHANVIEN (
    MaNV    VARCHAR(10)  NOT NULL,
    HoTenNV NVARCHAR(50) NOT NULL,
    SDT     VARCHAR(10),
    CONSTRAINT PK_NHANVIEN PRIMARY KEY (MaNV)
);
CREATE TABLE HOPDONG (
    MaHD     VARCHAR(10) NOT NULL,
    MaKH     VARCHAR(10),
    MaXe     VARCHAR(10),
    MaNV     VARCHAR(10),
    NgayThue DATE,
    NgayTra  DATE,
    TienCoc  MONEY,
    CONSTRAINT PK_HOPDONG PRIMARY KEY (MaHD),
    CONSTRAINT FK_HOPDONG_KHACHHANG FOREIGN KEY (MaKH) REFERENCES KHACHHANG(MaKH),
    CONSTRAINT FK_HOPDONG_XE        FOREIGN KEY (MaXe) REFERENCES XE(MaXe),
    CONSTRAINT FK_HOPDONG_NHANVIEN  FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV)
);
GO
INSERT INTO KHACHHANG VALUES
('KH01', N'Nguyễn Hữu Phước', '079201001234', '0901234567'),
('KH02', N'Đặng Thị Kim',     '079301005678', '0912223344'),
('KH03', N'Bùi Văn Tài',      '079199009876', '0933445566');

INSERT INTO XE VALUES
('X01', '51H-123.45', N'Toyota',  7, 900000,  N'Sẵn sàng'),
('X02', '51G-678.90', N'Toyota',  4, 700000,  N'Đang thuê'),
('X03', '51K-246.80', N'Kia',     7, 850000,  N'Sẵn sàng'),
('X04', '51F-135.79', N'Hyundai', 4, 650000,  N'Bảo trì'),
('X05', '51A-111.22', N'VinFast', 5, 1000000, N'Sẵn sàng');

INSERT INTO NHANVIEN VALUES
('NV01', N'Trần Thị Thu',   '0988000111'),
('NV02', N'Võ Thanh Long',  '0988000222'),
('NV03', N'Lâm Ngọc Diễm',  '0988000333');

INSERT INTO HOPDONG VALUES
('HD01', 'KH01', 'X01', 'NV01', '2026-11-03', '2026-11-06', 800000),
('HD02', 'KH01', 'X02', 'NV02', '2026-11-10', '2026-11-12', 500000),
('HD03', 'KH02', 'X03', 'NV01', '2026-11-15', '2026-11-20', 1200000),
('HD04', 'KH03', 'X01', 'NV01', '2026-11-25', '2026-11-27', 600000),
('HD05', 'KH02', 'X04', 'NV02', '2026-10-01', '2026-10-03', 400000),
('HD06', 'KH02', 'X02', 'NV03', '2026-12-05', '2026-12-10', 900000),
('HD07', 'KH03', 'X03', 'NV02', '2026-12-01', '2026-12-03', 700000);`},
  {n:'2', pts:'2.0', clo:'CLO1.2', task:'<ol type="a"><li>Cho biết các hợp đồng (mã HĐ, họ tên khách, biển số, hãng xe, ngày thuê) thuê xe 7 chỗ trong tháng 11/2026 do nhân viên “Trần Thị Thu” lập.</li><li>Thống kê theo hãng xe: số hợp đồng, tổng tiền cọc; chỉ hiển thị hãng có từ 2 hợp đồng trở lên, sắp xếp giảm dần theo số hợp đồng.</li><li>(Trung bình) Cho biết các xe có giá thuê cao hơn giá thuê trung bình của tất cả các xe.</li><li>(Khó) Cho biết khách hàng đã thuê <b>tất cả</b> các xe của hãng “Toyota”.</li></ol>',
   note:'Câu d là <b>phép chia</b>: “không tồn tại xe Toyota nào mà khách này chưa thuê” → hai tầng <code>NOT EXISTS</code>. Cách 2 bên dưới đếm số xe Toyota khác nhau đã thuê và so với tổng số xe Toyota.',
   sol:`-- a.
SELECT hd.MaHD, kh.HoTen, x.BienSo, x.HangXe, hd.NgayThue
FROM HOPDONG hd
JOIN KHACHHANG kh ON hd.MaKH = kh.MaKH
JOIN XE        x  ON hd.MaXe = x.MaXe
JOIN NHANVIEN  nv ON hd.MaNV = nv.MaNV
WHERE x.SoCho = 7
  AND MONTH(hd.NgayThue) = 11 AND YEAR(hd.NgayThue) = 2026
  AND nv.HoTenNV = N'Trần Thị Thu';

-- b.
SELECT x.HangXe, COUNT(hd.MaHD) AS SoHopDong, SUM(hd.TienCoc) AS TongTienCoc
FROM XE x
JOIN HOPDONG hd ON x.MaXe = hd.MaXe
GROUP BY x.HangXe
HAVING COUNT(hd.MaHD) >= 2
ORDER BY SoHopDong DESC;

-- c.
SELECT MaXe, BienSo, HangXe, GiaThue
FROM XE
WHERE GiaThue > (SELECT AVG(GiaThue) FROM XE);

-- d. Cách 1: NOT EXISTS lồng 2 tầng
SELECT kh.MaKH, kh.HoTen
FROM KHACHHANG kh
WHERE NOT EXISTS (
    SELECT * FROM XE x
    WHERE x.HangXe = N'Toyota'
      AND NOT EXISTS (
          SELECT * FROM HOPDONG hd
          WHERE hd.MaKH = kh.MaKH AND hd.MaXe = x.MaXe));

-- d. Cách 2: đếm
SELECT kh.MaKH, kh.HoTen
FROM KHACHHANG kh
JOIN HOPDONG hd ON kh.MaKH = hd.MaKH
JOIN XE      x  ON hd.MaXe = x.MaXe
WHERE x.HangXe = N'Toyota'
GROUP BY kh.MaKH, kh.HoTen
HAVING COUNT(DISTINCT hd.MaXe) = (SELECT COUNT(*) FROM XE WHERE HangXe = N'Toyota');`},
  {n:'3', pts:'1.5', clo:'CLO1.3', task:'<ol type="a"><li>CHECK: ngày trả xe phải lớn hơn hoặc bằng ngày thuê.</li><li>UNIQUE: số căn cước công dân của khách hàng là duy nhất.</li><li>DEFAULT: tình trạng xe mặc định là “Sẵn sàng”.</li></ol>Với mỗi ràng buộc viết lệnh kiểm tra trường hợp thỏa và không thỏa.',
   note:'Ràng buộc (a) là RBTV <b>liên thuộc tính</b> — CHECK so sánh hai cột trong cùng một dòng.',
   sol:`-- a. CHECK liên thuộc tính
ALTER TABLE HOPDONG ADD CONSTRAINT CK_HOPDONG_Ngay CHECK (NgayTra >= NgayThue);
INSERT INTO HOPDONG VALUES ('HD08', 'KH03', 'X05', 'NV03', '2026-12-12', '2026-12-14', 900000); -- thỏa
INSERT INTO HOPDONG VALUES ('HD09', 'KH03', 'X05', 'NV03', '2026-12-20', '2026-12-18', 900000); -- lỗi
UPDATE HOPDONG SET NgayTra = '2026-11-01' WHERE MaHD = 'HD01';                                  -- lỗi

-- b. UNIQUE
ALTER TABLE KHACHHANG ADD CONSTRAINT UQ_KHACHHANG_CCCD UNIQUE (CCCD);
INSERT INTO KHACHHANG VALUES ('KH04', N'Châu Mỹ Linh', '079305004321', '0944556677'); -- thỏa
INSERT INTO KHACHHANG VALUES ('KH05', N'Hà Văn Sơn',   '079201001234', '0955667788'); -- lỗi: trùng CCCD
UPDATE KHACHHANG SET CCCD = '079301005678' WHERE MaKH = 'KH04';                       -- lỗi

-- c. DEFAULT
ALTER TABLE XE ADD CONSTRAINT DF_XE_TinhTrang DEFAULT N'Sẵn sàng' FOR TinhTrang;
INSERT INTO XE (MaXe, BienSo, HangXe, SoCho, GiaThue)
VALUES ('X06', '51B-999.88', N'Mazda', 5, 800000);   -- TinhTrang tự nhận 'Sẵn sàng'
SELECT * FROM XE WHERE MaXe = 'X06';`},
  {n:'4', pts:'2.0', clo:'CLO2', task:'<ol type="a"><li>Tạo VIEW thống kê theo khách hàng: mã KH, họ tên, số lần thuê, tổng số ngày thuê, tổng tiền thuê (số ngày × giá thuê); chỉ khách có tổng tiền thuê từ 4.000.000 trở lên.</li><li>Tạo VIEW cho biết hợp đồng (mã HĐ, họ tên khách, biển số, số ngày, thành tiền) có thành tiền cao nhất.</li></ol>',
   sol:`GO
CREATE VIEW V_THONGKE_KHACHHANG AS
SELECT kh.MaKH, kh.HoTen,
       COUNT(hd.MaHD)                                       AS SoLanThue,
       SUM(DATEDIFF(DAY, hd.NgayThue, hd.NgayTra))           AS TongSoNgay,
       SUM(DATEDIFF(DAY, hd.NgayThue, hd.NgayTra) * x.GiaThue) AS TongTienThue
FROM KHACHHANG kh
JOIN HOPDONG hd ON kh.MaKH = hd.MaKH
JOIN XE      x  ON hd.MaXe = x.MaXe
GROUP BY kh.MaKH, kh.HoTen
HAVING SUM(DATEDIFF(DAY, hd.NgayThue, hd.NgayTra) * x.GiaThue) >= 4000000;
GO
CREATE VIEW V_HOPDONG_CAONHAT AS
SELECT hd.MaHD, kh.HoTen, x.BienSo,
       DATEDIFF(DAY, hd.NgayThue, hd.NgayTra)             AS SoNgay,
       DATEDIFF(DAY, hd.NgayThue, hd.NgayTra) * x.GiaThue AS ThanhTien
FROM HOPDONG hd
JOIN KHACHHANG kh ON hd.MaKH = kh.MaKH
JOIN XE        x  ON hd.MaXe = x.MaXe
WHERE DATEDIFF(DAY, hd.NgayThue, hd.NgayTra) * x.GiaThue = (
    SELECT MAX(DATEDIFF(DAY, h2.NgayThue, h2.NgayTra) * x2.GiaThue)
    FROM HOPDONG h2 JOIN XE x2 ON h2.MaXe = x2.MaXe);
GO
SELECT * FROM V_THONGKE_KHACHHANG;
SELECT * FROM V_HOPDONG_CAONHAT;`},
  {n:'5', pts:'2.5', clo:'CLO3', task:'<ol type="a"><li>Khi cập nhật giá thuê của xe, giá mới không được tăng quá 20% so với giá cũ; vi phạm thì hủy thao tác và thông báo lỗi.</li><li>Một xe không được có hai hợp đồng có khoảng thời gian thuê giao nhau. Hãy phân tích và cài đặt trigger kiểm tra khi thêm và sửa hợp đồng.</li></ol>',
   note:'<b>a.</b> Chỉ Sửa trên XE. Giá cũ nằm ở <code>deleted</code>, giá mới ở <code>inserted</code> → nối hai bảng tạm theo MaXe.<br><b>b.</b> Hai khoảng [T1, R1] và [T2, R2] giao nhau khi <code>T1 &lt;= R2 AND T2 &lt;= R1</code>. Bảng tầm ảnh hưởng:<table class="tah"><tr><th>Bảng</th><th>Thêm</th><th>Xóa</th><th>Sửa</th></tr><tr><td>HOPDONG</td><td>+</td><td>−</td><td>+ (MaXe, NgayThue, NgayTra)</td></tr></table>Trigger AFTER chạy khi dòng mới <b>đã nằm trong</b> HOPDONG, nên phải loại chính nó bằng <code>h.MaHD &lt;&gt; i.MaHD</code>.',
   sol:`-- a.
GO
CREATE TRIGGER TRG_XE_GIATHUE ON XE
FOR UPDATE
AS
BEGIN
    IF UPDATE(GiaThue) AND EXISTS (
        SELECT 1 FROM inserted i JOIN deleted d ON i.MaXe = d.MaXe
        WHERE i.GiaThue > d.GiaThue * 1.2)
    BEGIN
        RAISERROR (N'Giá thuê mới không được tăng quá 20%% so với giá cũ!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
UPDATE XE SET GiaThue = 1000000 WHERE MaXe = 'X01';  -- thỏa (+11%)
UPDATE XE SET GiaThue = 1500000 WHERE MaXe = 'X03';  -- lỗi (+76%)

-- b.
GO
CREATE TRIGGER TRG_HOPDONG_TRUNGLICH ON HOPDONG
FOR INSERT, UPDATE
AS
BEGIN
    IF EXISTS (
        SELECT 1
        FROM inserted i
        JOIN HOPDONG h ON h.MaXe = i.MaXe AND h.MaHD <> i.MaHD
        WHERE i.NgayThue <= h.NgayTra AND h.NgayThue <= i.NgayTra)
    BEGIN
        RAISERROR (N'Xe đã có hợp đồng khác trong khoảng thời gian này!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
INSERT INTO HOPDONG VALUES ('HD10', 'KH01', 'X01', 'NV01', '2026-12-15', '2026-12-18', 900000); -- thỏa
INSERT INTO HOPDONG VALUES ('HD11', 'KH02', 'X01', 'NV02', '2026-11-05', '2026-11-08', 900000); -- lỗi: giao HD01
UPDATE HOPDONG SET NgayThue = '2026-11-05' WHERE MaHD = 'HD04';                                  -- lỗi: giao HD01
UPDATE HOPDONG SET MaXe = 'X03' WHERE MaHD = 'HD02';                                              -- thỏa`}
  ]},

/* ===================================================== KT2 — ĐỀ 23 */
{ id:'23', kt:2, db:'QL_NGOAINGU', topic:'Trung tâm ngoại ngữ', time:60,
  tags:['COUNT(DISTINCT)','NOT EXISTS tìm “chưa”','Truy vấn lồng tương quan','CHECK BETWEEN · NULL','Trigger sĩ số trên 2 bảng'],
  schema:[
    {t:'KHOAHOC', a:'MaKH,TenKH,HocPhi,SoBuoi', pk:'MaKH', fk:'', d:'Mỗi khóa học (IELTS 6.5, TOEIC 650…) có học phí và số buổi.'},
    {t:'LOPHOC', a:'MaLop,MaKH,TenGV,NgayKG,SiSoToiDa', pk:'MaLop', fk:'MaKH', d:'Mỗi lớp mở cho một khóa học, có giáo viên phụ trách, ngày khai giảng và sĩ số tối đa.'},
    {t:'HOCVIEN', a:'MaHV,HoTen,NgaySinh,SDT', pk:'MaHV', fk:'', d:'Học viên có họ tên, ngày sinh, số điện thoại.'},
    {t:'DANGKY', a:'MaHV,MaLop,NgayDK,Diem', pk:'MaHV,MaLop', fk:'MaHV,MaLop', d:'Học viên đăng ký vào lớp; ghi ngày đăng ký và điểm cuối khóa (chưa thi thì để trống).'}
  ],
  qs:[
  {n:'1', pts:'2.0', clo:'CLO1.1', task:'<b>a.</b> Viết lệnh tạo cơ sở dữ liệu QL_NGOAINGU và tạo bảng (khóa chính, khóa ngoại).<br><b>b.</b> Nhập liệu mỗi bảng ít nhất 3 dòng.',
   note:'DANGKY có khóa chính ghép và <b>hai</b> khóa ngoại. Lớp L01 được nhập đúng bằng sĩ số tối đa (3) để kiểm tra câu 5b.',
   sol:`CREATE DATABASE QL_NGOAINGU;
GO
USE QL_NGOAINGU;
GO
CREATE TABLE KHOAHOC (
    MaKH   VARCHAR(10)  NOT NULL,
    TenKH  NVARCHAR(50) NOT NULL,
    HocPhi MONEY,
    SoBuoi INT,
    CONSTRAINT PK_KHOAHOC PRIMARY KEY (MaKH)
);
CREATE TABLE LOPHOC (
    MaLop     VARCHAR(10) NOT NULL,
    MaKH      VARCHAR(10),
    TenGV     NVARCHAR(50),
    NgayKG    DATE,
    SiSoToiDa INT,
    CONSTRAINT PK_LOPHOC PRIMARY KEY (MaLop),
    CONSTRAINT FK_LOPHOC_KHOAHOC FOREIGN KEY (MaKH) REFERENCES KHOAHOC(MaKH)
);
CREATE TABLE HOCVIEN (
    MaHV     VARCHAR(10)  NOT NULL,
    HoTen    NVARCHAR(50) NOT NULL,
    NgaySinh DATE,
    SDT      VARCHAR(10),
    CONSTRAINT PK_HOCVIEN PRIMARY KEY (MaHV)
);
CREATE TABLE DANGKY (
    MaHV   VARCHAR(10) NOT NULL,
    MaLop  VARCHAR(10) NOT NULL,
    NgayDK DATE,
    Diem   DECIMAL(4,2),
    CONSTRAINT PK_DANGKY PRIMARY KEY (MaHV, MaLop),
    CONSTRAINT FK_DANGKY_HOCVIEN FOREIGN KEY (MaHV)  REFERENCES HOCVIEN(MaHV),
    CONSTRAINT FK_DANGKY_LOPHOC  FOREIGN KEY (MaLop) REFERENCES LOPHOC(MaLop)
);
GO
INSERT INTO KHOAHOC VALUES
('KH01', N'IELTS 6.5',          8500000, 40),
('KH02', N'TOEIC 650',          5500000, 30),
('KH03', N'Giao tiếp cơ bản',   3000000, 24),
('KH04', N'Tiếng Nhật N5',      4500000, 36);

INSERT INTO LOPHOC VALUES
('L01', 'KH01', N'Ms. Hạnh',  '2026-09-05', 3),
('L02', 'KH01', N'Mr. David', '2026-10-10', 20),
('L03', 'KH02', N'Ms. Trang', '2026-09-15', 15),
('L04', 'KH03', N'Mr. Tuấn',  '2026-11-01', 10);

INSERT INTO HOCVIEN VALUES
('HV01', N'Ngô Thanh Vy',    '2004-05-12', '0901000001'),
('HV02', N'Phan Gia Bảo',    '2003-11-30', '0901000002'),
('HV03', N'Lâm Khánh Linh',  '2005-02-14', '0901000003'),
('HV04', N'Huỳnh Đức Anh',   '2002-08-08', '0901000004'),
('HV05', N'Trịnh Mỹ Duyên',  '2006-01-20', '0901000005');

INSERT INTO DANGKY VALUES
('HV01', 'L01', '2026-08-20', 7.5),
('HV02', 'L01', '2026-08-22', 6.0),
('HV03', 'L01', '2026-08-25', 8.5),
('HV04', 'L02', '2026-10-01', 7.0),
('HV01', 'L03', '2026-09-01', 8.0),
('HV02', 'L03', '2026-09-05', 5.5),
('HV03', 'L04', '2026-10-25', NULL);`},
  {n:'2', pts:'2.0', clo:'CLO1.2', task:'<ol type="a"><li>Cho biết học viên (mã HV, họ tên, mã lớp, điểm) học khóa “IELTS 6.5” có điểm cuối khóa từ 7 trở lên.</li><li>Thống kê mỗi khóa học: số lớp đã mở, số lượt đăng ký; chỉ khóa có từ 2 lượt đăng ký trở lên, sắp xếp tăng dần theo tên khóa.</li><li>(Trung bình) Cho biết học viên chưa đăng ký lớp nào.</li><li>(Khó) Cho biết lớp (mã lớp, tên khóa, giáo viên) có số học viên đăng ký nhiều nhất.</li></ol>',
   note:'Câu b: một khóa có nhiều lớp, mỗi lớp nhiều dòng đăng ký → số lớp phải dùng <code>COUNT(DISTINCT l.MaLop)</code>, nếu không sẽ bị đếm lặp.',
   sol:`-- a.
SELECT hv.MaHV, hv.HoTen, dk.MaLop, dk.Diem
FROM HOCVIEN hv
JOIN DANGKY  dk ON hv.MaHV  = dk.MaHV
JOIN LOPHOC  l  ON dk.MaLop = l.MaLop
JOIN KHOAHOC k  ON l.MaKH   = k.MaKH
WHERE k.TenKH = N'IELTS 6.5' AND dk.Diem >= 7;

-- b.
SELECT k.MaKH, k.TenKH,
       COUNT(DISTINCT l.MaLop) AS SoLop,
       COUNT(dk.MaHV)          AS SoLuotDangKy
FROM KHOAHOC k
JOIN LOPHOC l  ON k.MaKH   = l.MaKH
JOIN DANGKY dk ON l.MaLop  = dk.MaLop
GROUP BY k.MaKH, k.TenKH
HAVING COUNT(dk.MaHV) >= 2
ORDER BY k.TenKH ASC;

-- c.
SELECT hv.MaHV, hv.HoTen
FROM HOCVIEN hv
WHERE NOT EXISTS (SELECT 1 FROM DANGKY dk WHERE dk.MaHV = hv.MaHV);

-- d.
SELECT l.MaLop, k.TenKH, l.TenGV, COUNT(dk.MaHV) AS SoHocVien
FROM LOPHOC l
JOIN KHOAHOC k  ON l.MaKH  = k.MaKH
JOIN DANGKY  dk ON l.MaLop = dk.MaLop
GROUP BY l.MaLop, k.TenKH, l.TenGV
HAVING COUNT(dk.MaHV) >= ALL (SELECT COUNT(*) FROM DANGKY GROUP BY MaLop);`},
  {n:'3', pts:'1.5', clo:'CLO1.3', task:'<ol type="a"><li>CHECK: điểm cuối khóa nằm trong khoảng 0 đến 10.</li><li>UNIQUE: số điện thoại học viên là duy nhất.</li><li>DEFAULT: ngày đăng ký mặc định là ngày hiện tại.</li></ol>Với mỗi ràng buộc viết lệnh kiểm tra trường hợp thỏa và không thỏa.',
   note:'CHECK chỉ báo lỗi khi biểu thức là <b>FALSE</b>; với Diem = NULL biểu thức là UNKNOWN nên vẫn được chấp nhận — đúng với nghiệp vụ “chưa thi”.',
   sol:`-- a. CHECK
ALTER TABLE DANGKY ADD CONSTRAINT CK_DANGKY_Diem CHECK (Diem BETWEEN 0 AND 10);
UPDATE DANGKY SET Diem = 9.0  WHERE MaHV = 'HV03' AND MaLop = 'L04';  -- thỏa
UPDATE DANGKY SET Diem = 11   WHERE MaHV = 'HV02' AND MaLop = 'L03';  -- lỗi
INSERT INTO DANGKY VALUES ('HV04', 'L03', '2026-09-10', -1);           -- lỗi

-- b. UNIQUE
ALTER TABLE HOCVIEN ADD CONSTRAINT UQ_HOCVIEN_SDT UNIQUE (SDT);
INSERT INTO HOCVIEN VALUES ('HV06', N'Tô Minh Khoa', '2004-07-07', '0901000006'); -- thỏa
INSERT INTO HOCVIEN VALUES ('HV07', N'Vũ Hải Yến',  '2005-03-03', '0901000001'); -- lỗi: trùng SĐT

-- c. DEFAULT
ALTER TABLE DANGKY ADD CONSTRAINT DF_DANGKY_NgayDK DEFAULT GETDATE() FOR NgayDK;
INSERT INTO DANGKY (MaHV, MaLop) VALUES ('HV06', 'L02');   -- NgayDK = ngày hiện tại
SELECT * FROM DANGKY WHERE MaHV = 'HV06';`},
  {n:'4', pts:'2.0', clo:'CLO2', task:'<ol type="a"><li>Tạo VIEW thống kê điểm theo khóa học: mã khóa, tên khóa, số học viên đã có điểm, điểm trung bình; chỉ khóa có điểm trung bình từ 7 trở lên.</li><li>Tạo VIEW cho biết học viên có điểm cao nhất của từng lớp: mã lớp, tên khóa, mã HV, họ tên, điểm.</li></ol>',
   note:'Câu b dùng truy vấn lồng <b>tương quan</b>: truy vấn con tham chiếu <code>dk.MaLop</code> của truy vấn ngoài, nên được tính lại cho từng lớp.',
   sol:`GO
CREATE VIEW V_DIEM_KHOAHOC AS
SELECT k.MaKH, k.TenKH,
       COUNT(dk.Diem) AS SoHVCoDiem,
       AVG(dk.Diem)   AS DiemTB
FROM KHOAHOC k
JOIN LOPHOC l  ON k.MaKH  = l.MaKH
JOIN DANGKY dk ON l.MaLop = dk.MaLop
GROUP BY k.MaKH, k.TenKH
HAVING AVG(dk.Diem) >= 7;
GO
CREATE VIEW V_THUKHOA_LOP AS
SELECT dk.MaLop, k.TenKH, hv.MaHV, hv.HoTen, dk.Diem
FROM DANGKY dk
JOIN HOCVIEN hv ON dk.MaHV  = hv.MaHV
JOIN LOPHOC  l  ON dk.MaLop = l.MaLop
JOIN KHOAHOC k  ON l.MaKH   = k.MaKH
WHERE dk.Diem = (SELECT MAX(d2.Diem) FROM DANGKY d2 WHERE d2.MaLop = dk.MaLop);
GO
SELECT * FROM V_DIEM_KHOAHOC;
SELECT * FROM V_THUKHOA_LOP;`},
  {n:'5', pts:'2.5', clo:'CLO3', task:'<ol type="a"><li>Không cho phép xóa đăng ký của học viên đã có điểm cuối khóa; vi phạm thì hủy thao tác và thông báo lỗi.</li><li>Số học viên đăng ký của một lớp không được vượt quá sĩ số tối đa của lớp. Hãy phân tích và cài đặt trigger xử lý đầy đủ các trường hợp.</li></ol>',
   note:'<b>a.</b> Chỉ Xóa trên DANGKY → dữ liệu bị xóa nằm trong <code>deleted</code>.<br><b>b.</b> Bối cảnh: DANGKY, LOPHOC. Bảng tầm ảnh hưởng:<table class="tah"><tr><th>Bảng</th><th>Thêm</th><th>Xóa</th><th>Sửa</th></tr><tr><td>DANGKY</td><td>+</td><td>−</td><td>+ (MaLop)</td></tr><tr><td>LOPHOC</td><td>−</td><td>−</td><td>+ (SiSoToiDa)</td></tr></table>Giảm sĩ số tối đa xuống thấp hơn số đã đăng ký cũng là vi phạm → cần trigger thứ hai trên LOPHOC.',
   sol:`-- a.
GO
CREATE TRIGGER TRG_DANGKY_DELETE ON DANGKY
FOR DELETE
AS
BEGIN
    IF EXISTS (SELECT 1 FROM deleted WHERE Diem IS NOT NULL)
    BEGIN
        RAISERROR (N'Không được xóa đăng ký của học viên đã có điểm!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
DELETE FROM DANGKY WHERE MaHV = 'HV06' AND MaLop = 'L02';  -- thỏa (chưa có điểm)
DELETE FROM DANGKY WHERE MaHV = 'HV01' AND MaLop = 'L01';  -- lỗi

-- b1. Trên DANGKY (thêm, sửa MaLop)
GO
CREATE TRIGGER TRG_DANGKY_SISO ON DANGKY
FOR INSERT, UPDATE
AS
BEGIN
    IF EXISTS (
        SELECT 1 FROM LOPHOC l
        WHERE l.MaLop IN (SELECT MaLop FROM inserted)
          AND (SELECT COUNT(*) FROM DANGKY dk WHERE dk.MaLop = l.MaLop) > l.SiSoToiDa)
    BEGIN
        RAISERROR (N'Lớp đã đủ sĩ số tối đa!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
-- b2. Trên LOPHOC (sửa SiSoToiDa)
CREATE TRIGGER TRG_LOPHOC_SISO ON LOPHOC
FOR UPDATE
AS
BEGIN
    IF UPDATE(SiSoToiDa) AND EXISTS (
        SELECT 1 FROM inserted l
        WHERE (SELECT COUNT(*) FROM DANGKY dk WHERE dk.MaLop = l.MaLop) > l.SiSoToiDa)
    BEGIN
        RAISERROR (N'Sĩ số tối đa nhỏ hơn số học viên đã đăng ký!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
INSERT INTO DANGKY VALUES ('HV05', 'L02', '2026-12-01', NULL);  -- thỏa
INSERT INTO DANGKY VALUES ('HV04', 'L01', '2026-12-01', NULL);  -- lỗi: L01 đã đủ 3
UPDATE DANGKY SET MaLop = 'L01' WHERE MaHV = 'HV04' AND MaLop = 'L02'; -- lỗi
UPDATE LOPHOC SET SiSoToiDa = 2 WHERE MaLop = 'L01';                  -- lỗi
UPDATE LOPHOC SET SiSoToiDa = 25 WHERE MaLop = 'L02';                 -- thỏa`}
  ]},

/* ===================================================== KT2 — ĐỀ 24 */
{ id:'24', kt:2, db:'QL_DIENMAY', topic:'Cửa hàng điện máy', time:60,
  tags:['> ALL','SUM ≥ ALL theo khách','CHECK IN danh sách','UNIQUE 2 cột','Trigger tồn kho cho cả 3 thao tác'],
  schema:[
    {t:'SANPHAM', a:'MaSP,TenSP,HangSX,DonGia,SoLuongTon', pk:'MaSP', fk:'', d:'Sản phẩm có tên, hãng sản xuất, đơn giá niêm yết và số lượng tồn kho.'},
    {t:'KHACHHANG', a:'MaKH,HoTen,SDT,LoaiKH', pk:'MaKH', fk:'', d:'Khách hàng có loại: Thường, Thân thiết hoặc VIP.'},
    {t:'HOADON', a:'MaHD,MaKH,NgayLap', pk:'MaHD', fk:'MaKH', d:'Mỗi hóa đơn lập cho một khách hàng vào một ngày.'},
    {t:'CTHOADON', a:'MaHD,MaSP,SoLuong,GiaBan', pk:'MaHD,MaSP', fk:'MaHD,MaSP', d:'Chi tiết hóa đơn: sản phẩm, số lượng và giá bán thực tế.'}
  ],
  qs:[
  {n:'1', pts:'2.0', clo:'CLO1.1', task:'<b>a.</b> Viết lệnh tạo cơ sở dữ liệu QL_DIENMAY và tạo bảng (khóa chính, khóa ngoại).<br><b>b.</b> Nhập liệu mỗi bảng ít nhất 3 dòng.',
   sol:`CREATE DATABASE QL_DIENMAY;
GO
USE QL_DIENMAY;
GO
CREATE TABLE SANPHAM (
    MaSP       VARCHAR(10)   NOT NULL,
    TenSP      NVARCHAR(100) NOT NULL,
    HangSX     NVARCHAR(30),
    DonGia     MONEY,
    SoLuongTon INT,
    CONSTRAINT PK_SANPHAM PRIMARY KEY (MaSP)
);
CREATE TABLE KHACHHANG (
    MaKH   VARCHAR(10)  NOT NULL,
    HoTen  NVARCHAR(50) NOT NULL,
    SDT    VARCHAR(10),
    LoaiKH NVARCHAR(20),
    CONSTRAINT PK_KHACHHANG PRIMARY KEY (MaKH)
);
CREATE TABLE HOADON (
    MaHD    VARCHAR(10) NOT NULL,
    MaKH    VARCHAR(10),
    NgayLap DATE,
    CONSTRAINT PK_HOADON PRIMARY KEY (MaHD),
    CONSTRAINT FK_HOADON_KHACHHANG FOREIGN KEY (MaKH) REFERENCES KHACHHANG(MaKH)
);
CREATE TABLE CTHOADON (
    MaHD    VARCHAR(10) NOT NULL,
    MaSP    VARCHAR(10) NOT NULL,
    SoLuong INT,
    GiaBan  MONEY,
    CONSTRAINT PK_CTHOADON PRIMARY KEY (MaHD, MaSP),
    CONSTRAINT FK_CTHOADON_HOADON  FOREIGN KEY (MaHD) REFERENCES HOADON(MaHD),
    CONSTRAINT FK_CTHOADON_SANPHAM FOREIGN KEY (MaSP) REFERENCES SANPHAM(MaSP)
);
GO
INSERT INTO SANPHAM VALUES
('SP01', N'Điện thoại Galaxy A55',      N'Samsung', 9500000,  20),
('SP02', N'Điện thoại Redmi Note 13',   N'Xiaomi',  5200000,  15),
('SP03', N'Tủ lạnh Inverter 300 lít',   N'Samsung', 12000000, 5),
('SP04', N'Máy lọc không khí 4',        N'Xiaomi',  3500000,  8),
('SP05', N'Tai nghe chống ồn',          N'Sony',    7500000,  10),
('SP06', N'Smart TV 55 inch',           N'Sony',    18000000, 3);

INSERT INTO KHACHHANG VALUES
('KH01', N'Trương Ngọc Ánh', '0909000111', N'VIP'),
('KH02', N'Hồ Quang Vinh',   '0909000222', N'Thường'),
('KH03', N'Mai Thùy Dung',   '0909000333', N'Thân thiết');

INSERT INTO HOADON VALUES
('HD01', 'KH01', '2026-11-20'),
('HD02', 'KH02', '2026-12-02'),
('HD03', 'KH01', '2026-12-05'),
('HD04', 'KH03', '2026-12-06');

INSERT INTO CTHOADON VALUES
('HD01', 'SP05', 1, 7500000),
('HD01', 'SP02', 1, 5000000),
('HD02', 'SP02', 2, 5200000),
('HD02', 'SP04', 1, 3500000),
('HD03', 'SP01', 2, 9300000),
('HD03', 'SP03', 1, 12000000),
('HD04', 'SP01', 1, 9500000);`},
  {n:'2', pts:'2.0', clo:'CLO1.2', task:'<ol type="a"><li>Cho biết các hóa đơn (mã HĐ, ngày lập, họ tên khách, tên sản phẩm, số lượng) mua sản phẩm hãng “Samsung” trong tháng 12/2026 của khách hàng loại “VIP”.</li><li>Thống kê doanh thu theo hãng sản xuất: tổng số lượng bán, tổng doanh thu; chỉ hãng có doanh thu trên 10.000.000, sắp xếp giảm dần theo doanh thu.</li><li>(Trung bình) Cho biết sản phẩm có đơn giá lớn hơn đơn giá của mọi sản phẩm hãng “Xiaomi”.</li><li>(Khó) Cho biết khách hàng (mã, họ tên) có tổng tiền mua hàng cao nhất.</li></ol>',
   sol:`-- a.
SELECT hd.MaHD, hd.NgayLap, kh.HoTen, sp.TenSP, ct.SoLuong
FROM HOADON hd
JOIN KHACHHANG kh ON hd.MaKH = kh.MaKH
JOIN CTHOADON  ct ON hd.MaHD = ct.MaHD
JOIN SANPHAM   sp ON ct.MaSP = sp.MaSP
WHERE sp.HangSX = N'Samsung'
  AND MONTH(hd.NgayLap) = 12 AND YEAR(hd.NgayLap) = 2026
  AND kh.LoaiKH = N'VIP';

-- b.
SELECT sp.HangSX, SUM(ct.SoLuong) AS TongSL, SUM(ct.SoLuong * ct.GiaBan) AS DoanhThu
FROM SANPHAM sp
JOIN CTHOADON ct ON sp.MaSP = ct.MaSP
GROUP BY sp.HangSX
HAVING SUM(ct.SoLuong * ct.GiaBan) > 10000000
ORDER BY DoanhThu DESC;

-- c.
SELECT MaSP, TenSP, HangSX, DonGia
FROM SANPHAM
WHERE DonGia > ALL (SELECT DonGia FROM SANPHAM WHERE HangSX = N'Xiaomi');

-- d.
SELECT kh.MaKH, kh.HoTen, SUM(ct.SoLuong * ct.GiaBan) AS TongMua
FROM KHACHHANG kh
JOIN HOADON   hd ON kh.MaKH = hd.MaKH
JOIN CTHOADON ct ON hd.MaHD = ct.MaHD
GROUP BY kh.MaKH, kh.HoTen
HAVING SUM(ct.SoLuong * ct.GiaBan) >= ALL (
    SELECT SUM(c.SoLuong * c.GiaBan)
    FROM HOADON h JOIN CTHOADON c ON h.MaHD = c.MaHD
    GROUP BY h.MaKH);`},
  {n:'3', pts:'1.5', clo:'CLO1.3', task:'<ol type="a"><li>CHECK: loại khách hàng chỉ nhận một trong các giá trị “Thường”, “Thân thiết”, “VIP”.</li><li>UNIQUE: không có hai sản phẩm trùng cả tên lẫn hãng sản xuất.</li><li>DEFAULT: loại khách hàng mặc định là “Thường”.</li></ol>Với mỗi ràng buộc viết lệnh kiểm tra trường hợp thỏa và không thỏa.',
   sol:`-- a. CHECK với danh sách giá trị
ALTER TABLE KHACHHANG ADD CONSTRAINT CK_KHACHHANG_LoaiKH
CHECK (LoaiKH IN (N'Thường', N'Thân thiết', N'VIP'));
INSERT INTO KHACHHANG VALUES ('KH04', N'Lý Thành Đạt', '0909000444', N'Thân thiết'); -- thỏa
INSERT INTO KHACHHANG VALUES ('KH05', N'Kha Bảo Trâm', '0909000555', N'Kim cương');  -- lỗi
UPDATE KHACHHANG SET LoaiKH = N'Bạch kim' WHERE MaKH = 'KH02';                       -- lỗi

-- b. UNIQUE trên 2 cột
ALTER TABLE SANPHAM ADD CONSTRAINT UQ_SANPHAM_Ten_Hang UNIQUE (TenSP, HangSX);
INSERT INTO SANPHAM VALUES ('SP07', N'Smart TV 55 inch', N'Samsung', 16500000, 4); -- thỏa: khác hãng
INSERT INTO SANPHAM VALUES ('SP08', N'Smart TV 55 inch', N'Sony',    17000000, 2); -- lỗi: trùng tên + hãng

-- c. DEFAULT
ALTER TABLE KHACHHANG ADD CONSTRAINT DF_KHACHHANG_LoaiKH DEFAULT N'Thường' FOR LoaiKH;
INSERT INTO KHACHHANG (MaKH, HoTen, SDT) VALUES ('KH06', N'Dương Kim Ngân', '0909000666');
SELECT * FROM KHACHHANG WHERE MaKH = 'KH06';   -- LoaiKH = 'Thường'`},
  {n:'4', pts:'2.0', clo:'CLO2', task:'<ol type="a"><li>Tạo VIEW thống kê theo loại khách hàng: loại KH, số khách, số hóa đơn, tổng doanh thu; chỉ loại có doanh thu trên 10.000.000.</li><li>Tạo VIEW cho biết hóa đơn (mã HĐ, ngày lập, họ tên khách, tổng tiền) có tổng tiền lớn hơn tổng tiền trung bình của các hóa đơn.</li></ol>',
   note:'Câu b phải lồng <b>hai tầng</b>: tầng trong tính tổng tiền từng hóa đơn (bảng dẫn xuất), tầng giữa lấy trung bình của các tổng đó.',
   sol:`GO
CREATE VIEW V_DOANHTHU_LOAIKH AS
SELECT kh.LoaiKH,
       COUNT(DISTINCT kh.MaKH)        AS SoKhach,
       COUNT(DISTINCT hd.MaHD)        AS SoHoaDon,
       SUM(ct.SoLuong * ct.GiaBan)    AS DoanhThu
FROM KHACHHANG kh
JOIN HOADON   hd ON kh.MaKH = hd.MaKH
JOIN CTHOADON ct ON hd.MaHD = ct.MaHD
GROUP BY kh.LoaiKH
HAVING SUM(ct.SoLuong * ct.GiaBan) > 10000000;
GO
CREATE VIEW V_HOADON_TREN_TB AS
SELECT hd.MaHD, hd.NgayLap, kh.HoTen, SUM(ct.SoLuong * ct.GiaBan) AS TongTien
FROM HOADON hd
JOIN KHACHHANG kh ON hd.MaKH = kh.MaKH
JOIN CTHOADON  ct ON hd.MaHD = ct.MaHD
GROUP BY hd.MaHD, hd.NgayLap, kh.HoTen
HAVING SUM(ct.SoLuong * ct.GiaBan) > (
    SELECT AVG(t.Tong)
    FROM (SELECT SUM(SoLuong * GiaBan) AS Tong FROM CTHOADON GROUP BY MaHD) AS t);
GO
SELECT * FROM V_DOANHTHU_LOAIKH;
SELECT * FROM V_HOADON_TREN_TB;`},
  {n:'5', pts:'2.5', clo:'CLO3', task:'<ol type="a"><li>Khi thêm chi tiết hóa đơn, giá bán không được thấp hơn 90% đơn giá niêm yết của sản phẩm.</li><li>Số lượng bán không được vượt quá số lượng tồn. Khi thêm, xóa, sửa chi tiết hóa đơn phải kiểm tra và cập nhật lại số lượng tồn tương ứng. Hãy phân tích và cài đặt trigger.</li></ol>',
   note:'<b>b.</b> Bảng tầm ảnh hưởng:<table class="tah"><tr><th>Bảng</th><th>Thêm</th><th>Xóa</th><th>Sửa</th></tr><tr><td>CTHOADON</td><td>+</td><td>+ (trả lại tồn)</td><td>+ (SoLuong, MaSP)</td></tr><tr><td>SANPHAM</td><td>−</td><td>−</td><td>+ (SoLuongTon)</td></tr></table>Mẹo gộp 3 thao tác vào <b>một</b> trigger: cộng trả số lượng trong <code>deleted</code> (Xóa, Sửa), trừ số lượng trong <code>inserted</code> (Thêm, Sửa), sau đó kiểm tra tồn &lt; 0. <code>ROLLBACK</code> sẽ hoàn tác cả các lệnh UPDATE vừa chạy. Gom nhóm theo MaSP để đúng khi một lệnh tác động nhiều dòng.',
   sol:`-- a.
GO
CREATE TRIGGER TRG_CTHD_GIABAN ON CTHOADON
FOR INSERT
AS
BEGIN
    IF EXISTS (SELECT 1 FROM inserted i JOIN SANPHAM sp ON i.MaSP = sp.MaSP
               WHERE i.GiaBan < sp.DonGia * 0.9)
    BEGIN
        RAISERROR (N'Giá bán thấp hơn 90%% đơn giá niêm yết!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
INSERT INTO CTHOADON VALUES ('HD04', 'SP04', 1, 3300000);  -- thỏa (>= 3.150.000)
INSERT INTO CTHOADON VALUES ('HD04', 'SP05', 1, 6000000);  -- lỗi (< 6.750.000)

-- b.
GO
CREATE TRIGGER TRG_CTHD_TONKHO ON CTHOADON
FOR INSERT, UPDATE, DELETE
AS
BEGIN
    -- Trả lại số lượng cũ (xóa, sửa)
    UPDATE sp SET sp.SoLuongTon = sp.SoLuongTon + d.SL
    FROM SANPHAM sp
    JOIN (SELECT MaSP, SUM(SoLuong) AS SL FROM deleted GROUP BY MaSP) d ON sp.MaSP = d.MaSP;

    -- Trừ số lượng mới (thêm, sửa)
    UPDATE sp SET sp.SoLuongTon = sp.SoLuongTon - i.SL
    FROM SANPHAM sp
    JOIN (SELECT MaSP, SUM(SoLuong) AS SL FROM inserted GROUP BY MaSP) i ON sp.MaSP = i.MaSP;

    IF EXISTS (SELECT 1 FROM SANPHAM
               WHERE SoLuongTon < 0 AND MaSP IN (SELECT MaSP FROM inserted))
    BEGIN
        RAISERROR (N'Số lượng bán vượt quá số lượng tồn kho!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END
GO
INSERT INTO CTHOADON VALUES ('HD04', 'SP06', 5, 18000000); -- lỗi: tồn chỉ 3
INSERT INTO CTHOADON VALUES ('HD04', 'SP06', 1, 18000000); -- thỏa: tồn 3 -> 2
UPDATE CTHOADON SET SoLuong = 3 WHERE MaHD = 'HD04' AND MaSP = 'SP06'; -- thỏa: tồn 2 + 1 - 3 = 0
UPDATE CTHOADON SET SoLuong = 4 WHERE MaHD = 'HD04' AND MaSP = 'SP06'; -- lỗi: tồn -1
DELETE FROM CTHOADON WHERE MaHD = 'HD04' AND MaSP = 'SP06';            -- thỏa: tồn 0 -> 3
SELECT MaSP, SoLuongTon FROM SANPHAM WHERE MaSP = 'SP06';`}
  ]}
];

window.QUIZ = [
 {q:'Cột lưu họ tên có dấu tiếng Việt nên dùng kiểu dữ liệu nào?', o:['VARCHAR(50)','CHAR(50)','NVARCHAR(50)','INT'], a:2, e:'NVARCHAR lưu Unicode; khi nhập phải có tiền tố N, ví dụ N\'Nguyễn\'.'},
 {q:'Bảng BANTHANG tham chiếu CAUTHU. Thứ tự tạo bảng đúng là gì?', o:['BANTHANG trước, CAUTHU sau','CAUTHU trước, BANTHANG sau','Thứ tự nào cũng được','Phải tạo cùng một lệnh'], a:1, e:'Bảng được tham chiếu (cha) phải tồn tại trước khi khai báo FOREIGN KEY ở bảng con.'},
 {q:'Điều kiện lọc trên kết quả của hàm COUNT, SUM… được đặt ở mệnh đề nào?', o:['WHERE','ORDER BY','HAVING','FROM'], a:2, e:'WHERE lọc từng dòng trước khi gom nhóm; HAVING lọc từng nhóm sau GROUP BY.'},
 {q:'COUNT(*) và COUNT(Diem) khác nhau thế nào?', o:['Giống hệt nhau','COUNT(Diem) bỏ qua các dòng Diem là NULL','COUNT(*) bỏ qua NULL','COUNT(Diem) chỉ đếm giá trị khác nhau'], a:1, e:'COUNT(cột) không đếm NULL; COUNT(DISTINCT cột) mới đếm giá trị khác nhau.'},
 {q:'Cách nào tìm được dịch vụ chưa từng được sử dụng?', o:['NOT IN (SELECT MaDV FROM PHIEU…)','NOT EXISTS (… WHERE p.MaDV = d.MaDV)','LEFT JOIN PHIEU … WHERE p.MaPH IS NULL','Cả ba cách trên'], a:3, e:'Ba cách đều đúng. Lưu ý NOT IN trả về rỗng nếu truy vấn con có giá trị NULL.'},
 {q:'Trong trigger FOR UPDATE, giá trị TRƯỚC khi sửa nằm ở đâu?', o:['Bảng inserted','Bảng deleted','Bảng gốc','Không truy cập được'], a:1, e:'UPDATE = xóa dòng cũ (vào deleted) + thêm dòng mới (vào inserted).'},
 {q:'Mệnh đề nào KHÔNG được dùng trong CREATE VIEW (khi không có TOP)?', o:['GROUP BY','HAVING','ORDER BY','JOIN'], a:2, e:'Sắp xếp khi truy vấn view: SELECT * FROM V … ORDER BY …'},
 {q:'Ràng buộc “điểm từ 0 đến 10” thuộc loại nào và cài đặt bằng gì?', o:['Liên bộ — UNIQUE','Miền giá trị — CHECK','Tham chiếu — FOREIGN KEY','Liên quan hệ — Trigger'], a:1, e:'CHECK (Diem BETWEEN 0 AND 10).'},
 {q:'Trong bảng tầm ảnh hưởng, ô “+ (SoTien)” ở cột Sửa nghĩa là gì?', o:['Phải thêm cột SoTien','Sửa cột SoTien có thể vi phạm ràng buộc','Sửa SoTien luôn hợp lệ','Cấm sửa SoTien'], a:1, e:'“+” là thao tác có thể vi phạm → cần kiểm tra; “−” là không vi phạm.'},
 {q:'GiaDV > ALL (SELECT GiaDV FROM DICHVU WHERE …) tương đương với?', o:['Lớn hơn giá nhỏ nhất của tập','Lớn hơn giá lớn nhất của tập','Lớn hơn ít nhất một giá','Bằng một giá trong tập'], a:1, e:'> ALL ⇔ > MAX; > ANY ⇔ > MIN.'},
 {q:'Muốn xóa trận TD02 có bàn thắng đang tham chiếu (không có CASCADE), làm thế nào?', o:['DELETE TRANDAU trước','DELETE BANTHANG của TD02 trước rồi DELETE TRANDAU','DROP TABLE BANTHANG','UPDATE MaTD = NULL ở TRANDAU'], a:1, e:'Xóa con trước, cha sau; hoặc khai báo FK với ON DELETE CASCADE.'},
 {q:'ALTER TABLE CAUTHU ADD QuocTich … rồi UPDATE CAUTHU SET QuocTich = … trong cùng batch thì sao?', o:['Chạy bình thường','Lỗi Invalid column name — cần GO giữa hai lệnh','Lỗi khóa chính','UPDATE bị bỏ qua'], a:1, e:'SQL Server biên dịch cả batch trước khi chạy, lúc đó cột mới chưa tồn tại.'},
 {q:'Phép toán nào lấy các dòng có ở truy vấn thứ nhất nhưng không có ở truy vấn thứ hai?', o:['UNION','INTERSECT','EXCEPT','UNION ALL'], a:2, e:'EXCEPT là phép trừ tập hợp.'},
 {q:'HoTen LIKE N\'_a%\' tìm những họ tên nào?', o:['Bắt đầu bằng a','Có ký tự thứ hai là a','Kết thúc bằng a','Chứa chữ a ở bất kỳ đâu'], a:1, e:'_ thay cho đúng 1 ký tự, % thay cho 0 hoặc nhiều ký tự.'},
 {q:'Trong trigger, vì sao nên dùng IF EXISTS (SELECT … FROM inserted …) thay vì gán vào biến?', o:['Chạy nhanh hơn','Một lệnh có thể tác động nhiều dòng; biến chỉ giữ một dòng','Biến không dùng được trong trigger','Bắt buộc theo cú pháp'], a:1, e:'INSERT … SELECT hay UPDATE nhiều dòng đều chỉ kích hoạt trigger một lần.'}
];
