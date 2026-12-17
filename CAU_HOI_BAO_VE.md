# 🎓 BỘ CÂU HỎI & GỢI Ý TRẢ LỜI BẢO VỆ KHÓA LUẬN — NHÓM KLTN-04 (FIXMATE)

> Tài liệu được soạn theo ngôn ngữ tự nhiên, dễ hiểu, bám sát đúng tài liệu và mã nguồn thực tế của hệ thống **FixMate**. Mỗi thành viên chỉ cần nắm chắc phần của mình là trả lời tự tin trước Hội đồng.

---

## 1. Nguyễn Minh Khôi (Nhóm trưởng / Scrum Master)

### Câu 1: Với vai trò Scrum Master, em đã thực hiện những công việc gì trong suốt quá trình phát triển dự án?
- **Điều phối quy trình Scrum**: Tổ chức và chủ trì các buổi họp nhóm định kỳ (lập kế hoạch Sprint, họp cập nhật tiến độ, họp tổng kết Sprint Review/Retrospective) và làm đầu mối trao đổi tiến độ với Giảng viên hướng dẫn.
- **Phân công & theo dõi tiến độ**: Cùng nhóm bóc tách công việc từ Product Backlog sang Sprint Backlog, theo dõi bảng công việc hàng ngày (qua Trello, GitHub, biểu đồ Burn Down) để đảm bảo các thành viên đi đúng lịch trình.
- **Gỡ vướng kỹ thuật & kết nối các phân hệ**: Hỗ trợ giải quyết các điểm nghẽn khi tích hợp giữa Frontend (React), Backend (Node.js), Database (MySQL) và tầng AI (FastAPI + ChromaDB + Gemini/Ollama), đảm bảo cả nhóm phối hợp nhịp nhàng.

---

### Câu 2: Em và nhóm đã khảo sát nghiệp vụ của cửa hàng sửa chữa thiết bị công nghệ như thế nào trước khi xây dựng hệ thống FixMate?
Nhóm khảo sát theo 3 cách kết hợp:
1. **Khảo sát thực tế tại các cửa hàng/trung tâm sửa chữa điện thoại – laptop**: Quan sát quy trình nhận máy tại quầy (kiểm tra ngoại quan, ghi IMEI/Serial, dán tem bảo hành, báo giá, bàn giao), hỏi trực tiếp những khó khăn thường gặp (thất lạc sổ sách, khách gọi hỏi tiến độ liên tục, nhầm lẫn tồn kho linh kiện).
2. **Đặt mình vào góc nhìn khách hàng**: Trải nghiệm việc mang máy đi sửa, đặt lịch, chờ báo giá và tra cứu bảo hành để tìm ra những điểm gây bất tiện cần số hóa.
3. **Tham khảo các hệ thống quản lý sửa chữa & đặt lịch hiện có**: Học hỏi các trường thông tin cần thiết (checklist kiểm tra máy, KCS nghiệm thu, phân công kỹ thuật viên theo chuyên môn) rồi chuẩn hóa lại thành 4 nhóm tác nhân và 21 bảng dữ liệu cho FixMate.

---

### Câu 3: Trong quá trình thực hiện, nếu một thành viên không hoàn thành công việc đúng thời hạn thì em đã xử lý như thế nào? Cho thầy một ví dụ thực tế.
- **Cách xử lý**:
  1. Hỏi thăm trực tiếp để tìm hiểu nguyên nhân (do kẹt kỹ thuật, ước lượng sai thời gian hay bận việc cá nhân).
  2. Nếu là vướng kỹ thuật, em hoặc thành viên có thế mạnh phần đó sẽ ngồi hỗ trợ (pair-working) để gỡ ngay.
  3. Nếu khối lượng quá tải, em điều phối chia nhỏ task hoặc chuyển bớt phần phụ sang thành viên đã xong sớm để không làm trễ mốc chung của Sprint.
- **Ví dụ thực tế**: Ở **Sprint 2**, phần tích hợp AI Chatbot gặp trục trặc khi đồng bộ dữ liệu bảng giá từ MySQL sang vector store và xử lý lỗi khi API quá tải. Nhóm đã họp nhanh, tách riêng phần xử lý dữ liệu CSDL/API Backend ra cho bạn phụ trách Backend hỗ trợ, còn bạn phụ trách AI tập trung hoàn thiện luồng RAG và cơ chế dự phòng (fallback), nhờ đó vẫn kịp tiến độ kiểm thử cuối Sprint.

---

### Câu 4: Ai là người viết tài liệu Project Plan?
- Người trực tiếp biên soạn tài liệu **Project Plan** (`02_[KLTN-04] ProjectPlan.docx`) là bạn **Nguyễn Anh Huy Toàn**, sau đó cả nhóm cùng rà soát và thống nhất các mốc thời gian, phân công nhiệm vụ trước khi chốt bản chính thức.

---

### Câu 5: Trong bảng Product Backlog, em có phân chia độ ưu tiên thành các mức 1, 2 và 3. Em dựa vào đâu để xác định mức độ ưu tiên đó?
Nhóm dựa vào **mức độ cốt lõi đối với luồng nghiệp vụ chính** và **giá trị mang lại cho người dùng**:
- **Mức 1 (Cao nhất — Làm trước)**: Những tính năng xương sống, không có thì hệ thống không vận hành được hoặc là điểm nhấn chính của đề tài. Ví dụ: Đặt lịch sửa chữa, Xem lịch sử & bảo hành, Điều phối đơn hàng, Thống kê doanh thu, AI Chatbot tư vấn.
- **Mức 2 (Trung bình — Làm tiếp theo)**: Các chức năng quản trị và hỗ trợ vận hành đầy đủ như: Quản lý hồ sơ, quản lý dịch vụ/linh kiện, đánh giá dịch vụ, thông báo, quản lý tri thức AI.
- **Mức 3 (Thấp — Bổ sung hoàn thiện)**: Các tính năng phụ trợ, ít dùng thường xuyên hơn hoặc có thể xử lý hỗ trợ qua quản trị viên (ví dụ: Khôi phục mật khẩu).

---

### Câu 6: Product Backlog và Sprint Backlog khác nhau như thế nào? Nhóm đã lựa chọn các chức năng đưa vào từng Sprint dựa trên tiêu chí gì?
- **Sự khác nhau**:
  - **Product Backlog**: Là **danh sách tổng thể** toàn bộ các tính năng mong muốn của cả dự án (30 mục `PB01–PB30`), sắp xếp theo độ ưu tiên từ cao xuống thấp.
  - **Sprint Backlog**: Là **danh sách công việc cụ thể** được trích ra từ Product Backlog để làm trong **một Sprint nhất định**, kèm theo phân công người làm, số giờ ước tính và tiến độ từng ngày.
- **Tiêu chí chọn chức năng vào từng Sprint**:
  1. **Tính phụ thuộc nghiệp vụ**: Phải xây nền tảng cho Khách hàng đặt lịch trước rồi mới có đơn cho Kỹ thuật viên & Admin xử lý.
  2. **Chia theo nhóm người dùng**: **Sprint 1** tập trung vào luồng *Khách vãng lai & Khách hàng* (đăng ký, đăng nhập, xem dịch vụ, đặt lịch, tra cứu, AI Chatbot); **Sprint 2** tập trung vào luồng *Kỹ thuật viên & Admin* (tiếp nhận, sửa chữa, xuất kho, phân công đơn, quản trị tri thức AI, báo cáo).

---

## 2. Tân Khương Vỹ (Database & Kiểm thử)

### Câu 1: Em dựa vào tài liệu nào để thiết kế cơ sở dữ liệu? Hệ thống FixMate có bao nhiêu bảng và những bảng nào là quan trọng nhất?
- **Tài liệu làm căn cứ**: Em dựa vào **Proposal**, **User Story**, **Product Backlog** và **sơ đồ quy trình nghiệp vụ tiếp nhận – sửa chữa – bảo hành** để xác định các thực thể cần lưu trữ.
- **Số lượng bảng**: Hệ thống FixMate có **21 bảng** trong MySQL (`repair_system_db`).
- **Những bảng quan trọng nhất**:
  1. `repair_orders`: Bảng trung tâm lưu toàn bộ thông tin đơn sửa chữa, chi phí, chẩn đoán, thanh toán và bảo hành.
  2. `users` & `roles`: Quản lý tài khoản và phân quyền (Admin, Kỹ thuật viên, Khách hàng).
  3. `customer_devices`: Lưu thông tin thiết bị của khách (hãng, dòng máy, Serial/IMEI).
  4. `services` & `spare_parts`: Danh mục dịch vụ sửa chữa và kho linh kiện thay thế.
  5. `order_status_history`: Lưu vết lịch sử thay đổi trạng thái đơn hàng.

---

### Câu 2: Trong cơ sở dữ liệu của em có bảng `repair_orders`, `order_services` và `order_spare_parts`. Em hãy giải thích mối quan hệ giữa ba bảng này.
- Một đơn sửa chữa (`repair_orders`) có thể sử dụng **nhiều dịch vụ** (ví dụ: vừa vệ sinh máy, vừa thay pin) và một dịch vụ (`services`) có thể nằm trong **nhiều đơn hàng** → Đây là quan hệ **nhiều – nhiều (N-N)**, nên cần bảng trung gian **`order_services`** (chứa `order_id`, `service_id`, và `price_applied` để chốt đơn giá tại thời điểm sửa).
- Tương tự, một đơn sửa chữa có thể thay **nhiều linh kiện** và một linh kiện (`spare_parts`) dùng cho **nhiều đơn** → Quan hệ **nhiều – nhiều (N-N)** thông qua bảng trung gian **`order_spare_parts`** (chứa `order_id`, `part_id`, `quantity`, `price_applied`).
- Việc lưu riêng `price_applied` ở 2 bảng trung gian giúp **khi Admin đổi giá dịch vụ/linh kiện sau này, hóa đơn của các đơn cũ không bị nhảy giá sai**.

---

### Câu 3: Tại sao em cần thiết kế thêm bảng `order_status_history` trong khi đơn sửa chữa đã có thông tin trạng thái hiện tại?
Vì cột `status_id` trong `repair_orders` **chỉ lưu trạng thái mới nhất** (khi cập nhật sang bước mới thì giá trị cũ bị ghi đè). Bảng `order_status_history` được tạo ra để:
1. **Truy vết minh bạch**: Biết chính xác đơn hàng đi qua những bước nào, vào **thời điểm nào**, **ai là người cập nhật** (`updated_by`) và ghi chú kèm theo (`note`).
2. **Hiển thị tiến trình cho khách hàng**: Trang tra cứu đơn cần đọc lịch sử này để khách thấy toàn bộ quá trình từ lúc tiếp nhận đến lúc hoàn thành.
3. **Phục vụ đối soát & Nhật ký hệ thống**: Giúp Admin kiểm tra trách nhiệm khi có khiếu nại hoặc chậm trễ.

---

### Câu 4: Em đã viết bao nhiêu Test Case trong hai Sprint? Em dựa vào đâu để xác định các trường hợp cần kiểm thử?
- **Tổng số Test Case**: Nhóm đã viết và thực hiện tổng cộng **220 Test Case** qua 2 Sprint:
  - **Sprint 1**: **128 Test Case** (cho 17 chức năng nhóm Khách vãng lai & Khách hàng).
  - **Sprint 2**: **92 Test Case** (cho 15 chức năng nhóm Kỹ thuật viên & Quản trị viên).
- **Căn cứ xác định các trường hợp kiểm thử**:
  1. Dựa vào **User Story / Product Backlog** và **luồng nghiệp vụ thực tế** để viết test cho trường hợp đúng (Happy Case).
  2. Dựa vào **ràng buộc dữ liệu & phân quyền** để viết test cho trường hợp sai/biên (nhập thiếu, sai định dạng SĐT/email, vượt tồn kho, truy cập trái quyền vai trò khác).
  3. Dựa vào **tài liệu thiết kế giao diện (UI Design)** để kiểm tra hiển thị, thông báo lỗi và điều hướng nút bấm.

---

## 3. Nguyễn Anh Huy Toàn (Lập kế hoạch & Quy trình Scrum)

### Câu 1: Em dựa vào những tài liệu và thông tin nào để xây dựng Project Plan cho dự án FixMate?
Em dựa vào 4 nguồn thông tin chính:
1. **Tài liệu Proposal**: Để nắm mục tiêu, phạm vi dự án, công nghệ sử dụng và tổng thời gian thực hiện (2 tháng).
2. **User Story & Product Backlog**: Để biết chính xác hệ thống có bao nhiêu chức năng cần làm và mức độ ưu tiên.
3. **Năng lực & lịch học thực tế của 5 thành viên**: Để phân công đúng thế mạnh từng người và ước lượng số giờ làm việc khả thi mỗi ngày.
4. **Quy trình Agile/Scrum**: Để chia nhỏ lộ trình thành các giai đoạn (Khởi tạo → Sprint 1 → Sprint 2 → Kiểm thử & Bàn giao) và dự trù rủi ro.

---

### Câu 2: Dự án được chia thành hai Sprint. Tại sao nhóm lại chia các chức năng theo cách như vậy? Mục tiêu của từng Sprint là gì?
Nhóm chia làm 2 Sprint theo **luồng đi từ phía người dùng cuối đến phía vận hành nội bộ** để dễ kiểm thử nối tiếp nhau:
- **Sprint 1 (Nhóm Khách vãng lai & Khách hàng)**:
  - *Mục tiêu*: Hoàn thành toàn bộ cổng giao tiếp với khách (đăng ký, đăng nhập, xem bảng giá, đặt lịch hẹn, theo dõi tiến độ, xem lịch sử/bảo hành và AI Chatbot tư vấn cơ bản).
- **Sprint 2 (Nhóm Kỹ thuật viên & Quản trị viên)**:
  - *Mục tiêu*: Hoàn thành toàn bộ quy trình xử lý nội bộ (KTV tiếp nhận máy, cập nhật tiến độ, xuất kho linh kiện; Admin phân công đơn/AI Dispatch, quản lý kho – dịch vụ – tài khoản, quản trị tri thức AI và thống kê doanh thu).

---

### Câu 3: Khi lập kế hoạch, em dựa vào đâu để ước lượng số giờ thực hiện từng công việc? Nếu thời gian thực tế vượt quá thời gian dự kiến thì nhóm xử lý như thế nào?
- **Căn cứ ước lượng giờ**: Chia nhỏ từng chức năng thành các đầu việc (Thiết kế UI → Code Backend/API → Code Frontend → Kiểm thử → Sửa lỗi), sau đó dựa vào **độ phức tạp** của từng chức năng và **kinh nghiệm của thành viên thực hiện** để ước lượng giờ.
- **Cách xử lý khi vượt giờ dự kiến**:
  1. Theo dõi qua biểu đồ **Burn Down Chart** hàng ngày để phát hiện sớm việc bị chậm.
  2. Nhóm chủ động **tăng giờ làm việc vào buổi tối / cuối tuần** cho các phần việc bị kéo dài.
  3. Nếu một thành viên bị quá tải, Scrum Master sẽ điều phối thành viên đã xong phần việc của mình sang hỗ trợ chéo để đảm bảo Sprint vẫn kết thúc đúng hạn.

---

### Câu 4: Quy trình Scrum có mấy loại cuộc họp?
Trong quy trình Scrum chuẩn (và nhóm áp dụng) có **4 loại cuộc họp chính**:
1. **Sprint Planning (Họp lập kế hoạch Sprint)**: Chọn các mục từ Product Backlog đưa vào Sprint Backlog và phân công đầu việc đầu mỗi Sprint.
2. **Daily Scrum (Họp cập nhật nhanh hàng ngày)**: Trao đổi ngắn về việc đã làm, việc sắp làm và vướng mắc đang gặp phải.
3. **Sprint Review (Họp đánh giá cuối Sprint)**: Demo các chức năng đã hoàn thành trong Sprint cho nhóm và GVHD xem, nhận góp ý.
4. **Sprint Retrospective (Họp rút kinh nghiệm)**: Nhìn lại cách phối hợp của nhóm trong Sprint vừa qua để cải thiện cho Sprint tiếp theo.

---

## 4. Nguyễn Ngọc Khánh (AI Chatbot & RAG)

### Câu 1: AI Chatbot trong hệ thống FixMate thực hiện được những chức năng gì? Nhóm sử dụng mô hình AI nào trong sản phẩm thực tế?
- **Các chức năng của AI Chatbot ("Linh")**:
  1. **Tư vấn lỗi & giải đáp FAQ 24/7**: Hướng dẫn xử lý sự cố (đặc biệt cảnh báo khẩn cấp khi máy rơi nước, phồng pin), tư vấn chính sách bảo hành, địa chỉ chi nhánh.
  2. **Báo giá dịch vụ & linh kiện chính xác**: Tra cứu trực tiếp giá từ CSDL MySQL, tránh bịa giá.
  3. **Tra cứu tiến độ đơn hàng**: Khách nhập mã đơn (`RP-YYYYMMDD-XXXX`) hoặc SĐT để xem trạng thái sửa chữa hiện tại.
  4. **Đặt lịch sửa chữa tự động**: Hỏi đáp nhiều lượt (hoặc trích xuất từ 1 câu) để thu thập Tên, SĐT, Thiết bị, Lỗi, Ngày hẹn rồi tạo thẳng đơn hàng vào hệ thống.
- **Mô hình AI & công nghệ sử dụng thực tế**:
  - Sử dụng **LangChain** kết hợp **Gemini API (`gemini-3.5-flash-lite`)** có cơ chế **xoay vòng 4 API key** tự động để tăng hạn mức và chống gián đoạn.
  - Kết hợp **ChromaDB** làm Vector Database lưu trữ tri thức.
  - Có **mô hình cục bộ Ollama (`qwen2.5:1.5b`)** làm lớp dự phòng (fallback) nếu mất mạng hoặc hết quota Gemini.

---

### Câu 2: Em hãy giải thích RAG là gì? Tại sao nhóm sử dụng RAG thay vì chỉ gửi trực tiếp câu hỏi của khách hàng đến Gemini API?
- **RAG (Retrieval-Augmented Generation)** là kỹ thuật **truy xuất thông tin liên quan từ kho dữ liệu của riêng hệ thống trước**, rồi mới đưa thông tin đó làm ngữ cảnh cho mô hình AI (LLM) tổng hợp câu trả lời.
- **Lý do dùng RAG thay vì hỏi thẳng Gemini**:
  1. **Gemini không biết dữ liệu riêng của cửa hàng**: Gemini không thể biết bảng giá sửa chữa của FixMate, tồn kho linh kiện, chính sách bảo hành hay tiến độ đơn hàng của khách.
  2. **Chống AI "bịa" thông tin (Hallucination)**: Khi có dữ liệu thật từ MySQL + ChromaDB truyền vào, AI chỉ trả lời dựa trên đúng con số niêm yết của cửa hàng.
  3. **Cập nhật tức thời không cần train lại model**: Khi Admin đổi giá dịch vụ hoặc thêm tài liệu mới, chỉ cần đồng bộ lại ChromaDB là Chatbot trả lời đúng ngay lập tức.

---

### Câu 3: Giả sử khách hàng hỏi: *“Laptop của tôi không lên nguồn thì phải làm thế nào?”*. Em hãy mô tả các bước xử lý từ khi Chatbot nhận câu hỏi đến khi trả về câu trả lời.
Hệ thống xử lý theo 5 bước tuần tự:
1. **Tiếp nhận & Kiểm duyệt (`validator.py`)**: Nhận câu hỏi qua `POST /api/ai/chat`, kiểm tra đầu vào hợp lệ (không phải spam, không chứa nội dung ngoài phạm vi hay prompt injection).
2. **Kiểm tra Agent tác vụ (`agent.py`)**: Xác định đây không phải lệnh tra cứu mã đơn hay đang trong luồng điền form đặt lịch, nên chuyển sang luồng hỏi đáp tri thức.
3. **Truy xuất ngữ cảnh Hybrid RAG (`rag_engine.py`)**: Chuẩn hóa tiếng Việt có dấu/không dấu, tìm kiếm kết hợp giữa **Vector Cosine trên ChromaDB** và **từ khóa/bi-gram** để lấy ra các đoạn tài liệu về *lỗi mất nguồn laptop*, *quy trình kiểm tra miễn phí* và *giá sửa nguồn IC PMIC* từ MySQL/Markdown.
4. **Sinh câu trả lời (`llm_service.py`)**:
   - Đưa câu hỏi + ngữ cảnh vừa tìm được vào **LangChain → Gemini API** (xoay vòng 4 key) để sinh câu trả lời tự nhiên, đúng văn phong CSKH FixMate.
   - *(Nếu Gemini lỗi/hết quota → tự động chuyển sang Ollama `qwen2.5:1.5b` hoặc Fallback CSDL mà vẫn giữ nguyên ngữ cảnh).*
5. **Hậu xử lý & Trả kết quả**: Chuẩn hóa cách xưng hô (*em – anh/chị*), cắt câu gọn gàng và trả về giao diện chat cho khách hàng.

---

## 5. Nguyễn Duy Nghĩa (User Story, Kiểm thử & Thiết kế giao diện)

### Câu 1: Dựa vào đâu để viết tài liệu User Story, ý nghĩa của tài liệu này là gì?
- **Căn cứ để viết User Story**: Dựa vào **Proposal**, danh sách **4 nhóm tác nhân** (Khách vãng lai, Khách hàng, Kỹ thuật viên, Quản trị viên) và kết quả **khảo sát quy trình thực tế** của cửa hàng sửa chữa. Mỗi nhu cầu của người dùng được viết theo cấu trúc chuẩn: *"Với vai trò là [Ai], tôi muốn [Làm gì], để [Đạt được lợi ích gì]"*.
- **Ý nghĩa của User Story**:
  1. Giúp cả nhóm và giảng viên **hiểu rõ hệ thống cần làm gì từ góc nhìn người dùng**, tránh code lan man.
  2. Là cơ sở trực tiếp để lập **Product Backlog**, **thiết kế giao diện (UI)** và viết **Test Case** kiểm thử sau này.

---

### Câu 2: Trình bày cách thực hiện 1 Test Case?
Quy trình thực hiện một Test Case gồm **4 bước**:
1. **Chuẩn bị**: Xác định chức năng cần kiểm tra, dữ liệu đầu vào (input) và điều kiện tiên quyết (ví dụ: đang đăng nhập bằng tài khoản Khách hàng hay Admin).
2. **Thực thi các bước (Test Steps)**: Mở giao diện web hoặc gọi API, thao tác đúng theo từng bước đã mô tả trong bảng Test Case.
3. **So sánh kết quả**: Đối chiếu **Kết quả thực tế (Actual Result)** với **Kết quả mong đợi (Expected Result)**.
4. **Ghi nhận & Đánh giá**:
   - Nếu khớp hoàn toàn → Đánh dấu **Pass**.
   - Nếu sai lệch hoặc báo lỗi → Đánh dấu **Fail**, ghi mô tả lỗi (Bug) để lập trình viên sửa, sau đó kiểm thử lại (**Re-test**) ở Vòng 2 cho đến khi **Pass**.

---

### Câu 3: Dựa vào đâu để em thiết kế được giao diện?
Em dựa vào 4 yếu tố chính:
1. **User Story & Danh sách chức năng**: Đảm bảo mỗi vai trò (Khách hàng, KTV, Admin) có đủ các màn hình, nút bấm và biểu mẫu phục vụ đúng nghiệp vụ.
2. **Luồng thao tác thực tế của người dùng**: Thiết kế bố cục đơn giản, dễ nhìn (ví dụ: Khách vãng lai vào trang chủ thấy ngay nút Đặt lịch & Tra cứu; KTV có bàn làm việc tập trung xử lý đơn và xuất linh kiện nhanh; Admin có Dashboard tổng quan và bảng điều phối).
3. **Hệ thống thiết kế thống nhất (Tailwind CSS)**: Thống nhất màu sắc thương hiệu **FixMate**, font chữ, kích thước nút, badge trạng thái rõ ràng và hỗ trợ hiển thị tốt trên cả máy tính lẫn điện thoại (Responsive).
4. **Góp ý từ nhóm & GVHD**: Chỉnh sửa lại các màn hình qua từng buổi họp Sprint Review để giao diện trực quan và dễ sử dụng nhất.
