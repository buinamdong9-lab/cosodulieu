# 30 đề thực hành SQL Server · Giáo viên tham gia đề tài

Mỗi đề có năm câu. Từng câu độc lập; bắt đầu lại từ dữ liệu mẫu trong gv-detai.sql. Quy tắc nghiệp vụ ở câu trigger chỉ áp dụng cho câu đó.

## Lược đồ

* DonVi(**MaDV**, TenDV, DiaDiem, MaTDV, NgayNC, TongSoGV)
* Giaovien(**MaGV**, Hoten, Ngaysinh, Gioitinh, Luong, MaDV, MaNGT)
* DeTai(**MaDT**, TenDT, NgayBD, NgayKT, NgayNT, MaDV, LoaiDT)
* ThamGia(**MaGV**, **MaDT**, Diem, VaiTro)
* ThanNhan(**MaGV**, **HotenTN**, Ngaysinh, Gioitinh, Quanhe)

Khóa chính in đậm. MaTDV là mã trưởng đơn vị; MaNGT là mã giáo viên giới thiệu. NgayKT là hạn kết thúc dự kiến; NgayNT là ngày nghiệm thu. NULL tại Diem biểu thị chưa chấm.

## Đề 01

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê mã, họ tên và lương giáo viên của DV1 theo lương giảm dần, trùng lương thì theo mã tăng dần.

**Câu 2 · Truy vấn SQL nâng cao**

Liệt kê mã giáo viên, tên giáo viên và tên đề tài mà giáo viên tham gia ngoài đơn vị mình. Chỉ xét khi cả hai mã đơn vị đã biết.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.TraDSGV (@MaDV varchar(8)). Liệt kê mã, tên và lương các giáo viên của đơn vị đầu vào.

**Câu 4 · Hàm**

Viết hàm dbo.SoThanNhan(@GV varchar(8)) trả int. Trả số thân nhân của giáo viên, không có trả 0.

**Câu 5 · Trigger**

Viết trigger trên ThamGia cho INSERT, UPDATE. Không cho ghi điểm ngoài khoảng 0–10; NULL biểu thị chưa chấm. Xử lý lệnh tác động nhiều dòng.

## Đề 02

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê mã và tên đề tài bắt đầu trong năm 2024.

**Câu 2 · Truy vấn SQL nâng cao**

Xóa các phân công chưa có điểm của đề tài do DV1 quản lý; giữ lại các phân công đã chấm.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.NhapDiem (@GV varchar(8), @DT varchar(8), @Diem decimal(4,1)). Nhập điểm cho một phân công đã tồn tại. Báo lỗi nếu điểm NULL, ngoài 0–10 hoặc không tìm thấy phân công.

**Câu 4 · Hàm**

Viết hàm dbo.DeTaiDonVi(@DV varchar(8)) trả TABLE. Trả bảng mã và tên các đề tài do đơn vị quản lý.

**Câu 5 · Trigger**

Viết trigger trên DeTai cho INSERT, UPDATE. Khi cả hai ngày có giá trị, ngày kết thúc không được trước ngày bắt đầu. Xử lý lệnh tác động nhiều dòng.

## Đề 03

**Câu 1 · Truy vấn SQL cơ bản**

Đổi địa điểm của DV4 thành Đà Nẵng.

**Câu 2 · Truy vấn SQL nâng cao**

Cập nhật TongSoGV cho mọi đơn vị theo số giáo viên thực tế, kể cả đơn vị chưa có người.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.DemGV (@DV varchar(8), @So int OUTPUT). Đếm giáo viên của đơn vị qua tham số OUTPUT, đơn vị không có người trả 0.

**Câu 4 · Hàm**

Viết hàm dbo.DiemTBDeTai(@DT varchar(8)) trả decimal(6,2). Trả điểm trung bình đã chấm của đề tài, chưa có điểm trả NULL.

**Câu 5 · Trigger**

Viết trigger trên Giaovien cho INSERT, UPDATE, DELETE. Tính lại DonVi.TongSoGV cho mọi đơn vị bị ảnh hưởng khi thêm, xóa hoặc chuyển giáo viên giữa các đơn vị. Bài xét một phiên thao tác. Xử lý lệnh tác động nhiều dòng.

## Đề 04

**Câu 1 · Truy vấn SQL cơ bản**

Xóa phân công của GV4 trong DT2 nếu chưa có điểm.

**Câu 2 · Truy vấn SQL nâng cao**

Tìm mọi giáo viên tham gia tất cả đề tài DV1 quản lý. Nếu DV1 không quản lý đề tài nào thì trả rỗng.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.ThemTN (@GV varchar(8), @Ten nvarchar(80), @QH nvarchar(30)). Thêm thân nhân cho giáo viên với tên và quan hệ đầu vào, các thuộc tính còn lại để NULL. Khóa chính và khóa ngoại kiểm tra mã, tên trùng.

**Câu 4 · Hàm**

Viết hàm dbo.ThanhVien(@DT varchar(8)) trả TABLE. Trả mã, tên và vai trò của mọi giáo viên tham gia đề tài.

**Câu 5 · Trigger**

Viết trigger trên ThamGia cho DELETE. Cấm xóa bất kỳ phân công nào đã có điểm, kể cả điểm 0. Xử lý lệnh tác động nhiều dòng.

## Đề 05

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê các loại đề tài khác NULL, mỗi loại một lần.

**Câu 2 · Truy vấn SQL nâng cao**

Theo từng đề tài, liệt kê mọi giáo viên đồng hạng điểm cao nhất đã chấm cùng tên đề tài.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.PhanCongMoi (@GV varchar(8), @DT varchar(8), @Vai nvarchar(40)=N'Thành viên'). Thêm một phân công chưa chấm; vai trò mặc định là Thành viên. Cặp đã tồn tại phải bị từ chối.

**Câu 4 · Hàm**

Viết hàm dbo.SoChuNhiem(@GV varchar(8)) trả int. Trả số đề tài giáo viên giữ vai trò Chủ nhiệm.

**Câu 5 · Trigger**

Viết trigger trên Giaovien cho INSERT, UPDATE. Cấm một giáo viên tự giới thiệu chính mình. Cho phép chưa có người giới thiệu. Xử lý lệnh tác động nhiều dòng.

## Đề 06

**Câu 1 · Truy vấn SQL cơ bản**

Tìm mã và tên đề tài đã nghiệm thu sau ngày kết thúc dự kiến.

**Câu 2 · Truy vấn SQL nâng cao**

Xóa thân nhân của giáo viên thuộc đơn vị ở Huế, chỉ xóa người có quan hệ Con.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.DSNghiemThu (@Tu date, @Den date). Liệt kê đề tài nghiệm thu trong khoảng đóng, báo lỗi nếu thiếu mốc hoặc khoảng đảo ngược.

**Câu 4 · Hàm**

Viết hàm dbo.SoNgayTre(@DT varchar(8)) trả int. Trả số ngày nghiệm thu trễ, đúng hoặc sớm trả 0. Chưa biết ngày kết thúc, ngày nghiệm thu hoặc không có đề tài trả NULL.

**Câu 5 · Trigger**

Viết trigger trên DeTai cho INSERT, UPDATE. Không cho ghi ngày nghiệm thu sớm hơn ngày bắt đầu. Nếu có ngày nghiệm thu thì phải có ngày bắt đầu. Xử lý lệnh tác động nhiều dòng.

## Đề 07

**Câu 1 · Truy vấn SQL cơ bản**

Tăng lương 5% cho giáo viên DV2 có lương dưới 15 triệu.

**Câu 2 · Truy vấn SQL nâng cao**

Tăng lương 10% đúng một lần cho từng giáo viên làm Chủ nhiệm ít nhất một đề tài đã nghiệm thu.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.TangLuong (@DV varchar(8), @TyLe decimal(5,2)). Tăng lương đã biết của một đơn vị theo phần trăm trong (0,100]. Kiểm tra tham số và trả số giáo viên được cập nhật.

**Câu 4 · Hàm**

Viết hàm dbo.GVChuaThamGia(@DV varchar(8)) trả TABLE. Trả giáo viên của một đơn vị chưa từng tham gia đề tài.

**Câu 5 · Trigger**

Viết trigger trên Giaovien cho UPDATE. Với mã giáo viên cố định, cấm giảm lương đã biết hoặc xóa mức lương đó về NULL. Xử lý lệnh tác động nhiều dòng.

## Đề 08

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê họ tên thân nhân là con của GV1 theo ngày sinh tăng dần.

**Câu 2 · Truy vấn SQL nâng cao**

Liệt kê tên từng đơn vị, số giáo viên thực tế và số đề tài đơn vị quản lý, kể cả các số 0. Tránh nhân đôi số đếm.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.XoaTGTrong (@DT varchar(8)). Xóa các phân công chưa chấm của một đề tài và trả số dòng đã xóa.

**Câu 4 · Hàm**

Viết hàm dbo.SoCon(@GV varchar(8)) trả int. Trả số thân nhân ghi quan hệ Con của giáo viên.

**Câu 5 · Trigger**

Viết trigger trên ThamGia cho INSERT. Theo quy tắc riêng của đề, từ chối thêm phân công mới vào đề tài đã nghiệm thu. Xử lý lệnh tác động nhiều dòng.

## Đề 09

**Câu 1 · Truy vấn SQL cơ bản**

Xóa thân nhân tên Sơn của GV2, giữ các thân nhân trùng tên thuộc giáo viên khác.

**Câu 2 · Truy vấn SQL nâng cao**

Xóa các đề tài chưa nghiệm thu chưa từng có giáo viên tham gia.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.DiemTheoGV (@GV varchar(8)). Tra cứu mã, tên đề tài và điểm từng phân công của một giáo viên, sắp theo mã đề tài.

**Câu 4 · Hàm**

Viết hàm dbo.DiemMax(@GV varchar(8)) trả decimal(4,1). Trả điểm cao nhất giáo viên đã đạt; chưa có điểm trả NULL.

**Câu 5 · Trigger**

Viết trigger trên ThanNhan cho INSERT, UPDATE. Bắt buộc nhập quan hệ thân nhân; từ chối NULL, chuỗi rỗng hoặc toàn dấu cách. Xử lý lệnh tác động nhiều dòng.

## Đề 10

**Câu 1 · Truy vấn SQL cơ bản**

Đếm số giáo viên đã biết lương và tổng số giáo viên trong cùng một dòng.

**Câu 2 · Truy vấn SQL nâng cao**

Tìm mọi đơn vị có số đề tài cao nhất, giữ các đơn vị đồng hạng và xét cả đơn vị rỗng.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.CapNhatNoi (@DV varchar(8), @Noi nvarchar(80)). Đổi địa điểm của đơn vị. Báo lỗi khi tên địa điểm trống hoặc mã đơn vị không tồn tại.

**Câu 4 · Hàm**

Viết hàm dbo.TinhQuyLuong(@DV varchar(8)) trả decimal(38,2). Tính tổng các mức lương đã biết trong một đơn vị; tập rỗng trả 0.

**Câu 5 · Trigger**

Viết trigger trên DonVi cho INSERT, UPDATE. Nếu nhập mã trưởng đơn vị, người đó phải tồn tại và thuộc chính đơn vị đang ghi. Chỉ kiểm tra lúc ghi DonVi. Xử lý lệnh tác động nhiều dòng.

## Đề 11

**Câu 1 · Truy vấn SQL cơ bản**

Đổi vai trò GV1 trong DT5 thành Chủ nhiệm.

**Câu 2 · Truy vấn SQL nâng cao**

Liệt kê các cặp giáo viên từng cùng tham gia ít nhất hai đề tài. Mỗi cặp xuất hiện một lần kèm số đề tài chung.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.DSLienDonVi (@DT varchar(8)). Liệt kê người ngoài đơn vị quản lý đang tham gia đề tài đầu vào; bỏ các đơn vị chưa xác định.

**Câu 4 · Hàm**

Viết hàm dbo.BanCungDT(@GV varchar(8)) trả TABLE. Trả mã các đồng nghiệp từng cùng tham gia đề tài với giáo viên đầu vào, mỗi đồng nghiệp một lần.

**Câu 5 · Trigger**

Viết trigger trên ThamGia cho INSERT, UPDATE. Trong một phiên thao tác, giới hạn mỗi đề tài tối đa một Chủ nhiệm. Kiểm tra theo trạng thái sau toàn bộ lệnh. Xử lý lệnh tác động nhiều dòng.

## Đề 12

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê giáo viên chưa có đơn vị hoặc chưa có lương, hiển thị mã và họ tên.

**Câu 2 · Truy vấn SQL nâng cao**

Sửa vai trò thành Chủ nhiệm cho phân công của trưởng đơn vị quản lý đề tài, chỉ sửa khi vai trò đang khác hoặc NULL.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.DoiVaiTro (@GV varchar(8), @DT varchar(8), @Vai nvarchar(40)). Chỉ nhận hai vai trò Chủ nhiệm hoặc Thành viên. Đổi vai trò phân công đã có, báo lỗi nếu không tìm thấy.

**Câu 4 · Hàm**

Viết hàm dbo.TenTruongDV(@DV varchar(8)) trả nvarchar(80). Trả họ tên trưởng đơn vị. Nếu chưa có hoặc mã không tra được trả NULL.

**Câu 5 · Trigger**

Viết trigger trên ThamGia cho INSERT, UPDATE. Vai trò bắt buộc phải là Chủ nhiệm hoặc Thành viên. Xử lý lệnh tác động nhiều dòng.

## Đề 13

**Câu 1 · Truy vấn SQL cơ bản**

Tìm mọi giáo viên hưởng lương cao nhất toàn trường.

**Câu 2 · Truy vấn SQL nâng cao**

Tìm từng giáo viên đã biết lương và có lương cao hơn trung bình của chính đơn vị họ, kèm tên đơn vị.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.BangLuong (@San decimal(14,2)=0). Liệt kê giáo viên có lương từ mức sàn, kèm tên đơn vị nếu có. Sắp lương giảm rồi mã tăng.

**Câu 4 · Hàm**

Viết hàm dbo.LuongTrenTB(@DV varchar(8)) trả TABLE. Trả mã và lương giáo viên có lương trên trung bình đơn vị đầu vào.

**Câu 5 · Trigger**

Viết trigger trên Giaovien cho INSERT, UPDATE. Cấm mức lương âm khi ghi giáo viên; lương chưa biết vẫn được phép. Xử lý lệnh tác động nhiều dòng.

## Đề 14

**Câu 1 · Truy vấn SQL cơ bản**

Nhập điểm 8,5 cho GV4 ở DT2 nếu điểm hiện đang trống.

**Câu 2 · Truy vấn SQL nâng cao**

Xóa phân công chưa có điểm của giáo viên ngoài đơn vị quản lý đề tài. Chỉ xét khi cả hai đơn vị đã biết.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.DoiTenDT (@DT varchar(8), @Ten nvarchar(100)). Đổi tên đề tài chưa nghiệm thu; từ chối tên rỗng, đề tài không tồn tại hoặc đã nghiệm thu.

**Câu 4 · Hàm**

Viết hàm dbo.SoDiemThieu(@DT varchar(8)) trả int. Trả số phân công chưa có điểm trên đề tài.

**Câu 5 · Trigger**

Viết trigger trên ThamGia cho UPDATE. Giả sử khóa phân công cố định. Một điểm đã ghi chỉ được giữ nguyên hoặc tăng; từ chối chuyển thành NULL. Xử lý lệnh tác động nhiều dòng.

## Đề 15

**Câu 1 · Truy vấn SQL cơ bản**

Đếm số đề tài theo loại, kể cả nhóm loại chưa xác định nếu có.

**Câu 2 · Truy vấn SQL nâng cao**

Tìm giáo viên có thân nhân nhưng chưa tham gia bất kỳ đề tài nào.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.DSCon (@DV varchar(8)). Liệt kê giáo viên của đơn vị cùng tên và ngày sinh từng người con, mỗi thân nhân một dòng.

**Câu 4 · Hàm**

Viết hàm dbo.DSDeTaiLoai(@Loai nvarchar(40), @Nam int) trả TABLE. Trả mã, tên đề tài thuộc loại đầu vào, bắt đầu đúng năm cho trước.

**Câu 5 · Trigger**

Viết trigger trên ThanNhan cho INSERT, UPDATE. Thân nhân có quan hệ Con và biết đủ hai ngày sinh thì phải sinh sau giáo viên. Xử lý lệnh tác động nhiều dòng.

## Đề 16

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê mã và họ tên giáo viên do GV1 giới thiệu.

**Câu 2 · Truy vấn SQL nâng cao**

Thống kê mỗi giáo viên và số đề tài đã nghiệm thu họ tham gia. Giữ cả giáo viên có kết quả bằng 0.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.LamMoiSoGV (@DV varchar(8)=NULL). Tính lại TongSoGV. Nếu tham số NULL, cập nhật mọi đơn vị; ngược lại chỉ cập nhật đơn vị đã chọn.

**Câu 4 · Hàm**

Viết hàm dbo.LechNhanSu(@DV varchar(8)) trả int. Trả TongSoGV đang lưu trừ số giáo viên thực tế của đơn vị. Mã không tồn tại trả NULL.

**Câu 5 · Trigger**

Viết trigger trên Giaovien cho DELETE. Từ chối xóa giáo viên còn được ghi là trưởng đơn vị. Để thử riêng trigger, dùng giáo viên không có phân công và thân nhân. Xử lý lệnh tác động nhiều dòng.

## Đề 17

**Câu 1 · Truy vấn SQL cơ bản**

Xóa các phân công chưa chấm điểm của DT2.

**Câu 2 · Truy vấn SQL nâng cao**

Tăng 1 điểm, tối đa 10, cho thành viên đã có điểm của các đề tài nghiệm thu đúng hoặc trước hạn.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.DTQuaHan (@Ngay date). Tại ngày tham chiếu, liệt kê đề tài đã quá ngày kết thúc nhưng chưa nghiệm thu tính đến ngày đó.

**Câu 4 · Hàm**

Viết hàm dbo.DeTaiTaiNgay(@Ngay date) trả TABLE. Trả các đề tài đã bắt đầu và chưa nghiệm thu tại cuối ngày đầu vào.

**Câu 5 · Trigger**

Viết trigger trên DeTai cho UPDATE. Giả sử mã đề tài cố định. Sau khi đã nghiệm thu, ngày nghiệm thu không được sửa hoặc chuyển về NULL. Xử lý lệnh tác động nhiều dòng.

## Đề 18

**Câu 1 · Truy vấn SQL cơ bản**

Tìm các đơn vị tại Hà Nội, sắp theo tên rồi theo mã.

**Câu 2 · Truy vấn SQL nâng cao**

Liệt kê giáo viên và tên người giới thiệu. Giữ cả giáo viên có MaNGT rỗng hoặc không tra được người giới thiệu.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.NguoiGioiThieu (@GV varchar(8)). Tra mã và tên người giới thiệu trực tiếp của giáo viên đầu vào. Giữ dòng giáo viên dù chưa có người giới thiệu.

**Câu 4 · Hàm**

Viết hàm dbo.SoNguoiDuocGT(@GV varchar(8)) trả int. Đếm số người có giáo viên đầu vào là người giới thiệu trực tiếp.

**Câu 5 · Trigger**

Viết trigger trên Giaovien cho INSERT, UPDATE. Khi ghi người giới thiệu, mã phải tra được trong Giaovien sau thao tác. Cho phép NULL. Xử lý lệnh tác động nhiều dòng.

## Đề 19

**Câu 1 · Truy vấn SQL cơ bản**

Gia hạn ngày kết thúc của DT4 thêm 30 ngày nếu chưa nghiệm thu.

**Câu 2 · Truy vấn SQL nâng cao**

Xóa thân nhân của giáo viên chưa tham gia bất kỳ đề tài nào.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.ThemDonVi (@DV varchar(8), @Ten nvarchar(80), @Noi nvarchar(80)). Thêm đơn vị chưa có trưởng đơn vị, số giáo viên ban đầu 0. Khóa chính ngăn mã trùng.

**Câu 4 · Hàm**

Viết hàm dbo.CoThanNhan(@GV varchar(8), @QuanHe nvarchar(30)) trả bit. Trả 1 khi giáo viên có ít nhất một thân nhân với quan hệ đã cho, ngược lại trả 0.

**Câu 5 · Trigger**

Viết trigger trên DonVi cho INSERT. Khi thêm đơn vị, từ chối TongSoGV khác 0. Khóa ngoại bảo đảm chưa có giáo viên thuộc mã đơn vị mới. Xử lý lệnh tác động nhiều dòng.

## Đề 20

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê mã giáo viên và điểm của các thành viên DT1 đạt từ 8 điểm.

**Câu 2 · Truy vấn SQL nâng cao**

Tìm đề tài có giáo viên đến từ ít nhất hai đơn vị đã biết.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.BaoCaoVaiTro (@DT varchar(8)). Đếm phân công theo vai trò trong một đề tài; với mỗi nhóm trả cả số người đã chấm.

**Câu 4 · Hàm**

Viết hàm dbo.DonViThamGia(@DT varchar(8)) trả TABLE. Trả mã đơn vị đã biết và số giáo viên của đơn vị tham gia đề tài đầu vào.

**Câu 5 · Trigger**

Viết trigger trên ThamGia cho INSERT, UPDATE. Trong một phiên thao tác, mỗi giáo viên được tham gia tối đa bốn đề tài. Kiểm tra theo tập trên toàn bộ phân công sau lệnh. Xử lý lệnh tác động nhiều dòng.

## Đề 21

**Câu 1 · Truy vấn SQL cơ bản**

Tính lương trung bình đã biết của giáo viên DV1.

**Câu 2 · Truy vấn SQL nâng cao**

Gán địa điểm Chưa bố trí cho các đơn vị không quản lý đề tài nào và không có giáo viên nào.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.LuongCaoNhat (@DV varchar(8)). Trả toàn bộ giáo viên đồng hạng lương cao nhất trong một đơn vị. Bỏ lương NULL.

**Câu 4 · Hàm**

Viết hàm dbo.XepLoaiDiem(@Diem decimal(4,1)) trả nvarchar(20). Phân loại điểm: NULL hoặc ngoài 0–10 trả NULL; từ 8 là Giỏi, từ 5 đến dưới 8 là Đạt, còn lại là Chưa đạt.

**Câu 5 · Trigger**

Viết trigger trên Giaovien cho INSERT, UPDATE. Theo quy định riêng, ngày sinh đã nhập không được sau ngày hiện hành của máy chủ. Xử lý lệnh tác động nhiều dòng.

## Đề 22

**Câu 1 · Truy vấn SQL cơ bản**

Xóa mọi thân nhân của GV5 có quan hệ Mẹ.

**Câu 2 · Truy vấn SQL nâng cao**

Xóa phân công có điểm dưới điểm trung bình đã biết của chính đề tài đó.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.GiaHan (@DT varchar(8), @NgayMoi date). Đặt hạn mới cho đề tài chưa nghiệm thu; hạn mới phải muộn hơn hạn hiện có. Báo lỗi khi không sửa được.

**Câu 4 · Hàm**

Viết hàm dbo.DiemDuoiTB(@DT varchar(8)) trả TABLE. Trả các mã giáo viên và điểm thấp hơn trung bình đã biết của đề tài đầu vào.

**Câu 5 · Trigger**

Viết trigger trên DeTai cho DELETE. Từ chối xóa đề tài đã nghiệm thu kể cả khi không còn phân công. Khi thử, xóa phân công liên quan trước để tách khỏi kiểm tra FK. Xử lý lệnh tác động nhiều dòng.

## Đề 23

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê mã đề tài và số ngày từ ngày bắt đầu đến nghiệm thu cho đề tài đã nghiệm thu.

**Câu 2 · Truy vấn SQL nâng cao**

Liệt kê đề tài có phân công, tất cả phân công đã ghi điểm và điểm thấp nhất từ 8 trở lên.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.ThemDeTai (@DT varchar(8), @Ten nvarchar(100), @DV varchar(8), @BD date, @KT date). Thêm đề tài chưa nghiệm thu sau khi kiểm tra hai ngày bắt buộc và thứ tự thời gian. Khóa ngoại kiểm tra đơn vị.

**Câu 4 · Hàm**

Viết hàm dbo.SoDTNghiemThu(@GV varchar(8)) trả int. Đếm đề tài đã nghiệm thu mà giáo viên từng tham gia.

**Câu 5 · Trigger**

Viết trigger trên DeTai cho INSERT, UPDATE. Khi ghi đề tài đã nghiệm thu, yêu cầu đề tài có ít nhất một phân công và toàn bộ phân công đã có điểm. Chỉ kiểm tra lúc ghi DeTai. Xử lý lệnh tác động nhiều dòng.

## Đề 24

**Câu 1 · Truy vấn SQL cơ bản**

Gán GV7 về DV4 nếu giáo viên này đang chưa thuộc đơn vị nào.

**Câu 2 · Truy vấn SQL nâng cao**

Thống kê theo đơn vị số giáo viên có ít nhất một thân nhân là con. Giữ đơn vị có kết quả bằng 0.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.DanSoTheoGT (@DV varchar(8)). Thống kê số giáo viên theo giới tính trong một đơn vị, giữ nhóm NULL nếu xuất hiện.

**Câu 4 · Hàm**

Viết hàm dbo.ThanNhanTheoNam(@Nam int) trả TABLE. Trả mã giáo viên, tên thân nhân và quan hệ cho thân nhân sinh trong năm đầu vào.

**Câu 5 · Trigger**

Viết trigger trên ThanNhan cho INSERT, UPDATE. Trong một phiên thao tác, mỗi giáo viên được khai tối đa ba thân nhân có quan hệ Con. Xử lý lệnh tác động nhiều dòng.

## Đề 25

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê họ tên giáo viên nữ sinh từ năm 1990 đến hết năm 1999.

**Câu 2 · Truy vấn SQL nâng cao**

Giảm 10% lương giáo viên đã biết lương tại DV2 nếu chưa từng làm Chủ nhiệm. Đây là quy tắc giả định của đề.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.TongLuong (@DV varchar(8), @Tong decimal(38,2) OUTPUT). Trả tổng lương đã biết của đơn vị qua OUTPUT. Nếu chưa có lương trả 0.

**Câu 4 · Hàm**

Viết hàm dbo.MucLuongSauTang(@Luong decimal(14,2), @PhanTram decimal(5,2)) trả decimal(18,2). Trả mức lương sau khi tăng theo phần trăm. Tham số NULL hoặc âm trả NULL.

**Câu 5 · Trigger**

Viết trigger trên Giaovien cho UPDATE. Giả sử MaGV cố định. Một lần tăng lương không được vượt 20% so với lương cũ đã biết; xét các dòng có cả hai mức lương. Xử lý lệnh tác động nhiều dòng.

## Đề 26

**Câu 1 · Truy vấn SQL cơ bản**

Tìm mã giáo viên có ít nhất hai thân nhân.

**Câu 2 · Truy vấn SQL nâng cao**

Tìm đơn vị có giáo viên nhưng chưa có giáo viên nào của đơn vị tham gia đề tài do chính đơn vị quản lý.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.ChuyenDV (@GV varchar(8), @Moi varchar(8)). Chuyển một giáo viên sang đơn vị đã tồn tại. Báo lỗi nếu thiếu đơn vị hoặc giáo viên; chỉ cập nhật Giaovien.

**Câu 4 · Hàm**

Viết hàm dbo.DaLamNoiBo(@GV varchar(8)) trả bit. Trả 1 nếu giáo viên từng tham gia ít nhất một đề tài do đơn vị mình quản lý; còn lại trả 0.

**Câu 5 · Trigger**

Viết trigger trên Giaovien cho UPDATE. Chặn chuyển trưởng đơn vị sang đơn vị khác hoặc về NULL khi người đó vẫn còn đứng tên trưởng đơn vị. Giả sử MaGV cố định. Xử lý lệnh tác động nhiều dòng.

## Đề 27

**Câu 1 · Truy vấn SQL cơ bản**

Đặt ngày nghiệm thu DT2 thành 15/12/2026 nếu đề tài chưa nghiệm thu.

**Câu 2 · Truy vấn SQL nâng cao**

Xóa phân công vai trò Thành viên trên các đề tài đã nghiệm thu sau hạn; giữ Chủ nhiệm.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.GhiNhanNT (@DT varchar(8), @Ngay date). Nghiệm thu đề tài đúng một lần, ngày nhập không được sớm hơn ngày bắt đầu. Báo lỗi nếu không thỏa.

**Câu 4 · Hàm**

Viết hàm dbo.HanCuoi(@DV varchar(8)) trả date. Trả ngày kết thúc dự kiến muộn nhất trong các đề tài chưa nghiệm thu của đơn vị, không có ngày trả NULL.

**Câu 5 · Trigger**

Viết trigger trên ThamGia cho DELETE. Cấm rút phân công Chủ nhiệm của đề tài đã nghiệm thu, nhưng cho phép rút một Thành viên. Xử lý lệnh tác động nhiều dòng.

## Đề 28

**Câu 1 · Truy vấn SQL cơ bản**

Tìm các đơn vị chưa ghi trưởng đơn vị và hiển thị cả địa điểm.

**Câu 2 · Truy vấn SQL nâng cao**

Tìm mọi giáo viên có nhiều lượt tham gia nhất trong từng đơn vị. Xét cả người chưa có lượt, bỏ giáo viên chưa thuộc đơn vị.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.TopDiem (@DT varchar(8), @K int). Trả tối đa K người đã có điểm trong đề tài, điểm giảm dần, trùng điểm thì mã tăng. Báo lỗi nếu K NULL hoặc dưới 1.

**Câu 4 · Hàm**

Viết hàm dbo.DongHangDau(@DT varchar(8)) trả TABLE. Trả toàn bộ người có điểm cao nhất đã biết của đề tài, kèm họ tên và điểm.

**Câu 5 · Trigger**

Viết trigger trên DeTai cho UPDATE. Giả sử MaDT cố định. Cấm đổi đơn vị quản lý của đề tài đã có phân công, kể cả khi chuyển sang hoặc từ NULL. Xử lý lệnh tác động nhiều dòng.

## Đề 29

**Câu 1 · Truy vấn SQL cơ bản**

Xóa phân công của GV3 ở DT1 chỉ khi điểm dưới 8.

**Câu 2 · Truy vấn SQL nâng cao**

Liệt kê đề tài mà trưởng đơn vị quản lý chưa tham gia, chỉ xét đơn vị có trưởng đơn vị.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.RutKhoiDT (@GV varchar(8), @DT varchar(8)). Rút một giáo viên khỏi đề tài chỉ khi chưa có điểm và đề tài chưa nghiệm thu. Báo lỗi nếu không xóa được.

**Câu 4 · Hàm**

Viết hàm dbo.DTTruongDonVi(@DV varchar(8)) trả TABLE. Trả các đề tài do đơn vị quản lý mà trưởng đơn vị có tham gia, cùng vai trò của người đó.

**Câu 5 · Trigger**

Viết trigger trên DonVi cho INSERT, UPDATE. Ngày nhận chức và mã trưởng đơn vị phải cùng NULL hoặc cùng có giá trị. Xử lý lệnh tác động nhiều dòng.

## Đề 30

**Câu 1 · Truy vấn SQL cơ bản**

Liệt kê mã đề tài có cả phân công đã chấm lẫn chưa chấm; tập kết quả có thể rỗng.

**Câu 2 · Truy vấn SQL nâng cao**

Với từng đề tài đã nghiệm thu, xuất tên, điểm trung bình đã biết và số thành viên chưa chấm. Đề tài rỗng có số chưa chấm bằng 0.

**Câu 3 · Thủ tục**

Viết thủ tục dbo.TongKetDV (@DV varchar(8)). Trả một dòng cho đơn vị đầu vào cùng số đề tài đã nghiệm thu, số chưa nghiệm thu; đơn vị không có đề tài trả 0 và 0.

**Câu 4 · Hàm**

Viết hàm dbo.TyLeDaCham(@DT varchar(8)) trả decimal(6,2). Trả phần trăm phân công đã có điểm, làm tròn hai số thập phân. Đề tài không có phân công trả NULL.

**Câu 5 · Trigger**

Viết trigger trên DeTai cho INSERT, UPDATE. Theo quy tắc bài này, đề tài loại Cấp bộ phải có đơn vị quản lý, ngày bắt đầu và ngày kết thúc dự kiến. Xử lý lệnh tác động nhiều dòng.
