# DATABASE SCHEMA

Không có script dựng lại toàn bộ dữ liệu. Baigiang4_NgonnguSQL.pdf, trang 13 mô tả NHANVIEN, PHONGBAN, DUAN, THANNHAN, PHANCONG. NHANVIEN.MaPB liên kết PHONGBAN.MaPB, MA_NQL tự tham chiếu MANV. PHANCONG liên kết nhân viên và dự án. Đối chiếu trang 15–18 khi đọc ràng buộc. Baigiang2_Daisoquanhe.pdf trang 82 dùng ĐONVI, MADV, MANGS trong ví dụ công ty. Giữ từng biến thể theo trang. Baigiang1_2_ER_MohinhQuanhe.pdf trang 69 minh họa KHOA, LỚP, SINHVIÊN, MÔN HỌC, HOC và THẺ THƯ ViỆN. Các câu lệnh DDL minh họa ở từng tài liệu không đủ để khẳng định mọi kiểu, độ dài, khóa và ràng buộc cho mọi ví dụ.
## Dữ liệu thực hành

Ba biến thể lưu riêng trong site/data/lab-databases.json. Bộ demo dùng bốn phòng và chín nhân viên đọc được đầy đủ ở bài giảng SQL tr. 79, 84, 86–87. Tên NV09 bị cắt nên bộ thực hành bỏ dòng này và thông báo ngay ở Playground. Bộ typed giữ bốn bảng DDL ở tr. 15–17, ban đầu rỗng. Bộ concept ở tr. 13 chỉ dùng đọc sơ đồ. Các thay đổi DML chỉ tác động bản sao trong phiên; nút khôi phục đưa bản sao về dữ liệu gốc.

Bộ đề giáo viên tham gia đề tài dùng năm bảng độc lập với các bộ cũ: DonVi, Giaovien, ThanNhan, DeTai, ThamGia. Khóa ghép (MaGV, HotenTN) và (MaGV, MaDT) cùng bốn quan hệ khóa ngoại bám theo ảnh. MaTDV và MaNGT chỉ được diễn giải trong bài tập, chưa khai báo thêm khóa ngoại. Bộ khởi tạo ở site/data/gv-detai.sql gồm 4 đơn vị, 7 giáo viên, 6 đề tài, 9 phân công và 5 thân nhân.
