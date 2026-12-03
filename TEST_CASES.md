# TEST CASES

1. So số mục và thứ tự với trang PDF 4–7 của đề cương.
2. Mở từng tài liệu, trang đầu, trang cuối, nhảy từ nguồn của thẻ bài.
3. Đánh dấu mục, tải lại trang và bỏ đánh dấu; kiểm tra tổng.
4. Chấm câu đúng, sai, bỏ trống và tự luận; kiểm tra luyện sai và hết giờ.
5. Chạy truy vấn tương đương, trả hàng trùng, đảo thứ tự; kiểm tra lỗi và reset.
6. Kiểm tra lọc và tìm kiếm với dấu tiếng Việt, ký tự HTML và không có kết quả.
7. Kiểm tra màn hình hẹp, tab bàn phím, sơ đồ và bảng kết quả.
## Kết quả kiểm tra

Đã chạy cả 15 đáp án SELECT với SQL.js trên dữ liệu nguồn và hai biến thể kiểm thử, tổng cộng 45 lượt đối chiếu. Đã khởi tạo được cả bộ có dữ liệu và bộ DDL trống. Bộ chấm so sánh số cột, hàng, giá trị và số lần xuất hiện; giữ thứ tự nếu bài yêu cầu.

Chrome đã mở các nhóm điều hướng, chấm bài truy vấn PB01, lưu trạng thái đã học, tìm HAVING, chấm bài trắc nghiệm, hiển thị trang PDF 22 của bài ER, chạy công cụ chuẩn hóa, đại số và đi đến bước cuối trong chín chế độ mô phỏng. Kiểm tra viewport 390 px xác nhận trang tổng quan vừa chiều ngang và menu di động mở được bài trắc nghiệm. Những kiểm tra này không phải kết quả thực thi trên SQL Server.
Đã kiểm tra UPDATE lương trên bản sao, truy vấn lại và khôi phục giá trị đầu. Kiểm tra trường hợp A → B, B → C trả về A⁺ = ABC và phép tách AB, BC nối không mất mát.

Đã kiểm tra 84 mã câu duy nhất, đáp án và liên kết nguồn/lab. Chrome chấm đúng một lượt theo bài 3 sau xáo trộn. Sáu lời giải lab thực thi trong SQL.js trả đúng 9, 4, 9, 4, 9 và 36 dòng; kiểm tra thao tác truy ngược dòng và giao diện rộng 390 px.

Function và Trigger: funcs-11–16 và triggers-11–16 đã chạy trên Microsoft SQL Server LocalDB 17.0.4025.3. Mỗi bài dùng database thử mới, chạy nguyên tệp DDL và dữ liệu, lời giải và mã kiểm tra hiển thị trong web. Sáu trigger đều chấp nhận ca hợp lệ, trả đúng mã lỗi cho lệnh vi phạm nhiều dòng và giữ nguyên trạng thái sau lệnh lỗi. Chrome đã kiểm tra đủ 12 trang, tải dữ liệu, lưu bài nháp sau tải lại, tìm mục tương ứng trong chỉ mục và lọc được 16 bài mỗi nhóm.

Bộ đề giáo viên: chạy 30 × 5 lời giải trên SQL Server LocalDB; mỗi câu trong giao dịch riêng, hoàn tác trước câu kế tiếp. Thực thi lời gọi của 30 procedure và 30 function. Với trigger, đối chiếu đúng mã lỗi trên 29 tình huống bị từ chối và kiểm tra cả hai bộ đếm nhân sự của tình huống chuyển đơn vị. Không suy rộng các ca mẫu thành kiểm chứng mọi dữ liệu đầu vào.

Đọc song song: Chrome đã mở mục 2.3 ở trang ER 56, cuộn sang trang 59 mà giữ vị trí lý thuyết, nhảy tới trang 61, mở nguồn đề cương trong cùng khung, đánh dấu đã học và kiểm tra mục 13.2 trên màn hình rộng 390 px.
