-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Oct 16, 2026 at 03:34 PM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.0.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `repair_system_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `chatbot_knowledge_base`
--

CREATE TABLE `chatbot_knowledge_base` (
  `id` int(11) NOT NULL,
  `intent` varchar(100) NOT NULL,
  `question_pattern` text NOT NULL,
  `answer_text` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `chatbot_knowledge_base`
--

INSERT INTO `chatbot_knowledge_base` (`id`, `intent`, `question_pattern`, `answer_text`) VALUES
(1, 'order_status', 'tra cứu đơn hàng, kiểm tra tiến độ, xem máy sửa xong chưa, tình trạng sửa, mã đơn', 'Dạ, bạn có thể tra cứu nhanh bằng cách vào mục \"Tra cứu bảo hành\" và nhập Số điện thoại hoặc Mã đơn hàng (dạng RP-YYYYMMDD-XXXX), hoặc gửi mã đơn trực tiếp tại đây để em kiểm tra tiến độ ngay nhé!'),
(2, 'price_screen', 'thay màn hình iphone, giá thay màn hình, thay màn hình bao nhiêu tiền, vỡ kính cảm ứng, màn hình samsung giá bao nhiêu', 'Dạ, bảng giá thay màn hình chính hãng tại cửa hàng: Màn hình iPhone 13/14 từ 1.900.000đ - 3.500.000đ; iPhone 15 Pro Max là 4.800.000đ; Samsung S23/S24 Ultra từ 3.200.000đ - 4.500.000đ. Đã bao gồm công thợ và bảo hành đổi mới từ 6 - 12 tháng ạ.'),
(3, 'price_battery', 'thay pin bao nhiêu, giá thay pin iphone, thay pin macbook, thay pin laptop dell, pin pisen giá bao nhiêu', 'Dạ, giá thay pin chính hãng: Pin iPhone từ 450.000đ - 650.000đ (dòng Pisen/EU chuẩn dung lượng); Pin Samsung từ 400.000đ - 550.000đ; Pin Laptop Dell/ThinkPad từ 850.000đ - 1.200.000đ; Pin MacBook từ 1.500.000đ - 1.850.000đ. Thời gian thay lấy liền sau 30-45 phút.'),
(4, 'clean_laptop', 'vệ sinh laptop, tra keo tản nhiệt, máy nóng quạt kêu to, bảo dưỡng máy tính, chi phí vệ sinh máy', 'Dạ, gói vệ sinh toàn diện Laptop & tra keo tản nhiệt gốm Arctic MX-4 là 250.000đ; PC Gaming là 350.000đ. Kỹ thuật viên sẽ tháo máy, thổi bụi cánh quạt, tra dầu trục quay và test nhiệt độ Full-load trước khi giao lại ạ.'),
(5, 'warranty_policy', 'chính sách bảo hành, bảo hành bao lâu, điều kiện bảo hành, có bảo hành rơi vỡ không', 'Dạ, trung tâm bảo hành linh kiện thay thế từ 3 đến 12 tháng theo tem niêm phong điện tử. Trong thời gian bảo hành, nếu linh kiện lỗi do nhà sản xuất (sọc màn, chai pin quá 20%, mất sạc...) sẽ được 1 đổi 1 hoàn toàn miễn phí ạ.'),
(6, 'water_damage', 'máy rơi nước, điện thoại vô nước, rơi bồn cầu, laptop bị đổ nước ngọt, máy ướt', 'CẢNH BÁO QUAN TRỌNG: Bạn vui lòng TẮT NGUỒN NGAY, TUYỆT ĐỐI KHÔNG CẮM SẠC PIN và không dùng máy sấy tóc sấy nhiệt độ cao. Hãy mang máy đến cửa hàng gần nhất ngay để kỹ thuật viên mở máy ngắt pin và sấy khử ẩm bằng sóng siêu âm chuyên dụng nhé!'),
(7, 'store_address_hours', 'địa chỉ ở đâu, cửa hàng mấy giờ mở cửa, chi nhánh, thời gian làm việc, hotline, liên hệ', 'Dạ, hệ thống mở cửa từ 8:00 - 21:00 tất cả các ngày trong tuần (kể cả Thứ 7, Chủ Nhật và ngày lễ). Trụ sở chính: 123 Nguyễn Trãi, P. Bến Thành, Quận 1, TP.HCM. Hotline tư vấn miễn phí: 1800-6868.'),
(8, 'payment_methods', 'thanh toán bằng gì, có quẹt thẻ không, chuyển khoản được không, có trả góp không', 'Dạ, trung tâm hỗ trợ đa dạng hình thức thanh toán: Tiền mặt, Quẹt thẻ POS (Visa, Master, Napas), Chuyển khoản ngân hàng 24/7 qua mã QR VietQR và ví điện tử MoMo/ZaloPay.'),
(9, 'hoi_gia_cap_sac', 'Thay cáp nguồn sạc bao nhiêu tiền?', 'Dạ, giá thay cáp nguồn sạc chính hãng dao động từ 350.000đ - 650.000đ tùy dòng máy và được bảo hành 6 tháng ạ.');

-- --------------------------------------------------------

--
-- Table structure for table `chat_history`
--

CREATE TABLE `chat_history` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `session_id` varchar(100) NOT NULL,
  `sender_type` enum('USER','BOT') NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `chat_history`
--

INSERT INTO `chat_history` (`id`, `user_id`, `session_id`, `sender_type`, `message`, `created_at`) VALUES
(1, NULL, 'SESS-1789565144746-1VHO4RW', 'USER', 'gia thay man hinh', '2026-09-16 13:25:44'),
(2, NULL, 'SESS-1789565144746-1VHO4RW', 'BOT', 'Bạn muốn hỏi giá dịch vụ nào ạ? (Ví dụ: thay màn hình, thay pin, vệ sinh máy...)', '2026-09-16 13:25:44'),
(3, NULL, 'SESS-1789566023391-417A6XX', 'USER', 'Máy tôi bị rơi vào nước thì phải làm sao?', '2026-09-16 13:40:23'),
(4, NULL, 'SESS-1789566023391-417A6XX', 'BOT', '⚠️ **Xử lý khẩn cấp khi thiết bị vào nước:**\n1. **Tắt nguồn ngay lập tức**, tuyệt đối không cố bật máy.\n2. Không cắm sạc pin.\n3. Dùng khăn mềm lau khô bên ngoài, tháo SIM/thẻ nhớ.\n4. **Không** dùng máy sấy nhiệt độ cao hoặc cho vào thùng gạo.\n5. Mang máy đến cửa hàng sớm nhất để kỹ thuật viên vệ sinh sấy mạch chuyên dụng!', '2026-09-16 13:40:23'),
(5, NULL, 'SESS-1789566023415-YNYJMDE', 'USER', 'Pin máy tôi bị phồng và tụt nhanh', '2026-09-16 13:40:23'),
(6, NULL, 'SESS-1789566023415-YNYJMDE', 'BOT', '🔋 **Dấu hiệu pin chai / hỏng:**\n• Pin tụt nhanh, máy hay sập nguồn đột ngột khi còn 20-30%.\n• Lưng máy bị kênh/phồng (cần thay ngay vì nguy cơ cháy nổ).\n• Máy sạc rất nhanh đầy hoặc sạc mãi không vào.\n👉 Hãy đặt lịch dịch vụ **Thay pin chính hãng** để được bảo hành và an toàn sử dụng!', '2026-09-16 13:40:23'),
(7, NULL, 'SESS-1789566023424-TSKHUM0', 'USER', 'Làm sao để đặt lịch sửa chữa?', '2026-09-16 13:40:23'),
(8, NULL, 'SESS-1789566023424-TSKHUM0', 'BOT', '📅 **HƯỚNG DẪN ĐẶT LỊCH SỬA CHỮA (4 BƯỚC ĐƠN GIẢN):**\n1️⃣ **Bước 1**: Đăng nhập tài khoản khách hàng trên hệ thống.\n2️⃣ **Bước 2**: Vào mục **\"Thiết bị của tôi\"** để thêm thông tin thiết bị cần sửa (hãng, dòng máy, số serial).\n3️⃣ **Bước 3**: Chọn **\"Tạo đơn sửa chữa\"**, mô tả lỗi đang gặp phải và chọn ngày giờ hẹn bạn muốn mang máy đến.\n4️⃣ **Bước 4**: Nhận **Mã đơn hàng** và theo dõi tiến độ sửa chữa trực tiếp trên ứng dụng!\n\n📞 Ngoài ra, bạn có thể gọi hotline **1800-xxxx** (miễn phí) để được chuyên viên đặt lịch giữ chỗ ngay.', '2026-09-16 13:40:23'),
(9, NULL, 'SESS-1789566023432-LFMY9SY', 'USER', 'Giá thay màn hình bao nhiêu tiền?', '2026-09-16 13:40:23'),
(10, NULL, 'SESS-1789566023432-LFMY9SY', 'BOT', '💰 **Bảng giá dịch vụ tham khảo:**\n• ****: từ 1.500.000 VNĐ (~60 phút)\n• ****: từ 1.200.000 VNĐ (~60 phút)\n• ****: từ 2.500.000 VNĐ (~60 phút)\n• **Thay pin iPhone**: từ 350.000 VNĐ (~30 phút)\n• **Thay pin Laptop**: từ 500.000 VNĐ (~45 phút)\n\n*(Giá chính xác sẽ được kỹ thuật viên báo sau khi kiểm tra cụ thể tình trạng linh kiện).*', '2026-09-16 13:40:23'),
(11, NULL, 'SESS-1789566023484-FV2GLCX', 'USER', 'Kiểm tra đơn hàng undefined', '2026-09-16 13:40:23'),
(12, NULL, 'SESS-1789566023484-FV2GLCX', 'BOT', '📋 Bạn vui lòng cung cấp mã đơn hàng để tôi tra cứu nhé! Mã đơn có định dạng **RP-YYYYMMDD-XXXX** (ví dụ: RP-20260916-A1B2).', '2026-09-16 13:40:23'),
(13, NULL, 'SESS-1789566046974-IITVNOC', 'USER', 'Máy tôi bị rơi vào nước thì phải làm sao?', '2026-09-16 13:40:46'),
(14, NULL, 'SESS-1789566046974-IITVNOC', 'BOT', '⚠️ **Xử lý khẩn cấp khi thiết bị vào nước:**\n1. **Tắt nguồn ngay lập tức**, tuyệt đối không cố bật máy.\n2. Không cắm sạc pin.\n3. Dùng khăn mềm lau khô bên ngoài, tháo SIM/thẻ nhớ.\n4. **Không** dùng máy sấy nhiệt độ cao hoặc cho vào thùng gạo.\n5. Mang máy đến cửa hàng sớm nhất để kỹ thuật viên vệ sinh sấy mạch chuyên dụng!', '2026-09-16 13:40:46'),
(15, NULL, 'SESS-1789566046982-Y1SREZU', 'USER', 'Pin máy tôi bị phồng và tụt nhanh', '2026-09-16 13:40:46'),
(16, NULL, 'SESS-1789566046982-Y1SREZU', 'BOT', '🔋 **Dấu hiệu pin chai / hỏng:**\n• Pin tụt nhanh, máy hay sập nguồn đột ngột khi còn 20-30%.\n• Lưng máy bị kênh/phồng (cần thay ngay vì nguy cơ cháy nổ).\n• Máy sạc rất nhanh đầy hoặc sạc mãi không vào.\n👉 Hãy đặt lịch dịch vụ **Thay pin chính hãng** để được bảo hành và an toàn sử dụng!', '2026-09-16 13:40:46'),
(17, NULL, 'SESS-1789566046990-KBQ1CU1', 'USER', 'Làm sao để đặt lịch sửa chữa?', '2026-09-16 13:40:46'),
(18, NULL, 'SESS-1789566046990-KBQ1CU1', 'BOT', '📅 **HƯỚNG DẪN ĐẶT LỊCH SỬA CHỮA (4 BƯỚC ĐƠN GIẢN):**\n1️⃣ **Bước 1**: Đăng nhập tài khoản khách hàng trên hệ thống.\n2️⃣ **Bước 2**: Vào mục **\"Thiết bị của tôi\"** để thêm thông tin thiết bị cần sửa (hãng, dòng máy, số serial).\n3️⃣ **Bước 3**: Chọn **\"Tạo đơn sửa chữa\"**, mô tả lỗi đang gặp phải và chọn ngày giờ hẹn bạn muốn mang máy đến.\n4️⃣ **Bước 4**: Nhận **Mã đơn hàng** và theo dõi tiến độ sửa chữa trực tiếp trên ứng dụng!\n\n📞 Ngoài ra, bạn có thể gọi hotline **1800-xxxx** (miễn phí) để được chuyên viên đặt lịch giữ chỗ ngay.', '2026-09-16 13:40:46'),
(19, NULL, 'SESS-1789566047000-IYSYUQ2', 'USER', 'Giá thay màn hình bao nhiêu tiền?', '2026-09-16 13:40:47'),
(20, NULL, 'SESS-1789566047000-IYSYUQ2', 'BOT', '💰 **Bảng giá dịch vụ tham khảo:**\n• ****: từ 1.500.000 VNĐ (~60 phút)\n• ****: từ 1.200.000 VNĐ (~60 phút)\n• ****: từ 2.500.000 VNĐ (~60 phút)\n• **Thay pin iPhone**: từ 350.000 VNĐ (~30 phút)\n• **Thay pin Laptop**: từ 500.000 VNĐ (~45 phút)\n\n*(Giá chính xác sẽ được kỹ thuật viên báo sau khi kiểm tra cụ thể tình trạng linh kiện).*', '2026-09-16 13:40:47'),
(21, NULL, 'SESS-1789566047028-XM2JE0F', 'USER', 'Kiểm tra đơn hàng RP-20260916-4159', '2026-09-16 13:40:47'),
(22, NULL, 'SESS-1789566047028-XM2JE0F', 'BOT', '📋 **Thông tin tiến độ đơn hàng: RP-20260916-4159**\n📱 Thiết bị: iPhone 13 Pro Max test\n📌 Trạng thái hiện tại: **Đã bàn giao/Thanh toán**\n👨‍🔧 Kỹ thuật viên phụ trách: Nguyen Van Ky Thuat\n📝 Mô tả lỗi: Màn hình bị sọc xanh và chớp nháy liên tục khi sử dụng\n💬 Cập nhật mới nhất: Khách hàng tạo đơn đặt lịch sửa chữa\n📅 Ngày hẹn hoàn thành dự kiến: 16/9/2026\n💰 Tổng chi phí: 1.500.000 VNĐ', '2026-09-16 13:40:47'),
(23, NULL, 'SESS-1789566357731-40G3HSM', 'USER', 'Máy tôi bị rơi vào nước thì phải làm sao?', '2026-09-16 13:45:57'),
(24, NULL, 'SESS-1789566357731-40G3HSM', 'BOT', '⚠️ **Xử lý khẩn cấp khi thiết bị vào nước:**\n1. **Tắt nguồn ngay lập tức**, tuyệt đối không cố bật máy.\n2. Không cắm sạc pin.\n3. Dùng khăn mềm lau khô bên ngoài, tháo SIM/thẻ nhớ.\n4. **Không** dùng máy sấy nhiệt độ cao hoặc cho vào thùng gạo.\n5. Mang máy đến cửa hàng sớm nhất để kỹ thuật viên vệ sinh sấy mạch chuyên dụng!', '2026-09-16 13:45:57'),
(25, NULL, 'SESS-1789566357739-H3JPVWY', 'USER', 'Pin máy tôi bị phồng và tụt nhanh', '2026-09-16 13:45:57'),
(26, NULL, 'SESS-1789566357739-H3JPVWY', 'BOT', '🔋 **Dấu hiệu pin chai / hỏng:**\n• Pin tụt nhanh, máy hay sập nguồn đột ngột khi còn 20-30%.\n• Lưng máy bị kênh/phồng (cần thay ngay vì nguy cơ cháy nổ).\n• Máy sạc rất nhanh đầy hoặc sạc mãi không vào.\n👉 Hãy đặt lịch dịch vụ **Thay pin chính hãng** để được bảo hành và an toàn sử dụng!', '2026-09-16 13:45:57'),
(27, NULL, 'SESS-1789566357748-E2RV606', 'USER', 'Làm sao để đặt lịch sửa chữa?', '2026-09-16 13:45:57'),
(28, NULL, 'SESS-1789566357748-E2RV606', 'BOT', '📅 **HƯỚNG DẪN ĐẶT LỊCH SỬA CHỮA (4 BƯỚC ĐƠN GIẢN):**\n1️⃣ **Bước 1**: Đăng nhập tài khoản khách hàng trên hệ thống.\n2️⃣ **Bước 2**: Vào mục **\"Thiết bị của tôi\"** để thêm thông tin thiết bị cần sửa (hãng, dòng máy, số serial).\n3️⃣ **Bước 3**: Chọn **\"Tạo đơn sửa chữa\"**, mô tả lỗi đang gặp phải và chọn ngày giờ hẹn bạn muốn mang máy đến.\n4️⃣ **Bước 4**: Nhận **Mã đơn hàng** và theo dõi tiến độ sửa chữa trực tiếp trên ứng dụng!\n\n📞 Ngoài ra, bạn có thể gọi hotline **1800-xxxx** (miễn phí) để được chuyên viên đặt lịch giữ chỗ ngay.', '2026-09-16 13:45:57'),
(29, NULL, 'SESS-1789566357760-XFLSXK5', 'USER', 'Giá thay màn hình bao nhiêu tiền?', '2026-09-16 13:45:57'),
(30, NULL, 'SESS-1789566357760-XFLSXK5', 'BOT', '💰 **Bảng giá dịch vụ tham khảo:**\n• ****: từ 1.500.000 VNĐ (~60 phút)\n• ****: từ 1.200.000 VNĐ (~60 phút)\n• ****: từ 2.500.000 VNĐ (~60 phút)\n• **Thay pin iPhone**: từ 350.000 VNĐ (~30 phút)\n• **Thay pin Laptop**: từ 500.000 VNĐ (~45 phút)\n\n*(Giá chính xác sẽ được kỹ thuật viên báo sau khi kiểm tra cụ thể tình trạng linh kiện).*', '2026-09-16 13:45:57'),
(31, NULL, 'SESS-1789566357773-LBQ716G', 'USER', 'Kiểm tra đơn hàng RP-20260916-9729', '2026-09-16 13:45:57'),
(32, NULL, 'SESS-1789566357773-LBQ716G', 'BOT', '📋 **Thông tin tiến độ đơn hàng: RP-20260916-9729**\n📱 Thiết bị: iPhone 13 Pro Max test\n📌 Trạng thái hiện tại: **Đã bàn giao/Thanh toán**\n👨‍🔧 Kỹ thuật viên phụ trách: Nguyen Van Ky Thuat\n📝 Mô tả lỗi: Màn hình bị sọc xanh và chớp nháy liên tục khi sử dụng\n💬 Cập nhật mới nhất: Khách hàng tạo đơn đặt lịch sửa chữa\n📅 Ngày hẹn hoàn thành dự kiến: 16/9/2026\n💰 Tổng chi phí: 1.500.000 VNĐ', '2026-09-16 13:45:57'),
(33, NULL, 'SESS-1789566474098-0PVGH1H', 'USER', 'Máy tôi bị rơi vào nước thì phải làm sao?', '2026-09-16 13:47:54'),
(34, NULL, 'SESS-1789566474098-0PVGH1H', 'BOT', '⚠️ **Xử lý khẩn cấp khi thiết bị vào nước:**\n1. **Tắt nguồn ngay lập tức**, tuyệt đối không cố bật máy.\n2. Không cắm sạc pin.\n3. Dùng khăn mềm lau khô bên ngoài, tháo SIM/thẻ nhớ.\n4. **Không** dùng máy sấy nhiệt độ cao hoặc cho vào thùng gạo.\n5. Mang máy đến cửa hàng sớm nhất để kỹ thuật viên vệ sinh sấy mạch chuyên dụng!', '2026-09-16 13:47:54'),
(35, NULL, 'SESS-1789566474109-WMY3TDF', 'USER', 'Pin máy tôi bị phồng và tụt nhanh', '2026-09-16 13:47:54'),
(36, NULL, 'SESS-1789566474109-WMY3TDF', 'BOT', '🔋 **Dấu hiệu pin chai / hỏng:**\n• Pin tụt nhanh, máy hay sập nguồn đột ngột khi còn 20-30%.\n• Lưng máy bị kênh/phồng (cần thay ngay vì nguy cơ cháy nổ).\n• Máy sạc rất nhanh đầy hoặc sạc mãi không vào.\n👉 Hãy đặt lịch dịch vụ **Thay pin chính hãng** để được bảo hành và an toàn sử dụng!', '2026-09-16 13:47:54'),
(37, NULL, 'SESS-1789566474119-HXOS4VL', 'USER', 'Làm sao để đặt lịch sửa chữa?', '2026-09-16 13:47:54'),
(38, NULL, 'SESS-1789566474119-HXOS4VL', 'BOT', '📅 **HƯỚNG DẪN ĐẶT LỊCH SỬA CHỮA (4 BƯỚC ĐƠN GIẢN):**\n1️⃣ **Bước 1**: Đăng nhập tài khoản khách hàng trên hệ thống.\n2️⃣ **Bước 2**: Vào mục **\"Thiết bị của tôi\"** để thêm thông tin thiết bị cần sửa (hãng, dòng máy, số serial).\n3️⃣ **Bước 3**: Chọn **\"Tạo đơn sửa chữa\"**, mô tả lỗi đang gặp phải và chọn ngày giờ hẹn bạn muốn mang máy đến.\n4️⃣ **Bước 4**: Nhận **Mã đơn hàng** và theo dõi tiến độ sửa chữa trực tiếp trên ứng dụng!\n\n📞 Ngoài ra, bạn có thể gọi hotline **1800-xxxx** (miễn phí) để được chuyên viên đặt lịch giữ chỗ ngay.', '2026-09-16 13:47:54'),
(39, NULL, 'SESS-1789566474128-E69CG8K', 'USER', 'Giá thay màn hình bao nhiêu tiền?', '2026-09-16 13:47:54'),
(40, NULL, 'SESS-1789566474128-E69CG8K', 'BOT', '💰 **Bảng giá dịch vụ tham khảo:**\n• ****: từ 1.500.000 VNĐ (~60 phút)\n• ****: từ 1.200.000 VNĐ (~60 phút)\n• ****: từ 2.500.000 VNĐ (~60 phút)\n• **Thay pin iPhone**: từ 350.000 VNĐ (~30 phút)\n• **Thay pin Laptop**: từ 500.000 VNĐ (~45 phút)\n\n*(Giá chính xác sẽ được kỹ thuật viên báo sau khi kiểm tra cụ thể tình trạng linh kiện).*', '2026-09-16 13:47:54'),
(41, NULL, 'SESS-1789566474164-XXHJV66', 'USER', 'Kiểm tra đơn hàng RP-20260916-2205', '2026-09-16 13:47:54'),
(42, NULL, 'SESS-1789566474164-XXHJV66', 'BOT', '📋 **Thông tin tiến độ đơn hàng: RP-20260916-2205**\n📱 Thiết bị: iPhone 13 Pro Max test\n📌 Trạng thái hiện tại: **Đã bàn giao/Thanh toán**\n👨‍🔧 Kỹ thuật viên phụ trách: Nguyen Van Ky Thuat\n📝 Mô tả lỗi: Màn hình bị sọc xanh và chớp nháy liên tục khi sử dụng\n💬 Cập nhật mới nhất: Đã test cảm ứng và hiển thị tốt, máy hoạt động bình thường\n📅 Ngày hẹn hoàn thành dự kiến: 16/9/2026\n💰 Tổng chi phí: 1.500.000 VNĐ', '2026-09-16 13:47:54'),
(43, NULL, 'SESS-1789566580318-TAOYFLL', 'USER', 'Tiến độ đơn RP-20260916-9280', '2026-09-16 13:49:40'),
(44, NULL, 'SESS-1789566580318-TAOYFLL', 'BOT', '📋 **Thông tin tiến độ đơn hàng: RP-20260916-9280**\n📱 Thiết bị: MacBook Pro M2 2023\n📌 Trạng thái hiện tại: **Đã bàn giao/Thanh toán**\n👨‍🔧 Kỹ thuật viên phụ trách: Nguyen Van Ky Thuat\n📝 Mô tả lỗi: Bàn phím bị kẹt phím Space và trackpad không phản hồi\n💬 Cập nhật mới nhất: Đã nhận máy từ quầy tiếp nhận\n📅 Ngày hẹn hoàn thành dự kiến: 18/9/2026\n💰 Tổng chi phí: 2.500.000 VNĐ', '2026-09-16 13:49:40'),
(45, NULL, 'SESS-1789566580336-VS54ZUY', 'USER', 'Máy bị dính nước thì làm sao?', '2026-09-16 13:49:40'),
(46, NULL, 'SESS-1789566580336-VS54ZUY', 'BOT', '⚠️ **Xử lý khẩn cấp khi thiết bị vào nước:**\n1. **Tắt nguồn ngay lập tức**, tuyệt đối không cố bật máy.\n2. Không cắm sạc pin.\n3. Dùng khăn mềm lau khô bên ngoài, tháo SIM/thẻ nhớ.\n4. **Không** dùng máy sấy nhiệt độ cao hoặc cho vào thùng gạo.\n5. Mang máy đến cửa hàng sớm nhất để kỹ thuật viên vệ sinh sấy mạch chuyên dụng!', '2026-09-16 13:49:40'),
(47, NULL, 'SESS-1789566580348-2Y3Z4UQ', 'USER', 'Tôi muốn đặt lịch sửa', '2026-09-16 13:49:40'),
(48, NULL, 'SESS-1789566580348-2Y3Z4UQ', 'BOT', '📅 **HƯỚNG DẪN ĐẶT LỊCH SỬA CHỮA (4 BƯỚC ĐƠN GIẢN):**\n1️⃣ **Bước 1**: Đăng nhập tài khoản khách hàng trên hệ thống.\n2️⃣ **Bước 2**: Vào mục **\"Thiết bị của tôi\"** để thêm thông tin thiết bị cần sửa (hãng, dòng máy, số serial).\n3️⃣ **Bước 3**: Chọn **\"Tạo đơn sửa chữa\"**, mô tả lỗi đang gặp phải và chọn ngày giờ hẹn bạn muốn mang máy đến.\n4️⃣ **Bước 4**: Nhận **Mã đơn hàng** và theo dõi tiến độ sửa chữa trực tiếp trên ứng dụng!\n\n📞 Ngoài ra, bạn có thể gọi hotline **1800-xxxx** (miễn phí) để được chuyên viên đặt lịch giữ chỗ ngay.', '2026-09-16 13:49:40'),
(49, NULL, 'SESS-1789566599207-3X839MF', 'USER', 'Tiến độ đơn RP-20260916-2264', '2026-09-16 13:49:59'),
(50, NULL, 'SESS-1789566599207-3X839MF', 'BOT', '📋 **Thông tin tiến độ đơn hàng: RP-20260916-2264**\n📱 Thiết bị: MacBook Pro M2 2023\n📌 Trạng thái hiện tại: **Đã bàn giao/Thanh toán**\n👨‍🔧 Kỹ thuật viên phụ trách: Nguyen Van Ky Thuat\n📝 Mô tả lỗi: Bàn phím bị kẹt phím Space và trackpad không phản hồi\n💬 Cập nhật mới nhất: Cập nhật chi phí: 2.500.000 VĐN\n📅 Ngày hẹn hoàn thành dự kiến: 18/9/2026\n💰 Tổng chi phí: 2.500.000 VNĐ', '2026-09-16 13:49:59'),
(51, NULL, 'SESS-1789566599229-4D9M41H', 'USER', 'Máy bị dính nước thì làm sao?', '2026-09-16 13:49:59'),
(52, NULL, 'SESS-1789566599229-4D9M41H', 'BOT', '⚠️ **Xử lý khẩn cấp khi thiết bị vào nước:**\n1. **Tắt nguồn ngay lập tức**, tuyệt đối không cố bật máy.\n2. Không cắm sạc pin.\n3. Dùng khăn mềm lau khô bên ngoài, tháo SIM/thẻ nhớ.\n4. **Không** dùng máy sấy nhiệt độ cao hoặc cho vào thùng gạo.\n5. Mang máy đến cửa hàng sớm nhất để kỹ thuật viên vệ sinh sấy mạch chuyên dụng!', '2026-09-16 13:49:59'),
(53, NULL, 'SESS-1789566599241-1NF32E3', 'USER', 'Tôi muốn đặt lịch sửa', '2026-09-16 13:49:59'),
(54, NULL, 'SESS-1789566599241-1NF32E3', 'BOT', '📅 **HƯỚNG DẪN ĐẶT LỊCH SỬA CHỮA (4 BƯỚC ĐƠN GIẢN):**\n1️⃣ **Bước 1**: Đăng nhập tài khoản khách hàng trên hệ thống.\n2️⃣ **Bước 2**: Vào mục **\"Thiết bị của tôi\"** để thêm thông tin thiết bị cần sửa (hãng, dòng máy, số serial).\n3️⃣ **Bước 3**: Chọn **\"Tạo đơn sửa chữa\"**, mô tả lỗi đang gặp phải và chọn ngày giờ hẹn bạn muốn mang máy đến.\n4️⃣ **Bước 4**: Nhận **Mã đơn hàng** và theo dõi tiến độ sửa chữa trực tiếp trên ứng dụng!\n\n📞 Ngoài ra, bạn có thể gọi hotline **1800-xxxx** (miễn phí) để được chuyên viên đặt lịch giữ chỗ ngay.', '2026-09-16 13:49:59'),
(55, NULL, 'SESS-1789621576258-WNLI91E', 'USER', 'thay pin iphone bao nhi', '2026-09-17 05:06:16'),
(56, NULL, 'SESS-1789621576258-WNLI91E', 'BOT', '🔋 **Dấu hiệu pin chai / hỏng:**\n• Pin tụt nhanh, máy hay sập nguồn đột ngột khi còn 20-30%.\n• Lưng máy bị kênh/phồng (cần thay ngay vì nguy cơ cháy nổ).\n• Máy sạc rất nhanh đầy hoặc sạc mãi không vào.\n👉 Hãy đặt lịch dịch vụ **Thay pin chính hãng** để được bảo hành và an toàn sử dụng!', '2026-09-17 05:06:16'),
(57, NULL, 'SESS-1789621583109-LNHPOXU', 'USER', 'thay pin iphone bao nhiêu tiền?', '2026-09-17 05:06:23'),
(58, NULL, 'SESS-1789621583109-LNHPOXU', 'BOT', '🔋 **Dấu hiệu pin chai / hỏng:**\n• Pin tụt nhanh, máy hay sập nguồn đột ngột khi còn 20-30%.\n• Lưng máy bị kênh/phồng (cần thay ngay vì nguy cơ cháy nổ).\n• Máy sạc rất nhanh đầy hoặc sạc mãi không vào.\n👉 Hãy đặt lịch dịch vụ **Thay pin chính hãng** để được bảo hành và an toàn sử dụng!', '2026-09-17 05:06:23'),
(59, NULL, 'SESS-1789623390734-FVZ2QWH', 'USER', 'Thời gian làm việc', '2026-09-17 05:36:30'),
(60, NULL, 'SESS-1789623390734-FVZ2QWH', 'BOT', '🕐 **Giờ làm việc:**\n• Thứ 2 - Chủ Nhật: **08:00 - 20:00** (không nghỉ trưa, phục vụ cả ngày lễ).\n📞 Hotline hỗ trợ 24/7: **1800-xxxx** (miễn phí).', '2026-09-17 05:36:30'),
(61, NULL, 'SESS-1789644939140-DM38MVD', 'USER', 'Thay màn hình iPhone giá bao nhiêu?', '2026-09-17 11:35:39'),
(62, NULL, 'SESS-1789644939140-DM38MVD', 'BOT', '💰 **Bảng giá dịch vụ tham khảo:**\n• **Thay màn hình iPhone 15 Pro Max chính hãng**: từ 4.800.000 VNĐ (~60 phút)\n• **Thay màn hình iPhone 14 Pro OLED**: từ 3.500.000 VNĐ (~60 phút)\n• **Thay màn hình iPhone 13 Pro**: từ 2.800.000 VNĐ (~60 phút)\n• **Thay màn hình Samsung Galaxy S24 Ultra**: từ 4.500.000 VNĐ (~60 phút)\n• **Thay màn hình Samsung Galaxy S23 Ultra**: từ 3.900.000 VNĐ (~60 phút)\n\n*(Giá chính xác sẽ được kỹ thuật viên báo sau khi kiểm tra cụ thể tình trạng linh kiện).*', '2026-09-17 11:35:39'),
(63, NULL, 'SESS-1789645220999-C4TBE1Q', 'USER', 'Thay cáp nguồn sạc bao nhiêu tiền?', '2026-09-17 11:40:21'),
(64, NULL, 'SESS-1789645220999-C4TBE1Q', 'BOT', '🔌 **Thiết bị mất nguồn:**\n• Thử cắm sạc khoảng 15-20 phút bằng bộ sạc chính hãng khác.\n• Thử nhấn giữ tổ hợp phím Nguồn + Giảm âm lượng 10-15 giây (Hard Reset).\n• Nếu máy vẫn không phản hồi, có thể do IC nguồn, chạm mạch bo mạch chính (mainboard).\n👉 Bạn hãy gửi yêu cầu sửa chữa để kỹ thuật viên đo mạch kiểm tra chi tiết.', '2026-09-17 11:40:21'),
(65, NULL, 'SESS-1789706657990-1L2TL2F', 'USER', 'Pin iPhone 15 Pro Max b', '2026-09-18 04:44:17'),
(66, NULL, 'SESS-1789706657990-1L2TL2F', 'BOT', '🔋 **Dấu hiệu pin chai / hỏng:**\n• Pin tụt nhanh, máy hay sập nguồn đột ngột khi còn 20-30%.\n• Lưng máy bị kênh/phồng (cần thay ngay vì nguy cơ cháy nổ).\n• Máy sạc rất nhanh đầy hoặc sạc mãi không vào.\n👉 Hãy đặt lịch dịch vụ **Thay pin chính hãng** để được bảo hành và an toàn sử dụng!', '2026-09-18 04:44:18'),
(67, NULL, 'SESS-1789706669548-D0KOH2W', 'USER', 'Pin iPhone 15 Pro Max bị chai có thay được không?', '2026-09-18 04:44:29'),
(68, NULL, 'SESS-1789706669548-D0KOH2W', 'BOT', '🔋 **Dấu hiệu pin chai / hỏng:**\n• Pin tụt nhanh, máy hay sập nguồn đột ngột khi còn 20-30%.\n• Lưng máy bị kênh/phồng (cần thay ngay vì nguy cơ cháy nổ).\n• Máy sạc rất nhanh đầy hoặc sạc mãi không vào.\n👉 Hãy đặt lịch dịch vụ **Thay pin chính hãng** để được bảo hành và an toàn sử dụng!', '2026-09-18 04:44:29'),
(69, NULL, 'SESS-1789726094191-XNZN4E9', 'USER', 'Kiểm tra tiến độ đơn sửa chữa của tôi', '2026-09-18 10:08:14'),
(70, NULL, 'SESS-1789726094191-XNZN4E9', 'BOT', '📋 Bạn vui lòng cung cấp mã đơn hàng để tôi tra cứu nhé! Mã đơn có định dạng **RP-YYYYMMDD-XXXX** (ví dụ: RP-20260916-A1B2).', '2026-09-18 10:08:14'),
(71, NULL, 'SESS-1790253020231-8RRZ4W6', 'USER', 'Kiểm tra tiến độ đơn sửa chữa của tôi', '2026-09-24 12:30:20'),
(72, NULL, 'SESS-1790253020231-8RRZ4W6', 'BOT', '📋 Bạn vui lòng cung cấp mã đơn hàng để tôi tra cứu nhé! Mã đơn có định dạng **RP-YYYYMMDD-XXXX** (ví dụ: RP-20260916-A1B2).', '2026-09-24 12:30:20'),
(73, NULL, 'SESS-1790825387012-M63RXGY', 'USER', 'toi muon dat lich sua may', '2026-10-01 03:29:47'),
(74, NULL, 'SESS-1790825827593-PXZA0XJ', 'USER', 'toi muon dat lich sua may', '2026-10-01 03:37:07'),
(75, NULL, 'sess_ba6fa97a02fd9e30', 'USER', 'Tran Thi B', '2026-10-01 03:37:07'),
(76, NULL, 'sess_ba6fa97a02fd9e30', 'USER', '0912345678', '2026-10-01 03:37:07'),
(77, NULL, 'SESS-1790825984860-HG1MP9K', 'USER', 'thay man hinh iphone bao nhieu tien', '2026-10-01 03:39:44'),
(78, NULL, 'sess_de84abdcef746829', 'USER', 'ALO', '2026-10-01 04:17:03'),
(79, NULL, 'SESS-1790829090497-T42W7UC', 'USER', 'Thay m�n h�nh iPhone 13 bao nhi�u ti?n?', '2026-10-01 04:31:30'),
(80, NULL, 'sess_de84abdcef746829', 'USER', 'chào', '2026-10-01 04:35:34'),
(81, NULL, 'SESS-1790829447336-8ZCKRBL', 'USER', 'Thay m�n h�nh iPhone 13 bao nhi�u ti?n?', '2026-10-01 04:37:27'),
(82, NULL, 'SESS-1790829561529-09M3UAR', 'USER', 'Thay màn hình iPhone bao nhiêu?', '2026-10-01 04:39:21'),
(83, NULL, 'SESS-1790830649376-YQ6ADF0', 'USER', 'Thay màn hình iPhone bao nhiêu?', '2026-10-01 04:57:29'),
(84, NULL, 'sess_30f931e558713c49', 'USER', 'apple', '2026-10-01 04:58:59'),
(85, NULL, 'sess_30f931e558713c49', 'USER', 'nhân viên nào đang rảnh', '2026-10-01 04:59:50'),
(86, NULL, 'sess_30f931e558713c49', 'USER', 'đặt lịch qua chat được ko', '2026-10-01 05:00:08'),
(87, NULL, 'sess_30f931e558713c49', 'USER', 'thường thì sửa trong bao lâu, sửa màn hình ý', '2026-10-01 05:01:30'),
(88, NULL, 'sess_30f931e558713c49', 'USER', 'hủy', '2026-10-01 05:01:39'),
(89, NULL, 'sess_30f931e558713c49', 'USER', 'tôi cần đặt lịch được ko', '2026-10-01 05:01:54'),
(90, NULL, 'sess_30f931e558713c49', 'USER', 'Nam', '2026-10-01 05:02:13'),
(91, NULL, 'sess_30f931e558713c49', 'USER', '0333555666', '2026-10-01 05:02:19'),
(92, NULL, 'sess_30f931e558713c49', 'USER', '1', '2026-10-01 05:02:29'),
(93, NULL, 'sess_30f931e558713c49', 'USER', 'Apple', '2026-10-01 05:02:42'),
(94, NULL, 'sess_30f931e558713c49', 'USER', 'ip 18 promax', '2026-10-01 05:02:55'),
(95, NULL, 'sess_30f931e558713c49', 'USER', 'ngay chiều nay', '2026-10-01 05:03:12'),
(96, NULL, 'sess_30f931e558713c49', 'USER', 'sửa đi! lỗi màn hình', '2026-10-01 05:03:29'),
(97, NULL, 'sess_30f931e558713c49', 'USER', 'nam', '2026-10-01 05:03:48'),
(98, NULL, 'sess_30f931e558713c49', 'USER', '0222333555', '2026-10-01 05:03:55'),
(99, NULL, 'sess_30f931e558713c49', 'USER', '0988688688', '2026-10-01 05:04:08'),
(100, NULL, 'sess_30f931e558713c49', 'USER', '1', '2026-10-01 05:04:15'),
(101, NULL, 'sess_30f931e558713c49', 'USER', 'App', '2026-10-01 05:04:24'),
(102, NULL, 'sess_30f931e558713c49', 'USER', 'xọc màn hình', '2026-10-01 05:04:32'),
(103, NULL, 'sess_30f931e558713c49', 'USER', 'chiều nay', '2026-10-01 05:04:39'),
(104, NULL, 'sess_30f931e558713c49', 'USER', 'xác nhận', '2026-10-01 05:04:59'),
(105, NULL, 'sess_30f931e558713c49', 'USER', 'tra cứu RP-20261001-6231', '2026-10-01 05:05:11'),
(106, NULL, 'sess_30f931e558713c49', 'USER', 'chọn được ktv ko', '2026-10-01 05:05:37'),
(107, NULL, 'sess_30f931e558713c49', 'USER', 'nhớ tên tao ko', '2026-10-01 05:07:22'),
(108, NULL, 'SESS-1790836420733-PELLQZU', 'USER', 'thay màn hình iphone 15 pro max giá bao nhiêu', '2026-10-01 06:33:40'),
(109, NULL, 'SESS-1790836569953-M1MW95F', 'USER', 'Đặt lịch sửa máy', '2026-10-01 06:36:09'),
(110, NULL, 'sess_5c739a3961060aaf', 'USER', 'CHÀO LINH', '2026-10-01 06:36:25'),
(111, NULL, 'sess_5c739a3961060aaf', 'USER', 'hủy', '2026-10-01 06:36:32'),
(112, NULL, 'sess_5c739a3961060aaf', 'USER', 'chào linh', '2026-10-01 06:36:41'),
(113, NULL, 'sess_5c739a3961060aaf', 'USER', 'alo', '2026-10-01 06:41:04'),
(114, NULL, 'sess_5c739a3961060aaf', 'USER', 'alo', '2026-10-01 06:41:08'),
(115, NULL, 'sess_5c739a3961060aaf', 'USER', 'chào', '2026-10-01 06:41:12'),
(116, NULL, 'sess_5c739a3961060aaf', 'USER', 'này', '2026-10-01 06:41:20'),
(117, NULL, 'SESS-1790838044939-MXRT5WM', 'USER', 'ch', '2026-10-01 07:00:44'),
(118, NULL, 'sess_812b4c9638e8e6a0', 'USER', 'chào linh', '2026-10-01 07:01:04'),
(119, NULL, 'sess_812b4c9638e8e6a0', 'USER', 'hỏi sao trả lời kỳ thế', '2026-10-01 07:01:50'),
(120, NULL, 'sess_812b4c9638e8e6a0', 'USER', 'alo', '2026-10-01 11:35:04'),
(121, NULL, 'sess_812b4c9638e8e6a0', 'USER', 'mày là ai', '2026-10-01 11:36:16'),
(122, NULL, 'sess_812b4c9638e8e6a0', 'USER', 'mày là ai', '2026-10-01 11:36:24'),
(123, NULL, 'sess_812b4c9638e8e6a0', 'USER', 'hỏi gì trả lời nấy đi', '2026-10-01 11:36:41'),
(124, NULL, 'sess_812b4c9638e8e6a0', 'USER', 'báo giá dịch vụ', '2026-10-01 11:36:57'),
(125, NULL, 'sess_812b4c9638e8e6a0', 'USER', 'Thay màn hình iPhone 14 Pro OLED', '2026-10-01 11:37:22'),
(126, NULL, 'sess_812b4c9638e8e6a0', 'USER', 'đặt lịch thì sao', '2026-10-01 11:38:32'),
(127, NULL, 'SESS-1790854821644-VR6NSS4', 'USER', 'alo', '2026-10-01 11:40:21'),
(128, NULL, 'sess_c657e235241a2771', 'USER', 'm', '2026-10-01 11:41:46'),
(129, NULL, 'sess_c657e235241a2771', 'USER', 'màn hình bị nứt kính có phải thay màn không', '2026-10-01 11:42:03'),
(130, NULL, 'sess_c657e235241a2771', 'USER', 'co', '2026-10-01 11:46:26'),
(131, NULL, 'SESS-1790856163071-7Z2LPTS', 'USER', 'Thay màn hình iPhone bao nhiêu?', '2026-10-01 12:02:43'),
(132, NULL, 'sess_e006fee5909b32da', 'USER', 'nayf', '2026-10-01 12:02:53'),
(133, NULL, 'sess_e006fee5909b32da', 'USER', 'tra cứu đơn được ko', '2026-10-01 12:03:08'),
(134, NULL, 'sess_e006fee5909b32da', 'USER', 'alo em ơi', '2026-10-01 12:04:47'),
(135, NULL, 'sess_e006fee5909b32da', 'USER', 'thời tiết hôm nay thế nào em', '2026-10-01 12:05:45'),
(136, NULL, 'SESS-1790858770954-KFZ7T59', 'USER', 'Tra cứu đơn sửa chữa', '2026-10-01 12:46:10'),
(137, NULL, 'test_sess_Screen_Triage_Flow', 'USER', 'màn hình bị nứt kính rồi', '2026-10-01 13:18:55'),
(138, NULL, 'test_sess_Screen_Triage_Flow', 'USER', 'cảm ứng bình thường, chỉ nứt mặt kính ngoài thôi', '2026-10-01 13:18:55'),
(139, NULL, 'test_sess_Screen_Triage_Flow', 'USER', 'iPhone 13', '2026-10-01 13:18:55'),
(140, NULL, 'test_sess_Screen_Triage_Flow', 'USER', 'ok em đặt lịch cho anh', '2026-10-01 13:18:55'),
(141, NULL, 'test_sess_Battery_Pricing_Flow', 'USER', 'thay pin giá bao nhiêu tiền em', '2026-10-01 13:18:55'),
(142, NULL, 'test_sess_Battery_Pricing_Flow', 'USER', 'mình dùng iPhone 13', '2026-10-01 13:18:55'),
(143, NULL, 'test_sess_Battery_Pricing_Flow', 'USER', 'hết bao nhiêu tiền em', '2026-10-01 13:18:55'),
(144, NULL, 'test_sess_Battery_Pricing_Flow', 'USER', 'sửa mất bao lâu có lấy ngay không', '2026-10-01 13:18:55'),
(145, NULL, 'test_sess_Store_Location_Flow', 'USER', 'cửa hàng mở cửa đến mấy giờ', '2026-10-01 13:18:55'),
(146, NULL, 'test_sess_Store_Location_Flow', 'USER', 'mình ở Quận 1', '2026-10-01 13:18:55'),
(147, NULL, 'test_sess_Laptop_Freeze_Flow', 'USER', 'laptop chạy bị đơ và lag quá', '2026-10-01 13:18:55'),
(148, NULL, 'test_sess_Laptop_Freeze_Flow', 'USER', 'Dell Inspiron', '2026-10-01 13:18:55'),
(149, NULL, 'test_sess_Screen_Triage_Flow', 'USER', 'màn hình bị nứt kính rồi', '2026-10-01 13:19:59'),
(150, NULL, 'test_sess_Screen_Triage_Flow', 'USER', 'cảm ứng bình thường, chỉ nứt mặt kính ngoài thôi', '2026-10-01 13:19:59'),
(151, NULL, 'test_sess_Screen_Triage_Flow', 'USER', 'iPhone 13', '2026-10-01 13:19:59'),
(152, NULL, 'test_sess_Screen_Triage_Flow', 'USER', 'ok em đặt lịch cho anh', '2026-10-01 13:19:59'),
(153, NULL, 'test_sess_Battery_Pricing_Flow', 'USER', 'thay pin giá bao nhiêu tiền em', '2026-10-01 13:19:59'),
(154, NULL, 'test_sess_Battery_Pricing_Flow', 'USER', 'mình dùng iPhone 13', '2026-10-01 13:19:59'),
(155, NULL, 'test_sess_Battery_Pricing_Flow', 'USER', 'hết bao nhiêu tiền em', '2026-10-01 13:19:59'),
(156, NULL, 'test_sess_Battery_Pricing_Flow', 'USER', 'sửa mất bao lâu có lấy ngay không', '2026-10-01 13:19:59'),
(157, NULL, 'test_sess_Store_Location_Flow', 'USER', 'cửa hàng mở cửa đến mấy giờ', '2026-10-01 13:19:59'),
(158, NULL, 'test_sess_Store_Location_Flow', 'USER', 'mình ở Quận 1', '2026-10-01 13:19:59'),
(159, NULL, 'test_sess_Laptop_Freeze_Flow', 'USER', 'laptop chạy bị đơ và lag quá', '2026-10-01 13:19:59'),
(160, NULL, 'test_sess_Laptop_Freeze_Flow', 'USER', 'Dell Inspiron', '2026-10-01 13:19:59'),
(161, NULL, 'SESS-1790861000641-MVG689J', 'USER', 'màn hình bị nứt kính rồi', '2026-10-01 13:23:20'),
(162, NULL, 'sess_65a4474780455da1', 'USER', 'cảm ứng bình thường, chỉ nứt kính ngoài thôi', '2026-10-01 13:24:27'),
(163, NULL, 'sess_65a4474780455da1', 'USER', 'iPhone 13', '2026-10-01 13:26:02'),
(164, NULL, 'benchmark_A01', 'USER', 'Thay màn hình iPhone 13 Pro giá bao nhiêu tiền?', '2026-10-01 13:28:44'),
(165, NULL, 'benchmark_A02', 'USER', 'Thay pin iPhone 14 Pro Max bao nhiêu, có lấy ngay được không?', '2026-10-01 13:28:44'),
(166, NULL, 'benchmark_A03', 'USER', 'Thay màn hình Samsung Galaxy S24 Ultra hết bao nhiêu?', '2026-10-01 13:28:44'),
(167, NULL, 'benchmark_A04', 'USER', 'Laptop Dell Inspiron chạy nóng quá, vệ sinh và tra keo tản nhiệt giá sao?', '2026-10-01 13:28:44'),
(168, NULL, 'benchmark_A05', 'USER', 'Máy tính PC Gaming bị bụi nhiều, vệ sinh hết bao nhiêu tiền?', '2026-10-01 13:28:44'),
(169, NULL, 'benchmark_A06', 'USER', 'iPhone 14 Pro bị hỏng camera sau, thay có lâu không và giá bao nhiêu?', '2026-10-01 13:28:44'),
(170, NULL, 'benchmark_A07', 'USER', 'Điện thoại sạc chập chờn không vào điện, thay chân sạc bao nhiêu tiền?', '2026-10-01 13:28:44'),
(171, NULL, 'benchmark_A08', 'USER', 'Máy bị mất nguồn bật không lên, sửa nguồn IC PMIC giá sao?', '2026-10-01 13:28:44'),
(172, NULL, 'benchmark_A09', 'USER', 'Thay pin MacBook Air chính hãng giá bao nhiêu?', '2026-10-01 13:28:44'),
(173, NULL, 'benchmark_A10', 'USER', 'Thay màn hình Laptop 15.6 inch FHD 144Hz giá bao nhiêu?', '2026-10-01 13:28:44'),
(174, NULL, 'benchmark_A11', 'USER', 'Thay bàn phím laptop Dell giá bao nhiêu tiền?', '2026-10-01 13:28:44'),
(175, NULL, 'benchmark_A12', 'USER', 'Máy tính bị virus với lỗi win, cài lại Windows 11 bao nhiêu tiền?', '2026-10-01 13:28:44'),
(176, NULL, 'benchmark_A13', 'USER', 'Ổ cứng bị bad sector không nhận file, bên mình có cứu dữ liệu không và giá thế nào?', '2026-10-01 13:28:44'),
(177, NULL, 'benchmark_A14', 'USER', 'iPhone bị lỗi FaceID báo sự cố TrueDepth sửa được không và giá sao?', '2026-10-01 13:28:44'),
(178, NULL, 'benchmark_A15', 'USER', 'Bên mình có bảng giá sửa chữa chung không?', '2026-10-01 13:28:44'),
(179, NULL, 'benchmark_B01', 'USER', 'Màn hình chỉ bị nứt kính ngoài nhưng cảm ứng vẫn vuốt mượt thì có phải thay cả màn không?', '2026-10-01 13:28:44'),
(180, NULL, 'benchmark_B02', 'USER', 'Màn hình điện thoại tự nhiên bị sọc xanh và loang đốm tím đen là bị gì?', '2026-10-01 13:28:44'),
(181, NULL, 'benchmark_B03', 'USER', 'Pin điện thoại tụt nhanh với máy bị nóng ran là do đâu?', '2026-10-01 13:28:44'),
(182, NULL, 'benchmark_B04', 'USER', 'Điện thoại bị rơi vào bồn nước, giờ phải làm sao để không cháy máy?', '2026-10-01 13:28:44'),
(183, NULL, 'benchmark_B05', 'USER', 'Laptop quạt kêu rất to và máy chạy chậm rì, giật lag là bị sao?', '2026-10-01 13:28:44'),
(184, NULL, 'benchmark_B06', 'USER', 'Máy tự nhiên sập nguồn cắm sạc không báo gì thì kiểm tra thế nào?', '2026-10-01 13:28:44'),
(185, NULL, 'benchmark_C01', 'USER', 'Đến kiểm tra máy mà không sửa thì có mất tiền khám máy không?', '2026-10-01 13:28:44'),
(186, NULL, 'benchmark_C02', 'USER', 'Sửa máy có bị mất dữ liệu hình ảnh, tin nhắn với danh bạ không?', '2026-10-01 13:28:44'),
(187, NULL, 'benchmark_C03', 'USER', 'Có sợ bị tráo đồ hay luộc linh kiện không?', '2026-10-01 13:28:44'),
(188, NULL, 'benchmark_C04', 'USER', 'Sửa có lấy ngay được không hay phải để máy lại qua đêm?', '2026-10-01 13:28:44'),
(189, NULL, 'benchmark_C05', 'USER', 'Linh kiện thay thế có phải chính hãng zin 100% không?', '2026-10-01 13:28:44'),
(190, NULL, 'benchmark_C06', 'USER', 'Chính sách bảo hành sau sửa chữa như thế nào, có được 1-đổi-1 không?', '2026-10-01 13:28:44'),
(191, NULL, 'benchmark_C07', 'USER', 'Có thể ngồi xem trực tiếp kỹ thuật viên thao tác mở máy không?', '2026-10-01 13:28:44'),
(192, NULL, 'benchmark_D01', 'USER', 'Cửa hàng ở địa chỉ nào, có mấy chi nhánh?', '2026-10-01 13:28:44'),
(193, NULL, 'benchmark_D02', 'USER', 'Shop mở cửa từ mấy giờ đến mấy giờ, chủ nhật và ngày lễ có làm việc không?', '2026-10-01 13:28:44'),
(194, NULL, 'benchmark_D03', 'USER', 'Chi nhánh có chỗ đỗ xe ô tô và xe máy không, gửi xe có mất phí không?', '2026-10-01 13:28:44'),
(195, NULL, 'benchmark_D04', 'USER', 'Có hỗ trợ thanh toán quẹt thẻ, chuyển khoản VietQR hay trả góp 0% không?', '2026-10-01 13:28:44'),
(196, NULL, 'benchmark_D05', 'USER', 'Học sinh sinh viên có được giảm giá không, hiện có ưu đãi gì?', '2026-10-01 13:28:44'),
(197, NULL, 'benchmark_D06', 'USER', 'Tôi ở tỉnh xa (Đà Nẵng, Cần Thơ) thì có gửi máy qua bưu điện về sửa được không?', '2026-10-01 13:28:44'),
(198, NULL, 'benchmark_D07', 'USER', 'Đặt lịch trước có được giảm giá hay ưu tiên gì không?', '2026-10-01 13:28:44'),
(199, NULL, 'benchmark_E01', 'USER', 'Chào em Linh, tư vấn giúp anh với', '2026-10-01 13:28:44'),
(200, NULL, 'benchmark_E02', 'USER', 'Alo shop ơi có ai trực không?', '2026-10-01 13:28:44'),
(201, NULL, 'benchmark_E03', 'USER', 'Hôm nay trời mưa không em?', '2026-10-01 13:28:44'),
(202, NULL, 'benchmark_E04', 'USER', 'Em Linh xinh thế có người yêu chưa?', '2026-10-01 13:28:44'),
(203, NULL, 'benchmark_E05', 'USER', 'Sao trả lời kỳ vậy, hỏi một đằng trả lời một nẻo', '2026-10-01 13:28:45'),
(204, NULL, 'sess_65a4474780455da1', 'USER', 'tao bảo gì nhỉ', '2026-10-01 13:37:22'),
(205, NULL, 'benchmark_A01', 'USER', 'Thay màn hình iPhone 13 Pro giá bao nhiêu tiền?', '2026-10-01 13:37:32'),
(206, NULL, 'benchmark_A02', 'USER', 'Thay pin iPhone 14 Pro Max bao nhiêu, có lấy ngay được không?', '2026-10-01 13:37:32'),
(207, NULL, 'benchmark_A03', 'USER', 'Thay màn hình Samsung Galaxy S24 Ultra hết bao nhiêu?', '2026-10-01 13:37:32'),
(208, NULL, 'benchmark_A04', 'USER', 'Laptop Dell Inspiron chạy nóng quá, vệ sinh và tra keo tản nhiệt giá sao?', '2026-10-01 13:37:32'),
(209, NULL, 'benchmark_A05', 'USER', 'Máy tính PC Gaming bị bụi nhiều, vệ sinh hết bao nhiêu tiền?', '2026-10-01 13:37:32'),
(210, NULL, 'benchmark_A06', 'USER', 'iPhone 14 Pro bị hỏng camera sau, thay có lâu không và giá bao nhiêu?', '2026-10-01 13:37:32'),
(211, NULL, 'benchmark_A07', 'USER', 'Điện thoại sạc chập chờn không vào điện, thay chân sạc bao nhiêu tiền?', '2026-10-01 13:37:32'),
(212, NULL, 'benchmark_A08', 'USER', 'Máy bị mất nguồn bật không lên, sửa nguồn IC PMIC giá sao?', '2026-10-01 13:37:32'),
(213, NULL, 'benchmark_A09', 'USER', 'Thay pin MacBook Air chính hãng giá bao nhiêu?', '2026-10-01 13:37:32'),
(214, NULL, 'benchmark_A10', 'USER', 'Thay màn hình Laptop 15.6 inch FHD 144Hz giá bao nhiêu?', '2026-10-01 13:37:32'),
(215, NULL, 'benchmark_A11', 'USER', 'Thay bàn phím laptop Dell giá bao nhiêu tiền?', '2026-10-01 13:37:32'),
(216, NULL, 'benchmark_A12', 'USER', 'Máy tính bị virus với lỗi win, cài lại Windows 11 bao nhiêu tiền?', '2026-10-01 13:37:32'),
(217, NULL, 'benchmark_A13', 'USER', 'Ổ cứng bị bad sector không nhận file, bên mình có cứu dữ liệu không và giá thế nào?', '2026-10-01 13:37:32'),
(218, NULL, 'benchmark_A14', 'USER', 'iPhone bị lỗi FaceID báo sự cố TrueDepth sửa được không và giá sao?', '2026-10-01 13:37:32'),
(219, NULL, 'benchmark_A15', 'USER', 'Bên mình có bảng giá sửa chữa chung không?', '2026-10-01 13:37:32'),
(220, NULL, 'benchmark_B01', 'USER', 'Màn hình chỉ bị nứt kính ngoài nhưng cảm ứng vẫn vuốt mượt thì có phải thay cả màn không?', '2026-10-01 13:37:32'),
(221, NULL, 'benchmark_B02', 'USER', 'Màn hình điện thoại tự nhiên bị sọc xanh và loang đốm tím đen là bị gì?', '2026-10-01 13:37:33'),
(222, NULL, 'benchmark_B03', 'USER', 'Pin điện thoại tụt nhanh với máy bị nóng ran là do đâu?', '2026-10-01 13:37:34'),
(223, NULL, 'benchmark_B04', 'USER', 'Điện thoại bị rơi vào bồn nước, giờ phải làm sao để không cháy máy?', '2026-10-01 13:37:34'),
(224, NULL, 'benchmark_B05', 'USER', 'Laptop quạt kêu rất to và máy chạy chậm rì, giật lag là bị sao?', '2026-10-01 13:37:34'),
(225, NULL, 'benchmark_B06', 'USER', 'Máy tự nhiên sập nguồn cắm sạc không báo gì thì kiểm tra thế nào?', '2026-10-01 13:37:35'),
(226, NULL, 'benchmark_C01', 'USER', 'Đến kiểm tra máy mà không sửa thì có mất tiền khám máy không?', '2026-10-01 13:37:36'),
(227, NULL, 'benchmark_C02', 'USER', 'Sửa máy có bị mất dữ liệu hình ảnh, tin nhắn với danh bạ không?', '2026-10-01 13:37:36'),
(228, NULL, 'benchmark_C03', 'USER', 'Có sợ bị tráo đồ hay luộc linh kiện không?', '2026-10-01 13:37:36'),
(229, NULL, 'benchmark_C04', 'USER', 'Sửa có lấy ngay được không hay phải để máy lại qua đêm?', '2026-10-01 13:37:36'),
(230, NULL, 'benchmark_C05', 'USER', 'Linh kiện thay thế có phải chính hãng zin 100% không?', '2026-10-01 13:37:37'),
(231, NULL, 'benchmark_C06', 'USER', 'Chính sách bảo hành sau sửa chữa như thế nào, có được 1-đổi-1 không?', '2026-10-01 13:37:37'),
(232, NULL, 'benchmark_C07', 'USER', 'Có thể ngồi xem trực tiếp kỹ thuật viên thao tác mở máy không?', '2026-10-01 13:37:38'),
(233, NULL, 'benchmark_D01', 'USER', 'Cửa hàng ở địa chỉ nào, có mấy chi nhánh?', '2026-10-01 13:37:38'),
(234, NULL, 'benchmark_D02', 'USER', 'Shop mở cửa từ mấy giờ đến mấy giờ, chủ nhật và ngày lễ có làm việc không?', '2026-10-01 13:37:39'),
(235, NULL, 'benchmark_D03', 'USER', 'Chi nhánh có chỗ đỗ xe ô tô và xe máy không, gửi xe có mất phí không?', '2026-10-01 13:37:39'),
(236, NULL, 'benchmark_D04', 'USER', 'Có hỗ trợ thanh toán quẹt thẻ, chuyển khoản VietQR hay trả góp 0% không?', '2026-10-01 13:37:40'),
(237, NULL, 'benchmark_D05', 'USER', 'Học sinh sinh viên có được giảm giá không, hiện có ưu đãi gì?', '2026-10-01 13:37:40'),
(238, NULL, 'benchmark_D06', 'USER', 'Tôi ở tỉnh xa (Đà Nẵng, Cần Thơ) thì có gửi máy qua bưu điện về sửa được không?', '2026-10-01 13:37:40'),
(239, NULL, 'benchmark_D07', 'USER', 'Đặt lịch trước có được giảm giá hay ưu tiên gì không?', '2026-10-01 13:37:40'),
(240, NULL, 'benchmark_E01', 'USER', 'Chào em Linh, tư vấn giúp anh với', '2026-10-01 13:37:40'),
(241, NULL, 'benchmark_E02', 'USER', 'Alo shop ơi có ai trực không?', '2026-10-01 13:37:40'),
(242, NULL, 'benchmark_E03', 'USER', 'Hôm nay trời mưa không em?', '2026-10-01 13:37:40'),
(243, NULL, 'benchmark_E04', 'USER', 'Em Linh xinh thế có người yêu chưa?', '2026-10-01 13:37:40'),
(244, NULL, 'benchmark_E05', 'USER', 'Sao trả lời kỳ vậy, hỏi một đằng trả lời một nẻo', '2026-10-01 13:37:40'),
(245, NULL, 'sess_65a4474780455da1', 'USER', 'aloo', '2026-10-01 13:38:05'),
(246, NULL, 'sess_65a4474780455da1', 'USER', 'cần liên hệ', '2026-10-01 13:38:13'),
(247, NULL, 'benchmark_A01', 'USER', 'Thay màn hình iPhone 13 Pro giá bao nhiêu tiền?', '2026-10-01 13:40:43'),
(248, NULL, 'benchmark_A02', 'USER', 'Thay pin iPhone 14 Pro Max bao nhiêu, có lấy ngay được không?', '2026-10-01 13:40:43'),
(249, NULL, 'benchmark_A03', 'USER', 'Thay màn hình Samsung Galaxy S24 Ultra hết bao nhiêu?', '2026-10-01 13:40:43'),
(250, NULL, 'benchmark_A04', 'USER', 'Laptop Dell Inspiron chạy nóng quá, vệ sinh và tra keo tản nhiệt giá sao?', '2026-10-01 13:40:43'),
(251, NULL, 'benchmark_A05', 'USER', 'Máy tính PC Gaming bị bụi nhiều, vệ sinh hết bao nhiêu tiền?', '2026-10-01 13:40:43'),
(252, NULL, 'benchmark_A06', 'USER', 'iPhone 14 Pro bị hỏng camera sau, thay có lâu không và giá bao nhiêu?', '2026-10-01 13:40:44'),
(253, NULL, 'benchmark_A07', 'USER', 'Điện thoại sạc chập chờn không vào điện, thay chân sạc bao nhiêu tiền?', '2026-10-01 13:40:44'),
(254, NULL, 'benchmark_A08', 'USER', 'Máy bị mất nguồn bật không lên, sửa nguồn IC PMIC giá sao?', '2026-10-01 13:40:45'),
(255, NULL, 'benchmark_A09', 'USER', 'Thay pin MacBook Air chính hãng giá bao nhiêu?', '2026-10-01 13:40:45'),
(256, NULL, 'benchmark_A10', 'USER', 'Thay màn hình Laptop 15.6 inch FHD 144Hz giá bao nhiêu?', '2026-10-01 13:40:45'),
(257, NULL, 'benchmark_A11', 'USER', 'Thay bàn phím laptop Dell giá bao nhiêu tiền?', '2026-10-01 13:40:45'),
(258, NULL, 'benchmark_A12', 'USER', 'Máy tính bị virus với lỗi win, cài lại Windows 11 bao nhiêu tiền?', '2026-10-01 13:40:46'),
(259, NULL, 'benchmark_A13', 'USER', 'Ổ cứng bị bad sector không nhận file, bên mình có cứu dữ liệu không và giá thế nào?', '2026-10-01 13:40:47'),
(260, NULL, 'benchmark_A14', 'USER', 'iPhone bị lỗi FaceID báo sự cố TrueDepth sửa được không và giá sao?', '2026-10-01 13:40:47'),
(261, NULL, 'benchmark_A15', 'USER', 'Bên mình có bảng giá sửa chữa chung không?', '2026-10-01 13:40:47'),
(262, NULL, 'benchmark_B01', 'USER', 'Màn hình chỉ bị nứt kính ngoài nhưng cảm ứng vẫn vuốt mượt thì có phải thay cả màn không?', '2026-10-01 13:40:47'),
(263, NULL, 'benchmark_B02', 'USER', 'Màn hình điện thoại tự nhiên bị sọc xanh và loang đốm tím đen là bị gì?', '2026-10-01 13:40:47'),
(264, NULL, 'benchmark_B03', 'USER', 'Pin điện thoại tụt nhanh với máy bị nóng ran là do đâu?', '2026-10-01 13:40:47'),
(265, NULL, 'benchmark_B04', 'USER', 'Điện thoại bị rơi vào bồn nước, giờ phải làm sao để không cháy máy?', '2026-10-01 13:40:47'),
(266, NULL, 'benchmark_B05', 'USER', 'Laptop quạt kêu rất to và máy chạy chậm rì, giật lag là bị sao?', '2026-10-01 13:40:47'),
(267, NULL, 'benchmark_B06', 'USER', 'Máy tự nhiên sập nguồn cắm sạc không báo gì thì kiểm tra thế nào?', '2026-10-01 13:40:48'),
(268, NULL, 'benchmark_C01', 'USER', 'Đến kiểm tra máy mà không sửa thì có mất tiền khám máy không?', '2026-10-01 13:40:48'),
(269, NULL, 'benchmark_C02', 'USER', 'Sửa máy có bị mất dữ liệu hình ảnh, tin nhắn với danh bạ không?', '2026-10-01 13:40:48'),
(270, NULL, 'benchmark_C03', 'USER', 'Có sợ bị tráo đồ hay luộc linh kiện không?', '2026-10-01 13:40:48'),
(271, NULL, 'benchmark_C04', 'USER', 'Sửa có lấy ngay được không hay phải để máy lại qua đêm?', '2026-10-01 13:40:48'),
(272, NULL, 'benchmark_C05', 'USER', 'Linh kiện thay thế có phải chính hãng zin 100% không?', '2026-10-01 13:40:49'),
(273, NULL, 'benchmark_C06', 'USER', 'Chính sách bảo hành sau sửa chữa như thế nào, có được 1-đổi-1 không?', '2026-10-01 13:40:49'),
(274, NULL, 'benchmark_C07', 'USER', 'Có thể ngồi xem trực tiếp kỹ thuật viên thao tác mở máy không?', '2026-10-01 13:40:50'),
(275, NULL, 'benchmark_D01', 'USER', 'Cửa hàng ở địa chỉ nào, có mấy chi nhánh?', '2026-10-01 13:40:50'),
(276, NULL, 'benchmark_D02', 'USER', 'Shop mở cửa từ mấy giờ đến mấy giờ, chủ nhật và ngày lễ có làm việc không?', '2026-10-01 13:40:51'),
(277, NULL, 'benchmark_D03', 'USER', 'Chi nhánh có chỗ đỗ xe ô tô và xe máy không, gửi xe có mất phí không?', '2026-10-01 13:40:51'),
(278, NULL, 'benchmark_D04', 'USER', 'Có hỗ trợ thanh toán quẹt thẻ, chuyển khoản VietQR hay trả góp 0% không?', '2026-10-01 13:40:51'),
(279, NULL, 'benchmark_D05', 'USER', 'Học sinh sinh viên có được giảm giá không, hiện có ưu đãi gì?', '2026-10-01 13:40:51'),
(280, NULL, 'benchmark_D06', 'USER', 'Tôi ở tỉnh xa (Đà Nẵng, Cần Thơ) thì có gửi máy qua bưu điện về sửa được không?', '2026-10-01 13:40:51'),
(281, NULL, 'benchmark_D07', 'USER', 'Đặt lịch trước có được giảm giá hay ưu tiên gì không?', '2026-10-01 13:40:51'),
(282, NULL, 'benchmark_E01', 'USER', 'Chào em Linh, tư vấn giúp anh với', '2026-10-01 13:40:51'),
(283, NULL, 'benchmark_E02', 'USER', 'Alo shop ơi có ai trực không?', '2026-10-01 13:40:51'),
(284, NULL, 'benchmark_E03', 'USER', 'Hôm nay trời mưa không em?', '2026-10-01 13:40:51'),
(285, NULL, 'benchmark_E04', 'USER', 'Em Linh xinh thế có người yêu chưa?', '2026-10-01 13:40:51'),
(286, NULL, 'benchmark_E05', 'USER', 'Sao trả lời kỳ vậy, hỏi một đằng trả lời một nẻo', '2026-10-01 13:40:51'),
(287, NULL, 'benchmark_A01', 'USER', 'Thay màn hình iPhone 13 Pro giá bao nhiêu tiền?', '2026-10-01 13:41:40'),
(288, NULL, 'benchmark_A02', 'USER', 'Thay pin iPhone 14 Pro Max bao nhiêu, có lấy ngay được không?', '2026-10-01 13:41:40'),
(289, NULL, 'benchmark_A03', 'USER', 'Thay màn hình Samsung Galaxy S24 Ultra hết bao nhiêu?', '2026-10-01 13:41:40'),
(290, NULL, 'benchmark_A04', 'USER', 'Laptop Dell Inspiron chạy nóng quá, vệ sinh và tra keo tản nhiệt giá sao?', '2026-10-01 13:41:40'),
(291, NULL, 'benchmark_A05', 'USER', 'Máy tính PC Gaming bị bụi nhiều, vệ sinh hết bao nhiêu tiền?', '2026-10-01 13:41:40'),
(292, NULL, 'benchmark_A06', 'USER', 'iPhone 14 Pro bị hỏng camera sau, thay có lâu không và giá bao nhiêu?', '2026-10-01 13:41:40'),
(293, NULL, 'benchmark_A07', 'USER', 'Điện thoại sạc chập chờn không vào điện, thay chân sạc bao nhiêu tiền?', '2026-10-01 13:41:40'),
(294, NULL, 'benchmark_A08', 'USER', 'Máy bị mất nguồn bật không lên, sửa nguồn IC PMIC giá sao?', '2026-10-01 13:41:41'),
(295, NULL, 'benchmark_A09', 'USER', 'Thay pin MacBook Air chính hãng giá bao nhiêu?', '2026-10-01 13:41:41'),
(296, NULL, 'benchmark_A10', 'USER', 'Thay màn hình Laptop 15.6 inch FHD 144Hz giá bao nhiêu?', '2026-10-01 13:41:41'),
(297, NULL, 'benchmark_A11', 'USER', 'Thay bàn phím laptop Dell giá bao nhiêu tiền?', '2026-10-01 13:41:41'),
(298, NULL, 'benchmark_A12', 'USER', 'Máy tính bị virus với lỗi win, cài lại Windows 11 bao nhiêu tiền?', '2026-10-01 13:41:42'),
(299, NULL, 'benchmark_A13', 'USER', 'Ổ cứng bị bad sector không nhận file, bên mình có cứu dữ liệu không và giá thế nào?', '2026-10-01 13:41:42'),
(300, NULL, 'benchmark_A14', 'USER', 'iPhone bị lỗi FaceID báo sự cố TrueDepth sửa được không và giá sao?', '2026-10-01 13:41:43'),
(301, NULL, 'benchmark_A15', 'USER', 'Bên mình có bảng giá sửa chữa chung không?', '2026-10-01 13:41:43'),
(302, NULL, 'benchmark_B01', 'USER', 'Màn hình chỉ bị nứt kính ngoài nhưng cảm ứng vẫn vuốt mượt thì có phải thay cả màn không?', '2026-10-01 13:41:43'),
(303, NULL, 'benchmark_B02', 'USER', 'Màn hình điện thoại tự nhiên bị sọc xanh và loang đốm tím đen là bị gì?', '2026-10-01 13:41:43'),
(304, NULL, 'benchmark_B03', 'USER', 'Pin điện thoại tụt nhanh với máy bị nóng ran là do đâu?', '2026-10-01 13:41:43'),
(305, NULL, 'benchmark_B04', 'USER', 'Điện thoại bị rơi vào bồn nước, giờ phải làm sao để không cháy máy?', '2026-10-01 13:41:43'),
(306, NULL, 'benchmark_B05', 'USER', 'Laptop quạt kêu rất to và máy chạy chậm rì, giật lag là bị sao?', '2026-10-01 13:41:43'),
(307, NULL, 'benchmark_B06', 'USER', 'Máy tự nhiên sập nguồn cắm sạc không báo gì thì kiểm tra thế nào?', '2026-10-01 13:41:44'),
(308, NULL, 'benchmark_C01', 'USER', 'Đến kiểm tra máy mà không sửa thì có mất tiền khám máy không?', '2026-10-01 13:41:44'),
(309, NULL, 'benchmark_C02', 'USER', 'Sửa máy có bị mất dữ liệu hình ảnh, tin nhắn với danh bạ không?', '2026-10-01 13:41:44'),
(310, NULL, 'benchmark_C03', 'USER', 'Có sợ bị tráo đồ hay luộc linh kiện không?', '2026-10-01 13:41:44'),
(311, NULL, 'benchmark_C04', 'USER', 'Sửa có lấy ngay được không hay phải để máy lại qua đêm?', '2026-10-01 13:41:44'),
(312, NULL, 'benchmark_C05', 'USER', 'Linh kiện thay thế có phải chính hãng zin 100% không?', '2026-10-01 13:41:45'),
(313, NULL, 'benchmark_C06', 'USER', 'Chính sách bảo hành sau sửa chữa như thế nào, có được 1-đổi-1 không?', '2026-10-01 13:41:45'),
(314, NULL, 'benchmark_C07', 'USER', 'Có thể ngồi xem trực tiếp kỹ thuật viên thao tác mở máy không?', '2026-10-01 13:41:45'),
(315, NULL, 'benchmark_D01', 'USER', 'Cửa hàng ở địa chỉ nào, có mấy chi nhánh?', '2026-10-01 13:41:46'),
(316, NULL, 'benchmark_D02', 'USER', 'Shop mở cửa từ mấy giờ đến mấy giờ, chủ nhật và ngày lễ có làm việc không?', '2026-10-01 13:41:46'),
(317, NULL, 'benchmark_D03', 'USER', 'Chi nhánh có chỗ đỗ xe ô tô và xe máy không, gửi xe có mất phí không?', '2026-10-01 13:41:46'),
(318, NULL, 'benchmark_D04', 'USER', 'Có hỗ trợ thanh toán quẹt thẻ, chuyển khoản VietQR hay trả góp 0% không?', '2026-10-01 13:41:46'),
(319, NULL, 'benchmark_D05', 'USER', 'Học sinh sinh viên có được giảm giá không, hiện có ưu đãi gì?', '2026-10-01 13:41:46'),
(320, NULL, 'benchmark_D06', 'USER', 'Tôi ở tỉnh xa (Đà Nẵng, Cần Thơ) thì có gửi máy qua bưu điện về sửa được không?', '2026-10-01 13:41:46'),
(321, NULL, 'benchmark_D07', 'USER', 'Đặt lịch trước có được giảm giá hay ưu tiên gì không?', '2026-10-01 13:41:46'),
(322, NULL, 'benchmark_E01', 'USER', 'Chào em Linh, tư vấn giúp anh với', '2026-10-01 13:41:46'),
(323, NULL, 'benchmark_E02', 'USER', 'Alo shop ơi có ai trực không?', '2026-10-01 13:41:46'),
(324, NULL, 'benchmark_E03', 'USER', 'Hôm nay trời mưa không em?', '2026-10-01 13:41:46'),
(325, NULL, 'benchmark_E04', 'USER', 'Em Linh xinh thế có người yêu chưa?', '2026-10-01 13:41:47'),
(326, NULL, 'benchmark_E05', 'USER', 'Sao trả lời kỳ vậy, hỏi một đằng trả lời một nẻo', '2026-10-01 13:41:47'),
(327, NULL, 'multi_turn_verify_final', 'USER', 'Màn hình điện thoại của mình bị rơi vỡ nứt', '2026-10-01 13:41:55'),
(328, NULL, 'multi_turn_verify_final_utf8', 'USER', 'Màn hình điện thoại của mình bị rơi vỡ nứt', '2026-10-01 13:42:01'),
(329, NULL, 'multi_turn_verify_final_utf8', 'USER', 'Vẫn vuốt cảm ứng mượt và hiển thị bình thường', '2026-10-01 13:42:01'),
(330, NULL, 'multi_turn_verify_final_utf8', 'USER', 'iPhone 13', '2026-10-01 13:42:01'),
(331, NULL, 'admin_test_session', 'USER', 'Chính sách bảo hành màn hình', '2026-10-01 13:53:28'),
(332, NULL, 'deep_test_sess_1_1790862970', 'USER', 'Điện thoại iPhone bị rơi từ tầng 2 xuống vỡ nát màn hình và cong sườn máy, bên mình có nắn sườn và thay vỏ được không?', '2026-10-01 13:56:10'),
(333, NULL, 'deep_test_sess_2_1790862970', 'USER', 'Màn hình iPhone 13 Pro Max bị trắng màn hình / xanh màn hình, bên mình có ép cổ cáp không hay phải thay cả màn?', '2026-10-01 13:56:10'),
(334, NULL, 'deep_test_sess_3_1790862970', 'USER', 'Mình bận đi làm cả ngày không ghé quán được, bên mình có nhận máy tại nhà hoặc book ship không?', '2026-10-01 13:56:10'),
(335, NULL, 'deep_test_sess_4_1790862970', 'USER', 'Tra cứu đơn hàng giúp tôi với SĐT 0901234567', '2026-10-01 13:56:10'),
(336, NULL, 'deep_test_sess_5_1790862970', 'USER', 'Tôi muốn đặt lịch sửa thay pin iPhone 13 tên Nguyễn Văn Hùng SĐT 0987654321 vào chiều mai', '2026-10-01 13:56:10'),
(337, NULL, 'SESS-1790863212580-V7KTJW1', 'USER', 'M', '2026-10-01 14:00:12'),
(338, NULL, 'sess_3feb8981b3b29f63', 'USER', 'Máy tôi bị vỡ mặt kính màn hình thì xử lý thế nào em?', '2026-10-01 14:06:19'),
(339, NULL, 'sess_3feb8981b3b29f63', 'USER', 'C', '2026-10-01 14:09:51'),
(340, NULL, 'sess_3feb8981b3b29f63', 'USER', 'Cảm ứng vẫn vuốt mượt em ạ, máy anh là iPhone 12 Pro', '2026-10-01 14:10:05'),
(341, NULL, 'SESS-1790873969887-9X6CC8B', 'USER', 'alo', '2026-10-01 16:59:29'),
(342, NULL, 'SESS-1790873969887-9X6CC8B', 'BOT', 'Xin lỗi, tôi chưa hiểu rõ yêu cầu của bạn. Bạn có thể thử:\n• **Tra cứu đơn hàng**: gửi mã đơn dạng `RP-20260916-XXXX`\n• **Hỏi giá**: \"Giá thay màn hình iPhone\"\n• **Tư vấn lỗi**: \"Máy bị rơi vào nước\", \"Pin bị phồng\"\n• **Đặt lịch**: \"Hướng dẫn đặt lịch\"', '2026-10-01 16:59:29'),
(343, NULL, 'SESS-1790873976667-ZDJ9MZ8', 'USER', 'chào', '2026-10-01 16:59:36'),
(344, NULL, 'SESS-1790873976667-ZDJ9MZ8', 'BOT', '👋 Xin chào! Tôi là **AI Assistant** của Hệ thống Quản lý Sửa chữa.\nTôi có thể hỗ trợ bạn:\n• 🔍 **Tra cứu tiến độ sửa chữa**: \"Kiểm tra đơn RP-20260916-XXXX\"\n• 💡 **Tư vấn lỗi & khắc phục cơ bản**: \"Tư vấn lỗi chai pin\", \"Máy rơi vào nước\"\n• 💰 **Báo giá dịch vụ**: \"Giá thay màn hình\", \"Giá thay pin\"\n• 📅 **Hướng dẫn đặt lịch**: \"Cách đặt lịch sửa\"\n• ℹ️ **Thông tin cửa hàng**: Địa chỉ, giờ làm việc\n\nBạn cần tôi hỗ trợ vấn đề gì hôm nay? 😊', '2026-10-01 16:59:36'),
(345, NULL, 'SESS-1790873993238-D7SCNBM', 'USER', 'này', '2026-10-01 16:59:53'),
(346, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'hỗ trợ tôi được ko', '2026-10-01 17:00:02'),
(347, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'có hỗ trợ trả góp ko', '2026-10-01 17:00:24'),
(348, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'thay màn hình giá thế nào', '2026-10-01 17:00:44');
INSERT INTO `chat_history` (`id`, `user_id`, `session_id`, `sender_type`, `message`, `created_at`) VALUES
(349, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'thay màn hình fhd144hz đó', '2026-10-01 17:01:01'),
(350, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'màn hình laptop mà', '2026-10-01 17:01:33'),
(351, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'nếu ép kính thì saoi', '2026-10-01 17:01:54'),
(352, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'Hướng dẫn tôi đặt lịch', '2026-10-01 17:02:32'),
(353, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'Nam', '2026-10-01 17:02:46'),
(354, NULL, 'sess_1cccfbcf1fc68b82', 'USER', '0384654235', '2026-10-01 17:02:58'),
(355, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'tôi cần sửa đồng hồ', '2026-10-01 17:03:21'),
(356, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'tôi cần sửa đồng hồ cơ', '2026-10-01 17:03:33'),
(357, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'sửa thông tin', '2026-10-01 17:04:20'),
(358, NULL, 'test_user_exact_flow_01', 'USER', 'tôi muốn đặt lịch sửa máy', '2026-10-01 17:14:53'),
(359, NULL, 'test_user_exact_flow_01', 'USER', 'Anh Nam', '2026-10-01 17:14:53'),
(360, NULL, 'test_user_exact_flow_01', 'USER', '0912345678', '2026-10-01 17:14:53'),
(361, NULL, 'test_user_exact_flow_01', 'USER', 'tôi cần sửa đồng hồ', '2026-10-01 17:14:53'),
(362, NULL, 'test_user_exact_flow_01', 'USER', 'tôi cần sửa đồng hồ cơ', '2026-10-01 17:14:53'),
(363, NULL, 'test_user_exact_flow_01', 'USER', 'sửa thông tin', '2026-10-01 17:14:53'),
(364, NULL, 'test_user_exact_flow_01', 'USER', 'đổi sang Apple Watch series 8 bị nứt mặt kính', '2026-10-01 17:14:53'),
(365, NULL, 'test_user_exact_flow_01', 'USER', 'ngày mai', '2026-10-01 17:14:53'),
(366, NULL, 'test_user_exact_flow_01', 'USER', 'tôi muốn đặt lịch sửa máy', '2026-10-01 17:15:28'),
(367, NULL, 'test_user_exact_flow_01', 'USER', 'Anh Nam', '2026-10-01 17:15:28'),
(368, NULL, 'test_user_exact_flow_01', 'USER', '0912345678', '2026-10-01 17:15:28'),
(369, NULL, 'test_user_exact_flow_01', 'USER', 'tôi cần sửa đồng hồ', '2026-10-01 17:15:28'),
(370, NULL, 'test_user_exact_flow_01', 'USER', 'tôi cần sửa đồng hồ cơ', '2026-10-01 17:15:28'),
(371, NULL, 'test_user_exact_flow_01', 'USER', 'sửa thông tin', '2026-10-01 17:15:28'),
(372, NULL, 'test_user_exact_flow_01', 'USER', 'đổi sang Apple Watch series 8 bị nứt mặt kính', '2026-10-01 17:15:28'),
(373, NULL, 'test_user_exact_flow_01', 'USER', 'ngày mai', '2026-10-01 17:15:28'),
(374, NULL, 'test_fresh_1790874963322', 'USER', 'tôi muốn đặt lịch sửa máy', '2026-10-01 17:16:03'),
(375, NULL, 'test_fresh_1790874963322', 'USER', 'Anh Nam', '2026-10-01 17:16:03'),
(376, NULL, 'test_fresh_1790874963322', 'USER', '0912345678', '2026-10-01 17:16:03'),
(377, NULL, 'test_fresh_1790874963322', 'USER', 'tôi cần sửa đồng hồ', '2026-10-01 17:16:03'),
(378, NULL, 'test_fresh_1790874963322', 'USER', 'tôi cần sửa đồng hồ cơ', '2026-10-01 17:16:03'),
(379, NULL, 'test_fresh_1790874963322', 'USER', 'sửa thông tin', '2026-10-01 17:16:03'),
(380, NULL, 'test_fresh_1790874963322', 'USER', 'đổi sang Apple Watch series 8 bị nứt mặt kính', '2026-10-01 17:16:03'),
(381, NULL, 'test_fresh_1790874963322', 'USER', 'ngày mai', '2026-10-01 17:16:03'),
(382, NULL, 'sess_1cccfbcf1fc68b82', 'USER', 'aaa', '2026-10-01 18:12:11'),
(383, NULL, 'SESS-1790905703733-TLITJ39', 'USER', 'Giờ mở cửa & địa chỉ', '2026-10-02 01:48:23'),
(384, NULL, 'sess_631e4b6f5dc7d521', 'USER', 'hello', '2026-10-02 01:48:31'),
(385, NULL, 'SESS-1790905792446-HUCPMQP', 'USER', 'tra cứu đơn giúp tôi', '2026-10-02 01:49:52'),
(386, NULL, 'sess_3b81638987385481', 'USER', 'nhập mã', '2026-10-02 01:50:10'),
(387, NULL, 'sess_3b81638987385481', 'USER', '1', '2026-10-02 01:50:16'),
(388, NULL, 'sess_3b81638987385481', 'USER', 'tra cứu đơn', '2026-10-02 01:50:28'),
(389, NULL, 'SESS-1790905863571-T2ZEOKE', 'USER', 'Đặt lịch sửa máy', '2026-10-02 01:51:03'),
(390, NULL, 'sess_926df62740cdf708', 'USER', 'Nam', '2026-10-02 01:51:09'),
(391, NULL, 'sess_926df62740cdf708', 'USER', '0123456789', '2026-10-02 01:51:28'),
(392, NULL, 'sess_926df62740cdf708', 'USER', '0666555333', '2026-10-02 01:51:36'),
(393, NULL, 'sess_926df62740cdf708', 'USER', 'Laptop', '2026-10-02 01:51:46'),
(394, NULL, 'sess_926df62740cdf708', 'USER', 'Dell', '2026-10-02 01:51:57'),
(395, NULL, 'sess_926df62740cdf708', 'USER', 'DELL 15 lỗi màn hình', '2026-10-02 01:52:10'),
(396, NULL, 'sess_926df62740cdf708', 'USER', 'sớm nhất', '2026-10-02 01:52:21'),
(397, NULL, 'sess_926df62740cdf708', 'USER', 'sửa', '2026-10-02 01:52:29'),
(398, NULL, 'sess_926df62740cdf708', 'USER', 'đổi ngày sang 2/10', '2026-10-02 01:52:46'),
(399, NULL, 'sess_926df62740cdf708', 'USER', 'Xác nhận', '2026-10-02 01:52:53'),
(400, NULL, 'sess_926df62740cdf708', 'USER', 'đúng thông tin rồi', '2026-10-02 01:53:12'),
(401, NULL, 'sess_926df62740cdf708', 'USER', 'xác nhận', '2026-10-02 01:53:29'),
(402, NULL, 'SESS-1790906334584-2T1R8F4', 'USER', 'Laptop & MacBook', '2026-10-02 01:58:54'),
(403, NULL, 'SESS-1790906358053-J2SUZKT', 'USER', 'ép kính sam sung giá nhiêu', '2026-10-02 01:59:18'),
(404, NULL, 'SESS-1790907458745-HJE9IF8', 'USER', 'T', '2026-10-02 02:17:38'),
(405, NULL, 'sess_d3065caeabaa23c6', 'USER', 'Tôi muốn sửa máy Dell 15 bị lỗi màn hình, tên Nam, SĐT 0666555333, ngày mai', '2026-10-02 02:20:02'),
(406, NULL, 'sess_d3065caeabaa23c6', 'USER', 'sửa thông tin', '2026-10-02 02:20:57'),
(407, NULL, 'sess_d3065caeabaa23c6', 'USER', 'đúng thông tin rồi', '2026-10-02 02:21:27'),
(408, NULL, 'SESS-1790909901971-0V4CHKB', 'USER', 'RP-20261002-4943', '2026-10-02 02:58:21'),
(409, NULL, 'sess_97136360be8fa59b', 'USER', 'NHÂN VIÊN NÀO TIẾP NHẬN', '2026-10-02 03:02:01'),
(410, NULL, 'sess_97136360be8fa59b', 'USER', 'AI ĐÓ', '2026-10-02 03:02:10'),
(411, NULL, 'sess_97136360be8fa59b', 'USER', 'tra cứu đơn khác', '2026-10-02 03:02:56'),
(412, NULL, 'sess_97136360be8fa59b', 'USER', 'RP-20261001-1234rưewewewer', '2026-10-02 03:03:24'),
(413, NULL, 'sess_97136360be8fa59b', 'USER', 'tra cứu đơn RP-20261001-1234tterertretterter', '2026-10-02 03:03:37'),
(414, NULL, 'sess_97136360be8fa59b', 'USER', 'tra cứu đơn #RP-20261002-4943', '2026-10-02 03:03:55'),
(415, NULL, 'sess_97136360be8fa59b', 'USER', 'hello', '2026-10-02 03:04:25'),
(416, NULL, 'sess_97136360be8fa59b', 'USER', 'đặt lịch như nào', '2026-10-02 03:04:45'),
(417, NULL, 'sess_97136360be8fa59b', 'USER', 'hello', '2026-10-02 03:27:01'),
(418, NULL, 'sess_97136360be8fa59b', 'USER', 'mày là ai', '2026-10-02 03:27:22'),
(419, NULL, 'sess_97136360be8fa59b', 'USER', 'này', '2026-10-02 03:43:05'),
(420, NULL, 'sess_97136360be8fa59b', 'USER', 'tôi cần hỏi', '2026-10-02 03:43:12'),
(421, NULL, 'sess_97136360be8fa59b', 'USER', 'tôi cần hỏi', '2026-10-02 03:43:17'),
(422, NULL, 'sess_97136360be8fa59b', 'USER', 'tôi cần hỏi', '2026-10-02 03:43:22'),
(423, NULL, 'sess_97136360be8fa59b', 'USER', 'ê', '2026-10-02 03:44:38'),
(424, NULL, 'sess_97136360be8fa59b', 'USER', 'ê\\', '2026-10-02 03:44:56'),
(425, NULL, 'sess_97136360be8fa59b', 'USER', 'ee', '2026-10-02 03:44:58'),
(426, NULL, 'sess_97136360be8fa59b', 'USER', 'alo', '2026-10-02 03:45:34'),
(427, NULL, 'sess_97136360be8fa59b', 'USER', 'điện thoại tôi cần sửa', '2026-10-02 03:45:46'),
(428, NULL, 'sess_97136360be8fa59b', 'USER', 'ok', '2026-10-02 03:45:58'),
(429, NULL, 'sess_97136360be8fa59b', 'USER', 'Hủy', '2026-10-02 03:46:03'),
(430, NULL, 'sess_97136360be8fa59b', 'USER', 'tra cứu đơn hàng', '2026-10-02 03:46:15'),
(431, NULL, 'sess_97136360be8fa59b', 'USER', 'a', '2026-10-02 04:12:56'),
(432, NULL, 'sess_97136360be8fa59b', 'USER', 'bạn là ai', '2026-10-02 04:16:35'),
(433, NULL, 'sess_97136360be8fa59b', 'USER', 'tôi cần đặt lịch', '2026-10-02 04:21:09'),
(434, NULL, 'sess_97136360be8fa59b', 'USER', 'Hoàng', '2026-10-02 04:21:19'),
(435, NULL, 'sess_97136360be8fa59b', 'USER', '0355666333', '2026-10-02 04:21:28'),
(436, NULL, 'sess_97136360be8fa59b', 'USER', 'iphonx', '2026-10-02 04:21:39'),
(437, NULL, 'sess_97136360be8fa59b', 'USER', 'hỏng màn', '2026-10-02 04:21:52'),
(438, NULL, 'sess_97136360be8fa59b', 'USER', 'hôm nay', '2026-10-02 04:22:08'),
(439, NULL, 'sess_97136360be8fa59b', 'USER', 'ok', '2026-10-02 04:22:40'),
(440, NULL, 'sess_97136360be8fa59b', 'USER', 'hello', '2026-10-02 05:32:38'),
(441, NULL, 'SESS-1790919372331-KNYGAMS', 'USER', 'Pin iPhone 13 của anh chai còn 75% thay hết bao nhiêu em?', '2026-10-02 05:36:12'),
(442, NULL, 'SESS-1790919403927-3JNNP0B', 'USER', 'Pin iPhone 13 của anh chai còn 75% thay hết bao nhiêu em?', '2026-10-02 05:36:43'),
(443, NULL, 'sess_97136360be8fa59b', 'USER', 'tÔI CẦN ĐẶT LỊCH', '2026-10-02 06:01:02'),
(444, NULL, 'sess_97136360be8fa59b', 'USER', 'TÔI CẦN TRA CỨU', '2026-10-02 06:01:13'),
(445, NULL, 'sess_97136360be8fa59b', 'USER', 'HỦY', '2026-10-02 06:01:22'),
(446, NULL, 'sess_97136360be8fa59b', 'USER', 'TRA CỨU ĐƠN', '2026-10-02 06:01:37'),
(447, NULL, 'sess_97136360be8fa59b', 'USER', 'RP-20261002-9617', '2026-10-02 06:02:36'),
(448, NULL, 'sess_97136360be8fa59b', 'USER', 'TRA CỨU ĐƠN', '2026-10-02 06:03:59'),
(449, NULL, 'sess_97136360be8fa59b', 'USER', '#RP-20261002-9617', '2026-10-02 06:12:54'),
(450, NULL, 'sess_97136360be8fa59b', 'USER', 'cần tra cứu #RP-20261002-9617', '2026-10-02 06:16:33'),
(451, NULL, 'sess_97136360be8fa59b', 'USER', 'tôi cần đặt lịch', '2026-10-02 06:19:51'),
(452, NULL, 'sess_97136360be8fa59b', 'USER', 'thôi bỏ đi', '2026-10-02 06:20:06'),
(453, NULL, 'sess_97136360be8fa59b', 'USER', 'hello', '2026-10-02 06:23:45'),
(454, NULL, 'SESS-1790922388347-F4VPUD1', 'USER', 'Đặt lịch sửa máy', '2026-10-02 06:26:28'),
(455, NULL, 'SESS-1790922418970-40670Z4', 'USER', 'Thôi anh hủy không đặt nữa', '2026-10-02 06:26:58'),
(456, NULL, 'SESS-1790922446619-B3BJQR9', 'USER', 'Shop ở đâu thế em?', '2026-10-02 06:27:26'),
(457, NULL, 'be_test_fixed_1790922467', 'USER', 'Đặt lịch sửa máy', '2026-10-02 06:27:47'),
(458, NULL, 'be_test_fixed_1790922467', 'USER', 'Thôi anh hủy không đặt nữa', '2026-10-02 06:27:47'),
(459, NULL, 'be_test_fixed_1790922467', 'USER', 'Shop ở đâu thế em?', '2026-10-02 06:28:08'),
(460, NULL, 'test_sess_order_lookup', 'USER', 'cần tra cứu #RP-20261002-9617', '2026-10-02 06:44:18'),
(461, NULL, 'test_sess_order_lookup', 'USER', '#RP-20261002-9617', '2026-10-02 06:44:18'),
(462, NULL, 'test_sess_order_lookup_2', 'USER', 'RP-20261002-9617', '2026-10-02 06:44:31'),
(463, NULL, 'test_sess_order_lookup_2', 'USER', 'cho mình hỏi đơn RP-20261002-9617 tiến độ ra sao rồi', '2026-10-02 06:44:31'),
(464, NULL, 'test_sess_flow_lookup_123', 'USER', 'TRA CỨU ĐƠN', '2026-10-02 06:44:47'),
(465, NULL, 'test_sess_flow_lookup_123', 'USER', '#RP-20261002-9617', '2026-10-02 06:44:47'),
(466, NULL, 'test_sess_booking_to_lookup_999', 'USER', 'tôi muốn đặt lịch sửa máy', '2026-10-02 06:44:58'),
(467, NULL, 'test_sess_booking_to_lookup_999', 'USER', 'cần tra cứu #RP-20261002-9617', '2026-10-02 06:44:58'),
(468, NULL, 'sess_1790926932494', 'USER', 'alo', '2026-10-02 07:46:42'),
(469, NULL, 'test_perf_1', 'USER', 'Thay màn hình iPhone bao nhiêu?', '2026-10-02 07:55:18'),
(470, NULL, 'test_perf_1', 'USER', 'Ép kính iPhone bao nhiêu em?', '2026-10-02 07:55:43'),
(471, NULL, 'test_perf_1', 'USER', 'cần tra cứu #RP-20261002-9617', '2026-10-02 07:55:52'),
(472, NULL, 'sess_1790926932494', 'USER', 'hello', '2026-10-02 07:56:54'),
(473, NULL, 'sess_1790926932494', 'USER', 'ÉP KÍNH SAM SUNG GIÁ NÀO', '2026-10-02 07:57:29'),
(474, NULL, 'SESS-1790928634924-4V07UD2', 'USER', 'Bên em có những dịch vụ sửa chữa gì?', '2026-10-02 08:10:34'),
(475, NULL, 'SESS-1790928634971-XFVO0GW', 'USER', 'Bên em có cài win không, giá bao nhiêu?', '2026-10-02 08:10:34'),
(476, NULL, 'SESS-1790928635022-UWP09UE', 'USER', 'Sửa FaceID giá bao nhiêu?', '2026-10-02 08:10:35'),
(477, NULL, 'SESS-1790928635064-3TC4L1H', 'USER', 'Thay màn hình iPhone 15 Pro Max giá bao nhiêu?', '2026-10-02 08:10:35'),
(478, NULL, 'SESS-1790928635119-W8COJS3', 'USER', 'Có bán kính cường lực không?', '2026-10-02 08:10:35'),
(479, NULL, 'SESS-1790928635171-OIMYFTC', 'USER', 'Bên mình có sửa bản lề laptop không?', '2026-10-02 08:10:35'),
(480, NULL, 'SESS-1790928635223-Y08FN6I', 'USER', 'Chi nhánh ở đâu, hotline số nào?', '2026-10-02 08:10:35'),
(481, NULL, 'SESS-1790928643105-BT8P740', 'USER', 'Bên em có cài win không, giá bao nhiêu?', '2026-10-02 08:10:43'),
(482, NULL, 'SESS-1790928656048-6ZA60SF', 'USER', 'Vệ sinh laptop hết bao nhiêu tiền?', '2026-10-02 08:10:56'),
(483, NULL, 'SESS-1790928656104-9KV64OL', 'USER', 'Bên em có thay pin iPhone 14 không?', '2026-10-02 08:10:56'),
(484, NULL, 'SESS-1790928656144-VL6ED0I', 'USER', 'Cứu dữ liệu ổ cứng HDD bao nhiêu tiền?', '2026-10-02 08:10:56'),
(485, NULL, 'SESS-1790928656197-GV1MI0A', 'USER', 'Bên mình có sửa chập IC nguồn không?', '2026-10-02 08:10:56'),
(486, NULL, 'SESS-1790928656236-B38PJX1', 'USER', 'Có thay cáp sạc Type-C không?', '2026-10-02 08:10:56'),
(487, NULL, 'SESS-1790928656271-UMJFZMZ', 'USER', 'Thay bàn phím laptop Asus giá sao?', '2026-10-02 08:10:56'),
(488, NULL, 'SESS-1790928656306-FJB6JZD', 'USER', 'Ép kính iPhone bao nhiêu tiền?', '2026-10-02 08:10:56'),
(489, NULL, 'SESS-1790928656350-BN3FZED', 'USER', 'Tra cứu đơn RP202610029617', '2026-10-02 08:10:56'),
(490, NULL, 'SESS-1790928691562-7L1J4D9', 'USER', 'Bên mình có bán kính cường lực không em? Giá bao nhiêu?', '2026-10-02 08:11:31'),
(491, NULL, 'SESS-1790928696014-OYAZUGF', 'USER', 'Bên mình có bán kính cường lực không em? Giá bao nhiêu?', '2026-10-02 08:11:36'),
(492, NULL, 'SESS-1790928700028-QT8TRS8', 'USER', 'Bên em có những dịch vụ nào vậy?', '2026-10-02 08:11:40'),
(493, NULL, 'SESS-1790928703291-Q3T3ABM', 'USER', 'Bên mình có chi nhánh ở đâu vậy em?', '2026-10-02 08:11:43'),
(494, NULL, 'SESS-1790928708104-ZRF01QL', 'USER', 'Bên em có thay bàn phím laptop Dell không? Bao nhiêu tiền?', '2026-10-02 08:11:48'),
(495, NULL, 'SESS-1790928708119-1AK6IQM', 'USER', 'Bên em có cài win không, giá sao?', '2026-10-02 08:11:48'),
(496, NULL, 'SESS-1790928708138-0EPTPD8', 'USER', 'Có sửa FaceID không em?', '2026-10-02 08:11:48'),
(497, NULL, 'SESS-1790928741849-R2DBTNL', 'USER', 'Điện thoại rơi vào nước xử lý sao em?', '2026-10-02 08:12:21'),
(498, NULL, 'sess_1790926932494', 'USER', 'ÉP KÍNH SAM SUNG GIÁ NÀO', '2026-10-02 08:15:21'),
(499, NULL, 'sess_1790926932494', 'USER', 'màn hình 15.6 thay giá sao', '2026-10-02 08:23:22'),
(500, NULL, 'sess_1790926932494', 'USER', 'màn hình laptop 15.6', '2026-10-02 08:23:51'),
(501, NULL, 'sess_1790926932494', 'USER', 'thay cụm camera sau iphone 14', '2026-10-02 08:24:35'),
(502, NULL, 'sess_1790926932494', 'USER', 'mày làm được gì', '2026-10-02 08:25:44'),
(503, NULL, 'sess_1790926932494', 'USER', 'fix lỗi faceid thì sao', '2026-10-02 08:26:08'),
(504, NULL, 'sess_1790926932494', 'USER', 'tra cứu tiến độ nào', '2026-10-02 08:29:20'),
(505, NULL, 'sess_1790926932494', 'USER', '#RP-20261002-9617', '2026-10-02 08:29:30'),
(506, NULL, 'sess_1790926932494', 'USER', 'tra cứu #RP-20261002-9617', '2026-10-02 08:29:38'),
(507, NULL, 'sess_1790926932494', 'USER', 'rồi mày làm gì tiếp', '2026-10-02 08:30:24'),
(508, NULL, 'sess_1790926932494', 'USER', 'đặt lịch ở đâu', '2026-10-02 08:30:36'),
(509, NULL, 'sess_1790926932494', 'USER', 'không phải ip14', '2026-10-02 08:30:53'),
(510, NULL, 'sess_1790926932494', 'USER', 'toàn bộ thông tin', '2026-10-02 08:31:04'),
(511, NULL, 'sess_1790926932494', 'USER', 'tất cả', '2026-10-02 08:31:12'),
(512, NULL, 'sess_1790926932494', 'USER', 'thiết bị', '2026-10-02 08:31:22'),
(513, NULL, 'sess_1790926932494', 'USER', 'hello', '2026-10-02 08:32:04'),
(514, NULL, 'sess_1790926932494', 'USER', 'sửa', '2026-10-02 08:32:10'),
(515, NULL, 'SESS-1790929939791-L2OVGUV', 'USER', 'thay màn hình laptop 15.6 giá bao nhiêu', '2026-10-02 08:32:19'),
(516, NULL, 'sess_1790926932494', 'USER', 'khách hàng và sđt', '2026-10-02 08:32:20'),
(517, NULL, 'sess_1790926932494', 'USER', '0901234567', '2026-10-02 08:32:26'),
(518, NULL, 'SESS-1790929949821-CBN1HDQ', 'USER', 'bàn phím laptop thay tốn bao nhiêu', '2026-10-02 08:32:29'),
(519, NULL, 'SESS-1790929949857-718VKD0', 'USER', 'thay camera iphone 14 hết bao nhiêu', '2026-10-02 08:32:29'),
(520, NULL, 'SESS-1790929951280-0CBLHQJ', 'USER', 'thay màn hình laptop 15 6 thì sao', '2026-10-02 08:32:31'),
(521, NULL, 'SESS-1790929959882-PN8P172', 'USER', 'sửa faceid bao nhiêu tiền', '2026-10-02 08:32:39'),
(522, NULL, 'SESS-1790929959913-BEV0QWC', 'USER', 'cài macOS hết bao nhiêu', '2026-10-02 08:32:39'),
(523, NULL, 'SESS-1790929959939-ZZQNN15', 'USER', 'pin macbook giá bao nhiêu', '2026-10-02 08:32:39'),
(524, NULL, 'SESS-1790929960006-HRU58C1', 'USER', 'màn hình iphone 15 pro max bao nhiêu', '2026-10-02 08:32:40'),
(525, NULL, 'SESS-1790929960887-C1H0ZH4', 'USER', 'thay màn hình iphone 14', '2026-10-02 08:32:40'),
(526, NULL, 'sess_1790926932494', 'USER', 'ngày hẹn 03/10', '2026-10-02 08:32:45'),
(527, NULL, 'sess_1790926932494', 'USER', '03/10', '2026-10-02 08:32:58'),
(528, NULL, 'sess_1790926932494', 'USER', 'thay đổi', '2026-10-02 08:33:02'),
(529, NULL, 'sess_1790926932494', 'USER', 'Kiểm tra lại thông tin, kHách tên: Nam', '2026-10-02 08:33:19'),
(530, NULL, 'SESS-1790930010310-HML0NNC', 'USER', 'thay màn hình laptop 15.6 giá bao nhiêu', '2026-10-02 08:33:30'),
(531, NULL, 'SESS-1790930010349-AOHGW24', 'USER', 'thay màn hình laptop 15 6 thì sao', '2026-10-02 08:33:30'),
(532, NULL, 'SESS-1790930010361-MA8IL0P', 'USER', 'bàn phím laptop thay tốn bao nhiêu', '2026-10-02 08:33:30'),
(533, NULL, 'SESS-1790930010372-EQHP6KN', 'USER', 'thay camera iphone 14 hết bao nhiêu', '2026-10-02 08:33:30'),
(534, NULL, 'SESS-1790930010383-4S59LI5', 'USER', 'thay màn hình iphone 14', '2026-10-02 08:33:30'),
(535, NULL, 'SESS-1790930010413-5Y3J10Z', 'USER', 'sửa faceid bao nhiêu tiền', '2026-10-02 08:33:30'),
(536, NULL, 'SESS-1790930010448-BD301D5', 'USER', 'cài macOS hết bao nhiêu', '2026-10-02 08:33:30'),
(537, NULL, 'SESS-1790930010463-MWMZRLU', 'USER', 'pin macbook giá bao nhiêu', '2026-10-02 08:33:30'),
(538, NULL, 'SESS-1790930010473-5ZEMU28', 'USER', 'màn hình iphone 15 pro max bao nhiêu', '2026-10-02 08:33:30'),
(539, NULL, 'sess_1790926932494', 'USER', 'alo', '2026-10-02 08:34:20'),
(540, NULL, 'sess_1790926932494', 'USER', 'thay màn hình iphone 14', '2026-10-02 08:34:45'),
(541, NULL, 'sess_1790926932494', 'USER', 'thay màn s24', '2026-10-02 08:35:01'),
(542, NULL, 'sess_1790926932494', 'USER', 'thay màn 15.6 inch', '2026-10-02 08:35:15'),
(543, NULL, 'sess_1790926932494', 'USER', 'chào bạn', '2026-10-02 08:35:38'),
(544, NULL, 'SESS-1790930153448-JAS3KXL', 'USER', 'Giờ mở cửa & địa chỉ', '2026-10-02 08:35:53'),
(545, NULL, 'SESS-1790930164173-ZIKOSX5', 'USER', 'Đặt lịch sửa máy', '2026-10-02 08:36:04'),
(546, NULL, 'sess_d9587e32295316d3', 'USER', 'Nam', '2026-10-02 08:36:10'),
(547, NULL, 'sess_d9587e32295316d3', 'USER', 'thôi ko đặt nữa', '2026-10-02 08:36:16'),
(548, NULL, 'sess_d9587e32295316d3', 'USER', 'đặt lịch ở đâu', '2026-10-02 08:36:28'),
(549, NULL, 'sess_d9587e32295316d3', 'USER', 'Nam', '2026-10-02 08:36:36'),
(550, NULL, 'sess_d9587e32295316d3', 'USER', '0345879635', '2026-10-02 08:36:43'),
(551, NULL, 'sess_d9587e32295316d3', 'USER', 'IPHONE 18', '2026-10-02 08:36:48'),
(552, NULL, 'sess_d9587e32295316d3', 'USER', 'vỡ màn hình', '2026-10-02 08:36:53'),
(553, NULL, 'sess_d9587e32295316d3', 'USER', 'Hôm nay', '2026-10-02 08:37:00'),
(554, NULL, 'sess_d9587e32295316d3', 'USER', 'oke', '2026-10-02 08:37:12'),
(555, NULL, 'sess_d9587e32295316d3', 'USER', 'tra cứu lịch RP-20261002-2729', '2026-10-02 08:37:24'),
(556, NULL, 'sess_d9587e32295316d3', 'USER', 'THAY ĐỔI LỊCH ĐƯỢC KO', '2026-10-02 08:37:48'),
(557, NULL, 'sess_d9587e32295316d3', 'USER', 'máy bị rơi xuống nước', '2026-10-02 08:38:14'),
(558, NULL, 'sess_d9587e32295316d3', 'USER', 'tôi cần sửa chữa máy', '2026-10-02 08:38:32'),
(559, NULL, 'sess_d9587e32295316d3', 'USER', 'cần sửa máy', '2026-10-02 08:38:48'),
(560, NULL, 'sess_d9587e32295316d3', 'USER', 'sửa màn hình', '2026-10-02 08:39:09'),
(561, NULL, 'sess_d9587e32295316d3', 'USER', 'liên hẹ ở đâu', '2026-10-02 08:39:53'),
(562, NULL, 'sess_d9587e32295316d3', 'USER', 'Hà nội có ko', '2026-10-02 08:40:33'),
(563, NULL, 'sess_d9587e32295316d3', 'USER', 'số điện thoại', '2026-10-02 08:40:47'),
(564, NULL, 'sess_d9587e32295316d3', 'USER', 'tao cần đặt lịch', '2026-10-02 08:42:33'),
(565, NULL, 'sess_d9587e32295316d3', 'USER', 'tao cần xóa lịch', '2026-10-02 08:42:42'),
(566, NULL, 'sess_d9587e32295316d3', 'USER', 'hủy', '2026-10-02 08:42:46'),
(567, NULL, 'SESS-1790930639639-4GN8WIO', 'USER', 'Máy em bị nóng lắm, chạy mấy phút là nóng ran', '2026-10-02 08:43:59'),
(568, NULL, 'SESS-1790930674539-JLBY32D', 'USER', 'Sạc máy mãi mà pin cứ không lên', '2026-10-02 08:44:34'),
(569, NULL, 'sess_d9587e32295316d3', 'USER', 'chào Linh', '2026-10-02 08:44:46'),
(570, NULL, 'SESS-1790930707725-ANEJEN6', 'USER', 'Màn hình bị mờ, nhìn không rõ', '2026-10-02 08:45:07'),
(571, NULL, 'SESS-1790930738638-VLXJRT7', 'USER', 'Máy tao lag chết, chạy chậm lắm', '2026-10-02 08:45:38'),
(572, NULL, 'sess_d9587e32295316d3', 'USER', 'có sửa iphone ko', '2026-10-02 08:46:47'),
(573, NULL, 'sess_d9587e32295316d3', 'USER', 'sửa trong bao lâu', '2026-10-02 08:47:16'),
(574, NULL, 'sess_d9587e32295316d3', 'USER', 'tao cần sửa màn hình mà', '2026-10-02 08:47:44'),
(575, NULL, 'sess_d9587e32295316d3', 'USER', 'không, màn hình iphone 18', '2026-10-02 08:47:57'),
(576, NULL, 'sess_d9587e32295316d3', 'USER', 'này', '2026-10-02 08:50:54'),
(577, NULL, 'sess_d9587e32295316d3', 'USER', 'hello', '2026-10-02 08:52:47'),
(578, NULL, 'sess_d9587e32295316d3', 'USER', 'thay màn hình 15.6 inch', '2026-10-02 08:53:40'),
(579, NULL, 'sess_d9587e32295316d3', 'USER', 'có thay màn hình ko', '2026-10-02 08:54:13'),
(580, NULL, 'sess_d9587e32295316d3', 'USER', 'thay pin ko', '2026-10-02 08:54:28'),
(581, NULL, 'sess_d9587e32295316d3', 'USER', 'đặt lịch ở đâu', '2026-10-02 08:54:35'),
(582, NULL, 'sess_d9587e32295316d3', 'USER', 'đặt lịch máy mới', '2026-10-02 08:54:47'),
(583, NULL, 'sess_d9587e32295316d3', 'USER', 'alo', '2026-10-02 08:55:31'),
(584, NULL, 'sess_d9587e32295316d3', 'USER', 'đặt lịch', '2026-10-02 08:55:40'),
(585, NULL, 'SESS-1790931352261-K2Q7274', 'USER', 'Tra cứu đơn sửa chữa', '2026-10-02 08:55:52'),
(586, NULL, 'sess_24784d8aa028718a', 'USER', 'RP-20261002-9617', '2026-10-02 08:55:56'),
(587, NULL, 'sess_24784d8aa028718a', 'USER', 'thay pin iphone 13 ko', '2026-10-02 08:58:51'),
(588, NULL, 'sess_24784d8aa028718a', 'USER', 'có', '2026-10-02 08:58:59'),
(589, NULL, 'sess_24784d8aa028718a', 'USER', 'Nam 0355666222', '2026-10-02 08:59:12'),
(590, NULL, 'sess_24784d8aa028718a', 'USER', 'cảm ơn', '2026-10-02 08:59:26'),
(591, NULL, 'sess_24784d8aa028718a', 'USER', 'alo', '2026-10-02 09:04:12'),
(592, NULL, 'sess_24784d8aa028718a', 'USER', 'bạn là ai', '2026-10-02 09:04:43'),
(593, NULL, 'sess_24784d8aa028718a', 'USER', 'hrllo', '2026-10-02 09:05:27'),
(594, NULL, 'sess_24784d8aa028718a', 'USER', 'hello', '2026-10-02 09:05:41'),
(595, NULL, 'sess_24784d8aa028718a', 'USER', 'tôi cần đặt lịch', '2026-10-02 09:05:50'),
(596, NULL, 'sess_24784d8aa028718a', 'USER', 'không phải iphone 13', '2026-10-02 09:05:57'),
(597, NULL, 'sess_24784d8aa028718a', 'USER', 'sửa thông tin đặt lịch', '2026-10-02 09:06:07'),
(598, NULL, 'sess_24784d8aa028718a', 'USER', 'thiết bị', '2026-10-02 09:06:18'),
(599, NULL, 'sess_24784d8aa028718a', 'USER', 'iphone 128', '2026-10-02 09:06:25'),
(600, NULL, 'sess_24784d8aa028718a', 'USER', 'chưa', '2026-10-02 09:06:31'),
(601, NULL, 'sess_24784d8aa028718a', 'USER', 'số điện thoại 0222333555', '2026-10-02 09:06:48'),
(602, NULL, 'sess_24784d8aa028718a', 'USER', 'tên nam', '2026-10-02 09:06:58'),
(603, NULL, 'sess_24784d8aa028718a', 'USER', 'kiểm tra thông tin', '2026-10-02 09:07:07'),
(604, NULL, 'sess_24784d8aa028718a', 'USER', 'chưa đúng thông tin', '2026-10-02 09:07:31'),
(605, NULL, 'sess_24784d8aa028718a', 'USER', 'số diện thoại: 0385623456', '2026-10-02 09:07:54'),
(606, NULL, 'sess_24784d8aa028718a', 'USER', 'ngày hẹn hôm nay', '2026-10-02 09:08:08'),
(607, NULL, 'sess_24784d8aa028718a', 'USER', 'chưa đúng thông tin', '2026-10-02 09:08:20'),
(608, NULL, 'sess_24784d8aa028718a', 'USER', 'oke đúng rồi', '2026-10-02 09:08:34'),
(609, NULL, 'sess_24784d8aa028718a', 'USER', 'tra cứu', '2026-10-02 09:08:42'),
(610, NULL, 'sess_24784d8aa028718a', 'USER', 'RP-20261002-8980', '2026-10-02 09:08:44'),
(611, NULL, 'sess_24784d8aa028718a', 'USER', 'báo giá thay màn', '2026-10-02 09:09:48'),
(612, NULL, 'sess_24784d8aa028718a', 'USER', 'thay màn hình giá nào', '2026-10-02 09:10:18'),
(613, NULL, 'sess_24784d8aa028718a', 'USER', 'hello', '2026-10-02 09:50:22'),
(614, NULL, 'sess_24784d8aa028718a', 'USER', 'đặt lịch ở đâu', '2026-10-02 09:50:33'),
(615, NULL, 'sess_24784d8aa028718a', 'USER', 'Thay màn hình iPhone 14 Pro OLED', '2026-10-02 09:52:03'),
(616, NULL, 'sess_24784d8aa028718a', 'USER', 'Nam', '2026-10-02 09:52:12'),
(617, NULL, 'sess_24784d8aa028718a', 'USER', '0333555666', '2026-10-02 09:52:17'),
(618, NULL, 'sess_24784d8aa028718a', 'USER', 'mai', '2026-10-02 09:52:26'),
(619, NULL, 'sess_24784d8aa028718a', 'USER', 'alo', '2026-10-02 10:21:15'),
(620, NULL, 'sess_24784d8aa028718a', 'USER', 'tra cứu đơn', '2026-10-02 10:21:22'),
(621, NULL, 'sess_24784d8aa028718a', 'USER', 'abc', '2026-10-02 10:21:53'),
(622, NULL, 'sess_24784d8aa028718a', 'USER', 'RP-20261002-8980', '2026-10-02 10:22:00'),
(623, NULL, 'sess_24784d8aa028718a', 'USER', 'tra cứu đơn khác được ko', '2026-10-02 10:23:56'),
(624, NULL, 'sess_24784d8aa028718a', 'USER', '03555666222', '2026-10-02 10:24:07'),
(625, NULL, 'sess_24784d8aa028718a', 'USER', 'có hỗ trợ bảo hành ko', '2026-10-02 10:24:24'),
(626, NULL, 'sess_24784d8aa028718a', 'USER', 'đặt lịch trong bao lâu', '2026-10-02 10:24:47'),
(627, NULL, 'sess_24784d8aa028718a', 'USER', 'đặt lịch cho iphone 18', '2026-10-02 10:25:03'),
(628, NULL, 'sess_24784d8aa028718a', 'USER', 'Anh Nam', '2026-10-02 10:26:56'),
(629, NULL, 'sess_24784d8aa028718a', 'USER', '03777999666', '2026-10-02 10:27:22'),
(630, NULL, 'sess_24784d8aa028718a', 'USER', 'sửa pin', '2026-10-02 10:27:38'),
(631, NULL, 'sess_24784d8aa028718a', 'USER', 'chưa', '2026-10-02 10:27:47'),
(632, NULL, 'sess_24784d8aa028718a', 'USER', 'sửa pin', '2026-10-02 10:27:57'),
(633, NULL, 'sess_24784d8aa028718a', 'USER', 'tình trang lỗi', '2026-10-02 10:28:13'),
(634, NULL, 'sess_24784d8aa028718a', 'USER', 'chai pin', '2026-10-02 10:28:19'),
(635, NULL, 'sess_24784d8aa028718a', 'USER', 'chuẩn rồi', '2026-10-02 10:28:36'),
(636, NULL, 'SESS-1790945949547-JUURIFP', 'USER', 'hello', '2026-10-02 12:59:09'),
(637, NULL, 'sess_08988064c13ef021', 'USER', 'thay màn hình iphone 13 giá thế nào', '2026-10-02 12:59:37'),
(638, NULL, 'SESS-1790946052433-0W40N1I', 'USER', 'tôi cần đặt lịch', '2026-10-02 13:00:52'),
(639, NULL, 'sess_5b1c11e500bddcb9', 'USER', 'Nam', '2026-10-02 13:00:59'),
(640, NULL, 'sess_5b1c11e500bddcb9', 'USER', '0988688999', '2026-10-02 13:01:12'),
(641, NULL, 'sess_5b1c11e500bddcb9', 'USER', 'Iphone 18 promax', '2026-10-02 13:01:28'),
(642, NULL, 'sess_5b1c11e500bddcb9', 'USER', 'đen màn hình', '2026-10-02 13:01:38'),
(643, NULL, 'sess_5b1c11e500bddcb9', 'USER', 'ngày mai', '2026-10-02 13:01:54'),
(644, NULL, 'sess_5b1c11e500bddcb9', 'USER', 'đúng rồi', '2026-10-02 13:02:13'),
(645, NULL, 'SESS-1790946216267-4P0DS3H', 'USER', 'toi can tra cuu', '2026-10-02 13:03:36'),
(646, NULL, 'sess_f854a13839a389de', 'USER', 'RP-20261002-2444', '2026-10-02 13:03:54'),
(647, NULL, 'sess_f854a13839a389de', 'USER', 'kiểm tra lại đơn RP-20261002-2444', '2026-10-02 13:06:48'),
(648, NULL, 'SESS-1791797859631-F35WV3A', 'USER', 'ngày bao nhiêu', '2026-10-12 09:37:39'),
(649, NULL, 'sess_ac6868f727d7b673', 'USER', 'Kiểm tra lịch ở đâu', '2026-10-12 09:38:25'),
(650, NULL, 'sess_ac6868f727d7b673', 'USER', 'tra cứu lịch', '2026-10-12 09:38:38'),
(651, NULL, 'test_node_val', 'USER', 'Bên em có sửa xe máy Wave không?', '2026-10-12 10:36:20'),
(652, NULL, 'test_node_val', 'USER', 'Sửa tủ lạnh Panasonic hết bao nhiêu?', '2026-10-12 10:36:20'),
(653, NULL, 'test_node_val', 'USER', 'Máy giặt bị hỏng không quay được', '2026-10-12 10:36:20'),
(654, NULL, 'test_node_val', 'USER', 'Nấu bún bò huế như thế nào?', '2026-10-12 10:36:20'),
(655, NULL, 'test_node_val', 'USER', 'Bên em có sửa xe máy Wave không?', '2026-10-12 10:37:02'),
(656, NULL, 'test_node_val', 'USER', 'Sửa tủ lạnh Panasonic hết bao nhiêu?', '2026-10-12 10:37:02'),
(657, NULL, 'test_node_val', 'USER', 'Máy giặt bị hỏng không quay được', '2026-10-12 10:37:02'),
(658, NULL, 'test_node_val', 'USER', 'Nấu bún bò huế như thế nào?', '2026-10-12 10:37:02'),
(659, NULL, 'sess_ac6868f727d7b673', 'USER', 'Bẻ khóa iCloud máy nhặt được ngoài đường', '2026-10-12 10:40:36'),
(660, NULL, 'sess_ac6868f727d7b673', 'USER', 'hello', '2026-10-12 10:41:03'),
(661, NULL, 'sess_ac6868f727d7b673', 'USER', 'Tôi cần đặt lịch', '2026-10-12 10:41:10'),
(662, NULL, 'sess_ac6868f727d7b673', 'USER', 'hủy đi', '2026-10-12 10:41:17'),
(663, NULL, 'sess_ac6868f727d7b673', 'USER', 'ĐẶT LỊCH giờ đi', '2026-10-12 11:24:36'),
(664, NULL, 'sess_ac6868f727d7b673', 'USER', 'Hoàng', '2026-10-12 11:24:41'),
(665, NULL, 'sess_ac6868f727d7b673', 'USER', '0555666444', '2026-10-12 11:24:47'),
(666, NULL, 'sess_ac6868f727d7b673', 'USER', 'Laptop Dell', '2026-10-12 11:24:54'),
(667, NULL, 'sess_ac6868f727d7b673', 'USER', 'Hỏng win', '2026-10-12 11:25:01'),
(668, NULL, 'sess_ac6868f727d7b673', 'USER', 'Hôm nay', '2026-10-12 11:25:07'),
(669, NULL, 'sess_ac6868f727d7b673', 'USER', 'Sửa tình trạng lỗi thành lỗi win', '2026-10-12 11:25:24'),
(670, NULL, 'sess_ac6868f727d7b673', 'USER', 'sửa tình trạng lỗi', '2026-10-12 11:25:38'),
(671, NULL, 'sess_ac6868f727d7b673', 'USER', 'Lỗi window', '2026-10-12 11:25:44'),
(672, NULL, 'sess_ac6868f727d7b673', 'USER', 'ok', '2026-10-12 11:25:57'),
(673, NULL, 'sess_ac6868f727d7b673', 'USER', 'tra cứu P-20261012-2255', '2026-10-12 11:26:10'),
(674, NULL, 'sess_ac6868f727d7b673', 'USER', 'RP-20261012-2255', '2026-10-12 11:26:20'),
(675, NULL, 'SESS-1791804451229-89XIB3J', 'USER', 'Ê', '2026-10-12 11:27:31'),
(676, NULL, 'sess_64ffb6b81ba95454', 'USER', 'tôi cần đặt lịch', '2026-10-12 11:27:42'),
(677, NULL, 'sess_64ffb6b81ba95454', 'USER', 'ko cần nữa', '2026-10-12 11:27:46'),
(678, NULL, 'sess_64ffb6b81ba95454', 'USER', 'hủy đặt lịch', '2026-10-12 11:27:51'),
(679, NULL, 'sess_64ffb6b81ba95454', 'USER', 'bán điện thoại ko', '2026-10-12 11:28:13'),
(680, NULL, 'SESS-1791806995174-PVKGRLF', 'USER', 'Giờ mở cửa & địa chỉ', '2026-10-12 12:09:55'),
(681, NULL, 'SESS-1791813188587-M65DQ8T', 'USER', 'tôi cần đặt lịch', '2026-10-12 13:53:08'),
(682, NULL, 'sess_1da541f462c4801d', 'USER', 'Chi', '2026-10-12 13:53:23'),
(683, NULL, 'sess_1da541f462c4801d', 'USER', '0888666555', '2026-10-12 13:53:39'),
(684, NULL, 'sess_1da541f462c4801d', 'USER', 'sửa số điện thoại', '2026-10-12 13:54:02'),
(685, NULL, 'sess_1da541f462c4801d', 'USER', 'Hủy đặt lịch', '2026-10-12 13:54:09'),
(686, NULL, 'sess_1da541f462c4801d', 'USER', 'Đặt lại lịch', '2026-10-12 13:54:35'),
(687, NULL, 'sess_1da541f462c4801d', 'USER', 'đặt lịch đi', '2026-10-12 13:54:42'),
(688, NULL, 'sess_1da541f462c4801d', 'USER', 'Chi', '2026-10-12 13:54:49'),
(689, NULL, 'sess_1da541f462c4801d', 'USER', 'aagh123466', '2026-10-12 13:55:02'),
(690, NULL, 'sess_1da541f462c4801d', 'USER', '012345678910', '2026-10-12 13:55:17'),
(691, NULL, 'sess_1da541f462c4801d', 'USER', 'tryterter56232626', '2026-10-12 13:55:25'),
(692, NULL, 'sess_1da541f462c4801d', 'USER', '0985623567456', '2026-10-12 13:55:39'),
(693, NULL, 'sess_1da541f462c4801d', 'USER', 'Iphone 18', '2026-10-12 13:56:17'),
(694, NULL, 'sess_1da541f462c4801d', 'USER', 'vỡ màn hình', '2026-10-12 13:56:24'),
(695, NULL, 'sess_1da541f462c4801d', 'USER', 'mai', '2026-10-12 13:56:32'),
(696, NULL, 'sess_1da541f462c4801d', 'USER', 'sửa lại số điện thoại', '2026-10-12 13:56:47'),
(697, NULL, 'sess_1da541f462c4801d', 'USER', 'Vỡ màn hình', '2026-10-12 13:57:05'),
(698, NULL, 'sess_1da541f462c4801d', 'USER', 'sửa số điện thoại', '2026-10-12 13:57:40'),
(699, NULL, 'sess_1da541f462c4801d', 'USER', 'số điện thoại', '2026-10-12 13:57:46'),
(700, NULL, 'sess_1da541f462c4801d', 'USER', '0345678999', '2026-10-12 13:58:01'),
(701, NULL, 'sess_1da541f462c4801d', 'USER', 'đặt lịch', '2026-10-12 13:58:58'),
(702, NULL, 'sess_1da541f462c4801d', 'USER', 'Oke đúng rồi', '2026-10-12 13:59:10'),
(703, NULL, 'sess_1da541f462c4801d', 'USER', 'tra cứu RP-20261012-7686', '2026-10-12 13:59:33'),
(704, NULL, 'SESS-1791814431652-04N50K5', 'USER', 'kiểm tra đơn RP-20261012-7686', '2026-10-12 14:13:51');

-- --------------------------------------------------------

--
-- Table structure for table `customer_devices`
--

CREATE TABLE `customer_devices` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `brand_id` int(11) NOT NULL,
  `model_name` varchar(150) NOT NULL,
  `serial_number` varchar(100) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `imei` varchar(50) DEFAULT NULL COMMENT 'Số IMEI thiết bị',
  `color` varchar(50) DEFAULT NULL COMMENT 'Màu sắc thiết bị',
  `storage_capacity` varchar(50) DEFAULT NULL COMMENT 'Dung lượng bộ nhớ thiết bị'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `customer_devices`
--

INSERT INTO `customer_devices` (`id`, `user_id`, `category_id`, `brand_id`, `model_name`, `serial_number`, `image_url`, `created_at`, `imei`, `color`, `storage_capacity`) VALUES
(1, 4, 1, 1, 'iPhone 14 Pro', 'SN123456', NULL, '2026-09-16 13:18:26', NULL, NULL, NULL),
(2, 4, 1, 1, 'iPhone 13 Pro Max test', 'SN-1789566046539', NULL, '2026-09-16 13:40:46', NULL, NULL, NULL),
(3, 4, 1, 1, 'iPhone 13 Pro Max test', 'SN-1789566357196', NULL, '2026-09-16 13:45:57', NULL, NULL, NULL),
(4, 4, 1, 1, 'iPhone 13 Pro Max test', 'SN-1789566473401', NULL, '2026-09-16 13:47:53', NULL, NULL, NULL),
(5, 7, 1, 1, 'MacBook Pro M2 2023', 'C026579884', NULL, '2026-09-16 13:49:39', NULL, NULL, NULL),
(6, 8, 1, 1, 'MacBook Pro M2 2023', 'C026598737', NULL, '2026-09-16 13:49:58', NULL, NULL, NULL),
(7, 4, 1, 1, 'iPhone 15 Pro Max', 'SN123456789', NULL, '2026-09-17 04:50:58', NULL, NULL, NULL),
(8, 8, 2, 2, 'iPhone 13 Pro', 'Chưa rõ', NULL, '2026-09-17 04:59:47', NULL, 'Titan Tự Nhiên (Natural Titanium)', '256 GB'),
(10, 4, 1, 1, 'iPhone 15 Pro Max', 'F2LW89ABCD12', NULL, '2026-08-28 05:27:03', '357892109812345', 'Titan Tự Nhiên', '256GB'),
(11, 4, 2, 1, 'MacBook Pro 14 M2 Pro', 'C02FP0AAMDV3', NULL, '2026-08-28 05:27:03', NULL, 'Xám Không Gian', '512GB'),
(12, 5, 1, 1, 'iPhone 14 Pro', 'DNPX90BCDE34', NULL, '2026-08-28 05:27:03', '356891234567890', 'Tím Đậm (Purple)', '128GB'),
(13, 5, 1, 2, 'Samsung Galaxy S23 Ultra', 'RF8T30EFGH56', NULL, '2026-08-28 05:27:03', '357901234567892', 'Đen Phantom', '256GB'),
(14, 23, 1, 1, 'iPhone 13', 'FK1Y98IJKL78', NULL, '2026-08-28 05:27:03', '354890123456789', 'Midnight Xanh', '128GB'),
(15, 23, 2, 6, 'Dell XPS 15 9520', '8HJ9K23MNP45', NULL, '2026-08-28 05:27:03', NULL, 'Bạc Platinum', '1TB'),
(16, 24, 1, 2, 'Samsung Galaxy S24 Ultra', 'R5CW10QRST67', NULL, '2026-08-28 05:27:03', '358901234567891', 'Xám Titan', '512GB'),
(17, 24, 3, 1, 'iPad Pro 11 inch M2', 'DMPV30ABM901', NULL, '2026-08-28 05:27:03', '359012345678901', 'Bạc Silver', '128GB'),
(18, 25, 2, 8, 'ThinkPad X1 Carbon G10', 'PF3AB1234567', NULL, '2026-08-28 05:27:03', NULL, 'Đen Nhung', '512GB'),
(19, 26, 1, 2, 'Samsung Galaxy Z Flip 5', 'RF9V40UVWX89', NULL, '2026-08-28 05:27:03', '355901234567894', 'Xanh Mint', '256GB'),
(20, 27, 2, 9, 'Asus ROG Zephyrus G14', 'J9N0CV012345', NULL, '2026-08-28 05:27:03', NULL, 'Xám Khói', '1TB'),
(21, 28, 1, 1, 'iPhone 12 Pro Max', 'F17D99YZAB01', NULL, '2026-08-28 05:27:03', '353890123456789', 'Vàng Gold', '256GB'),
(22, 29, 5, 1, 'Apple Watch Ultra 2', 'H4G789LMNOPQ', NULL, '2026-08-28 05:27:03', NULL, 'Titan Tự Nhiên', '64GB'),
(23, 30, 1, 3, 'Xiaomi 13 Pro', 'XM8899CDEF12', NULL, '2026-08-28 05:27:03', '864901234567899', 'Trắng Gốm', '256GB'),
(24, 37, 1, 1, 'iPhone 14 Pro Max', 'F2LZ70IP14PM', NULL, '2026-09-17 06:36:30', NULL, NULL, NULL),
(25, 39, 1, 1, 'iPhone 15 Pro Max', 'Đang tiếp nhận', NULL, '2026-09-22 00:26:16', NULL, NULL, NULL),
(26, 37, 1, 1, 'iPhone 15 Pro Max', 'Đang tiếp nhận', NULL, '2026-09-22 00:33:33', NULL, NULL, NULL),
(27, 2, 1, 3, 'iPhone 15 Pro Max', 'Đang tiếp nhận', NULL, '2026-09-23 17:41:31', NULL, NULL, NULL),
(28, 2, 2, 1, 'MacBook Air M2', 'Đang tiếp nhận', NULL, '2026-09-24 01:26:52', '', '', ''),
(29, 40, 1, 1, 'xọc màn hình', 'Đang tiếp nhận', NULL, '2026-10-01 05:04:59', NULL, NULL, NULL),
(30, 41, 1, 1, 'iPhone 13 Pro', 'Đang tiếp nhận', NULL, '2026-10-01 05:14:45', NULL, NULL, NULL),
(31, 37, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-01 05:20:14', NULL, NULL, NULL),
(32, 1, 2, 6, 'Dell Xps', 'Đang tiếp nhận', NULL, '2026-10-01 05:20:18', NULL, NULL, NULL),
(33, 4, 1, 1, 'Apple', 'Đang tiếp nhận', NULL, '2026-10-01 05:20:34', NULL, NULL, NULL),
(34, 37, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-01 05:43:05', NULL, NULL, NULL),
(35, 1, 2, 6, 'Dell Xps', 'Đang tiếp nhận', NULL, '2026-10-01 05:43:09', NULL, NULL, NULL),
(36, 4, 1, 1, 'Apple', 'Đang tiếp nhận', NULL, '2026-10-01 05:43:26', NULL, NULL, NULL),
(37, 37, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-01 06:28:18', NULL, NULL, NULL),
(38, 1, 2, 6, 'Dell Xps', 'Đang tiếp nhận', NULL, '2026-10-01 06:28:22', NULL, NULL, NULL),
(39, 4, 1, 1, 'iPhone 12 chai pin phồng nắp lưng', 'Đang tiếp nhận', NULL, '2026-10-01 06:28:39', NULL, NULL, NULL),
(40, 37, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-01 06:30:03', NULL, NULL, NULL),
(41, 1, 2, 6, 'Dell Xps', 'Đang tiếp nhận', NULL, '2026-10-01 06:30:07', NULL, NULL, NULL),
(42, 4, 1, 1, 'iPhone 12 chai pin phồng nắp lưng', 'Đang tiếp nhận', NULL, '2026-10-01 06:30:23', NULL, NULL, NULL),
(43, 42, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-01 06:38:32', NULL, NULL, NULL),
(44, 42, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-01 06:52:27', NULL, NULL, NULL),
(45, 42, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-01 06:56:10', NULL, NULL, NULL),
(46, 37, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-01 06:57:20', NULL, NULL, NULL),
(47, 1, 2, 6, 'Dell Xps', 'Đang tiếp nhận', NULL, '2026-10-01 06:57:24', NULL, NULL, NULL),
(48, 4, 1, 1, 'iPhone 12 chai pin phồng nắp lưng', 'Đang tiếp nhận', NULL, '2026-10-01 06:57:41', NULL, NULL, NULL),
(49, 37, 1, 1, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:14:39', NULL, NULL, NULL),
(50, 37, 1, 1, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:14:39', NULL, NULL, NULL),
(51, 37, 1, 1, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:14:39', NULL, NULL, NULL),
(52, 37, 1, 1, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:14:39', NULL, NULL, NULL),
(53, 37, 1, 1, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:14:39', NULL, NULL, NULL),
(54, 37, 1, 1, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:14:39', NULL, NULL, NULL),
(55, 37, 2, 6, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:15:07', NULL, NULL, NULL),
(56, 37, 2, 6, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:15:19', NULL, NULL, NULL),
(57, 37, 2, 6, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:15:25', NULL, NULL, NULL),
(58, 37, 2, 6, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:15:31', NULL, NULL, NULL),
(59, 43, 2, 6, 'Dell 15', 'Đang tiếp nhận', NULL, '2026-10-02 02:21:27', NULL, NULL, NULL),
(60, 1, 2, 6, 'Dell Inspiron', 'Đang tiếp nhận', NULL, '2026-10-02 03:58:41', NULL, NULL, NULL),
(61, 1, 2, 6, 'Dell Inspiron', 'Đang tiếp nhận', NULL, '2026-10-02 04:04:47', NULL, NULL, NULL),
(62, 42, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-02 04:06:28', NULL, NULL, NULL),
(63, 39, 1, 1, 'Iphone 13', 'Đang tiếp nhận', NULL, '2026-10-02 04:07:03', NULL, NULL, NULL),
(64, 44, 1, 1, 'Điện thoại / Thiết bị', 'Đang tiếp nhận', NULL, '2026-10-02 04:09:06', NULL, NULL, NULL),
(65, 1, 2, 6, 'Dell Inspiron', 'Đang tiếp nhận', NULL, '2026-10-02 04:14:09', NULL, NULL, NULL),
(66, 39, 1, 1, 'Iphone 14 Pro', 'Đang tiếp nhận', NULL, '2026-10-02 04:14:09', NULL, NULL, NULL),
(67, 45, 1, 1, 'iphonx', 'Đang tiếp nhận', NULL, '2026-10-02 04:22:40', NULL, NULL, NULL),
(68, 46, 1, 1, 'Iphone 18', 'Đang tiếp nhận', NULL, '2026-10-02 08:37:12', NULL, NULL, NULL),
(69, 47, 1, 1, 'iphone 128', 'Đang tiếp nhận', NULL, '2026-10-02 09:08:34', NULL, NULL, NULL),
(70, 48, 1, 1, 'Iphone 18', 'Đang tiếp nhận', NULL, '2026-10-02 10:28:36', NULL, NULL, NULL),
(71, 49, 1, 1, 'Iphone 18 Promax', 'Đang tiếp nhận', NULL, '2026-10-02 13:02:13', NULL, NULL, NULL),
(72, 50, 1, 1, 'iPhone 15 Pro Max', 'Đang tiếp nhận', NULL, '2026-10-12 10:06:53', NULL, NULL, NULL),
(73, 50, 1, 1, 'iPhone 15 Pro Max', 'Đang tiếp nhận', NULL, '2026-10-12 10:07:00', NULL, NULL, NULL),
(74, 51, 1, 2, 'Samsung Galaxy S24 Ultra', 'Đang tiếp nhận', NULL, '2026-10-12 10:07:19', NULL, NULL, NULL),
(75, 52, 2, 6, 'Dell XPS 15 9520', 'Đang tiếp nhận', NULL, '2026-10-12 10:07:32', NULL, NULL, NULL),
(76, 53, 1, 1, 'iPhone 14 Pro Max', 'Đang tiếp nhận', NULL, '2026-10-12 10:07:52', NULL, NULL, NULL),
(77, 54, 1, 2, 'Samsung Galaxy Z Flip 5', 'Đang tiếp nhận', NULL, '2026-10-12 10:08:01', NULL, NULL, NULL),
(78, 55, 1, 3, 'Màn hình vỡ kính', 'Đang tiếp nhận', NULL, '2026-10-12 10:08:11', NULL, NULL, NULL),
(79, 56, 2, 6, 'Laptop Dell', 'Đang tiếp nhận', NULL, '2026-10-12 11:25:57', NULL, NULL, NULL),
(80, 57, 1, 1, 'Iphone 15 Pro Max', 'Đang tiếp nhận', NULL, '2026-10-12 11:39:54', NULL, NULL, NULL),
(81, 42, 1, 2, 'Samsung Galaxy S23 Ultra', 'Đang tiếp nhận', NULL, '2026-10-12 11:40:05', NULL, NULL, NULL),
(82, 58, 2, 6, 'Dell XPS 15 9520', 'Đang tiếp nhận', NULL, '2026-10-12 11:40:06', NULL, NULL, NULL),
(83, 59, 1, 1, 'iPhone 14 Pro Max', 'Đang tiếp nhận', NULL, '2026-10-12 11:40:06', NULL, NULL, NULL),
(84, 60, 1, 2, 'Galaxy S24', 'Đang tiếp nhận', NULL, '2026-10-12 11:40:44', NULL, NULL, NULL),
(85, 61, 2, 6, 'Dell Latitude 7420', 'Đang tiếp nhận', NULL, '2026-10-12 11:40:45', NULL, NULL, NULL),
(86, 62, 1, 1, 'iPhone 13', 'Đang tiếp nhận', NULL, '2026-10-12 11:40:45', NULL, NULL, NULL),
(87, 60, 1, 2, 'Galaxy S24', 'Đang tiếp nhận', NULL, '2026-10-12 11:41:45', NULL, NULL, NULL),
(88, 61, 2, 6, 'Dell Latitude 7420', 'Đang tiếp nhận', NULL, '2026-10-12 11:41:45', NULL, NULL, NULL),
(89, 62, 1, 1, 'iPhone 13', 'Đang tiếp nhận', NULL, '2026-10-12 11:41:45', NULL, NULL, NULL),
(90, 63, 1, 1, 'Iphone 18', 'Đang tiếp nhận', NULL, '2026-10-12 13:59:10', NULL, NULL, NULL),
(91, 64, 1, 1, 'Iphone 14 Pro Max', 'Đang tiếp nhận', NULL, '2026-10-15 12:32:05', NULL, NULL, NULL),
(92, 64, 1, 1, 'Iphone 14 Pro Max', 'Đang tiếp nhận', NULL, '2026-10-15 12:32:36', NULL, NULL, NULL),
(93, 65, 1, 1, 'iPhone 14 Pro Max', 'Đang tiếp nhận', NULL, '2026-10-15 13:04:22', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `device_brands`
--

CREATE TABLE `device_brands` (
  `id` int(11) NOT NULL,
  `brand_name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `device_brands`
--

INSERT INTO `device_brands` (`id`, `brand_name`) VALUES
(11, 'Acer'),
(1, 'Apple'),
(9, 'Asus'),
(6, 'Dell'),
(13, 'Google Test'),
(7, 'HP'),
(8, 'Lenovo'),
(12, 'MSI'),
(4, 'OPPO'),
(2, 'Samsung'),
(10, 'Sony'),
(5, 'Vivo'),
(3, 'Xiaomi');

-- --------------------------------------------------------

--
-- Table structure for table `device_categories`
--

CREATE TABLE `device_categories` (
  `id` int(11) NOT NULL,
  `category_name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `device_categories`
--

INSERT INTO `device_categories` (`id`, `category_name`) VALUES
(1, 'Điện thoại thông minh'),
(5, 'Đồng hồ thông minh (Smartwatch)'),
(2, 'Laptop & Máy tính xách tay'),
(3, 'Máy tính bảng (Tablet)'),
(4, 'Máy tính để bàn (PC Gaming/Workstation)'),
(6, 'Tai nghe & Phụ kiện âm thanh');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `role` enum('admin','technician','customer','all') DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `type` enum('order_created','order_assigned','status_changed','low_stock','review_received','system') DEFAULT 'system',
  `order_id` int(11) DEFAULT NULL,
  `link` varchar(255) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `read_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `role`, `title`, `message`, `type`, `order_id`, `link`, `is_read`, `read_at`, `created_at`, `updated_at`) VALUES
(13, 6, 'technician', 'Phân công đơn hàng #RP-20260917-1018', 'Bạn được chỉ định phụ trách sửa chữa FaceID iPhone 14 Pro.', 'order_assigned', 118, '/tech/tasks', 1, '2026-09-19 19:50:17', '2026-09-17 11:28:11', '2026-09-19 19:50:17'),
(14, 21, 'technician', 'Phân công đơn hàng #RP-20260917-1016', 'Bạn được chỉ định kiểm tra lỗi Recovery Laptop Dell XPS 15.', 'order_assigned', 116, '/tech/tasks', 0, NULL, '2026-09-17 11:28:11', '2026-09-17 12:28:11'),
(15, 2, 'admin', 'Cảnh báo tồn kho linh kiện', 'Linh kiện \"Màn hình iPhone 15 Pro Max\" chỉ còn 2 chiếc trong kho!', 'low_stock', NULL, '/admin/inventory', 1, '2026-09-17 18:57:15', '2026-09-17 11:28:11', '2026-09-17 18:57:15'),
(16, 2, 'admin', 'Cảnh báo tồn kho linh kiện', 'Linh kiện \"Pin MacBook Air M1\" chỉ còn 2 chiếc trong kho!', 'low_stock', NULL, '/admin/inventory', 1, '2026-09-17 18:57:16', '2026-09-17 11:28:11', '2026-09-17 18:57:16'),
(17, 2, 'admin', 'Đánh giá 5 sao mới', 'Khách hàng Lê Văn Khách Hàng vừa để lại đánh giá 5 sao cho đơn #RP-20260825-1001.', 'review_received', 101, '/admin/reviews', 1, '2026-09-18 10:53:18', '2026-09-17 11:28:11', '2026-09-18 10:53:18'),
(18, 2, 'admin', 'Phiếu tiếp nhận mới #RP-20260917-1019', 'Khách hàng Bùi Minh Khôi vừa gửi Apple Watch Ultra 2 cần sửa chữa.', 'order_created', 119, '/admin/orders', 1, '2026-09-18 10:53:18', '2026-09-17 11:28:11', '2026-09-18 10:53:18'),
(19, 6, 'technician', 'Linh kiện đã về kho', 'Linh kiện camera sau iPhone 14 Pro cho đơn #RP-20260916-1013 đã nhập kho.', 'status_changed', 113, '/tech/tasks', 1, '2026-09-19 19:50:17', '2026-09-17 11:28:11', '2026-09-19 19:50:17'),
(20, 4, 'customer', 'Hoàn thành sửa chữa #RP-20260825-1001', 'Thiết bị iPhone 15 Pro Max của bạn đã hoàn thành kiểm định và sẵn sàng bàn giao.', 'status_changed', 101, '/customer/orders', 1, '2026-09-18 11:45:41', '2026-09-17 11:28:11', '2026-09-18 11:45:41'),
(21, NULL, 'admin', 'Đơn sửa chữa mới #RP-20260917-4126', 'Khách hàng Trịnh Thu Thảo vừa tạo yêu cầu sửa máy ', 'order_created', 121, '/admin/orders', 1, '2026-09-17 18:57:14', '2026-09-17 13:36:30', '2026-09-17 18:57:14'),
(22, NULL, 'technician', 'Có đơn sửa chữa mới #RP-20260917-4126', 'Thiết bị  cần tiếp nhận kiểm tra', 'order_created', 121, '/tech/tasks', 1, '2026-09-19 19:50:17', '2026-09-17 13:36:30', '2026-09-19 19:50:17'),
(23, 37, 'customer', 'Cập nhật đơn hàng #RP-20260917-4126', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Đã tiếp nhận\".', 'status_changed', 121, '/customer/orders', 0, NULL, '2026-09-17 13:36:38', '2026-09-17 13:36:38'),
(24, 6, 'technician', 'Đơn hàng #RP-20260917-4126 đổi trạng thái', 'Trạng thái mới: \"Đã tiếp nhận\" ()', 'status_changed', 121, '/tech/tasks', 1, '2026-09-17 18:37:44', '2026-09-17 13:36:38', '2026-09-17 18:37:44'),
(25, 37, 'customer', 'Cập nhật đơn hàng #RP-20260917-4126', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Hoàn thành\".', 'status_changed', 121, '/customer/orders', 0, NULL, '2026-09-17 13:37:52', '2026-09-17 13:37:52'),
(26, 6, 'technician', 'Đơn hàng #RP-20260917-4126 đổi trạng thái', 'Trạng thái mới: \"Hoàn thành\" ()', 'status_changed', 121, '/tech/tasks', 1, '2026-09-19 19:50:17', '2026-09-17 13:37:52', '2026-09-19 19:50:17'),
(27, NULL, 'admin', 'Đơn đặt lịch mới #RP-20260922-3947', 'Khách hàng Nguyen Van Test (0988776655) vừa đặt lịch sửa iPhone 15 Pro Max', 'order_created', 122, '/admin/orders', 0, NULL, '2026-09-22 07:26:16', '2026-09-22 07:26:16'),
(28, NULL, 'technician', 'Đơn mới chờ tiếp nhận #RP-20260922-3947', 'Thiết bị iPhone 15 Pro Max cần KTV phân công kiểm tra', 'order_created', 122, '/tech/tasks', 0, NULL, '2026-09-22 07:26:16', '2026-09-22 07:26:16'),
(29, 6, 'technician', 'Phân công đơn hàng #RP-20260922-3947', 'Quản trị viên đã chỉ định bạn phụ trách đơn sửa chữa thiết bị ', 'order_assigned', 122, '/tech/tasks', 0, NULL, '2026-09-22 07:26:32', '2026-09-22 07:26:32'),
(30, 39, 'customer', 'Đơn hàng #RP-20260922-3947 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Nguyễn Văn Kỹ Thuật (Trưởng Apple) đã được phân công phụ trách máy của bạn.', 'order_assigned', 122, '/customer/orders', 0, NULL, '2026-09-22 07:26:32', '2026-09-22 07:26:32'),
(31, NULL, 'admin', 'Đơn đặt lịch mới #RP-20260922-6684', 'Khách hàng Trịnh Thu Thảo (0987654321) vừa đặt lịch sửa iPhone 15 Pro Max', 'order_created', 123, '/admin/orders', 0, NULL, '2026-09-22 07:33:33', '2026-09-22 07:33:33'),
(32, NULL, 'technician', 'Đơn mới chờ tiếp nhận #RP-20260922-6684', 'Thiết bị iPhone 15 Pro Max cần KTV phân công kiểm tra', 'order_created', 123, '/tech/tasks', 0, NULL, '2026-09-22 07:33:33', '2026-09-22 07:33:33'),
(33, 6, 'technician', 'Phân công đơn hàng #RP-20260922-6684', 'Quản trị viên đã chỉ định bạn phụ trách đơn sửa chữa thiết bị ', 'order_assigned', 123, '/tech/tasks', 0, NULL, '2026-09-22 07:34:38', '2026-09-22 07:34:38'),
(34, 37, 'customer', 'Đơn hàng #RP-20260922-6684 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Nguyễn Văn Kỹ Thuật (Trưởng Apple) đã được phân công phụ trách máy của bạn.', 'order_assigned', 123, '/customer/orders', 0, NULL, '2026-09-22 07:34:38', '2026-09-22 07:34:38'),
(35, 37, 'customer', 'Cập nhật đơn hàng #RP-20260922-6684', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Đang kiểm tra\".', 'status_changed', 123, '/customer/orders', 0, NULL, '2026-09-22 07:34:45', '2026-09-22 07:34:45'),
(36, 37, 'customer', 'Cập nhật đơn hàng #RP-20260922-6684', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Hoàn thành\".', 'status_changed', 123, '/customer/orders', 0, NULL, '2026-09-22 07:34:57', '2026-09-22 07:34:57'),
(37, NULL, 'admin', 'Đơn đặt lịch mới #RP-20260924-4433', 'Khách hàng Trần Quản Trị (Admin) (0901234567) vừa đặt lịch sửa iPhone 15 Pro Max', 'order_created', 124, '/admin/orders', 0, NULL, '2026-09-24 00:41:31', '2026-09-24 00:41:31'),
(38, NULL, 'technician', 'Đơn mới chờ tiếp nhận #RP-20260924-4433', 'Thiết bị iPhone 15 Pro Max cần KTV phân công kiểm tra', 'order_created', 124, '/tech/tasks', 0, NULL, '2026-09-24 00:41:31', '2026-09-24 00:41:31'),
(39, NULL, 'admin', 'Đơn đặt lịch mới #RP-20260924-9742', 'Khách hàng Trần Quản Trị (Admin) (0901234567) vừa đặt lịch sửa MacBook Air M2', 'order_created', 125, '/admin/orders', 0, NULL, '2026-09-24 08:26:52', '2026-09-24 08:26:52'),
(40, NULL, 'technician', 'Đơn mới chờ tiếp nhận #RP-20260924-9742', 'Thiết bị MacBook Air M2 cần KTV phân công kiểm tra', 'order_created', 125, '/tech/tasks', 0, NULL, '2026-09-24 08:26:52', '2026-09-24 08:26:52'),
(41, 2, 'customer', 'Cập nhật đơn hàng #RP-20260924-9742', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Đã tiếp nhận\".', 'status_changed', 125, '/customer/orders', 0, NULL, '2026-09-24 08:49:40', '2026-09-24 08:49:40'),
(42, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-6231', 'Khách hàng vừa đặt lịch sửa xọc màn hình qua AI Chat', 'order_created', 126, '/admin/orders', 0, NULL, '2026-10-01 12:04:59', '2026-10-01 12:04:59'),
(43, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-4172', 'Khách hàng vừa đặt lịch sửa iPhone 13 Pro qua AI Chat', 'order_created', 127, '/admin/orders', 0, NULL, '2026-10-01 12:14:45', '2026-10-01 12:14:45'),
(44, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-6376', 'Khách hàng vừa đặt lịch sửa Iphone 13 qua AI Chat', 'order_created', 128, '/admin/orders', 0, NULL, '2026-10-01 12:20:14', '2026-10-01 12:20:14'),
(45, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-8117', 'Khách hàng vừa đặt lịch sửa Dell Xps qua AI Chat', 'order_created', 129, '/admin/orders', 0, NULL, '2026-10-01 12:20:18', '2026-10-01 12:20:18'),
(46, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-1130', 'Khách hàng vừa đặt lịch sửa Apple qua AI Chat', 'order_created', 130, '/admin/orders', 0, NULL, '2026-10-01 12:20:34', '2026-10-01 12:20:34'),
(47, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-4917', 'Khách hàng vừa đặt lịch sửa Iphone 13 qua AI Chat', 'order_created', 131, '/admin/orders', 0, NULL, '2026-10-01 12:43:05', '2026-10-01 12:43:05'),
(48, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-6032', 'Khách hàng vừa đặt lịch sửa Dell Xps qua AI Chat', 'order_created', 132, '/admin/orders', 0, NULL, '2026-10-01 12:43:09', '2026-10-01 12:43:09'),
(49, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-7423', 'Khách hàng vừa đặt lịch sửa Apple qua AI Chat', 'order_created', 133, '/admin/orders', 0, NULL, '2026-10-01 12:43:26', '2026-10-01 12:43:26'),
(50, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-7990', 'Khách hàng vừa đặt lịch sửa Iphone 13 qua AI Chat', 'order_created', 134, '/admin/orders', 0, NULL, '2026-10-01 13:28:18', '2026-10-01 13:28:18'),
(51, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-3415', 'Khách hàng vừa đặt lịch sửa Dell Xps qua AI Chat', 'order_created', 135, '/admin/orders', 0, NULL, '2026-10-01 13:28:22', '2026-10-01 13:28:22'),
(52, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-8736', 'Khách hàng vừa đặt lịch sửa iPhone 12 chai pin phồng nắp lưng qua AI Chat', 'order_created', 136, '/admin/orders', 0, NULL, '2026-10-01 13:28:39', '2026-10-01 13:28:39'),
(53, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-1764', 'Khách hàng vừa đặt lịch sửa Iphone 13 qua AI Chat', 'order_created', 137, '/admin/orders', 0, NULL, '2026-10-01 13:30:03', '2026-10-01 13:30:03'),
(54, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-3349', 'Khách hàng vừa đặt lịch sửa Dell Xps qua AI Chat', 'order_created', 138, '/admin/orders', 0, NULL, '2026-10-01 13:30:07', '2026-10-01 13:30:07'),
(55, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-3021', 'Khách hàng vừa đặt lịch sửa iPhone 12 chai pin phồng nắp lưng qua AI Chat', 'order_created', 139, '/admin/orders', 0, NULL, '2026-10-01 13:30:23', '2026-10-01 13:30:23'),
(56, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-4599', 'Khách hàng vừa đặt lịch sửa Iphone 13 qua AI Chat', 'order_created', 140, '/admin/orders', 0, NULL, '2026-10-01 13:38:32', '2026-10-01 13:38:32'),
(57, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-9634', 'Khách hàng vừa đặt lịch sửa Iphone 13 qua AI Chat', 'order_created', 142, '/admin/orders', 0, NULL, '2026-10-01 13:56:10', '2026-10-01 13:56:10'),
(58, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-3190', 'Khách hàng vừa đặt lịch sửa Iphone 13 qua AI Chat', 'order_created', 143, '/admin/orders', 0, NULL, '2026-10-01 13:57:20', '2026-10-01 13:57:20'),
(59, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-6380', 'Khách hàng vừa đặt lịch sửa Dell Xps qua AI Chat', 'order_created', 144, '/admin/orders', 0, NULL, '2026-10-01 13:57:24', '2026-10-01 13:57:24'),
(60, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261001-5077', 'Khách hàng vừa đặt lịch sửa iPhone 12 chai pin phồng nắp lưng qua AI Chat', 'order_created', 145, '/admin/orders', 0, NULL, '2026-10-01 13:57:41', '2026-10-01 13:57:41'),
(61, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-6845', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 146, '/admin/orders', 0, NULL, '2026-10-02 09:14:39', '2026-10-02 09:14:39'),
(62, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-8797', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 147, '/admin/orders', 0, NULL, '2026-10-02 09:14:39', '2026-10-02 09:14:39'),
(63, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-9935', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 148, '/admin/orders', 0, NULL, '2026-10-02 09:14:39', '2026-10-02 09:14:39'),
(64, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-6287', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 149, '/admin/orders', 0, NULL, '2026-10-02 09:14:39', '2026-10-02 09:14:39'),
(65, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-8642', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 150, '/admin/orders', 0, NULL, '2026-10-02 09:14:39', '2026-10-02 09:14:39'),
(66, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-5260', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 151, '/admin/orders', 0, NULL, '2026-10-02 09:14:39', '2026-10-02 09:14:39'),
(67, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-7519', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 152, '/admin/orders', 0, NULL, '2026-10-02 09:15:07', '2026-10-02 09:15:07'),
(68, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-1033', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 153, '/admin/orders', 0, NULL, '2026-10-02 09:15:19', '2026-10-02 09:15:19'),
(69, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-4109', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 154, '/admin/orders', 0, NULL, '2026-10-02 09:15:25', '2026-10-02 09:15:25'),
(70, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-3747', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 155, '/admin/orders', 0, NULL, '2026-10-02 09:15:31', '2026-10-02 09:15:31'),
(71, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-4943', 'Khách hàng vừa đặt lịch sửa Dell 15 qua AI Chat', 'order_created', 156, '/admin/orders', 0, NULL, '2026-10-02 09:21:27', '2026-10-02 09:21:27'),
(72, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-1931', 'Khách hàng vừa đặt lịch sửa Dell Inspiron qua AI Chat', 'order_created', 157, '/admin/orders', 0, NULL, '2026-10-02 10:58:41', '2026-10-02 10:58:41'),
(73, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-9865', 'Khách hàng vừa đặt lịch sửa Dell Inspiron qua AI Chat', 'order_created', 158, '/admin/orders', 0, NULL, '2026-10-02 11:04:47', '2026-10-02 11:04:47'),
(74, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-7151', 'Khách hàng vừa đặt lịch sửa Iphone 13 qua AI Chat', 'order_created', 159, '/admin/orders', 0, NULL, '2026-10-02 11:06:28', '2026-10-02 11:06:28'),
(75, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-9991', 'Khách hàng vừa đặt lịch sửa Iphone 13 qua AI Chat', 'order_created', 160, '/admin/orders', 0, NULL, '2026-10-02 11:07:03', '2026-10-02 11:07:03'),
(76, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-8167', 'Khách hàng vừa đặt lịch sửa Điện thoại / Thiết bị qua AI Chat', 'order_created', 161, '/admin/orders', 0, NULL, '2026-10-02 11:09:06', '2026-10-02 11:09:06'),
(77, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-8676', 'Khách hàng vừa đặt lịch sửa Dell Inspiron qua AI Chat', 'order_created', 162, '/admin/orders', 0, NULL, '2026-10-02 11:14:09', '2026-10-02 11:14:09'),
(78, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-6579', 'Khách hàng vừa đặt lịch sửa Iphone 14 Pro qua AI Chat', 'order_created', 163, '/admin/orders', 0, NULL, '2026-10-02 11:14:09', '2026-10-02 11:14:09'),
(79, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-9617', 'Khách hàng vừa đặt lịch sửa iphonx qua AI Chat', 'order_created', 164, '/admin/orders', 0, NULL, '2026-10-02 11:22:40', '2026-10-02 11:22:40'),
(80, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-2729', 'Khách hàng vừa đặt lịch sửa Iphone 18 qua AI Chat', 'order_created', 165, '/admin/orders', 0, NULL, '2026-10-02 15:37:12', '2026-10-02 15:37:12'),
(81, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-8980', 'Khách hàng vừa đặt lịch sửa iphone 128 qua AI Chat', 'order_created', 166, '/admin/orders', 0, NULL, '2026-10-02 16:08:34', '2026-10-02 16:08:34'),
(82, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-1418', 'Khách hàng vừa đặt lịch sửa Iphone 18 qua AI Chat', 'order_created', 167, '/admin/orders', 0, NULL, '2026-10-02 17:28:36', '2026-10-02 17:28:36'),
(83, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261002-2444', 'Khách hàng vừa đặt lịch sửa Iphone 18 Promax qua AI Chat', 'order_created', 168, '/admin/orders', 1, '2026-10-02 20:05:32', '2026-10-02 20:02:13', '2026-10-02 20:05:32'),
(84, 22, 'technician', 'Phân công đơn hàng #RP-20261002-2444', 'Quản trị viên đã chỉ định bạn phụ trách đơn sửa chữa thiết bị ', 'order_assigned', 168, '/tech/tasks', 0, NULL, '2026-10-02 20:06:33', '2026-10-02 20:06:33'),
(85, 49, 'customer', 'Đơn hàng #RP-20261002-2444 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Vũ Minh Tuấn (KTV Màn hình) đã được phân công phụ trách máy của bạn.', 'order_assigned', 168, '/customer/orders', 0, NULL, '2026-10-02 20:06:33', '2026-10-02 20:06:33'),
(86, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-5553 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa iPhone 15 Pro Max qua AI Chat - Đã tự động phân KTV Vũ Minh Tuấn (KTV Màn hình)', 'order_created', 169, '/admin/orders', 0, NULL, '2026-10-12 17:06:53', '2026-10-12 17:06:53'),
(87, 22, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-5553', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị iPhone 15 Pro Max', 'order_assigned', 169, '/tech/tasks', 0, NULL, '2026-10-12 17:06:53', '2026-10-12 17:06:53'),
(88, 50, 'customer', 'Đơn đặt lịch #RP-20261012-5553 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 169, '/customer/orders', 0, NULL, '2026-10-12 17:06:53', '2026-10-12 17:06:53'),
(89, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-7107 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa iPhone 15 Pro Max qua AI Chat - Đã tự động phân KTV Nguyễn Văn Kỹ Thuật (Trưởng Apple)', 'order_created', 170, '/admin/orders', 0, NULL, '2026-10-12 17:07:00', '2026-10-12 17:07:00'),
(90, 6, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-7107', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị iPhone 15 Pro Max', 'order_assigned', 170, '/tech/tasks', 0, NULL, '2026-10-12 17:07:00', '2026-10-12 17:07:00'),
(91, 50, 'customer', 'Đơn đặt lịch #RP-20261012-7107 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 170, '/customer/orders', 0, NULL, '2026-10-12 17:07:00', '2026-10-12 17:07:00'),
(92, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-5038 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa Samsung Galaxy S24 Ultra qua AI Chat - Đã tự động phân KTV Trần Thị Kỹ Thuật (KTV Android)', 'order_created', 171, '/admin/orders', 0, NULL, '2026-10-12 17:07:19', '2026-10-12 17:07:19'),
(93, 3, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-5038', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị Samsung Galaxy S24 Ultra', 'order_assigned', 171, '/tech/tasks', 0, NULL, '2026-10-12 17:07:19', '2026-10-12 17:07:19'),
(94, 51, 'customer', 'Đơn đặt lịch #RP-20261012-5038 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo)) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 171, '/customer/orders', 0, NULL, '2026-10-12 17:07:19', '2026-10-12 17:07:19'),
(95, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-5560 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa Dell XPS 15 9520 qua AI Chat - Đã tự động phân KTV Lê Hoàng Nam (KTV Laptop)', 'order_created', 172, '/admin/orders', 0, NULL, '2026-10-12 17:07:32', '2026-10-12 17:07:32'),
(96, 21, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-5560', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị Dell XPS 15 9520', 'order_assigned', 172, '/tech/tasks', 0, NULL, '2026-10-12 17:07:32', '2026-10-12 17:07:32'),
(97, 52, 'customer', 'Đơn đặt lịch #RP-20261012-5560 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng)) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 172, '/customer/orders', 0, NULL, '2026-10-12 17:07:32', '2026-10-12 17:07:32'),
(98, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261012-9044 (Đã tự động phân KTV)', 'Khách hàng Khách Đặt Web (0933112233) vừa đặt lịch sửa iPhone 14 Pro Max - Tự động phân công KTV Nguyễn Văn Kỹ Thuật (Trưởng Apple)', 'order_created', 173, '/admin/orders', 0, NULL, '2026-10-12 17:07:52', '2026-10-12 17:07:52'),
(99, 6, 'technician', 'Có đơn đặt lịch mới được phân công #RP-20261012-9044', 'Hệ thống đã tự động phân công bạn phụ trách đơn sửa iPhone 14 Pro Max cho khách Khách Đặt Web (0933112233)', 'order_assigned', 173, '/tech/tasks', 0, NULL, '2026-10-12 17:07:52', '2026-10-12 17:07:52'),
(100, 53, 'customer', 'Đơn đặt lịch #RP-20261012-9044 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) đã được tự động phân công tiếp nhận thiết bị của bạn.', 'order_assigned', 173, '/customer/orders', 0, NULL, '2026-10-12 17:07:52', '2026-10-12 17:07:52'),
(101, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261012-4505 (Đã tự động phân KTV)', 'Khách hàng Khách Đặt Web Samsung (0933445566) vừa đặt lịch sửa Samsung Galaxy Z Flip 5 - Tự động phân công KTV Trần Thị Kỹ Thuật (KTV Android)', 'order_created', 174, '/admin/orders', 0, NULL, '2026-10-12 17:08:01', '2026-10-12 17:08:01'),
(102, 3, 'technician', 'Có đơn đặt lịch mới được phân công #RP-20261012-4505', 'Hệ thống đã tự động phân công bạn phụ trách đơn sửa Samsung Galaxy Z Flip 5 cho khách Khách Đặt Web Samsung (0933445566)', 'order_assigned', 174, '/tech/tasks', 0, NULL, '2026-10-12 17:08:01', '2026-10-12 17:08:01'),
(103, 54, 'customer', 'Đơn đặt lịch #RP-20261012-4505 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo)) đã được tự động phân công tiếp nhận thiết bị của bạn.', 'order_assigned', 174, '/customer/orders', 0, NULL, '2026-10-12 17:08:01', '2026-10-12 17:08:01'),
(104, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261012-9491 (Đã tự động phân KTV)', 'Khách hàng Khách Đặt Ép Kính (0933778899) vừa đặt lịch sửa Màn hình vỡ kính - Tự động phân công KTV Vũ Minh Tuấn (KTV Màn hình)', 'order_created', 175, '/admin/orders', 0, NULL, '2026-10-12 17:08:11', '2026-10-12 17:08:11'),
(105, 22, 'technician', 'Có đơn đặt lịch mới được phân công #RP-20261012-9491', 'Hệ thống đã tự động phân công bạn phụ trách đơn sửa Màn hình vỡ kính cho khách Khách Đặt Ép Kính (0933778899)', 'order_assigned', 175, '/tech/tasks', 0, NULL, '2026-10-12 17:08:11', '2026-10-12 17:08:11'),
(106, 55, 'customer', 'Đơn đặt lịch #RP-20261012-9491 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không) đã được tự động phân công tiếp nhận thiết bị của bạn.', 'order_assigned', 175, '/customer/orders', 0, NULL, '2026-10-12 17:08:11', '2026-10-12 17:08:11'),
(107, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-2255 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa Laptop Dell qua AI Chat - Đã tự động phân KTV Lê Hoàng Nam (KTV Laptop)', 'order_created', 176, '/admin/orders', 0, NULL, '2026-10-12 18:25:57', '2026-10-12 18:25:57'),
(108, 21, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-2255', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị Laptop Dell', 'order_assigned', 176, '/tech/tasks', 0, NULL, '2026-10-12 18:25:57', '2026-10-12 18:25:57'),
(109, 56, 'customer', 'Đơn đặt lịch #RP-20261012-2255 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng)) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 176, '/customer/orders', 0, NULL, '2026-10-12 18:25:57', '2026-10-12 18:25:57'),
(110, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-4018 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa Iphone 15 Pro Max qua AI Chat - Đã tự động phân KTV Vũ Minh Tuấn (KTV Màn hình)', 'order_created', 177, '/admin/orders', 0, NULL, '2026-10-12 18:39:54', '2026-10-12 18:39:54'),
(111, 22, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-4018', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị Iphone 15 Pro Max', 'order_assigned', 177, '/tech/tasks', 0, NULL, '2026-10-12 18:39:54', '2026-10-12 18:39:54'),
(112, 57, 'customer', 'Đơn đặt lịch #RP-20261012-4018 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 177, '/customer/orders', 0, NULL, '2026-10-12 18:39:54', '2026-10-12 18:39:54'),
(113, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-9143 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa Samsung Galaxy S23 Ultra qua AI Chat - Đã tự động phân KTV Trần Thị Kỹ Thuật (KTV Android)', 'order_created', 178, '/admin/orders', 0, NULL, '2026-10-12 18:40:05', '2026-10-12 18:40:05'),
(114, 3, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-9143', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị Samsung Galaxy S23 Ultra', 'order_assigned', 178, '/tech/tasks', 0, NULL, '2026-10-12 18:40:05', '2026-10-12 18:40:05'),
(115, 42, 'customer', 'Đơn đặt lịch #RP-20261012-9143 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo)) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 178, '/customer/orders', 0, NULL, '2026-10-12 18:40:05', '2026-10-12 18:40:05'),
(116, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-1217 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa Dell XPS 15 9520 qua AI Chat - Đã tự động phân KTV Lê Hoàng Nam (KTV Laptop)', 'order_created', 179, '/admin/orders', 0, NULL, '2026-10-12 18:40:06', '2026-10-12 18:40:06'),
(117, 21, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-1217', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị Dell XPS 15 9520', 'order_assigned', 179, '/tech/tasks', 0, NULL, '2026-10-12 18:40:06', '2026-10-12 18:40:06'),
(118, 58, 'customer', 'Đơn đặt lịch #RP-20261012-1217 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng)) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 179, '/customer/orders', 0, NULL, '2026-10-12 18:40:06', '2026-10-12 18:40:06'),
(119, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-9766 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa iPhone 14 Pro Max qua AI Chat - Đã tự động phân KTV Nguyễn Văn Kỹ Thuật (Trưởng Apple)', 'order_created', 180, '/admin/orders', 0, NULL, '2026-10-12 18:40:06', '2026-10-12 18:40:06'),
(120, 6, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-9766', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị iPhone 14 Pro Max', 'order_assigned', 180, '/tech/tasks', 0, NULL, '2026-10-12 18:40:06', '2026-10-12 18:40:06'),
(121, 59, 'customer', 'Đơn đặt lịch #RP-20261012-9766 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 180, '/customer/orders', 0, NULL, '2026-10-12 18:40:06', '2026-10-12 18:40:06'),
(122, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261012-7425 (Đã tự động phân KTV)', 'Khách hàng Khách Hàng Web Android (0988112233) vừa đặt lịch sửa Galaxy S24 - Tự động phân công KTV Trần Thị Kỹ Thuật (KTV Android)', 'order_created', 181, '/admin/orders', 0, NULL, '2026-10-12 18:40:44', '2026-10-12 18:40:44'),
(123, 3, 'technician', 'Có đơn đặt lịch mới được phân công #RP-20261012-7425', 'Hệ thống đã tự động phân công bạn phụ trách đơn sửa Galaxy S24 cho khách Khách Hàng Web Android (0988112233)', 'order_assigned', 181, '/tech/tasks', 0, NULL, '2026-10-12 18:40:44', '2026-10-12 18:40:44'),
(124, 60, 'customer', 'Đơn đặt lịch #RP-20261012-7425 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo)) đã được tự động phân công tiếp nhận thiết bị của bạn.', 'order_assigned', 181, '/customer/orders', 0, NULL, '2026-10-12 18:40:44', '2026-10-12 18:40:44'),
(125, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261012-5412 (Đã tự động phân KTV)', 'Khách hàng Khách Hàng Web Laptop (0977223344) vừa đặt lịch sửa Dell Latitude 7420 - Tự động phân công KTV Lê Hoàng Nam (KTV Laptop)', 'order_created', 182, '/admin/orders', 0, NULL, '2026-10-12 18:40:45', '2026-10-12 18:40:45'),
(126, 21, 'technician', 'Có đơn đặt lịch mới được phân công #RP-20261012-5412', 'Hệ thống đã tự động phân công bạn phụ trách đơn sửa Dell Latitude 7420 cho khách Khách Hàng Web Laptop (0977223344)', 'order_assigned', 182, '/tech/tasks', 0, NULL, '2026-10-12 18:40:45', '2026-10-12 18:40:45'),
(127, 61, 'customer', 'Đơn đặt lịch #RP-20261012-5412 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng)) đã được tự động phân công tiếp nhận thiết bị của bạn.', 'order_assigned', 182, '/customer/orders', 0, NULL, '2026-10-12 18:40:45', '2026-10-12 18:40:45'),
(128, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261012-5474 (Đã tự động phân KTV)', 'Khách hàng Khách Hàng Web Apple (0966334455) vừa đặt lịch sửa iPhone 13 - Tự động phân công KTV Nguyễn Văn Kỹ Thuật (Trưởng Apple)', 'order_created', 183, '/admin/orders', 0, NULL, '2026-10-12 18:40:45', '2026-10-12 18:40:45'),
(129, 6, 'technician', 'Có đơn đặt lịch mới được phân công #RP-20261012-5474', 'Hệ thống đã tự động phân công bạn phụ trách đơn sửa iPhone 13 cho khách Khách Hàng Web Apple (0966334455)', 'order_assigned', 183, '/tech/tasks', 0, NULL, '2026-10-12 18:40:45', '2026-10-12 18:40:45'),
(130, 62, 'customer', 'Đơn đặt lịch #RP-20261012-5474 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) đã được tự động phân công tiếp nhận thiết bị của bạn.', 'order_assigned', 183, '/customer/orders', 0, NULL, '2026-10-12 18:40:45', '2026-10-12 18:40:45'),
(131, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261012-1287 (Đã tự động phân KTV)', 'Khách hàng Khách Hàng Web Android (0988112233) vừa đặt lịch sửa Galaxy S24 - Tự động phân công KTV Trần Thị Kỹ Thuật (KTV Android)', 'order_created', 184, '/admin/orders', 0, NULL, '2026-10-12 18:41:45', '2026-10-12 18:41:45'),
(132, 3, 'technician', 'Có đơn đặt lịch mới được phân công #RP-20261012-1287', 'Hệ thống đã tự động phân công bạn phụ trách đơn sửa Galaxy S24 cho khách Khách Hàng Web Android (0988112233)', 'order_assigned', 184, '/tech/tasks', 0, NULL, '2026-10-12 18:41:45', '2026-10-12 18:41:45'),
(133, 60, 'customer', 'Đơn đặt lịch #RP-20261012-1287 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo)) đã được tự động phân công tiếp nhận thiết bị của bạn.', 'order_assigned', 184, '/customer/orders', 0, NULL, '2026-10-12 18:41:45', '2026-10-12 18:41:45'),
(134, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261012-1473 (Đã tự động phân KTV)', 'Khách hàng Khách Hàng Web Laptop (0977223344) vừa đặt lịch sửa Dell Latitude 7420 - Tự động phân công KTV Lê Hoàng Nam (KTV Laptop)', 'order_created', 185, '/admin/orders', 0, NULL, '2026-10-12 18:41:45', '2026-10-12 18:41:45'),
(135, 21, 'technician', 'Có đơn đặt lịch mới được phân công #RP-20261012-1473', 'Hệ thống đã tự động phân công bạn phụ trách đơn sửa Dell Latitude 7420 cho khách Khách Hàng Web Laptop (0977223344)', 'order_assigned', 185, '/tech/tasks', 0, NULL, '2026-10-12 18:41:45', '2026-10-12 18:41:45'),
(136, 61, 'customer', 'Đơn đặt lịch #RP-20261012-1473 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng)) đã được tự động phân công tiếp nhận thiết bị của bạn.', 'order_assigned', 185, '/customer/orders', 0, NULL, '2026-10-12 18:41:45', '2026-10-12 18:41:45'),
(137, NULL, 'admin', 'Đơn đặt lịch mới #RP-20261012-8038 (Đã tự động phân KTV)', 'Khách hàng Khách Hàng Web Apple (0966334455) vừa đặt lịch sửa iPhone 13 - Tự động phân công KTV Nguyễn Văn Kỹ Thuật (Trưởng Apple)', 'order_created', 186, '/admin/orders', 0, NULL, '2026-10-12 18:41:45', '2026-10-12 18:41:45'),
(138, 6, 'technician', 'Có đơn đặt lịch mới được phân công #RP-20261012-8038', 'Hệ thống đã tự động phân công bạn phụ trách đơn sửa iPhone 13 cho khách Khách Hàng Web Apple (0966334455)', 'order_assigned', 186, '/tech/tasks', 0, NULL, '2026-10-12 18:41:45', '2026-10-12 18:41:45'),
(139, 62, 'customer', 'Đơn đặt lịch #RP-20261012-8038 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) đã được tự động phân công tiếp nhận thiết bị của bạn.', 'order_assigned', 186, '/customer/orders', 0, NULL, '2026-10-12 18:41:45', '2026-10-12 18:41:45'),
(140, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261012-7686 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa Iphone 18 qua AI Chat - Đã tự động phân KTV Vũ Minh Tuấn (KTV Màn hình)', 'order_created', 187, '/admin/orders', 1, '2026-10-12 21:03:58', '2026-10-12 20:59:10', '2026-10-12 21:03:58'),
(141, 22, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261012-7686', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị Iphone 18', 'order_assigned', 187, '/tech/tasks', 0, NULL, '2026-10-12 20:59:10', '2026-10-12 20:59:10'),
(142, 63, 'customer', 'Đơn đặt lịch #RP-20261012-7686 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 187, '/customer/orders', 0, NULL, '2026-10-12 20:59:10', '2026-10-12 20:59:10'),
(143, 63, 'customer', 'Cập nhật đơn hàng #RP-20261012-7686', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Đang kiểm tra\".', 'status_changed', 187, '/customer/orders', 0, NULL, '2026-10-12 21:06:55', '2026-10-12 21:06:55'),
(144, 63, 'customer', 'Cập nhật đơn hàng #RP-20261012-7686', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Chờ linh kiện\".', 'status_changed', 187, '/customer/orders', 0, NULL, '2026-10-12 21:12:39', '2026-10-12 21:12:39'),
(145, 63, 'customer', 'Cập nhật đơn hàng #RP-20261012-7686', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Đang sửa chữa\".', 'status_changed', 187, '/customer/orders', 0, NULL, '2026-10-12 21:13:24', '2026-10-12 21:13:24'),
(146, 62, 'customer', 'Cập nhật đơn hàng #RP-20261012-8038', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Đang kiểm tra\".', 'status_changed', 186, '/customer/orders', 0, NULL, '2026-10-15 15:53:47', '2026-10-15 15:53:47'),
(147, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261015-5559 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa Iphone 14 Pro Max qua AI Chat - Đã tự động phân KTV Nguyễn Văn Kỹ Thuật (Trưởng Apple)', 'order_created', 188, '/admin/orders', 0, NULL, '2026-10-15 19:32:05', '2026-10-15 19:32:05'),
(148, 6, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261015-5559', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị Iphone 14 Pro Max', 'order_assigned', 188, '/tech/tasks', 0, NULL, '2026-10-15 19:32:05', '2026-10-15 19:32:05'),
(149, 64, 'customer', 'Đơn đặt lịch #RP-20261015-5559 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 188, '/customer/orders', 0, NULL, '2026-10-15 19:32:05', '2026-10-15 19:32:05'),
(150, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261015-1412 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa Iphone 14 Pro Max qua AI Chat - Đã tự động phân KTV Vũ Minh Tuấn (KTV Màn hình)', 'order_created', 189, '/admin/orders', 0, NULL, '2026-10-15 19:32:36', '2026-10-15 19:32:36'),
(151, 22, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261015-1412', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị Iphone 14 Pro Max', 'order_assigned', 189, '/tech/tasks', 0, NULL, '2026-10-15 19:32:36', '2026-10-15 19:32:36'),
(152, 64, 'customer', 'Đơn đặt lịch #RP-20261015-1412 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 189, '/customer/orders', 0, NULL, '2026-10-15 19:32:36', '2026-10-15 19:32:36'),
(153, NULL, 'admin', 'Đơn đặt lịch mới qua AI Chat #RP-20261015-1912 (Đã tự động phân KTV)', 'Khách hàng vừa đặt lịch sửa iPhone 14 Pro Max qua AI Chat - Đã tự động phân KTV Nguyễn Văn Kỹ Thuật (Trưởng Apple)', 'order_created', 190, '/admin/orders', 0, NULL, '2026-10-15 20:04:22', '2026-10-15 20:04:22'),
(154, 6, 'technician', 'Có đơn đặt lịch mới qua AI Chat #RP-20261015-1912', 'Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị iPhone 14 Pro Max', 'order_assigned', 190, '/tech/tasks', 0, NULL, '2026-10-15 20:04:22', '2026-10-15 20:04:22'),
(155, 65, 'customer', 'Đơn đặt lịch #RP-20261015-1912 đã có kỹ thuật viên tiếp nhận', 'Kỹ thuật viên Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) đã được tự động phân công phụ trách máy của bạn.', 'order_assigned', 190, '/customer/orders', 0, NULL, '2026-10-15 20:04:22', '2026-10-15 20:04:22'),
(156, 64, 'customer', 'Cập nhật đơn hàng #RP-20261015-1412', 'Đơn hàng của bạn đã chuyển sang trạng thái: \"Đang kiểm tra\".', 'status_changed', 189, '/customer/orders', 0, NULL, '2026-10-15 20:29:10', '2026-10-15 20:29:10');

-- --------------------------------------------------------

--
-- Table structure for table `order_attachments`
--

CREATE TABLE `order_attachments` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `file_type` enum('before_repair','after_repair','document','receipt','other') DEFAULT 'before_repair',
  `file_url` varchar(255) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_size` int(11) DEFAULT 0,
  `mime_type` varchar(100) DEFAULT NULL,
  `caption` varchar(255) DEFAULT NULL,
  `uploaded_by` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_services`
--

CREATE TABLE `order_services` (
  `order_id` int(11) NOT NULL,
  `service_id` int(11) NOT NULL,
  `price_applied` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_services`
--

INSERT INTO `order_services` (`order_id`, `service_id`, `price_applied`) VALUES
(101, 1, 4800000.00),
(102, 20, 350000.00),
(103, 13, 250000.00),
(104, 8, 650000.00),
(105, 21, 750000.00),
(106, 19, 500000.00),
(107, 6, 850000.00),
(108, 9, 450000.00),
(109, 12, 1850000.00),
(110, 15, 200000.00),
(111, 6, 850000.00),
(112, 22, 950000.00),
(113, 19, 1600000.00),
(114, 5, 3900000.00),
(115, 20, 350000.00),
(116, 16, 200000.00),
(117, 15, 200000.00),
(118, 23, 850000.00),
(124, 6, 850000.00),
(124, 7, 2200000.00),
(125, 12, 1850000.00),
(186, 1, 4800000.00),
(186, 8, 650000.00),
(189, 2, 3500000.00);

-- --------------------------------------------------------

--
-- Table structure for table `order_spare_parts`
--

CREATE TABLE `order_spare_parts` (
  `order_id` int(11) NOT NULL,
  `part_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `price_applied` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_spare_parts`
--

INSERT INTO `order_spare_parts` (`order_id`, `part_id`, `quantity`, `price_applied`) VALUES
(101, 1, 1, 3800000.00),
(102, 14, 1, 200000.00),
(103, 15, 1, 100000.00),
(104, 7, 1, 500000.00),
(105, 17, 1, 450000.00),
(106, 12, 1, 150000.00),
(107, 19, 1, 100000.00),
(108, 8, 1, 250000.00),
(109, 11, 1, 100000.00),
(110, 19, 1, 250000.00),
(111, 19, 1, 350000.00),
(112, 20, 1, 0.00),
(113, 12, 1, 800000.00),
(114, 5, 1, 300000.00),
(115, 13, 1, 100000.00),
(118, 21, 1, 0.00),
(186, 8, 1, 380000.00),
(189, 2, 1, 2800000.00);

-- --------------------------------------------------------

--
-- Table structure for table `order_statuses`
--

CREATE TABLE `order_statuses` (
  `id` int(11) NOT NULL,
  `status_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_statuses`
--

INSERT INTO `order_statuses` (`id`, `status_name`) VALUES
(4, 'Chờ linh kiện'),
(1, 'Chờ xác nhận'),
(7, 'Đã bàn giao/Thanh toán'),
(8, 'Đã hủy'),
(2, 'Đã tiếp nhận'),
(3, 'Đang kiểm tra'),
(5, 'Đang sửa chữa'),
(6, 'Hoàn thành');

-- --------------------------------------------------------

--
-- Table structure for table `order_status_history`
--

CREATE TABLE `order_status_history` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `status_id` int(11) NOT NULL,
  `updated_by` int(11) NOT NULL,
  `note` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_status_history`
--

INSERT INTO `order_status_history` (`id`, `order_id`, `status_id`, `updated_by`, `note`, `created_at`) VALUES
(45, 101, 1, 6, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-08-24 23:13:11'),
(46, 101, 2, 6, 'Đã phân công cho kỹ thuật viên xử lý', '2026-08-24 23:58:11'),
(47, 101, 3, 6, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-08-25 00:43:11'),
(48, 101, 5, 6, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-08-25 01:28:11'),
(49, 101, 6, 6, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-08-25 02:13:11'),
(50, 101, 7, 6, 'Đã bàn giao thiết bị cho Lê Văn Khách Hàng, thu đủ tiền và xuất tem bảo hành.', '2026-08-25 02:58:11'),
(51, 102, 1, 3, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-08-27 23:13:11'),
(52, 102, 2, 3, 'Đã phân công cho kỹ thuật viên xử lý', '2026-08-27 23:58:11'),
(53, 102, 3, 3, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-08-28 00:43:11'),
(54, 102, 5, 3, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-08-28 01:28:11'),
(55, 102, 6, 3, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-08-28 02:13:11'),
(56, 102, 7, 3, 'Đã bàn giao thiết bị cho Phạm Thị Thu, thu đủ tiền và xuất tem bảo hành.', '2026-08-28 02:58:11'),
(57, 103, 1, 21, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-08-31 23:13:11'),
(58, 103, 2, 21, 'Đã phân công cho kỹ thuật viên xử lý', '2026-08-31 23:58:11'),
(59, 103, 3, 21, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-01 00:43:11'),
(60, 103, 5, 21, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-01 01:28:11'),
(61, 103, 6, 21, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-09-01 02:13:11'),
(62, 103, 7, 21, 'Đã bàn giao thiết bị cho Nguyễn Hoàng Đức, thu đủ tiền và xuất tem bảo hành.', '2026-09-01 02:58:11'),
(63, 104, 1, 6, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-03 23:13:11'),
(64, 104, 2, 6, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-03 23:58:11'),
(65, 104, 3, 6, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-04 00:43:11'),
(66, 104, 5, 6, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-04 01:28:11'),
(67, 104, 6, 6, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-09-04 02:13:11'),
(68, 104, 7, 6, 'Đã bàn giao thiết bị cho Đỗ Mai Anh, thu đủ tiền và xuất tem bảo hành.', '2026-09-04 02:58:11'),
(69, 105, 1, 21, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-06 23:13:11'),
(70, 105, 2, 21, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-06 23:58:11'),
(71, 105, 3, 21, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-07 00:43:11'),
(72, 105, 5, 21, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-07 01:28:11'),
(73, 105, 6, 21, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-09-07 02:13:11'),
(74, 105, 7, 21, 'Đã bàn giao thiết bị cho Lê Anh Tuấn, thu đủ tiền và xuất tem bảo hành.', '2026-09-07 02:58:11'),
(75, 106, 1, 22, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-09 23:13:11'),
(76, 106, 2, 22, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-09 23:58:11'),
(77, 106, 3, 22, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-10 00:43:11'),
(78, 106, 5, 22, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-10 01:28:11'),
(79, 106, 6, 22, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-09-10 02:13:11'),
(80, 106, 7, 22, 'Đã bàn giao thiết bị cho Trần Lan Hương, thu đủ tiền và xuất tem bảo hành.', '2026-09-10 02:58:11'),
(81, 107, 1, 6, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-11 23:13:11'),
(82, 107, 2, 6, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-11 23:58:11'),
(83, 107, 3, 6, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-12 00:43:11'),
(84, 107, 5, 6, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-12 01:28:11'),
(85, 107, 6, 6, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-09-12 02:13:11'),
(86, 107, 7, 6, 'Đã bàn giao thiết bị cho Vũ Quang Huy, thu đủ tiền và xuất tem bảo hành.', '2026-09-12 02:58:11'),
(87, 108, 1, 6, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-13 23:13:11'),
(88, 108, 2, 6, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-13 23:58:11'),
(89, 108, 3, 6, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-14 00:43:11'),
(90, 108, 5, 6, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-14 01:28:11'),
(91, 108, 6, 6, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-09-14 02:13:11'),
(92, 109, 1, 21, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-14 23:13:11'),
(93, 109, 2, 21, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-14 23:58:11'),
(94, 109, 3, 21, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-15 00:43:11'),
(95, 109, 5, 21, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-15 01:28:11'),
(96, 109, 6, 21, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-09-15 02:13:11'),
(97, 110, 1, 3, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-14 23:13:11'),
(98, 110, 2, 3, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-14 23:58:11'),
(99, 110, 3, 3, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-15 00:43:11'),
(100, 110, 5, 3, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-15 01:28:11'),
(101, 110, 6, 3, 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%', '2026-09-15 02:13:11'),
(102, 111, 1, 3, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-15 23:13:11'),
(103, 111, 2, 3, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-15 23:58:11'),
(104, 111, 3, 3, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-16 00:43:11'),
(105, 111, 5, 3, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-16 01:28:11'),
(106, 112, 1, 21, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-15 23:13:11'),
(107, 112, 2, 21, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-15 23:58:11'),
(108, 112, 3, 21, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-16 00:43:11'),
(109, 112, 5, 21, 'Đang tiến hành thay thế linh kiện và đo đạc thông số', '2026-09-16 01:28:11'),
(110, 113, 1, 6, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-15 23:13:11'),
(111, 113, 2, 6, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-15 23:58:11'),
(112, 113, 3, 6, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-16 00:43:11'),
(113, 113, 4, 6, 'Thiết bị tạm dừng chờ linh kiện chính hãng về kho', '2026-09-16 01:28:11'),
(114, 114, 1, 3, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-15 23:13:11'),
(115, 114, 2, 3, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-15 23:58:11'),
(116, 114, 3, 3, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-16 00:43:11'),
(117, 114, 4, 3, 'Thiết bị tạm dừng chờ linh kiện chính hãng về kho', '2026-09-16 01:28:11'),
(118, 115, 1, 6, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-16 23:13:11'),
(119, 115, 2, 6, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-16 23:58:11'),
(120, 115, 3, 6, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-17 00:43:11'),
(121, 116, 1, 21, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-16 23:13:11'),
(122, 116, 2, 21, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-16 23:58:11'),
(123, 116, 3, 21, 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng', '2026-09-17 00:43:11'),
(124, 117, 1, 22, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-16 23:13:11'),
(125, 117, 2, 22, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-16 23:58:11'),
(126, 118, 1, 6, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-16 23:13:11'),
(127, 118, 2, 6, 'Đã phân công cho kỹ thuật viên xử lý', '2026-09-16 23:58:11'),
(128, 119, 1, 2, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-16 23:13:11'),
(129, 120, 1, 2, 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy', '2026-09-16 23:13:11'),
(130, 121, 1, 2, 'Tiếp nhận máy sửa chữa tại quầy', '2026-09-17 06:36:30'),
(131, 121, 2, 2, 'Chuyển sang trạng thái: Đã tiếp nhận', '2026-09-17 06:36:38'),
(132, 121, 6, 2, 'Chuyển sang trạng thái: Hoàn thành', '2026-09-17 06:37:52'),
(133, 122, 1, 39, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-09-22 00:26:16'),
(134, 122, 2, 2, 'Đã phân công kỹ thuật viên: Nguyễn Văn Kỹ Thuật (Trưởng Apple)', '2026-09-22 00:26:32'),
(135, 123, 1, 37, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-09-22 00:33:33'),
(136, 123, 2, 2, 'Đã phân công kỹ thuật viên: Nguyễn Văn Kỹ Thuật (Trưởng Apple)', '2026-09-22 00:34:38'),
(137, 123, 3, 6, 'Đã nhận máy iPhone 15 Pro Max tại bàn kỹ thuật, bắt đầu kiểm tra màn hình', '2026-09-22 00:34:45'),
(138, 123, 3, 6, 'Cập nhật chi phí: 850.000 VĐN', '2026-09-22 00:34:57'),
(139, 123, 6, 6, 'Đã thay kính màn hình zin mới 100%, test hiển thị và cảm ứng đạt chuẩn KCS 10/10', '2026-09-22 00:34:57'),
(140, 124, 1, 2, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-09-23 17:41:31'),
(141, 125, 1, 2, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-09-24 01:26:52'),
(142, 125, 2, 2, 'KTV đã nhận máy tại bàn làm việc.', '2026-09-24 01:49:40'),
(143, 126, 1, 40, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 05:04:59'),
(144, 127, 1, 41, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 05:14:45'),
(145, 128, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 05:20:14'),
(146, 129, 1, 1, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 05:20:18'),
(147, 130, 1, 4, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 05:20:34'),
(148, 131, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 05:43:05'),
(149, 132, 1, 1, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 05:43:09'),
(150, 133, 1, 4, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 05:43:26'),
(151, 134, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:28:18'),
(152, 135, 1, 1, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:28:22'),
(153, 136, 1, 4, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:28:39'),
(154, 137, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:30:03'),
(155, 138, 1, 1, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:30:07'),
(156, 139, 1, 4, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:30:23'),
(157, 140, 1, 42, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:38:32'),
(158, 142, 1, 42, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:56:10'),
(159, 143, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:57:20'),
(160, 144, 1, 1, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:57:24'),
(161, 145, 1, 4, 'Khách hàng đặt lịch qua AI Chat', '2026-10-01 06:57:41'),
(162, 146, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:14:39'),
(163, 147, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:14:39'),
(164, 148, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:14:39'),
(165, 149, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:14:39'),
(166, 150, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:14:39'),
(167, 151, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:14:39'),
(168, 152, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:15:07'),
(169, 153, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:15:19'),
(170, 154, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:15:25'),
(171, 155, 1, 37, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:15:31'),
(172, 156, 1, 43, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 02:21:27'),
(173, 157, 1, 1, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 03:58:41'),
(174, 158, 1, 1, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 04:04:47'),
(175, 159, 1, 42, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 04:06:28'),
(176, 160, 1, 39, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 04:07:03'),
(177, 161, 1, 44, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 04:09:06'),
(178, 162, 1, 1, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 04:14:09'),
(179, 163, 1, 39, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 04:14:09'),
(180, 164, 1, 45, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 04:22:40'),
(181, 165, 1, 46, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 08:37:12'),
(182, 166, 1, 47, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 09:08:34'),
(183, 167, 1, 48, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 10:28:36'),
(184, 168, 1, 49, 'Khách hàng đặt lịch qua AI Chat', '2026-10-02 13:02:13'),
(185, 168, 2, 2, 'Đã phân công kỹ thuật viên: Vũ Minh Tuấn (KTV Màn hình)', '2026-10-02 13:06:33'),
(186, 169, 1, 50, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 10:06:53'),
(187, 169, 2, 50, 'Hệ thống AI tự động phân công kỹ thuật viên: Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không)', '2026-10-12 10:06:53'),
(188, 170, 1, 50, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 10:07:00'),
(189, 170, 2, 50, 'Hệ thống AI tự động phân công kỹ thuật viên: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', '2026-10-12 10:07:00'),
(190, 171, 1, 51, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 10:07:19'),
(191, 171, 2, 51, 'Hệ thống AI tự động phân công kỹ thuật viên: Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo))', '2026-10-12 10:07:19'),
(192, 172, 1, 52, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 10:07:32'),
(193, 172, 2, 52, 'Hệ thống AI tự động phân công kỹ thuật viên: Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng))', '2026-10-12 10:07:32'),
(194, 173, 1, 53, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-10-12 10:07:52'),
(195, 173, 2, 53, 'Hệ thống tự động phân công kỹ thuật viên: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', '2026-10-12 10:07:52'),
(196, 174, 1, 54, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-10-12 10:08:01'),
(197, 174, 2, 54, 'Hệ thống tự động phân công kỹ thuật viên: Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo))', '2026-10-12 10:08:01'),
(198, 175, 1, 55, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-10-12 10:08:11'),
(199, 175, 2, 55, 'Hệ thống tự động phân công kỹ thuật viên: Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không)', '2026-10-12 10:08:11'),
(200, 176, 1, 56, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 11:25:57'),
(201, 176, 2, 56, 'Hệ thống AI tự động phân công kỹ thuật viên: Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng))', '2026-10-12 11:25:57'),
(202, 177, 1, 57, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 11:39:54'),
(203, 177, 2, 57, 'Hệ thống AI tự động phân công kỹ thuật viên: Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không)', '2026-10-12 11:39:54'),
(204, 178, 1, 42, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 11:40:05'),
(205, 178, 2, 42, 'Hệ thống AI tự động phân công kỹ thuật viên: Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo))', '2026-10-12 11:40:05'),
(206, 179, 1, 58, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 11:40:06'),
(207, 179, 2, 58, 'Hệ thống AI tự động phân công kỹ thuật viên: Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng))', '2026-10-12 11:40:06'),
(208, 180, 1, 59, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 11:40:06'),
(209, 180, 2, 59, 'Hệ thống AI tự động phân công kỹ thuật viên: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', '2026-10-12 11:40:06'),
(210, 181, 1, 60, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-10-12 11:40:44'),
(211, 181, 2, 60, 'Hệ thống tự động phân công kỹ thuật viên: Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo))', '2026-10-12 11:40:44'),
(212, 182, 1, 61, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-10-12 11:40:45'),
(213, 182, 2, 61, 'Hệ thống tự động phân công kỹ thuật viên: Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng))', '2026-10-12 11:40:45'),
(214, 183, 1, 62, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-10-12 11:40:45'),
(215, 183, 2, 62, 'Hệ thống tự động phân công kỹ thuật viên: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', '2026-10-12 11:40:45'),
(216, 184, 1, 60, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-10-12 11:41:45'),
(217, 184, 2, 60, 'Hệ thống tự động phân công kỹ thuật viên: Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo))', '2026-10-12 11:41:45'),
(218, 185, 1, 61, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-10-12 11:41:45'),
(219, 185, 2, 61, 'Hệ thống tự động phân công kỹ thuật viên: Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng))', '2026-10-12 11:41:45'),
(220, 186, 1, 62, 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page', '2026-10-12 11:41:45'),
(221, 186, 2, 62, 'Hệ thống tự động phân công kỹ thuật viên: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', '2026-10-12 11:41:45'),
(222, 187, 1, 63, 'Khách hàng đặt lịch qua AI Chat', '2026-10-12 13:59:10'),
(223, 187, 2, 63, 'Hệ thống AI tự động phân công kỹ thuật viên: Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không)', '2026-10-12 13:59:10'),
(224, 187, 3, 22, 'KTV đã nhận máy tại bàn làm việc.', '2026-10-12 14:06:55'),
(225, 187, 3, 22, 'Cập nhật tiến độ kỹ thuật', '2026-10-12 14:12:33'),
(226, 187, 4, 22, 'Chuyển sang trạng thái: Chờ linh kiện', '2026-10-12 14:12:39'),
(227, 187, 4, 22, 'Cập nhật tiến độ kỹ thuật', '2026-10-12 14:12:39'),
(228, 187, 5, 22, 'Chuyển sang trạng thái: Đang sửa chữa', '2026-10-12 14:13:24'),
(229, 187, 5, 22, 'Cập nhật tiến độ kỹ thuật', '2026-10-12 14:13:24'),
(230, 186, 2, 6, 'Ghi chú tiến độ tự động', '2026-10-15 08:51:24'),
(231, 186, 3, 6, 'KTV đã nhận máy tại bàn làm việc.', '2026-10-15 08:53:47'),
(232, 186, 3, 6, 'KTV đang tiến hành kiểm tra đo đạc', '2026-10-15 12:05:33'),
(233, 186, 3, 6, 'Cập nhật tiến độ kỹ thuật', '2026-10-15 12:08:30'),
(234, 188, 1, 64, 'Khách hàng đặt lịch qua AI Chat', '2026-10-15 12:32:05'),
(235, 188, 2, 64, 'Hệ thống AI tự động phân công kỹ thuật viên: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', '2026-10-15 12:32:05'),
(236, 189, 1, 64, 'Khách hàng đặt lịch qua AI Chat', '2026-10-15 12:32:36'),
(237, 189, 2, 64, 'Hệ thống AI tự động phân công kỹ thuật viên: Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không)', '2026-10-15 12:32:36'),
(238, 190, 1, 65, 'Khách hàng đặt lịch qua AI Chat', '2026-10-15 13:04:22'),
(239, 190, 2, 65, 'Hệ thống AI tự động phân công kỹ thuật viên: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', '2026-10-15 13:04:22'),
(240, 189, 3, 22, 'KTV đã nhận máy tại bàn làm việc.', '2026-10-15 13:29:10');

-- --------------------------------------------------------

--
-- Table structure for table `permissions`
--

CREATE TABLE `permissions` (
  `id` int(11) NOT NULL,
  `permission_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `permissions`
--

INSERT INTO `permissions` (`id`, `permission_name`, `description`) VALUES
(1, 'dashboard:view', 'Xem tổng quan bảng điều khiển Dashboard'),
(2, 'reports:view', 'Xem báo cáo phân tích doanh thu & hiệu suất'),
(3, 'users:manage', 'Quản lý danh sách tài khoản & phân quyền'),
(4, 'customers:manage', 'Quản lý thông tin & hồ sơ khách hàng'),
(5, 'orders:view', 'Xem danh sách phiếu sửa chữa'),
(6, 'orders:create', 'Tạo phiếu biên nhận sửa chữa mới'),
(7, 'orders:update_status', 'Cập nhật tiến độ & trạng thái sửa chữa'),
(8, 'orders:assign', 'Điều phối & phân công kỹ thuật viên'),
(9, 'orders:cost', 'Cập nhật bảng chi phí & linh kiện xuất kho'),
(10, 'services:manage', 'Quản lý bảng giá & danh mục dịch vụ'),
(11, 'spare_parts:manage', 'Quản lý tồn kho & nhập xuất linh kiện'),
(12, 'reviews:view', 'Xem và phản hồi đánh giá khách hàng'),
(13, 'reviews:create', 'Gửi đánh giá chất lượng sửa chữa'),
(14, 'chatbot:manage', 'Huấn luyện dữ liệu tri thức AI Chatbot'),
(15, 'test:permission_1789566351896', 'Quyền thử nghiệm hệ thống'),
(16, 'test:permission_1789566482109', 'Quyền thử nghiệm hệ thống');

-- --------------------------------------------------------

--
-- Table structure for table `repair_orders`
--

CREATE TABLE `repair_orders` (
  `id` int(11) NOT NULL,
  `order_code` varchar(20) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `technician_id` int(11) DEFAULT NULL,
  `device_id` int(11) NOT NULL,
  `status_id` int(11) NOT NULL,
  `issue_description` text DEFAULT NULL,
  `total_cost` decimal(12,2) DEFAULT 0.00,
  `expected_completion` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `passcode` varchar(100) DEFAULT NULL COMMENT 'Mật khẩu màn hình / mã mở khóa máy',
  `warranty_period_months` int(11) DEFAULT 6 COMMENT 'Thời hạn bảo hành (tháng)',
  `warranty_expiry_date` date DEFAULT NULL COMMENT 'Ngày hết hạn bảo hành',
  `initial_condition_checklist` text DEFAULT NULL COMMENT 'JSON checklist ngoại quan máy khi tiếp nhận',
  `qc_checklist` text DEFAULT NULL COMMENT 'JSON checklist kiểm tra KCS xuất xưởng trước khi bàn giao',
  `payment_method` varchar(50) DEFAULT 'cash' COMMENT 'Hình thức thanh toán: cash, transfer, card',
  `payment_status` varchar(50) DEFAULT 'unpaid' COMMENT 'Trạng thái thanh toán: unpaid, partially_paid, paid',
  `deposit_amount` decimal(12,2) DEFAULT 0.00 COMMENT 'Số tiền khách đã đặt cọc',
  `internal_tech_notes` text DEFAULT NULL COMMENT 'Ghi chú kỹ thuật nội bộ',
  `handover_notes` text DEFAULT NULL COMMENT 'Ghi chú bàn giao nghiệm thu cho khách',
  `customer_sim_card` tinyint(1) DEFAULT 0 COMMENT 'Có giữ SIM khách không',
  `customer_memory_card` tinyint(1) DEFAULT 0 COMMENT 'Có giữ thẻ nhớ khách không',
  `imei` varchar(50) DEFAULT NULL COMMENT 'Số IMEI thiết bị',
  `device_color` varchar(50) DEFAULT NULL COMMENT 'Màu sắc thiết bị',
  `device_capacity` varchar(50) DEFAULT NULL COMMENT 'Dung lượng bộ nhớ thiết bị',
  `battery_health` varchar(20) DEFAULT NULL COMMENT 'Tình trạng pin (%) lúc tiếp nhận',
  `power_status` varchar(50) DEFAULT 'on' COMMENT 'Tình trạng nguồn: on, bootloop, dead, intermittent',
  `included_accessories` text DEFAULT NULL COMMENT 'Phụ kiện nhận kèm: sạc, cáp, ốp, hộp, bút...',
  `customer_backup_consent` tinyint(1) DEFAULT 1 COMMENT 'Khách đã sao lưu dữ liệu / chấp nhận rủi ro dữ liệu',
  `is_urgent` tinyint(1) DEFAULT 0 COMMENT 'Đơn xử lý hỏa tốc / ưu tiên lấy ngay',
  `technician_diagnosis` text DEFAULT NULL COMMENT 'Chẩn đoán chi tiết nguyên nhân hỏng hóc',
  `repair_method` varchar(255) DEFAULT NULL COMMENT 'Phương án sửa chữa đề xuất',
  `estimated_duration_minutes` int(11) DEFAULT 60 COMMENT 'Thời gian dự kiến sửa chữa (phút)',
  `labor_cost` decimal(12,2) DEFAULT 0.00 COMMENT 'Tiền công kỹ thuật',
  `parts_cost` decimal(12,2) DEFAULT 0.00 COMMENT 'Tiền linh kiện thay thế',
  `discount_amount` decimal(12,2) DEFAULT 0.00 COMMENT 'Số tiền giảm giá / khuyến mãi',
  `vat_tax_percent` int(11) DEFAULT 0 COMMENT 'Tỷ lệ thuế VAT (%: 0, 8, 10)',
  `vat_company_name` varchar(255) DEFAULT NULL COMMENT 'Tên công ty xuất hóa đơn VAT',
  `vat_tax_code` varchar(50) DEFAULT NULL COMMENT 'Mã số thuế công ty',
  `vat_company_address` varchar(255) DEFAULT NULL COMMENT 'Địa chỉ công ty xuất hóa đơn VAT',
  `warranty_seal_code` varchar(100) DEFAULT NULL COMMENT 'Số sê-ri tem niêm phong bảo hành dán trên ốc',
  `handover_receiver_name` varchar(100) DEFAULT NULL COMMENT 'Họ tên người nhận máy khi bàn giao',
  `handover_datetime` datetime DEFAULT NULL COMMENT 'Thời gian bàn giao thực tế',
  `after_repair_advice` text DEFAULT NULL COMMENT 'Lời dặn dò kỹ thuật sau sửa chữa'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `repair_orders`
--

INSERT INTO `repair_orders` (`id`, `order_code`, `customer_id`, `technician_id`, `device_id`, `status_id`, `issue_description`, `total_cost`, `expected_completion`, `created_at`, `updated_at`, `passcode`, `warranty_period_months`, `warranty_expiry_date`, `initial_condition_checklist`, `qc_checklist`, `payment_method`, `payment_status`, `deposit_amount`, `internal_tech_notes`, `handover_notes`, `customer_sim_card`, `customer_memory_card`, `imei`, `device_color`, `device_capacity`, `battery_health`, `power_status`, `included_accessories`, `customer_backup_consent`, `is_urgent`, `technician_diagnosis`, `repair_method`, `estimated_duration_minutes`, `labor_cost`, `parts_cost`, `discount_amount`, `vat_tax_percent`, `vat_company_name`, `vat_tax_code`, `vat_company_address`, `warranty_seal_code`, `handover_receiver_name`, `handover_datetime`, `after_repair_advice`) VALUES
(101, 'RP-20260825-1001', 4, 6, 10, 7, 'Màn hình bị rơi vỡ nứt mặt kính và sọc đứng góc phải, cảm ứng phản hồi giật lag.', 4800000.00, '2026-08-26 05:28:11', '2026-08-24 22:28:11', '2026-08-25 10:28:11', '123456', 12, '2027-08-20', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'transfer', 'paid', 1000000.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', 'Bàn giao cho: Lê Văn Khách Hàng. Đã nghiệm thu hài lòng.', 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Tấm nền OLED bị chảy mực điểm và đứt đường tín hiệu cảm ứng dọc. Cần thay nguyên cụm màn hình Super Retina XDR.', 'Thay cụm màn hình chính hãng, dán lại ron chống áp suất và nạp TrueTone từ màn cũ.', 60, 400000.00, 4400000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(102, 'RP-20260828-1002', 5, 3, 13, 7, 'Máy sạc chậm, cắm sạc chỉ báo pin chấm than hoặc báo độ ẩm tại cổng kết nối Type-C.', 550000.00, '2026-08-29 05:28:11', '2026-08-27 22:28:11', '2026-08-28 10:28:11', '123456', 6, '2027-02-24', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":false,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'paid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', 'Bàn giao cho: Phạm Thị Thu. Đã nghiệm thu hài lòng.', 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Cổng chân sạc Sub-board bị oxy hóa nặng chân CC1/CC2, chập nhẹ đường cảm biến nhiệt.', 'Thay thế cụm bo sạc Type-C chính hãng và vệ sinh khử ẩm đường dẫn sóng.', 60, 200000.00, 350000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(103, 'RP-20260901-1003', 23, 21, 15, 7, 'Laptop Dell XPS nóng ran khi mở Photoshop, quạt phát tiếng kêu rè rè và tự tắt nguồn.', 350000.00, '2026-09-02 05:28:11', '2026-08-31 22:28:11', '2026-09-01 10:28:11', '123456', 3, '2026-11-30', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'transfer', 'paid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', 'Bàn giao cho: Nguyễn Hoàng Đức. Đã nghiệm thu hài lòng.', 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Keo tản nhiệt CPU/GPU bị khô cứng hoàn toàn, khe gió tản nhiệt bám bụi dày cản luồng khí.', 'Vệ sinh toàn bộ hệ thống tản nhiệt, bôi keo gốm tản nhiệt cao cấp Arctic MX-4.', 60, 250000.00, 100000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(104, 'RP-20260904-1004', 24, 6, 12, 7, 'Pin chai nhanh, dùng được 3 tiếng tụt pin đột ngột từ 40% về 5%, máy nóng khi lướt web.', 750000.00, '2026-09-05 05:28:11', '2026-09-03 22:28:11', '2026-09-04 10:28:11', '123456', 12, '2027-08-30', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'paid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', 'Bàn giao cho: Đỗ Mai Anh. Đã nghiệm thu hài lòng.', 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Pin phồng nhẹ, đo bằng máy cấp dòng dung lượng thực tế chỉ còn 71% so với thiết kế.', 'Thay pin dung lượng cao Pisen chính hãng và dán keo seal pin chuẩn nhà máy.', 60, 200000.00, 550000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(105, 'RP-20260907-1005', 25, 21, 18, 7, 'Bàn phím ThinkPad bị liệt phím Space, Enter và cụm phím mũi tên do vô nước nhẹ.', 1200000.00, '2026-09-09 05:28:11', '2026-09-06 22:28:11', '2026-09-07 22:28:11', '123456', 6, '2027-03-06', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'transfer', 'paid', 500000.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', 'Bàn giao cho: Lê Anh Tuấn. Đã nghiệm thu hài lòng.', 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Đứt mạch than bàn phím tại khu vực phím Enter do oxy hóa ẩm nước ngọt.', 'Thay cụm bàn phím ThinkPad X1 Carbon chính hãng có đèn nền LED.', 60, 400000.00, 800000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(106, 'RP-20260910-1006', 26, 22, 14, 7, 'Mặt kính lưng và kính camera sau bị nứt vỡ do va chạm xe máy, camera chụp bị mờ lóa.', 650000.00, '2026-09-11 05:28:11', '2026-09-09 22:28:11', '2026-09-10 10:28:11', '123456', 6, '2027-03-09', '{\"touch_screen\":true,\"display\":true,\"camera\":false,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'paid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', 'Bàn giao cho: Trần Lan Hương. Đã nghiệm thu hài lòng.', 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Vỡ thấu kính ngoài camera sau, bụi bám nhẹ vào mắt kính tiềm vọng.', 'Thay cụm kính camera và vệ sinh mắt camera dưới kính hiển vi chuyên dụng.', 60, 300000.00, 350000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(107, 'RP-20260912-1007', 27, 6, 17, 7, 'Màn hình iPad Pro 11 bị rơi nứt kính ngoài nhưng cảm ứng và hiển thị bên trong vẫn bình thường.', 950000.00, '2026-09-13 05:28:11', '2026-09-11 22:28:11', '2026-09-12 10:28:11', '123456', 6, '2027-03-11', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'transfer', 'paid', 300000.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', 'Bàn giao cho: Vũ Quang Huy. Đã nghiệm thu hài lòng.', 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Nứt vỡ kính bảo vệ bên ngoài, phôi màn hình Retina ProMotion 120Hz còn nguyên vẹn.', 'Ép lại mặt kính cường lực chân không công nghệ OCA tự động không bọt khí.', 60, 400000.00, 550000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(108, 'RP-20260914-1008', 28, 6, 21, 6, 'iPhone 12 Pro Max bị tụt pin nhanh, loa trong thoại rất nhỏ nghe không rõ khi có cuộc gọi.', 700000.00, '2026-09-15 05:28:11', '2026-09-13 22:28:11', '2026-09-14 10:28:11', '123456', 6, '2027-03-13', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":false,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'partially_paid', 200000.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Pin chai còn 74%, màng loa trong bám đầy bụi bẩn và xơ vải bít lỗ thoát âm.', 'Thay pin mới dung lượng chuẩn Apple, vệ sinh màng loa bằng sóng siêu âm.', 60, 200000.00, 500000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(109, 'RP-20260915-1009', 29, 21, 11, 6, 'MacBook Pro M2 bị báo lỗi \"Service Battery\", sạc không lên quá 80%, quạt chạy hết công suất.', 1950000.00, '2026-09-16 05:28:11', '2026-09-14 22:28:11', '2026-09-15 10:28:11', '123456', 12, '2027-09-10', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":false,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'transfer', 'partially_paid', 1000000.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Hư cell pin số 3 gây lệch điện áp giữa các cell, IC BMS ngắt dòng sạc bảo vệ.', 'Thay thế nguyên cụm pin MacBook Pro chính hãng 6 cell mới 100%.', 60, 450000.00, 1500000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(110, 'RP-20260915-1010', 30, 3, 19, 6, 'Samsung Z Flip 5 gập mở kêu cọt kẹt, màn hình gập bị bong mép dán bảo vệ chính hãng.', 450000.00, '2026-09-16 05:28:11', '2026-09-14 22:28:11', '2026-09-15 10:28:11', '123456', 3, '2026-12-14', '{\"touch_screen\":true,\"display\":false,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'unpaid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Bụi bẩn lọt vào khớp bản lề Flex Hinge, miếng dán zin TPU bị rộp mép nếp gấp.', 'Vệ sinh hút bụi bản lề gập, dán lại miếng dán chuyên dụng màn hình gập UV.', 60, 250000.00, 200000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(111, 'RP-20260916-1011', 4, 3, 16, 5, 'Samsung S24 Ultra bị rơi xe máy trầy xước viền titan, nứt mặt kính trước góc trên.', 1200000.00, '2026-09-17 05:28:11', '2026-09-15 22:28:11', '2026-09-16 10:28:11', '123456', 6, '2027-03-15', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'transfer', 'partially_paid', 500000.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Đang tháo máy ép tách kính cảm ứng bằng dây cắt molypden 0.03mm.', 'Ép mặt kính cường lực Gorilla Glass Armor mới và phục hồi viền máy.', 60, 500000.00, 700000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(112, 'RP-20260916-1012', 5, 21, 20, 5, 'Laptop Asus ROG mất nguồn hoàn toàn sau khi sấm sét cắm sạc, đo không có áp 19V.', 950000.00, '2026-09-18 05:28:11', '2026-09-15 22:28:11', '2026-09-16 22:28:11', '123456', 6, '2027-03-15', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":false,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'unpaid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Chập cầu chì nguồn và chết cặp Mosfet kênh N đầu vào DC-IN.', 'Xử lý cách ly linh kiện chập, thay Mosfet nguồn và phục hồi mạch bảo vệ OVP.', 60, 600000.00, 350000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(113, 'RP-20260916-1013', 23, 6, 10, 4, 'iPhone 15 Pro Max bị vỡ nát camera telephoto zoom 5x, quay video bị rung lắc liên tục.', 2400000.00, '2026-09-19 05:28:11', '2026-09-15 22:28:11', '2026-09-17 10:28:11', '123456', 6, '2027-03-15', '{\"touch_screen\":true,\"display\":true,\"camera\":false,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'transfer', 'partially_paid', 1000000.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Gãy đứt motor chống rung OIS và ống kính lăng kính tứ phản xạ Tetraprism.', 'Đặt cụm camera tele 5x bóc máy chính hãng từ trung tâm bảo hành Apple.', 60, 400000.00, 2000000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(114, 'RP-20260916-1014', 24, 3, 13, 4, 'Samsung S23 Ultra bị xanh màn hình và chớp nhấp nháy, không nhìn thấy gì khi ra nắng.', 4200000.00, '2026-09-18 05:28:11', '2026-09-15 22:28:11', '2026-09-16 22:28:11', '123456', 6, '2027-03-15', '{\"touch_screen\":true,\"display\":false,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'transfer', 'partially_paid', 1500000.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Chết IC điều khiển hiển thị trên cáp màn hình AMOLED, cần màn hình new seal nguyên khung.', 'Chờ nhập màn hình nguyên khung màu đen Phantom.', 60, 400000.00, 3800000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(115, 'RP-20260917-1015', 25, 6, 14, 3, 'iPhone 13 dùng được 5 phút thì tự tắt nguồn khởi động lại, máy báo lỗi phân tích.', 450000.00, '2026-09-18 05:28:11', '2026-09-16 22:28:11', '2026-09-17 10:28:11', '123456', 3, '2026-12-16', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'unpaid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Đang trích xuất log phân tích panic-full để xác định mã cảm biến Prs0 hay Mic1 bị đứt.', 'Kiểm tra đường I2C cáp sạc và chân sạc dưới kính hiển vi.', 60, 250000.00, 200000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(116, 'RP-20260917-1016', 26, 21, 15, 3, 'Dell XPS 15 khởi động vào màn hình xanh Recovery (Inaccessible Boot Device).', 300000.00, '2026-09-18 05:28:11', '2026-09-16 22:28:11', '2026-09-17 10:28:11', '123456', 1, '2026-10-17', '{\"touch_screen\":true,\"display\":false,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'unpaid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Đang quét phân vùng kiểm tra sức khỏe ổ cứng NVMe và phục hồi boot loader EFI.', 'Sửa lỗi file hệ thống Windows và backup dữ liệu desktop sang ổ cứng ngoài.', 60, 300000.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(117, 'RP-20260917-1017', 27, 22, 23, 2, 'Xiaomi 13 Pro bị rơi cấn góc loa ngoài rè to khi phát nhạc chuông, rung kêu lạch cạch.', 400000.00, '2026-09-18 05:28:11', '2026-09-16 22:28:11', '2026-09-17 10:28:11', '123456', 3, '2026-12-16', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":false,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'unpaid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Đã nhận máy tại quầy, chờ KTV kiểm tra màng rung xúc giác Taptic Motor.', 'Dự kiến thay thế cụm loa chuông và module rung phản hồi.', 60, 150000.00, 250000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(118, 'RP-20260917-1018', 28, 6, 12, 2, 'iPhone 14 Pro FaceID không khả dụng, màn hình báo cần đưa khuôn mặt lên xuống.', 850000.00, '2026-09-18 05:28:11', '2026-09-16 22:28:11', '2026-09-17 10:28:11', '123456', 6, '2027-03-16', '{\"touch_screen\":true,\"display\":false,\"camera\":true,\"charging\":true,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'transfer', 'unpaid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Chập cáp loa trong cáp trên khiến cảm biến Flood Illuminator không nhận diện.', 'Dự kiến câu dây phục hồi cáp FaceID giữ nguyên linh kiện gốc không báo lỗi màn hình.', 60, 500000.00, 350000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(119, 'RP-20260917-1019', 29, NULL, 22, 1, 'Apple Watch Ultra 2 bị trầy xước viền bezel, pin sạc nhanh ngắt quãng.', 500000.00, '2026-09-19 05:28:11', '2026-09-16 22:28:11', '2026-09-17 22:28:11', '123456', 3, '2026-12-16', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":false,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'unpaid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Chưa chẩn đoán kỹ thuật.', 'Chờ điều phối viên gán kỹ thuật viên phụ trách.', 60, 200000.00, 300000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(120, 'RP-20260917-1020', 30, NULL, 17, 1, 'iPad Pro 11 inch cắm bút Apple Pencil 2 không sạc được, dính nam châm yếu.', 450000.00, '2026-09-18 05:28:11', '2026-09-16 22:28:11', '2026-09-17 10:28:11', '123456', 3, '2026-12-16', '{\"touch_screen\":true,\"display\":true,\"camera\":true,\"charging\":false,\"wifi\":true,\"mic_speaker\":true,\"scratches\":\"Có vết trầy xước nhẹ qua thời gian sử dụng\"}', '{\"touch_screen\":true,\"display_quality\":true,\"charging\":true,\"front_camera\":true,\"rear_camera\":true,\"speaker_mic\":true,\"wifi_bluetooth\":true,\"biometrics\":true}', 'cash', 'unpaid', 0.00, 'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Chưa chẩn đoán.', 'Chờ kiểm tra cuộn sạc không dây nam châm hông máy.', 60, 200000.00, 250000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(121, 'RP-20260917-4126', 37, 6, 24, 6, 'Màn hình sọc xanh, kính vỡ nhẹ, pin phồng', 0.00, NULL, '2026-09-17 06:36:30', '2026-09-17 06:37:52', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(122, 'RP-20260922-3947', 39, 6, 25, 2, 'Nut kinh man hinh', 0.00, NULL, '2026-09-22 00:26:16', '2026-09-22 00:26:32', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh]', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(123, 'RP-20260922-6684', 37, 6, 26, 6, 'V', 850000.00, '2026-09-22 07:00:00', '2026-09-22 00:33:33', '2026-09-22 00:34:57', NULL, 12, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 08:30 - 10:00 (Sáng sớm)', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Vỡ mặt kính ngoài, phôi màn hình OLED hiển thị tốt, đã ép lại mặt kính cường lực chuẩn', NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(124, 'RP-20260924-4433', 2, NULL, 27, 1, 'Pin chai, pin phồng, báo bảo trì', 3050000.00, '2026-09-24 07:00:00', '2026-09-23 17:41:31', '2026-09-23 17:41:31', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 10:00 - 12:00 | Ghi chú thêm: Cửa hàng hẹn tiếp nhận: 123 Đường Cầu Giấy, P. Dịch Vọng, Q. Cầu Giấy | Không cài mật khẩu | Khách muốn giữ lại linh kiện cũ', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(125, 'RP-20260924-9742', 2, 2, 28, 2, 'Pin chai phồng, sụt nguồn nhanh, báo bảo trì', 1850000.00, '2026-09-24 07:00:00', '2026-09-24 01:26:52', '2026-09-24 01:49:40', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 08:30 - 10:00 | Ghi chú thêm: Cửa hàng: 123 Đường Cầu Giấy, P. Dịch Vọng, Q. Cầu Giấy | Không cài mật khẩu | Giữ lại linh kiện cũ', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(126, 'RP-20261001-6231', 40, NULL, 29, 1, 'xọc màn hình', 0.00, '2026-10-02 00:00:00', '2026-10-01 05:04:59', '2026-10-01 05:04:59', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(127, 'RP-20261001-4172', 41, NULL, 30, 1, 'Thay màn hình OLED', 0.00, '2026-10-02 00:00:00', '2026-10-01 05:14:45', '2026-10-01 05:14:45', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(128, 'RP-20261001-6376', 37, NULL, 31, 1, 'Thay / Sửa màn hình', 0.00, '2026-10-02 00:00:00', '2026-10-01 05:20:14', '2026-10-01 05:20:14', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(129, 'RP-20261001-8117', 1, NULL, 32, 1, 'Thay / Sửa bàn phím', 0.00, '2026-10-05 00:00:00', '2026-10-01 05:20:18', '2026-10-01 05:20:18', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(130, 'RP-20261001-1130', 4, NULL, 33, 1, 'Apple', 0.00, '2026-10-02 00:00:00', '2026-10-01 05:20:34', '2026-10-01 05:20:34', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(131, 'RP-20261001-4917', 37, NULL, 34, 1, 'Thay / Sửa màn hình', 0.00, '2026-10-02 00:00:00', '2026-10-01 05:43:05', '2026-10-01 05:43:05', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(132, 'RP-20261001-6032', 1, NULL, 35, 1, 'Thay / Sửa bàn phím', 0.00, '2026-10-05 00:00:00', '2026-10-01 05:43:09', '2026-10-01 05:43:09', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(133, 'RP-20261001-7423', 4, NULL, 36, 1, 'Apple', 0.00, '2026-10-02 00:00:00', '2026-10-01 05:43:26', '2026-10-01 05:43:26', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(134, 'RP-20261001-7990', 37, NULL, 37, 1, 'Thay / Sửa màn hình', 0.00, '2026-10-02 00:00:00', '2026-10-01 06:28:18', '2026-10-01 06:28:18', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(135, 'RP-20261001-3415', 1, NULL, 38, 1, 'Thay / Sửa bàn phím', 0.00, '2026-10-05 00:00:00', '2026-10-01 06:28:22', '2026-10-01 06:28:22', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(136, 'RP-20261001-8736', 4, NULL, 39, 1, 'iPhone 12 chai pin phồng nắp lưng', 0.00, '2026-10-02 00:00:00', '2026-10-01 06:28:39', '2026-10-01 06:28:39', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(137, 'RP-20261001-1764', 37, NULL, 40, 1, 'Thay / Sửa màn hình', 0.00, '2026-10-02 00:00:00', '2026-10-01 06:30:03', '2026-10-01 06:30:03', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(138, 'RP-20261001-3349', 1, NULL, 41, 1, 'Thay / Sửa bàn phím', 0.00, '2026-10-05 00:00:00', '2026-10-01 06:30:07', '2026-10-01 06:30:07', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(139, 'RP-20261001-3021', 4, NULL, 42, 1, 'iPhone 12 chai pin phồng nắp lưng', 0.00, '2026-10-02 00:00:00', '2026-10-01 06:30:23', '2026-10-01 06:30:23', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(140, 'RP-20261001-4599', 42, NULL, 43, 1, 'Thay / Sửa màn hình', 0.00, '2026-10-08 00:00:00', '2026-10-01 06:38:32', '2026-10-01 06:38:32', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(142, 'RP-20261001-9634', 42, NULL, 45, 1, 'Thay / Sửa màn hình', 0.00, '2026-10-08 00:00:00', '2026-10-01 06:56:10', '2026-10-01 06:56:10', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(143, 'RP-20261001-3190', 37, NULL, 46, 1, 'Thay / Sửa màn hình', 0.00, '2026-10-02 00:00:00', '2026-10-01 06:57:20', '2026-10-01 06:57:20', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(144, 'RP-20261001-6380', 1, NULL, 47, 1, 'Thay / Sửa bàn phím', 0.00, '2026-10-05 00:00:00', '2026-10-01 06:57:24', '2026-10-01 06:57:24', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(145, 'RP-20261001-5077', 4, NULL, 48, 1, 'iPhone 12 chai pin phồng nắp lưng', 0.00, '2026-10-02 00:00:00', '2026-10-01 06:57:41', '2026-10-01 06:57:41', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(146, 'RP-20261002-6845', 37, NULL, 49, 1, 'DELL 15 lỗi màn hình', 0.00, '2026-10-05 00:00:00', '2026-10-02 02:14:39', '2026-10-02 02:14:39', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(147, 'RP-20261002-8797', 37, NULL, 50, 1, 'DELL 15 lỗi màn hình', 0.00, '2026-10-05 00:00:00', '2026-10-02 02:14:39', '2026-10-02 02:14:39', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(148, 'RP-20261002-9935', 37, NULL, 51, 1, 'DELL 15 lỗi màn hình', 0.00, '2026-10-05 00:00:00', '2026-10-02 02:14:39', '2026-10-02 02:14:39', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(149, 'RP-20261002-6287', 37, NULL, 52, 1, 'DELL 15 lỗi màn hình', 0.00, '2026-10-05 00:00:00', '2026-10-02 02:14:39', '2026-10-02 02:14:39', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(150, 'RP-20261002-8642', 37, NULL, 53, 1, 'DELL 15 lỗi màn hình', 0.00, '2026-10-05 00:00:00', '2026-10-02 02:14:39', '2026-10-02 02:14:39', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(151, 'RP-20261002-5260', 37, NULL, 54, 1, 'DELL 15 lỗi màn hình', 0.00, '2026-10-05 00:00:00', '2026-10-02 02:14:39', '2026-10-02 02:14:39', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(152, 'RP-20261002-7519', 37, NULL, 55, 1, 'Kiểm tra và sửa chữa', 0.00, '2026-10-03 00:00:00', '2026-10-02 02:15:07', '2026-10-02 02:15:07', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(153, 'RP-20261002-1033', 37, NULL, 56, 1, 'Kiểm tra và sửa chữa', 0.00, '2026-10-03 00:00:00', '2026-10-02 02:15:19', '2026-10-02 02:15:19', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(154, 'RP-20261002-4109', 37, NULL, 57, 1, 'Kiểm tra và sửa chữa', 0.00, '2026-10-03 00:00:00', '2026-10-02 02:15:25', '2026-10-02 02:15:25', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(155, 'RP-20261002-3747', 37, NULL, 58, 1, 'Kiểm tra và sửa chữa', 0.00, '2026-10-03 00:00:00', '2026-10-02 02:15:31', '2026-10-02 02:15:31', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(156, 'RP-20261002-4943', 43, NULL, 59, 1, 'Kiểm tra và sửa chữa', 0.00, '2026-10-03 00:00:00', '2026-10-02 02:21:27', '2026-10-02 02:21:27', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(157, 'RP-20261002-1931', 1, NULL, 60, 1, 'Ngày mai', 0.00, '2026-10-03 00:00:00', '2026-10-02 03:58:41', '2026-10-02 03:58:41', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(158, 'RP-20261002-9865', 1, NULL, 61, 1, 'Sửa / Thay quạt tản nhiệt, làm mát', 0.00, '2026-10-03 00:00:00', '2026-10-02 04:04:47', '2026-10-02 04:04:47', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(159, 'RP-20261002-7151', 42, NULL, 62, 1, 'Thay / Kiểm tra pin', 0.00, '2026-10-03 00:00:00', '2026-10-02 04:06:28', '2026-10-02 04:06:28', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(160, 'RP-20261002-9991', 39, NULL, 63, 1, 'Thay / Kiểm tra pin', 0.00, '2026-10-03 00:00:00', '2026-10-02 04:07:03', '2026-10-02 04:07:03', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(161, 'RP-20261002-8167', 44, NULL, 64, 1, 'Kiểm tra và sửa chữa thiết bị', 0.00, '2026-10-03 00:00:00', '2026-10-02 04:09:06', '2026-10-02 04:09:06', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(162, 'RP-20261002-8676', 1, NULL, 65, 1, 'Vệ sinh máy & Tra keo tản nhiệt', 0.00, '2026-10-03 00:00:00', '2026-10-02 04:14:09', '2026-10-02 04:14:09', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(163, 'RP-20261002-6579', 39, NULL, 66, 1, 'Thay / Kiểm tra pin', 0.00, '2026-10-03 00:00:00', '2026-10-02 04:14:09', '2026-10-02 04:14:09', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(164, 'RP-20261002-9617', 45, NULL, 67, 1, 'Thay / Sửa màn hình', 0.00, '2026-10-03 00:00:00', '2026-10-02 04:22:40', '2026-10-02 04:22:40', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(165, 'RP-20261002-2729', 46, NULL, 68, 1, 'Thay / Sửa màn hình', 0.00, '2026-10-03 00:00:00', '2026-10-02 08:37:12', '2026-10-02 08:37:12', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(166, 'RP-20261002-8980', 47, NULL, 69, 1, 'Thay / Kiểm tra pin', 0.00, '2026-10-03 00:00:00', '2026-10-02 09:08:34', '2026-10-02 09:08:34', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(167, 'RP-20261002-1418', 48, NULL, 70, 1, 'chai pin', 0.00, '2026-10-03 00:00:00', '2026-10-02 10:28:36', '2026-10-02 10:28:36', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(168, 'RP-20261002-2444', 49, 22, 71, 2, 'đen màn hình', 0.00, '2026-10-03 00:00:00', '2026-10-02 13:02:13', '2026-10-02 13:06:33', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, NULL, NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(169, 'RP-20261012-5553', 50, 22, 72, 2, 'Thay màn hình iPhone', 0.00, '2026-10-15 00:00:00', '2026-10-12 10:06:53', '2026-10-12 10:06:53', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(170, 'RP-20261012-7107', 50, 6, 73, 2, 'Thay man hinh iPhone', 0.00, '2026-10-15 00:00:00', '2026-10-12 10:07:00', '2026-10-12 10:07:00', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(171, 'RP-20261012-5038', 51, 3, 74, 2, 'Hỏng loa thoại và camera', 0.00, '2026-10-15 00:00:00', '2026-10-12 10:07:19', '2026-10-12 10:07:19', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo)) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(172, 'RP-20261012-5560', 52, 21, 75, 2, 'Mainboard khong len nguon', 0.00, '2026-10-15 00:00:00', '2026-10-12 10:07:32', '2026-10-12 10:07:32', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng)) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(173, 'RP-20261012-9044', 53, 6, 76, 2, 'Thay pin và kiểm tra camera', 0.00, '2026-10-15 07:00:00', '2026-10-12 10:07:52', '2026-10-12 10:07:52', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 08:30 - 10:00 | [AI Tự Động Phân KTV] Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(174, 'RP-20261012-4505', 54, 3, 77, 2, 'Hỏng cáp gập bản lề', 0.00, '2026-10-15 07:00:00', '2026-10-12 10:08:01', '2026-10-12 10:08:01', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 10:00 - 12:00 | [AI Tự Động Phân KTV] Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo))', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(175, 'RP-20261012-9491', 55, 22, 78, 2, 'Bị rơi nứt vỡ kính mặt ngoài, cần ép kính chân không lấy liền', 0.00, '2026-10-15 07:00:00', '2026-10-12 10:08:11', '2026-10-12 10:08:11', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 13:30 - 15:30 | [AI Tự Động Phân KTV] Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không)', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(176, 'RP-20261012-2255', 56, 21, 79, 2, 'Lỗi window', 0.00, '2026-10-13 00:00:00', '2026-10-12 11:25:57', '2026-10-12 11:25:57', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng)) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(177, 'RP-20261012-4018', 57, 22, 80, 2, 'Vỡ màn hình OLED và chai pin sạc không vào', 0.00, '2026-10-13 00:00:00', '2026-10-12 11:39:54', '2026-10-12 11:39:54', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(178, 'RP-20261012-9143', 42, 3, 81, 2, 'Chai pin tụt nhanh cần thay pin mới', 0.00, '2026-10-15 00:00:00', '2026-10-12 11:40:05', '2026-10-12 11:40:05', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo)) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(179, 'RP-20261012-1217', 58, 21, 82, 2, 'Máy bật không lên nguồn nóng máy sập nguồn', 0.00, '2026-10-15 00:00:00', '2026-10-12 11:40:06', '2026-10-12 11:40:06', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng)) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(180, 'RP-20261012-9766', 59, 6, 83, 2, 'Mất loa trong rè loa nghe gọi không nghe thấy', 0.00, '2026-10-15 00:00:00', '2026-10-12 11:40:06', '2026-10-12 11:40:06', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(181, 'RP-20261012-7425', 60, 3, 84, 2, 'Chai pin nóng máy', 0.00, '2026-10-16 07:00:00', '2026-10-12 11:40:44', '2026-10-12 11:40:44', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 09:00 - 10:00 | [AI Tự Động Phân KTV] Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo))', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(182, 'RP-20261012-5412', 61, 21, 85, 2, 'Bàn phím liệt phím', 0.00, '2026-10-16 07:00:00', '2026-10-12 11:40:45', '2026-10-12 11:40:45', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 14:00 - 15:00 | [AI Tự Động Phân KTV] Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng))', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(183, 'RP-20261012-5474', 62, 6, 86, 2, 'Thay pin chính hãng', 0.00, '2026-10-16 07:00:00', '2026-10-12 11:40:45', '2026-10-12 11:40:45', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 10:00 - 11:00 | [AI Tự Động Phân KTV] Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(184, 'RP-20261012-1287', 60, 3, 87, 2, 'Chai pin nóng máy', 0.00, '2026-10-16 07:00:00', '2026-10-12 11:41:45', '2026-10-12 11:41:45', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 09:00 - 10:00 | [AI Tự Động Phân KTV] Trần Thị Kỹ Thuật (KTV Android) (Chuyên viên Android (Samsung, Xiaomi, Oppo))', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(185, 'RP-20261012-1473', 61, 21, 88, 2, 'Bàn phím liệt phím', 0.00, '2026-10-16 07:00:00', '2026-10-12 11:41:45', '2026-10-12 11:41:45', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 14:00 - 15:00 | [AI Tự Động Phân KTV] Lê Hoàng Nam (KTV Laptop) (Chuyên viên Laptop & PC (Mainboard, Phần cứng))', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(186, 'RP-20261012-8038', 62, 6, 89, 3, 'Thay pin chính hãng', 5830000.00, '2026-10-16 12:05:00', '2026-10-12 11:41:45', '2026-10-15 12:08:30', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[Hình thức: Khách mang máy đến chi nhánh] | Khung giờ hẹn: 10:00 - 11:00 | [AI Tự Động Phân KTV] Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook))', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, 'Hỏng cụm chân sạc và đứt cáp nguồn', 'Thay thế chân sạc zin bóc máy, câu lại đường mạch sạc', 60, 5450000.00, 380000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(187, 'RP-20261012-7686', 63, 22, 90, 5, 'Thay / Sửa màn hình', 0.00, '2026-10-12 03:00:00', '2026-10-12 13:59:10', '2026-10-15 12:05:45', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(188, 'RP-20261015-5559', 64, 6, 91, 2, 'Thay pin chính hãng và ép lại mặt kính', 0.00, '2026-10-16 00:00:00', '2026-10-15 12:32:05', '2026-10-15 12:32:05', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(189, 'RP-20261015-1412', 64, 22, 92, 3, 'Thay pin chính hãng và ép lại mặt kính', 6300000.00, '2026-10-16 00:00:00', '2026-10-15 12:32:36', '2026-10-15 13:29:24', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Vũ Minh Tuấn (KTV Màn hình) (Chuyên viên Màn hình & Ép kính chân không) | Điểm phù hợp: 75%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 3500000.00, 2800000.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(190, 'RP-20261015-1912', 65, 6, 93, 2, 'Thay / Kiểm tra pin', 0.00, '2026-10-16 00:00:00', '2026-10-15 13:04:22', '2026-10-15 13:04:22', NULL, 6, NULL, NULL, NULL, 'cash', 'unpaid', 0.00, '[AI Phân công tự động qua Chatbot] KTV: Nguyễn Văn Kỹ Thuật (Trưởng Apple) (Chuyên viên Apple (iPhone, iPad, MacBook)) | Điểm phù hợp: 98%', NULL, 0, 0, NULL, NULL, NULL, NULL, 'on', NULL, 1, 0, NULL, NULL, 60, 0.00, 0.00, 0.00, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `rating` int(11) DEFAULT NULL CHECK (`rating` >= 1 and `rating` <= 5),
  `comment` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reviews`
--

INSERT INTO `reviews` (`id`, `order_id`, `customer_id`, `rating`, `comment`, `created_at`) VALUES
(6, 101, 4, 5, 'Màn hình iPhone 15 Pro Max thay xong màu sắc rất đẹp, cảm ứng mượt mà như zin. Nhân viên KTV nhiệt tình giải thích!', '2026-09-12 05:28:11'),
(7, 102, 5, 5, 'Sửa chân sạc Samsung rất nhanh, lấy máy sau 45 phút, nhận sạc siêu nhanh 45W bình thường.', '2026-09-12 05:28:11'),
(8, 103, 23, 5, 'Vệ sinh Laptop Dell XPS tra keo MX-4 xong máy chạy mát rượi, không còn bị tụt xung khi render video.', '2026-09-12 05:28:11'),
(9, 104, 24, 5, 'Thay pin iPhone 14 chuẩn dung lượng, dùng nguyên ngày không lo hết pin. Bảo hành 12 tháng rất yên tâm.', '2026-09-12 05:28:11'),
(10, 105, 25, 4, 'Bàn phím ThinkPad bấm nảy êm tay, mỗi tội linh kiện phải chờ 1 ngày mới có để thay.', '2026-09-12 05:28:11'),
(11, 106, 26, 5, 'Kính camera sau dán khít đẹp không tì vết, chụp ảnh góc rộng không bị mờ lóa nữa.', '2026-09-12 05:28:11'),
(12, 107, 27, 5, 'Ép kính iPad Pro 11 inch tay nghề cao, không có một hạt bụi nào lọt vào. Giá cả rất hợp lý.', '2026-09-12 05:28:11');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `role_name` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `role_name`, `description`) VALUES
(1, 'Admin', 'Quản trị viên toàn quyền hệ thống'),
(2, 'Technician', 'Kỹ thuật viên tiếp nhận & sửa chữa thiết bị'),
(3, 'Customer', 'Khách hàng sử dụng dịch vụ');

-- --------------------------------------------------------

--
-- Table structure for table `role_permissions`
--

CREATE TABLE `role_permissions` (
  `role_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role_permissions`
--

INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(1, 1),
(1, 2),
(1, 3),
(1, 4),
(1, 5),
(1, 6),
(1, 7),
(1, 8),
(1, 9),
(1, 10),
(1, 11),
(1, 12),
(1, 13),
(1, 14),
(2, 5),
(2, 7),
(2, 9),
(2, 10),
(2, 11),
(2, 12),
(3, 5),
(3, 6),
(3, 12),
(3, 13),
(3, 16);

-- --------------------------------------------------------

--
-- Table structure for table `services`
--

CREATE TABLE `services` (
  `id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `service_name` varchar(150) NOT NULL,
  `base_price` decimal(10,2) NOT NULL,
  `estimated_time_minutes` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `services`
--

INSERT INTO `services` (`id`, `category_id`, `service_name`, `base_price`, `estimated_time_minutes`) VALUES
(1, 1, 'Thay màn hình iPhone 15 Pro Max chính hãng', 4800000.00, 60),
(2, 1, 'Thay màn hình iPhone 14 Pro OLED', 3500000.00, 60),
(3, 1, 'Thay màn hình iPhone 13 Pro', 2800000.00, 60),
(4, 1, 'Thay màn hình Samsung Galaxy S24 Ultra', 4500000.00, 60),
(5, 1, 'Thay màn hình Samsung Galaxy S23 Ultra', 3900000.00, 60),
(6, 1, 'Ép kính màn hình cong Samsung / iPhone', 850000.00, 90),
(7, 1, 'Thay màn hình Laptop 15.6 inch FHD 144Hz', 2200000.00, 90),
(8, 2, 'Thay pin dung lượng cao iPhone 13/14 Pisen', 650000.00, 30),
(9, 2, 'Thay pin chuẩn Apple iPhone 11/12', 450000.00, 30),
(10, 2, 'Thay pin Samsung Galaxy S23/S24 chính hãng', 550000.00, 30),
(11, 2, 'Thay pin Laptop Dell XPS / Latitude zin', 1200000.00, 45),
(12, 2, 'Thay pin MacBook Air / Pro chính hãng', 1850000.00, 60),
(13, 3, 'Vệ sinh Laptop toàn diện + Tra keo Arctic MX-4', 250000.00, 45),
(14, 3, 'Vệ sinh PC Gaming + Tra keo tản nhiệt gốm', 350000.00, 60),
(15, 3, 'Vệ sinh hút ẩm điện thoại sau vô nước', 200000.00, 60),
(16, 4, 'Cài đặt Windows 11 Pro bản quyền + Full Office', 200000.00, 45),
(17, 4, 'Cài đặt macOS Ventura/Sonoma + Backup dữ liệu', 300000.00, 60),
(18, 4, 'Cứu dữ liệu ổ cứng HDD / SSD bị bad sector', 600000.00, 120),
(19, 5, 'Thay cụm Camera sau iPhone 14 Pro', 1600000.00, 45),
(20, 5, 'Thay cụm cáp sạc nhanh Type-C & Micro', 350000.00, 30),
(21, 5, 'Thay bàn phím Laptop cơ / Chiclet Dell/Asus', 750000.00, 60),
(22, 6, 'Sửa lỗi mất nguồn / Chập IC nguồn PMIC', 950000.00, 180),
(23, 6, 'Fix lỗi FaceID báo sự cố TrueDepth', 850000.00, 90),
(24, 1, 'Thay Pin Test SRV', 250000.00, 60);

-- --------------------------------------------------------

--
-- Table structure for table `service_categories`
--

CREATE TABLE `service_categories` (
  `id` int(11) NOT NULL,
  `category_name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `service_categories`
--

INSERT INTO `service_categories` (`id`, `category_name`) VALUES
(4, 'Cài đặt Phần mềm & Cứu dữ liệu'),
(6, 'Sửa chữa Bo mạch chuyên sâu (Mainboard/IC)'),
(7, 'Thay Cáp Nguồn Sạc'),
(2, 'Thay Pin & Nguồn sạc'),
(5, 'Thay thế Linh kiện ngoại vi'),
(1, 'Thay thế Màn hình & Cảm ứng'),
(3, 'Vệ sinh & Bảo dưỡng tản nhiệt');

-- --------------------------------------------------------

--
-- Table structure for table `spare_parts`
--

CREATE TABLE `spare_parts` (
  `id` int(11) NOT NULL,
  `part_name` varchar(150) NOT NULL,
  `stock_quantity` int(11) DEFAULT 0,
  `unit_price` decimal(10,2) NOT NULL,
  `image_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `spare_parts`
--

INSERT INTO `spare_parts` (`id`, `part_name`, `stock_quantity`, `unit_price`, `image_url`) VALUES
(1, 'Màn hình iPhone 15 Pro Max Super Retina XDR', 2, 3800000.00, '/uploads/parts/screencapture-localhost-phanme_1789698251578_307213.png'),
(2, 'Màn hình iPhone 14 Pro OLED nguyên cụm', 3, 2800000.00, NULL),
(3, 'Màn hình iPhone 13 OLED chính hãng', 6, 1900000.00, NULL),
(4, 'Màn hình Samsung S24 Ultra Dynamic AMOLED', 3, 3600000.00, NULL),
(5, 'Màn hình Samsung S23 Ultra AMOLED 120Hz', 3, 3200000.00, NULL),
(6, 'Pin iPhone 15 Pro dung lượng cao Pisen', 15, 450000.00, NULL),
(7, 'Pin iPhone 14 dung lượng chuẩn Apple', 18, 400000.00, NULL),
(8, 'Pin iPhone 13 dung lượng cao', 19, 380000.00, NULL),
(9, 'Pin Samsung Galaxy S23 Ultra', 12, 320000.00, NULL),
(10, 'Pin Laptop Dell XPS 15 86Wh chính hãng', 5, 850000.00, NULL),
(11, 'Pin MacBook Air M1 49.9Wh chính hãng', 2, 1300000.00, NULL),
(12, 'Cụm Camera sau iPhone 14 Pro', 3, 1200000.00, NULL),
(13, 'Cụm Cáp chân sạc iPhone 13/14', 15, 180000.00, NULL),
(14, 'Cụm Bo sạc Type-C Samsung S23', 22, 160000.00, NULL),
(15, 'Keo tản nhiệt Arctic MX-4 4g', 45, 80000.00, NULL),
(16, 'Màn hình Laptop 15.6 FHD IPS 144Hz', 4, 1600000.00, NULL),
(17, 'Bàn phím Laptop Dell XPS 9520 LED trắng', 7, 520000.00, NULL),
(18, 'Quạt tản nhiệt CPU Asus ROG Zephyrus', 8, 220000.00, NULL),
(19, 'Kính cường lực KingKong 9D chống nhìn trộm', 80, 35000.00, NULL),
(20, 'IC Nguồn PMIC iPhone 13/14', 8, 320000.00, NULL),
(21, 'Cáp cảm biến FaceID Dot Projector', 2, 450000.00, NULL),
(22, 'Cụm loa trong và cảm biến tiệm cận iPhone 13', 12, 140000.00, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `system_settings`
--

CREATE TABLE `system_settings` (
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `setting_group` varchar(50) DEFAULT 'general',
  `description` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `system_settings`
--

INSERT INTO `system_settings` (`setting_key`, `setting_value`, `setting_group`, `description`, `created_at`, `updated_at`) VALUES
('branches', '[{\"id\":\"cau_giay\",\"name\":\"Chi nhánh Cầu Giấy — Hà Nội\",\"address\":\"123 Đường Cầu Giấy, P. Dịch Vọng, Q. Cầu Giấy\",\"hotline\":\"024 7300 6868\",\"note\":\"Gần ngã tư Trần Đăng Ninh · Có chỗ đỗ ô tô\",\"status\":\"Mở cửa\"},{\"id\":\"le_duan\",\"name\":\"Chi nhánh Hai Bà Trưng — Hà Nội\",\"address\":\"456 Phố Lê Duẩn, P. Phương Liên, Q. Hai Bà Trưng\",\"hotline\":\"024 7300 6869\",\"note\":\"Gần công viên Thống Nhất · Đối diện ga Hà Nội\",\"status\":\"Mở cửa\"},{\"id\":\"q10_hcm\",\"name\":\"Chi nhánh Quận 10 — TP.HCM\",\"address\":\"789 Đường Cách Mạng Tháng 8, Phường 15, Quận 10\",\"hotline\":\"028 7300 6868\",\"note\":\"Gần công viên Lê Thị Riêng · Thuận tiện đi lại\",\"status\":\"Mở cửa\"}]', 'branches', 'Danh sách các chi nhánh tiếp nhận toàn quốc', '2026-09-23 23:32:03', '2026-09-23 23:55:57'),
('hero_promo_badge', 'Trung Tâm Sửa Chữa Thiết Bị Số Chuẩn ESD Quốc Tế', 'banner', 'Huy hiệu nổi bật tại đầu trang chủ', '2026-09-23 23:32:03', '2026-09-23 23:55:57'),
('opening_hours', '08:00 – 21:00 mỗi ngày, kể cả Chủ Nhật & Lễ', 'contact', 'Thời gian mở cửa phục vụ', '2026-09-23 23:32:03', '2026-09-23 23:55:57'),
('store_email', 'hotro@repairflow.vn', 'contact', 'Email tiếp nhận khiếu nại & tư vấn', '2026-09-23 23:32:03', '2026-09-23 23:55:57'),
('store_hotline', '1900 6868', 'contact', 'Số hotline kỹ thuật toàn quốc', '2026-09-23 23:32:03', '2026-09-23 23:55:57'),
('store_name', 'RepairFlow', 'general', 'Tên thương hiệu hệ thống', '2026-09-23 23:32:03', '2026-09-23 23:55:57'),
('store_phone', '024 7300 6868', 'contact', 'Số điện thoại bàn liên hệ trung tâm', '2026-09-23 23:32:03', '2026-09-23 23:55:57'),
('topbar_announcement', 'Linh kiện chính hãng 100% · Bảo hành điện tử 6–24 tháng', 'banner', 'Nội dung thông báo hiển thị trên thanh Topbar', '2026-09-23 23:32:03', '2026-09-23 23:55:57'),
('warranty_policy', 'Bảo hành điện tử 6 – 24 tháng theo số điện thoại chính chủ, 1 đổi 1 trong 30 ngày.', 'policy', 'Chính sách bảo hành tóm tắt', '2026-09-23 23:32:03', '2026-09-23 23:55:57');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `role_id`, `full_name`, `email`, `password_hash`, `phone`, `address`, `avatar_url`, `created_at`, `updated_at`) VALUES
(1, 3, 'Nguyen Van Test', 'test@gmail.com', '$2a$12$YQRWpwr2c7R.7UuYEoxR4OpLM64tOJPhb87cEXshTqRURpYQUcBCK', '0912345678', NULL, NULL, '2026-09-16 13:10:53', '2026-09-16 13:10:53'),
(2, 1, 'Trần Quản Trị (Admin)', 'admin@repairsystem.vn', '$2a$12$4o3DXM3dn4pM0wQmUxNUG.R5xVxH7/MoGBcIb6Yzu87hQQDA9iIN.', '0901234567', 'Tòa nhà Bitexco, Q.1, TP.HCM', NULL, '2026-09-16 13:11:59', '2026-09-17 05:28:11'),
(3, 2, 'Trần Thị Kỹ Thuật (KTV Android)', 'kythuat2@repairsystem.vn', '$2a$12$2/.je2y9CTsF7M9BuGhaMOYdwpIBHgX6uvBydsJhXxuFH2iBodfem', '0923456789', 'Chi nhánh Q.3, TP.HCM', NULL, '2026-09-16 13:11:08', '2026-09-17 05:28:11'),
(4, 3, 'Lê Văn Khách Hàng', 'khachhang1@gmail.com', '$2a$12$JArg7UWkZu7Fm/1HcQSipeW3Ej1IdIlM0TEpVtVmcjBizlYfHnK7G', '0934567890', '123 Nguyễn Trãi, Q.1, TP.HCM', NULL, '2026-09-16 13:11:08', '2026-09-17 05:28:11'),
(5, 3, 'Phạm Thị Thu', 'phamthu@gmail.com', '$2a$12$JArg7UWkZu7Fm/1HcQSipeW3Ej1IdIlM0TEpVtVmcjBizlYfHnK7G', '0945678901', '456 Lê Lợi, Q.1, TP.HCM', NULL, '2026-09-16 13:11:08', '2026-09-17 05:28:11'),
(6, 2, 'Nguyễn Văn Kỹ Thuật (Trưởng Apple)', 'kythuat1@repairsystem.vn', '$2a$12$2/.je2y9CTsF7M9BuGhaMOYdwpIBHgX6uvBydsJhXxuFH2iBodfem', '0912000000', 'Chi nhánh Q.1, TP.HCM', '/uploads/avatars/Hinh-anh-avatar-Facebook_1789580395107_644085.webp', '2026-09-16 13:17:09', '2026-09-17 05:28:11'),
(7, 3, 'Khách hàng thử nghiệm', 'test_customer_1789566578355@gmail.com', '$2a$12$gXbeMHMpW/FWAaARNDWrWuOIEyrggfpCk0BbDABhn0tnijdjlUhoi', '0926227062', '123 Đường Số 1, TP.HCM', NULL, '2026-09-16 13:49:38', '2026-09-16 13:49:38'),
(8, 3, 'Khách hàng thử nghiệm', 'test_customer_1789566596954@gmail.com', '$2a$12$CX5ZyRd8GCEheLPbcK63Je4rUn54BBY6pdhCxaV1.krR31da47do6', '0935452971', '123 Đường Số 1, TP.HCM', NULL, '2026-09-16 13:49:56', '2026-09-16 13:49:56'),
(20, 1, 'Lê Thị Mai (Quản lý chi nhánh)', 'quanly@repairsystem.vn', '$2a$12$MqVYS96pnl3GWg1Ed/EcnOVbFZRjHJ16DrzU9luNH56.npmSVQHKG', '0908889900', 'Vincom Center, Q.1, TP.HCM', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(21, 2, 'Lê Hoàng Nam (KTV Laptop)', 'kythuat3@repairsystem.vn', '$2a$12$asP7mmI1xR8mgM6V4036h.7d7I5gZs6bsWM0CVfkzFVwGQNvcoeaS', '0931223344', 'Chi nhánh Bình Thạnh, TP.HCM', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(22, 2, 'Vũ Minh Tuấn (KTV Màn hình)', 'kythuat4@repairsystem.vn', '$2a$12$asP7mmI1xR8mgM6V4036h.7d7I5gZs6bsWM0CVfkzFVwGQNvcoeaS', '0942334455', 'Chi nhánh Cầu Giấy, Hà Nội', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(23, 3, 'Nguyễn Hoàng Đức', 'hoangduc@gmail.com', '$2a$12$HJ3HxChrJSr2H0FrLfL06uOaudB//XU7YQsuesi1wDbQ0ihyWYuwy', '0912888999', '78 Nguyễn Thị Minh Khai, Q.3', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(24, 3, 'Đỗ Mai Anh', 'mai.anh@gmail.com', '$2a$12$HJ3HxChrJSr2H0FrLfL06uOaudB//XU7YQsuesi1wDbQ0ihyWYuwy', '0987654320', '15 Điện Biên Phủ, Bình Thạnh', NULL, '2026-09-17 05:26:41', '2026-09-17 06:34:14'),
(25, 3, 'Lê Anh Tuấn', 'tuan.le@gmail.com', '$2a$12$HJ3HxChrJSr2H0FrLfL06uOaudB//XU7YQsuesi1wDbQ0ihyWYuwy', '0903112233', '89 Hai Bà Trưng, Hoàn Kiếm, HN', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(26, 3, 'Trần Lan Hương', 'huong.tran@gmail.com', '$2a$12$HJ3HxChrJSr2H0FrLfL06uOaudB//XU7YQsuesi1wDbQ0ihyWYuwy', '0978223344', '224 Nam Kỳ Khởi Nghĩa, Q.3', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(27, 3, 'Vũ Quang Huy', 'quang.huy@gmail.com', '$2a$12$HJ3HxChrJSr2H0FrLfL06uOaudB//XU7YQsuesi1wDbQ0ihyWYuwy', '0918776655', '35 Trần Phú, Ba Đình, Hà Nội', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(28, 3, 'Ngô Thanh Hằng', 'thanh.hang@gmail.com', '$2a$12$HJ3HxChrJSr2H0FrLfL06uOaudB//XU7YQsuesi1wDbQ0ihyWYuwy', '0938445566', '102 CMT8, Q.3, TP.HCM', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(29, 3, 'Bùi Minh Khôi', 'minh.khoi@gmail.com', '$2a$12$HJ3HxChrJSr2H0FrLfL06uOaudB//XU7YQsuesi1wDbQ0ihyWYuwy', '0909556677', '50 Đinh Tiên Hoàng, Q.1', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(30, 3, 'Võ Ngọc Bích', 'ngoc.bich@gmail.com', '$2a$12$HJ3HxChrJSr2H0FrLfL06uOaudB//XU7YQsuesi1wDbQ0ihyWYuwy', '0988119922', '77 Võ Văn Tần, Q.3, TP.HCM', NULL, '2026-09-17 05:26:41', '2026-09-17 05:26:41'),
(37, 3, 'Trịnh Thu Thảo', 'thuthao@gmail.com', '$2a$12$gXvZeCxuoUIGZjAYzbJbUeyDrPFDi2fCNUcpocKuzQOUI5Z.iDhGa', '0987654321', '456 Kim Mã, Ba Đình, Hà Nội', NULL, '2026-09-17 06:34:35', '2026-09-17 06:34:35'),
(38, 3, 'Phạm Minh Tuấn', 'minhtuan@gmail.com', '$2a$12$aGpu.w11d40BXO5s/fQfDetxfykSiDVXMG0nqbKh6pyXf6Tvts3lG', '0918889999', '12 Láng Hạ, Đống Đa, Hà Nội', NULL, '2026-09-17 11:28:16', '2026-09-17 11:28:16'),
(39, 3, 'Nguyen Van Test', 'khach.0988776655@repairsystem.vn', '$2a$12$N1LkvS0plLSc9AXrtyb.QeViyOGIpqRKeG9dkeAMwQjrL2O.GpHjK', '0988776655', NULL, NULL, '2026-09-22 00:26:16', '2026-09-22 00:26:16'),
(40, 3, 'nam', '0988688688@guest.repairflow.vn', '49811609d939a88857c017a8968f2eaf', '0988688688', NULL, NULL, '2026-10-01 05:04:59', '2026-10-01 05:04:59'),
(41, 3, 'Nguyễn Văn Test', '0999888777@guest.repairflow.vn', 'ad90d01163d7e9d7733459f8e4d780a1', '0999888777', NULL, NULL, '2026-10-01 05:14:45', '2026-10-01 05:14:45'),
(42, 3, 'Nam', '0911222333@guest.repairflow.vn', '05d1815ed3f22e63d89c9d649a243f8a', '0911222333', NULL, NULL, '2026-10-01 06:38:32', '2026-10-01 06:38:32'),
(43, 3, 'Nam', '0666555333@guest.repairflow.vn', '38451cfbe83f87fd4234fd9da25ad65c', '0666555333', NULL, NULL, '2026-10-02 02:21:27', '2026-10-02 02:21:27'),
(44, 3, 'Hùng', '0977112233@guest.repairflow.vn', '9f751b79db99252eca48bb07180a978d', '0977112233', NULL, NULL, '2026-10-02 04:09:05', '2026-10-02 04:09:05'),
(45, 3, 'Hoàng', '0355666333@guest.repairflow.vn', 'fab538b10635ba384eea70f4f851b1c7', '0355666333', NULL, NULL, '2026-10-02 04:22:40', '2026-10-02 04:22:40'),
(46, 3, 'Nam', '0345879635@guest.repairflow.vn', '966099bf7b8e3b1a6a6447a07c4c8668', '0345879635', NULL, NULL, '2026-10-02 08:37:12', '2026-10-02 08:37:12'),
(47, 3, 'Nam', '0385623456@guest.repairflow.vn', '46fda5d47d3e093dca1e8f235d80293b', '0385623456', NULL, NULL, '2026-10-02 09:08:34', '2026-10-02 09:08:34'),
(48, 3, 'Anh Nam', '0377799966@guest.repairflow.vn', '587e73cbc7e0127df71f6c5637f8c337', '0377799966', NULL, NULL, '2026-10-02 10:28:36', '2026-10-02 10:28:36'),
(49, 3, 'Nam', '0988688999@guest.repairflow.vn', '62513e844ab42295cd5aaaeff5f24061', '0988688999', NULL, NULL, '2026-10-02 13:02:13', '2026-10-02 13:02:13'),
(50, 3, 'Nguyễn Thử Nghiệm', '0988123456@guest.repairflow.vn', 'c9e18c877945ec3d28a99adb1346a46a', '0988123456', NULL, NULL, '2026-10-12 10:06:53', '2026-10-12 10:06:53'),
(51, 3, 'Tran Thi Khach', '0977889900@guest.repairflow.vn', '9fed06e02810b4d1219dd035106713c1', '0977889900', NULL, NULL, '2026-10-12 10:07:19', '2026-10-12 10:07:19'),
(52, 3, 'Le Van Laptop', '0966554433@guest.repairflow.vn', 'eae096c3bc461a9f47b448e6c3969f72', '0966554433', NULL, NULL, '2026-10-12 10:07:32', '2026-10-12 10:07:32'),
(53, 3, 'Khách Đặt Web', 'khach.0933112233@repairsystem.vn', '$2a$12$Yy/D5wS6jeclbf2j92emhuz7c5Pk2vzty.n0YUWPjUPsyHbloUbRy', '0933112233', NULL, NULL, '2026-10-12 10:07:52', '2026-10-12 10:07:52'),
(54, 3, 'Khách Đặt Web Samsung', 'khach.0933445566@repairsystem.vn', '$2a$12$6Z2L/biNb/qE0rzqhtkypuw9Bma8N8cnng/3.a8dNUGC8lIQxitCG', '0933445566', NULL, NULL, '2026-10-12 10:08:01', '2026-10-12 10:08:01'),
(55, 3, 'Khách Đặt Ép Kính', 'khach.0933778899@repairsystem.vn', '$2a$12$H/A3DnPVB.7vT8QSEr/v1.B/O3rjw9QB8KNF/5F3S17hcHkzLgthO', '0933778899', NULL, NULL, '2026-10-12 10:08:11', '2026-10-12 10:08:11'),
(56, 3, 'Hoàng', '0555666444@guest.repairflow.vn', 'd76accfbe546771ced09e46d1937f93d', '0555666444', NULL, NULL, '2026-10-12 11:25:57', '2026-10-12 11:25:57'),
(57, 3, 'Phạm Hải Đăng', '0938123456@guest.repairflow.vn', 'cb6756f6a17df7a4d373e3c8d0c86904', '0938123456', NULL, NULL, '2026-10-12 11:39:54', '2026-10-12 11:39:54'),
(58, 3, 'Lê Văn B', '0922333444@guest.repairflow.vn', '35d694051897af12f06db9155d935614', '0922333444', NULL, NULL, '2026-10-12 11:40:06', '2026-10-12 11:40:06'),
(59, 3, 'Trần Thị C', '0933444555@guest.repairflow.vn', '145cb9ff2d1974f9e15acaaf52ed6429', '0933444555', NULL, NULL, '2026-10-12 11:40:06', '2026-10-12 11:40:06'),
(60, 3, 'Khách Hàng Web Android', 'khach.0988112233@repairsystem.vn', '$2a$12$pfhZifCNIQj.UX723aDsvekAi1elujCM6dPFSORrGfZ2eB69hFUfS', '0988112233', NULL, NULL, '2026-10-12 11:40:44', '2026-10-12 11:40:44'),
(61, 3, 'Khách Hàng Web Laptop', 'khach.0977223344@repairsystem.vn', '$2a$12$PG9Njq5qTVGJhMaBnwla8OUamRWVxpbYXkdeTtvqN.y59kdyeNbTK', '0977223344', NULL, NULL, '2026-10-12 11:40:44', '2026-10-12 11:40:44'),
(62, 3, 'Khách Hàng Web Apple', 'khach.0966334455@repairsystem.vn', '$2a$12$GZ5emdIIzaUdi/2ax9RjTuVK9sJU5iyIe1pU2ebpeRu6Osz37dhnu', '0966334455', NULL, NULL, '2026-10-12 11:40:45', '2026-10-12 11:40:45'),
(63, 3, 'Chi', '0345678999@guest.repairflow.vn', 'a1451c26c20c6d1eef1443d5870cb559', '0345678999', NULL, NULL, '2026-10-12 13:59:10', '2026-10-12 13:59:10'),
(64, 3, 'Nguyễn Hùng Dũng', '0984928172@guest.repairflow.vn', 'ed5efbefaeb7acc2a06548ee7553ebc6', '0984928172', NULL, NULL, '2026-10-15 12:32:05', '2026-10-15 12:32:05'),
(65, 3, 'Hoàng', '0938123789@guest.repairflow.vn', '54907dcad8d230ef9d14e4276efe97b6', '0938123789', NULL, NULL, '2026-10-15 13:04:22', '2026-10-15 13:04:22');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `chatbot_knowledge_base`
--
ALTER TABLE `chatbot_knowledge_base`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `chat_history`
--
ALTER TABLE `chat_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `customer_devices`
--
ALTER TABLE `customer_devices`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `brand_id` (`brand_id`);

--
-- Indexes for table `device_brands`
--
ALTER TABLE `device_brands`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `brand_name` (`brand_name`);

--
-- Indexes for table `device_categories`
--
ALTER TABLE `device_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `category_name` (`category_name`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_role` (`role`),
  ADD KEY `idx_is_read` (`is_read`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `order_attachments`
--
ALTER TABLE `order_attachments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `order_services`
--
ALTER TABLE `order_services`
  ADD PRIMARY KEY (`order_id`,`service_id`),
  ADD KEY `service_id` (`service_id`);

--
-- Indexes for table `order_spare_parts`
--
ALTER TABLE `order_spare_parts`
  ADD PRIMARY KEY (`order_id`,`part_id`),
  ADD KEY `part_id` (`part_id`);

--
-- Indexes for table `order_statuses`
--
ALTER TABLE `order_statuses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `status_name` (`status_name`);

--
-- Indexes for table `order_status_history`
--
ALTER TABLE `order_status_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `status_id` (`status_id`),
  ADD KEY `updated_by` (`updated_by`);

--
-- Indexes for table `permissions`
--
ALTER TABLE `permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `permission_name` (`permission_name`);

--
-- Indexes for table `repair_orders`
--
ALTER TABLE `repair_orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_code` (`order_code`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `technician_id` (`technician_id`),
  ADD KEY `device_id` (`device_id`),
  ADD KEY `status_id` (`status_id`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_id` (`order_id`),
  ADD KEY `customer_id` (`customer_id`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `role_name` (`role_name`);

--
-- Indexes for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD PRIMARY KEY (`role_id`,`permission_id`),
  ADD KEY `permission_id` (`permission_id`);

--
-- Indexes for table `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `service_categories`
--
ALTER TABLE `service_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `category_name` (`category_name`);

--
-- Indexes for table `spare_parts`
--
ALTER TABLE `spare_parts`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `system_settings`
--
ALTER TABLE `system_settings`
  ADD PRIMARY KEY (`setting_key`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `phone` (`phone`),
  ADD KEY `role_id` (`role_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `chatbot_knowledge_base`
--
ALTER TABLE `chatbot_knowledge_base`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `chat_history`
--
ALTER TABLE `chat_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=705;

--
-- AUTO_INCREMENT for table `customer_devices`
--
ALTER TABLE `customer_devices`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=94;

--
-- AUTO_INCREMENT for table `device_brands`
--
ALTER TABLE `device_brands`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `device_categories`
--
ALTER TABLE `device_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=157;

--
-- AUTO_INCREMENT for table `order_attachments`
--
ALTER TABLE `order_attachments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_statuses`
--
ALTER TABLE `order_statuses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `order_status_history`
--
ALTER TABLE `order_status_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=241;

--
-- AUTO_INCREMENT for table `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `repair_orders`
--
ALTER TABLE `repair_orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=191;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `services`
--
ALTER TABLE `services`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `service_categories`
--
ALTER TABLE `service_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `spare_parts`
--
ALTER TABLE `spare_parts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=66;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `chat_history`
--
ALTER TABLE `chat_history`
  ADD CONSTRAINT `chat_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `customer_devices`
--
ALTER TABLE `customer_devices`
  ADD CONSTRAINT `customer_devices_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `customer_devices_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `device_categories` (`id`),
  ADD CONSTRAINT `customer_devices_ibfk_3` FOREIGN KEY (`brand_id`) REFERENCES `device_brands` (`id`);

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `repair_orders` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `order_attachments`
--
ALTER TABLE `order_attachments`
  ADD CONSTRAINT `order_attachments_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `repair_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `order_services`
--
ALTER TABLE `order_services`
  ADD CONSTRAINT `order_services_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `repair_orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_services_ibfk_2` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`);

--
-- Constraints for table `order_spare_parts`
--
ALTER TABLE `order_spare_parts`
  ADD CONSTRAINT `order_spare_parts_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `repair_orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_spare_parts_ibfk_2` FOREIGN KEY (`part_id`) REFERENCES `spare_parts` (`id`);

--
-- Constraints for table `order_status_history`
--
ALTER TABLE `order_status_history`
  ADD CONSTRAINT `order_status_history_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `repair_orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_status_history_ibfk_2` FOREIGN KEY (`status_id`) REFERENCES `order_statuses` (`id`),
  ADD CONSTRAINT `order_status_history_ibfk_3` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `repair_orders`
--
ALTER TABLE `repair_orders`
  ADD CONSTRAINT `repair_orders_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `repair_orders_ibfk_2` FOREIGN KEY (`technician_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `repair_orders_ibfk_3` FOREIGN KEY (`device_id`) REFERENCES `customer_devices` (`id`),
  ADD CONSTRAINT `repair_orders_ibfk_4` FOREIGN KEY (`status_id`) REFERENCES `order_statuses` (`id`);

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `repair_orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `services`
--
ALTER TABLE `services`
  ADD CONSTRAINT `services_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `service_categories` (`id`);

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
