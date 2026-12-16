export const NEWS_CATEGORIES = [
  { id: 'all', name: 'Tất cả' },
  { id: 'khuyen-mai', name: 'Khuyến mãi & Ưu đãi' },
  { id: 'kien-thuc', name: 'Cẩm nang kỹ thuật' },
  { id: 'canh-bao', name: 'Cảnh báo thị trường' },
  { id: 'tin-tuc', name: 'Hệ thống FixMate' },
  { id: 'meo-vat', name: 'Mẹo hay sử dụng' },
];

export const NEWS_ARTICLES = [
  {
    id: 1,
    slug: 'khuyen-mai-thay-pin-iphone-thang-10',
    category: 'Khuyến mãi & Ưu đãi',
    categoryId: 'khuyen-mai',
    categoryColor: 'text-amber-700 bg-amber-50 border-amber-200',
    title: 'Tháng 10: Ưu đãi thay pin iPhone giảm đến 30% — Áp dụng tất cả dòng iPhone 12 trở lên',
    excerpt: 'Chương trình ưu đãi thay pin chính hãng iPhone từ 12 đến 15 Pro Max giảm 30% trong suốt tháng 10/2026, bao gồm kiểm tra pin miễn phí và bảo hành 12 tháng 1 đổi 1.',
    image: '/images/store-counter-new.jpg',
    date: '2026-10-01',
    readTime: '3 phút',
    views: '2,480',
    hot: true,
    featured: true,
    tags: ['iPhone', 'Thay pin', 'Khuyến mãi', 'Pin Pisen'],
    author: {
      name: 'Ban Biên Tập FixMate',
      role: 'Phòng Truyền Thông & CSKH',
      avatar: '/images/avatar-customer-long.jpg',
    },
    content: `
## Chương trình ưu đãi tháng 10/2026

Nhân dịp mở rộng hệ thống toàn quốc, **FixMate** trân trọng gửi tới quý khách hàng chương trình ưu đãi đặc biệt: **Giảm trực tiếp 30% chi phí thay pin iPhone chính hãng** cho toàn bộ các dòng máy từ **iPhone 12 Series đến iPhone 15 Pro Max**.

Toàn bộ pin thay thế đều là pin chuẩn dung lượng bóc máy OEM hoặc thương hiệu Pisen/Deji cao cấp đạt chứng nhận an toàn CE/FCC quốc tế.

### Điều kiện và quyền lợi áp dụng

- **Thời gian áp dụng:** Từ **01/10/2026 đến hết 31/10/2026**.
- **Địa điểm áp dụng:** Toàn bộ hệ thống 3 chi nhánh tại Hà Nội & TP.HCM hoặc đặt lịch nhận máy tại nhà.
- **Tiêu chuẩn linh kiện:** Pin mới 100%, 0 chu kỳ sạc, cell pin nguyên bản.
- **Chính sách bảo hành:** **12 tháng 1 đổi 1** siêu tốc, chai pin trên 20% trong năm đầu đổi mới ngay lập tức.
- **Quy trình minh bạch:** Khách ngồi xem kỹ thuật viên bóc seal và thay thế trực tiếp, ký tên lên linh kiện cũ.

### Bảng giá ưu đãi thay pin iPhone chi tiết

| Dòng máy iPhone | Giá niêm yết | Giá ưu đãi tháng 10 | Tiết kiệm | Bảo hành |
|---|---|---|---|---|
| iPhone 12 / 12 Mini | 450.000đ | **315.000đ** | -135.000đ | 12 Tháng |
| iPhone 12 Pro / 12 Pro Max | 550.000đ | **385.000đ** | -165.000đ | 12 Tháng |
| iPhone 13 / 13 Mini | 520.000đ | **364.000đ** | -156.000đ | 12 Tháng |
| iPhone 13 Pro / 13 Pro Max | 650.000đ | **455.000đ** | -195.000đ | 12 Tháng |
| iPhone 14 / 14 Plus | 650.000đ | **455.000đ** | -195.000đ | 12 Tháng |
| iPhone 14 Pro / 14 Pro Max | 780.000đ | **546.000đ** | -234.000đ | 12 Tháng |
| iPhone 15 / 15 Plus | 750.000đ | **525.000đ** | -225.000đ | 12 Tháng |
| iPhone 15 Pro / 15 Pro Max | 950.000đ | **665.000đ** | -285.000đ | 12 Tháng |

### 5 Bước chuẩn hóa khi thay pin tại FixMate

1. **Đo kiểm sức khỏe pin miễn phí:** Dùng máy chuyên dụng kiểm tra dung lượng thực tế, số lần sạc (cycle count) và dòng xả của pin cũ.
2. **Ký tên lên linh kiện:** Khách hàng trực tiếp ký tên lên màn hình, mainboard và pin cũ để bảo vệ tài sản 100%.
3. **Thay thế chuẩn kỹ thuật:** Kỹ thuật viên dùng keo pin chuyên dụng của nhà sản xuất, máy sấy nhiệt độ chuẩn để tháo ép màn hình không làm biến dạng ron chống nước.
4. **Vệ sinh & Thay ron kháng nước:** Miễn phí vệ sinh màng loa, chân sạc và dán lại ron kháng bụi kháng nước chuẩn nhà sản xuất.
5. **Kích hoạt bảo hành điện tử:** Cấp mã phiếu tra cứu trên hệ thống Cloud toàn quốc theo số điện thoại của quý khách.

> **Khuyến nghị từ Kỹ thuật viên trưởng:** Khi dung lượng tối đa (Maximum Capacity) trong Cài đặt iPhone tụt dưới 80%, hoặc máy có hiện tượng sập nguồn đột ngột khi còn 15-20% pin, quý khách nên thay pin sớm để tránh phồng cell pin làm nứt vỡ màn hình OLED đắt tiền.
    `,
  },
  {
    id: 2,
    slug: 'quy-trinh-kcs-12-buoc-dam-bao-chat-luong',
    category: 'Cẩm nang kỹ thuật',
    categoryId: 'kien-thuc',
    categoryColor: 'text-blue-700 bg-blue-50 border-blue-200',
    title: 'Quy trình KCS 12 bước kiểm định thiết bị sau sửa chữa — Cam kết chất lượng từng ca',
    excerpt: 'Mỗi thiết bị rời khỏi bàn kỹ thuật FixMate đều phải vượt qua 12 điểm kiểm tra nghiêm ngặt: màn hình, cảm ứng, pin, camera, loa, mic, sóng, Wi-Fi, GPS, Face ID, Touch ID và tốc độ sạc.',
    image: '/images/vn-techs-bench.jpg',
    date: '2026-09-20',
    readTime: '5 phút',
    views: '1,890',
    hot: false,
    featured: false,
    tags: ['KCS', 'Chất lượng', 'Quy trình', 'Tiêu chuẩn'],
    author: {
      name: 'KS. Nguyễn Văn Tuấn',
      role: 'Trưởng Bộ Phận Kỹ Thuật (12 năm kinh nghiệm)',
      avatar: '/images/vn-chief-tech.jpg',
    },
    content: `
## Tại sao FixMate áp dụng bộ tiêu chuẩn KCS 12 bước?

Sau nhiều năm tiếp nhận và xử lý hàng chục nghìn ca sửa chữa điện thoại, laptop tại Việt Nam, chúng tôi nhận thấy rằng **hơn 85% khiếu nại phát sinh sau sửa chữa** xuất phát từ việc thợ sửa vội vàng bàn giao máy mà không kiểm tra chéo các tính năng liên đới.

Ví dụ: Thay màn hình nhưng quên test Face ID / True Tone; thay pin nhưng làm lệch cáp ăng-ten sóng ngầm; hoặc vệ sinh laptop nhưng quên gắn cáp touchpad.

Từ năm 2024, FixMate đã ban hành **Bộ Quy Trình KCS 12 Điểm Nghiêm Ngặt** bắt buộc kỹ thuật viên độc lập (KCS Inspector) phải ký duyệt trước khi thiết bị được đưa ra quầy giao dịch.

### 12 Tiêu chí kiểm định bắt buộc (KCS Checklist)

1. **Màn hình & Tấm nền:** Test màu trắng thuần, màu đen AMOLED, phát hiện điểm chết (dead pixel), kiểm tra tính năng True Tone / 120Hz Promotion.
2. **Cảm ứng đa điểm:** Test vuốt liên tục bàn phím, vẽ lưới cảm ứng 10 ngón đồng thời trên toàn bộ diện tích mép màn hình.
3. **Hiệu suất Pin & Nguồn:** Đo dung lượng thực bằng đồng hồ vạn năng, kiểm tra dòng sạc nhanh (Fast Charging) và nhiệt độ tỏa ra khi nạp xả.
4. **Hệ thống Camera Sau:** Test lấy nét tự động Dual Pixel, chống rung quang học OIS, quay video 4K 60fps và micro thu âm quay phim.
5. **Camera Trước & Bảo mật sinh trắc học:** Kiểm tra Face ID / Touch ID / Windows Hello hoạt động nhạy trong điều kiện ánh sáng yếu.
6. **Loa Ngoài & Loa Thoại:** Phát file âm thanh tần số chuẩn từ 100Hz đến 10kHz ở mức âm lượng 100%, đảm bảo không rè màng loa.
7. **Micro Đàm Thoại & Khử Ồn:** Thực hiện cuộc gọi giả lập, test micro chính, micro phụ lọc tiếng ồn xung quanh.
8. **Sóng Viễn Thông & 5G:** Kiểm tra cường độ sóng thu nhận (dBm), nhận diện 2 SIM / eSIM ổn định khi di chuyển.
9. **Kết Nối Wi-Fi 6 & Bluetooth:** Quét kết nối mạng 5GHz và ghép nối loa/tai nghe Bluetooth với khoảng cách 5 mét không chập chờn.
10. **GPS & La Bàn Số:** Khởi chạy bản đồ định vị vệ tinh, xác nhận độ sai số dưới 3 mét.
11. **Cảm Biến Tiệm Cận & Ánh Sáng:** Tự động tắt màn hình khi áp tai nghe gọi, tự điều chỉnh độ sáng môi trường.
12. **Cổng Kết Nối & Ngoại Quan Máy:** Vệ sinh cổng sạc Type-C / Lightning, kiểm tra độ khít của khung viền và dán tem bảo hành điện tử QR.

### Cam kết bồi thường nếu vi phạm quy trình

Nếu khách hàng phát hiện bất kỳ tính năng nào nguyên vẹn trước khi nhận máy nhưng bị suy giảm sau khi kỹ thuật viên thao tác, FixMate cam kết:
- **Khắc phục hoặc thay mới linh kiện chính hãng 100% miễn phí.**
- **Tặng voucher dịch vụ 500.000đ** cho lần sử dụng kế tiếp.
- Gia hạn thêm 06 tháng bảo hành cho toàn bộ thiết bị.
    `,
  },
  {
    id: 3,
    slug: 'canh-bao-man-hinh-gia-iphone-15',
    category: 'Cảnh báo thị trường',
    categoryId: 'canh-bao',
    categoryColor: 'text-rose-700 bg-rose-50 border-rose-200',
    title: 'Cảnh báo: Màn hình iPhone 15 giả tràn lan thị trường — 5 cách phân biệt linh kiện zin tại chỗ',
    excerpt: 'Nhiều cơ sở sửa chữa không uy tín đang sử dụng màn hình INCELL giá rẻ thay thế màn hình OLED zin của iPhone 15. FixMate hướng dẫn khách hàng 5 cách phân biệt ngay tại chỗ.',
    image: '/images/genuine-parts.jpg',
    date: '2026-09-10',
    readTime: '6 phút',
    views: '3,120',
    hot: true,
    featured: false,
    tags: ['Cảnh báo', 'iPhone 15', 'Màn hình Zin', 'Linh kiện'],
    author: {
      name: 'KS. Nguyễn Văn Tuấn',
      role: 'Trưởng Bộ Phận Kỹ Thuật',
      avatar: '/images/vn-chief-tech.jpg',
    },
    content: `
## Vấn nạn màn hình giả tinh vi trên thị trường

Theo khảo sát kỹ thuật tại các trung tâm bảo hành lớn tại Hà Nội và TP.HCM, trong quý 3/2026, có tới **gần 40% máy iPhone 15 và iPhone 14 Pro** mang đến sửa chữa lại đã từng bị thay phải **màn hình INCELL hoặc OLED lô loại 2** mà khách hàng không hề hay biết nhưng vẫn phải trả giá bằng màn zin bóc máy!

Màn hình nhái hiện nay được làm giả ron, dán tem nhái Apple rất tinh vi, chỉ sau 2-3 tháng sử dụng mới phát sinh lỗi sọc xanh, nhòe mực hoặc liệt cảm ứng.

### 5 Cách giúp khách hàng tự kiểm tra màn hình Zin ngay tại bàn thợ

1. **Kiểm tra độ sáng cực đại ngoài trời (Peak Brightness 2000 nits):**
   - Màn hình OLED zin iPhone 15 đạt độ sáng cực đại 2000 nits dưới ánh nắng gay gắt.
   - Màn hình lô INCELL chỉ đạt khoảng 600 - 800 nits, mang ra ngoài trời sẽ bị tối đen, rất khó nhìn.

2. **Soi góc nghiêng hiển thị màu trắng:**
   - Màn hình OLED xịn khi nghiêng góc 45 độ vẫn giữ được sắc trắng trong trẻo hoặc chỉ ngả màu xanh ngọc cực nhẹ.
   - Màn lô rẻ tiền ngay lập tức bị xỉn màu, ố vàng hoặc ngả tím loang lổ.

3. **Kiểm tra tính năng True Tone & Chuyển màn:**
   - Màn hình xịn được kỹ thuật viên dùng máy nạp ROM (Box Fix) copy mã Serial gốc từ màn cũ sang màn mới để giữ lại tính năng True Tone.
   - Nếu thợ báo "Thay màn hình mất True Tone là bình thường" thì 99% đó là màn hình chất lượng thấp không hỗ trợ đồng bộ IC.

4. **Độ mỏng viền bezel đáy máy:**
   - Màn hình chính hãng có công nghệ COP (Chip On Pi) uốn dẻo mạch đáy, viền 4 cạnh mỏng đều tăm tắp.
   - Màn lô sử dụng tấm nền COG rẻ tiền nên "cằm" dưới luôn dày hơn hẳn 3 cạnh còn lại.

5. **Test cảm ứng 10 điểm vuốt chéo:**
   - Mở ứng dụng ghi chú hoặc game, dùng 10 đầu ngón tay vuốt chéo nhanh. Màn zin nhận mượt mà 100%, không bị đứt đoạn nét vẽ.

> **Lời khuyên từ FixMate:** Trước khi đồng ý thay màn hình, quý khách hãy yêu cầu kỹ thuật viên cho soi mã QR khắc laser trên cổ cáp màn hình và yêu cầu bảo hành hiển thị tối thiểu 06 tháng bao gồm cả lỗi sọc màn.
    `,
  },
  {
    id: 4,
    slug: 'cap-cuu-dien-thoai-laptop-roi-nuoc',
    category: 'Cẩm nang kỹ thuật',
    categoryId: 'kien-thuc',
    categoryColor: 'text-blue-700 bg-blue-50 border-blue-200',
    title: 'Cấp cứu điện thoại & laptop bị rơi vào nước: 4 bước cứu máy trong 15 phút vàng',
    excerpt: 'Tuyệt đối không cắm sạc, không sấy máy sấy tóc hay vùi vào thùng gạo! Đây là 4 bước xử lý khoa học giúp tăng tỷ lệ cứu sống thiết bị lên tới 95%.',
    image: '/images/technician-microscope.jpg',
    date: '2026-09-08',
    readTime: '4 phút',
    views: '4,510',
    hot: true,
    featured: false,
    tags: ['Rơi nước', 'Cứu dữ liệu', 'Cấp cứu', 'Mẹo hay'],
    author: {
      name: 'KS. Trần Trọng Hải',
      role: 'Chuyên gia xử lý bo mạch Mainboard',
      avatar: '/images/avatar-customer-dung.jpg',
    },
    content: `
## Sai lầm chết người: Vùi thùng gạo và sấy máy sấy tóc!

Mỗi tuần, phòng kỹ thuật FixMate tiếp nhận hàng chục chiếc iPhone và MacBook bị chập cháy IC nguồn do chủ nhân làm rơi xuống nước và xử lý sai cách:
- **Cắm sạc thử xem máy còn sống không:** Nước dẫn điện sẽ làm chập đường 19V vào thẳng CPU / GPU, biến lỗi nhẹ thành hỏng bo mạch vĩnh viễn.
- **Dùng máy sấy tóc thổi:** Luồng gió nóng sẽ đẩy các giọt nước len sâu hơn vào bên trong các lồng kim loại che IC.
- **Bỏ vào thùng gạo:** Tinh bột gạo khi gặp nước sẽ nở thành hồ keo bết chặt vào chân tụ điện, gây ẩm mốc và oxy hóa chân kim loại cực nhanh.

### 4 Bước cấp cứu chuẩn xác trong "15 phút vàng"

1. **Bước 1: Tắt nguồn ngay lập tức:**
   - Với điện thoại: Nhấn giữ nút nguồn + giảm âm lượng để tắt máy hoàn toàn. Nếu màn hình không cảm ứng được, KHÔNG cố bật lại.
   - Với laptop: Giữ nút nguồn 5-10 giây để ngắt cưỡng bức, rút dây sạc và tháo rời pin ngoài (nếu có).

2. **Bước 2: Lau khô bề mặt & Tháo khay SIM / thẻ nhớ:**
   - Dùng khăn giấy hoặc vải mềm thấm khô toàn bộ vỏ ngoài, khe loa và cổng sạc.
   - Tháo khay SIM để tạo khe hở đối lưu không khí thoát ẩm.

3. **Bước 3: Dựng máy đứng nghiêng theo chiều cổng sạc:**
   - Đặt máy theo chiều thẳng đứng, cổng sạc hướng xuống dưới để trọng lực kéo nước chảy ra ngoài thay vì chảy ngược vào cụm Face ID hay mainboard.

4. **Bước 4: Mang ngay đến trung tâm có bể sấy siêu âm & dung dịch cồn Isopropyl:**
   - Thiết bị cần được kỹ thuật viên tháo pin ngay lập tức, đưa mainboard vào bồn sóng siêu âm với dung dịch cồn Isopropyl 99% để triệt tiêu toàn bộ muối khoáng và cặn nước đọng.

> **Thời gian là vàng:** Thiết bị được sơ cứu và làm sạch trong vòng 2-4 giờ đầu tiên có tỷ lệ phục hồi nguyên vẹn lên đến **95%** mà không cần thay linh kiện đắt tiền!
    `,
  },
  {
    id: 5,
    slug: 'phan-biet-thay-kinh-va-thay-man-hinh',
    category: 'Mẹo hay sử dụng',
    categoryId: 'meo-vat',
    categoryColor: 'text-teal-700 bg-teal-50 border-teal-200',
    title: 'Phân biệt ép kính và thay nguyên bộ màn hình: Khi nào bạn chỉ cần ép mặt kính ngoài?',
    excerpt: 'Màn hình bị rơi vỡ mặt kính nhưng cảm ứng và hình ảnh vẫn hiển thị bình thường? Bạn chỉ cần ép lại mặt kính với chi phí rẻ hơn đến 70% so với thay nguyên bộ!',
    image: '/images/cat-phone-repair.jpg',
    date: '2026-09-02',
    readTime: '4 phút',
    views: '2,150',
    hot: false,
    featured: false,
    tags: ['Ép kính', 'Màn hình', 'Tiết kiệm', 'Mẹo vặt'],
    author: {
      name: 'KS. Nguyễn Văn Tuấn',
      role: 'Trưởng Bộ Phận Kỹ Thuật',
      avatar: '/images/vn-chief-tech.jpg',
    },
    content: `
## Đừng để mất tiền oan khi màn hình chỉ vỡ kính ngoài!

Cấu tạo màn hình smartphone hiện đại gồm 3 lớp chính:
1. **Lớp kính cường lực bảo vệ ngoài cùng:** Chống trầy xước, va đập vật lý.
2. **Lớp cảm ứng (Digitizer):** Nhận diện thao tác vuốt chạm của ngón tay.
3. **Lớp phôi hiển thị (OLED / LCD):** Xuất hình ảnh, màu sắc và độ sáng.

Giá thay nguyên bộ màn hình iPhone hay Samsung chính hãng thường chiếm **30% - 40% giá trị máy** (từ 2 đến 7 triệu đồng). Trong khi đó, **ép kính mới chỉ tốn từ 300.000đ đến 900.000đ** (tiết kiệm đến 70%) mà vẫn giữ được 100% tấm nền hiển thị zin gốc của nhà sản xuất!

### Dấu hiệu nhận biết máy chỉ cần ÉP KÍNH

- Mặt kính bị rạn nứt mạng nhện hoặc mẻ góc do va đập.
- **Màn hình bên trong vẫn hiển thị hoàn hảo:** Không có đốm đen (chảy mực), không sọc ngang sọc dọc, không chớp giật.
- **Cảm ứng vẫn mượt mà 100%:** Vuốt icon toàn màn hình không bị rơi rớt hay đơ giật.

### Khi nào bắt buộc phải THAY NGUYÊN BỘ MÀN HÌNH?

- Màn hình xuất hiện **sọc xanh, sọc hồng** chạy dọc từ trên xuống dưới.
- Xuất hiện **đốm đen loang mực** ngày càng lan rộng theo thời gian.
- Màn hình bị đen xì hoặc chớp trắng xanh, mất hoàn toàn tín hiệu hiển thị dù máy vẫn rung chuông khi có cuộc gọi.
- Cảm ứng bị liệt một góc hoặc toàn phần, nhảy cảm ứng loạn xạ (ma chạm).

> **Công nghệ ép kính chân không tại FixMate:** Chúng tôi trang bị máy tách kính tự động bằng dây cắt sợi Carbon 0.03mm và máy hút bọt khí chân không công nghiệp, cam kết sau khi ép xong màn hình trong trẻo như máy mới đập hộp, không ố vàng keo.
    `,
  },
  {
    id: 6,
    slug: 'thu-thuat-gia-han-pin-macbook',
    category: 'Mẹo hay sử dụng',
    categoryId: 'meo-vat',
    categoryColor: 'text-teal-700 bg-teal-50 border-teal-200',
    title: '5 thói quen đơn giản giúp kéo dài tuổi thọ pin MacBook lên đến 3 năm',
    excerpt: 'Pin MacBook bị phồng là một trong những pan bệnh phổ biến nhất tại FixMate. Kỹ thuật viên trưởng chia sẻ 5 thói quen giúp pin laptop bền bỉ.',
    image: '/images/cat-laptop-repair.jpg',
    date: '2026-08-28',
    readTime: '5 phút',
    views: '1,940',
    hot: false,
    featured: false,
    tags: ['MacBook', 'Pin Laptop', 'Tuổi thọ pin', 'Mẹo macOS'],
    author: {
      name: 'KS. Nguyễn Văn Tuấn',
      role: 'Trưởng Bộ Phận Kỹ Thuật',
      avatar: '/images/vn-chief-tech.jpg',
    },
    content: `
## Tại sao pin MacBook lại nhanh phồng và chai?

Hằng tháng, FixMate tiếp nhận trung bình hơn **80 ca thay pin MacBook Air và MacBook Pro**. Điều đáng ngạc nhiên là gần một nửa trong số đó mới chỉ sử dụng được 2 năm nhưng pin đã chai trên 30% hoặc phù to làm đội cong trackpad và nứt vỏ nhôm đáy máy!

Nguyên nhân cốt lõi không phải do pin kém mà do thói quen sử dụng tích tụ nhiệt lượng quá mức.

### 5 Thói quen vàng bảo vệ pin MacBook

1. **Bật tính năng "Sạc pin tối ưu hóa" (Optimized Battery Charging):**
   - Vào *System Settings -> Battery -> Info -> Bật Optimized Battery Charging*.
   - Hệ thống AI của macOS sẽ tự động học lịch làm việc của bạn và giữ pin ở mức 80% khi cắm sạc liên tục, chỉ nạp đầy 100% ngay trước giờ bạn thường rút máy mang đi.

2. **Tuyệt đối không để máy cạn sạch 0% pin thường xuyên:**
   - Công nghệ pin Lithium Polymer bị thoái hóa cấu trúc hóa học nặng nề nhất khi xả sâu dưới 10%. Hãy hình thành thói quen cắm sạc khi máy còn 20 - 25% pin.

3. **Không kê máy lên đệm, gối hoặc sofa:**
   - Vải đệm sẽ bịt kín khe hút và thoát gió ở hai bên cạnh đáy máy. Nhiệt độ bên trong tăng vọt lên 85-90 độ C sẽ nung nóng các cell pin, khiến chất điện phân phân hủy sinh ra khí gas gây phồng pin.

4. **Sử dụng củ sạc và cáp chuẩn công suất GaN Type-C:**
   - Dùng củ sạc trôi nổi rẻ tiền có độ gợn sóng điện áp cao (Ripple Voltage) sẽ làm hỏng mạch sạc SMC / Magsafe và làm giảm tuổi thọ cell pin nhanh gấp đôi.

5. **Vệ sinh quạt tản nhiệt và thay keo tản nhiệt định kỳ mỗi năm một lần:**
   - Bụi mịn bám kín phiến đồng tản nhiệt sẽ khiến quạt quay tối đa công suất mà máy vẫn nóng ran. Một buổi vệ sinh 30 phút tại FixMate sẽ giúp máy hạ ngay từ 10 - 15 độ C.
    `,
  },
  {
    id: 7,
    slug: 'ra-mat-he-thong-bao-hanh-dien-tu',
    category: 'Hệ thống FixMate',
    categoryId: 'tin-tuc',
    categoryColor: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    title: 'Ra mắt hệ thống bảo hành điện tử Cloud — Tra cứu lịch sử sửa chữa bằng số điện thoại',
    excerpt: 'FixMate triển khai hệ thống bảo hành điện tử toàn quốc: mỗi ca sửa được cấp mã phiếu RP-2026 kèm tem niêm phong QR, khách tra cứu nhanh trạng thái chỉ bằng số điện thoại.',
    image: '/images/vn-handover-customer.jpg',
    date: '2026-08-20',
    readTime: '4 phút',
    views: '1,620',
    hot: false,
    featured: false,
    tags: ['Bảo hành điện tử', 'Hệ thống Cloud', 'Chuyển đổi số'],
    author: {
      name: 'Nhóm Phát Triển Công Nghệ FixMate',
      role: 'Bộ phận Hệ Thống & Phần Mềm',
      avatar: '/images/avatar-customer-long.jpg',
    },
    content: `
## Xóa bỏ nỗi lo mất giấy bảo hành hay trôi bảo hành!

Trước đây, khi mang thiết bị đi sửa chữa tại các cửa hàng truyền thống, khách hàng luôn phải giữ lại hóa đơn giấy nhỏ xíu. Sau 6 tháng hay 1 năm, giấy dễ bị rách, mờ mực hoặc thất lạc khiến quyền lợi bảo hành gặp phiền toái.

Thấu hiểu điều đó, **FixMate chính thức đưa vào vận hành Hệ Thống Bảo Hành Điện Tử Cloud** trên toàn quốc từ tháng 08/2026.

### Lợi ích vượt trội cho khách hàng

- **Bảo hành theo Số Điện Thoại:** Quý khách chỉ cần đọc số điện thoại khi đến bất kỳ chi nhánh nào, nhân viên sẽ tra cứu được toàn bộ lịch sử linh kiện, ngày sửa và thời hạn bảo hành trong 3 giây.
- **Tem niêm phong QR Code chống giả mạo:** Mỗi thiết bị bàn giao được dán tem hologram chứa mã QR định danh duy nhất. Khách hàng dùng camera điện thoại quét mã là xem ngay nhật ký 12 bước KCS.
- **Tra cứu trực tuyến 24/7:** Truy cập trực tiếp tại trang web FixMate mục *Tra cứu tiến độ* để theo dõi thiết bị đang ở công đoạn nào (Đang đo kiểm, Đang chờ linh kiện, Đang test KCS, hay Đã sẵn sàng bàn giao).
- **Hỗ trợ đồng bộ đa chi nhánh:** Tiếp nhận máy tại Hà Nội nhưng có thể bảo hành tại TP.HCM mà không gặp bất kỳ trở ngại nào.
    `,
  },
  {
    id: 8,
    slug: 'khai-truong-chi-nhanh-quan-10-hcm',
    category: 'Hệ thống FixMate',
    categoryId: 'tin-tuc',
    categoryColor: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    title: 'Khai trương chi nhánh Quận 10 TP.HCM — Tặng voucher 200K cho 100 khách đầu tiên',
    excerpt: 'FixMate chính thức mở chi nhánh thứ 3 tại 789 Đường Cách Mạng Tháng 8, Quận 10, TP.HCM với cơ sở vật chất phòng sạch tiêu chuẩn quốc tế và máy móc hiện đại.',
    image: '/images/vn-storefront.jpg',
    date: '2026-08-15',
    readTime: '4 phút',
    views: '2,890',
    hot: false,
    featured: false,
    tags: ['Khai trương', 'Chi nhánh TP.HCM', 'Voucher 200K'],
    author: {
      name: 'Ban Giám Đốc FixMate',
      role: 'Hội Đồng Quản Trị',
      avatar: '/images/avatar-customer-long.jpg',
    },
    content: `
## Đánh dấu bước tiến phục vụ khách hàng khu vực miền Nam

Sau hơn 2 năm phát triển vững chắc với 2 chi nhánh tại Hà Nội phục vụ hơn **25.000 lượt khách hàng**, FixMate hân hạnh khai trương chi nhánh thứ 3 tại trung tâm công nghệ TP.HCM: **789 Đường Cách Mạng Tháng 8, Phường 15, Quận 10**.

### Trang thiết bị tại chi nhánh mới

- **Khu vực phòng chờ máy lạnh chuẩn 5 sao:** Ghế nệm êm ái, quầy trà nước miễn phí, cổng sạc nhanh đa năng và Wi-Fi tốc độ cao.
- **Vách kính kỹ thuật trong suốt:** Toàn bộ bàn làm việc của kỹ thuật viên được ngăn bằng vách kính cường lực trong suốt, khách hàng có thể quan sát 100% từng thao tác mở máy và thay thế linh kiện.
- **Trang bị máy đo lường cao cấp:** Kính hiển vi quang học độ phóng đại 50x, trạm hàn khò JBC chuẩn nhiệt, buồng ép kính chân không không bụi chuẩn Class 100.

### Ưu đãi tuần lễ khai trương

- **Tặng ngay voucher 200.000đ** trừ trực tiếp vào hóa đơn cho 100 khách hàng đầu tiên.
- **Miễn phí 100% dịch vụ vệ sinh và tra keo tản nhiệt** cho laptop, MacBook.
- **Tặng kính cường lực chống va đập 9D** khi thay màn hình hoặc thay pin iPhone.
    `,
  },
];
