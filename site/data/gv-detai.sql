-- Chạy trong database thực hành mới, trống. Mỗi câu bắt đầu từ dữ liệu này.
-- Dữ liệu giả lập; chỉ tên bảng, cột và các quan hệ được vẽ lấy từ ảnh.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
CREATE TABLE dbo.DonVi (
 MaDV varchar(8) PRIMARY KEY, TenDV nvarchar(80) NOT NULL, DiaDiem nvarchar(80),
 MaTDV varchar(8), NgayNC date, TongSoGV int NOT NULL DEFAULT 0
);
CREATE TABLE dbo.Giaovien (
 MaGV varchar(8) PRIMARY KEY, Hoten nvarchar(80) NOT NULL, Ngaysinh date,
 Gioitinh nvarchar(5), Luong decimal(14,2), MaDV varchar(8) REFERENCES dbo.DonVi(MaDV),
 MaNGT varchar(8)
);
CREATE TABLE dbo.DeTai (
 MaDT varchar(8) PRIMARY KEY, TenDT nvarchar(100) NOT NULL, NgayBD date, NgayKT date,
 NgayNT date, MaDV varchar(8) REFERENCES dbo.DonVi(MaDV), LoaiDT nvarchar(40)
);
CREATE TABLE dbo.ThamGia (
 MaGV varchar(8) REFERENCES dbo.Giaovien(MaGV), MaDT varchar(8) REFERENCES dbo.DeTai(MaDT),
 Diem decimal(4,1), VaiTro nvarchar(40), PRIMARY KEY (MaGV, MaDT)
);
CREATE TABLE dbo.ThanNhan (
 MaGV varchar(8) REFERENCES dbo.Giaovien(MaGV), HotenTN nvarchar(80),
 Ngaysinh date, Gioitinh nvarchar(5), Quanhe nvarchar(30), PRIMARY KEY (MaGV, HotenTN)
);
INSERT dbo.DonVi VALUES
('DV1',N'Tin học',N'Hà Nội','GV1','20200101',3),
('DV2',N'Toán',N'Huế','GV4','20210101',2),
('DV3',N'Vật lý',N'Hà Nội','GV6','20220101',1),
('DV4',N'Hóa học',N'Huế',NULL,NULL,0);
INSERT dbo.Giaovien VALUES
('GV1',N'Nguyễn An','19800310',N'Nữ',20000000,'DV1',NULL),
('GV2',N'Lê Bình','19920411',N'Nam',14000000,'DV1','GV1'),
('GV3',N'Trần Chi','19950515',N'Nữ',14000000,'DV1','GV1'),
('GV4',N'Đỗ Dũng','19791212',N'Nam',20000000,'DV2',NULL),
('GV5',N'Hà Giang','19961003',N'Nữ',12000000,'DV2','GV4'),
('GV6',N'Vũ Hà','19841108',N'Nữ',18000000,'DV3',NULL),
('GV7',N'Phạm Hải','19990228',N'Nam',NULL,NULL,NULL);
INSERT dbo.DeTai VALUES
('DT1',N'Kho dữ liệu','20230101','20241231','20241220','DV1',N'Cơ sở'),
('DT2',N'Tối ưu truy vấn','20240101','20261231',NULL,'DV1',N'Cấp bộ'),
('DT3',N'Mô hình số','20230601','20250531','20250615','DV2',N'Cơ sở'),
('DT4',N'Cảm biến','20250101','20271231',NULL,'DV3',N'Cấp bộ'),
('DT5',N'Dữ liệu mở','20250115','20261130',NULL,'DV1',N'Cơ sở'),
('DT6',N'Hình học','20240201','20251231',NULL,'DV2',N'Cơ sở');
INSERT dbo.ThamGia VALUES
('GV1','DT1',9,N'Chủ nhiệm'),('GV2','DT1',8,N'Thành viên'),
('GV3','DT1',7,N'Thành viên'),('GV1','DT2',NULL,N'Chủ nhiệm'),
('GV4','DT2',NULL,N'Thành viên'),('GV4','DT3',9,N'Chủ nhiệm'),
('GV1','DT3',9,N'Thành viên'),('GV6','DT4',NULL,N'Chủ nhiệm'),
('GV1','DT5',NULL,N'Thành viên');
INSERT dbo.ThanNhan VALUES
('GV1',N'Minh','20120101',N'Nam',N'Con'),('GV1',N'Mai','20150201',N'Nữ',N'Con'),
('GV2',N'Sơn','19600412',N'Nam',N'Cha'),('GV4',N'Lan','20130303',N'Nữ',N'Con'),
('GV5',N'Yến','19700508',N'Nữ',N'Mẹ');
COMMIT;
