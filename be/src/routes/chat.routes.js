'use strict';

/**
 * PUBLIC CHAT ROUTE — /api/chat
 * 
 * This is the endpoint used by the AI Chat Widget on the customer-facing site.
 * Currently acts as an intelligent stub with built-in rule-based responses.
 * 
 * FUTURE INTEGRATION:
 *   - Replace the rule-based logic below with a RAG (Retrieval Augmented Generation) pipeline
 *   - Connect to LangChain / LlamaIndex with a vector store (Qdrant, Weaviate, etc.)
 *   - Feed repair manual PDFs, service catalog, FAQ data, and warranty policies as context
 *   - Support streaming responses via SSE for better UX
 * 
 * API Contract:
 *   POST /api/chat
 *   Body: { message: string, history?: Array<{role, content}> }
 *   Response: { reply: string, sources?: Array<{title, url}> }
 */

const router = require('express').Router();

// ─── Rule-based fallback engine (replaces RAG until integration) ─────────────
const RULES = [
  {
    keywords: ['giá', 'bao nhiêu', 'chi phí', 'phí', 'cost', 'price'],
    reply: `Bảng giá tham khảo tại FixMate:\n\n**Thay màn hình:**\n- iPhone 15 Pro Max: 3.500.000đ\n- iPhone 14: 2.200.000đ\n- Samsung S24 Ultra: 4.200.000đ\n\n**Thay pin:**\n- iPhone 12–15: 350.000–750.000đ\n- MacBook Pro/Air: 1.200.000–2.800.000đ\n\nVui lòng liên hệ **1900 6868** để nhận báo giá chính xác cho model máy của bạn (kiểm tra và báo giá hoàn toàn miễn phí).`,
  },
  {
    keywords: ['giờ', 'mấy giờ', 'mở cửa', 'đóng cửa', 'thứ', 'chủ nhật', 'lễ', 'opening'],
    reply: `FixMate mở cửa **08:00 – 21:00**, tất cả các ngày trong tuần kể cả Thứ 7, Chủ Nhật và ngày lễ.\n\n📍 **Chi nhánh:**\n- CN1: 123 Cầu Giấy, Hà Nội\n- CN2: 456 Lê Duẩn, Hai Bà Trưng, Hà Nội\n- CN3: 789 Cách Mạng T8, Quận 10, TP.HCM`,
  },
  {
    keywords: ['bảo hành', 'warranty', 'hỏng lại', 'bảo lãnh'],
    reply: `Chính sách bảo hành FixMate:\n\n- **Thay màn hình:** 6–12 tháng (tùy model)\n- **Thay pin:** 12 tháng 1 đổi 1\n- **Sửa mainboard:** 3–6 tháng\n- **Vệ sinh, nạp nước:** 1 tháng\n\nBảo hành điện tử — tra cứu theo số điện thoại, áp dụng tại **tất cả chi nhánh toàn quốc**.\nKhách không cần giữ phiếu giấy.`,
  },
  {
    keywords: ['bao lâu', 'thời gian', 'chờ', 'lấy ngay', 'nhanh', 'duration'],
    reply: `Thời gian sửa chữa thông thường:\n\n- **Thay màn hình iPhone/Samsung:** 30–60 phút ✅\n- **Thay pin:** 20–45 phút ✅\n- **Sửa lỗi nguồn, sạc:** 1–3 giờ\n- **Sửa mainboard nặng:** 1–3 ngày\n- **Cứu dữ liệu:** 2–5 ngày\n\nKhách hàng có thể ngồi phòng chờ có điều hòa và theo dõi trực tiếp quá trình sửa qua kính cường lực.`,
  },
  {
    keywords: ['đặt lịch', 'hẹn', 'booking', 'đặt chỗ', 'lịch hẹn'],
    reply: `Bạn có thể đặt lịch sửa chữa tại FixMate theo 2 cách:\n\n1. **Đặt online** tại [fixmate.vn/booking](/booking) — chọn dịch vụ, ngày giờ, nhận xác nhận SMS\n2. **Gọi hotline** 1900 6868 — nhân viên hỗ trợ đặt lịch và báo giá ngay\n\nĐặt lịch giúp bạn ưu tiên phục vụ, không cần chờ hàng. Kiểm tra và báo giá **hoàn toàn miễn phí**.`,
  },
  {
    keywords: ['tra cứu', 'tracking', 'tiến độ', 'đơn', 'mã phiếu', 'rp-', 'rp20'],
    reply: `Bạn có thể tra cứu tiến độ sửa chữa tại [fixmate.vn/tracking](/tracking).\n\nChỉ cần nhập **mã phiếu** (RP-XXXX) hoặc **số điện thoại** đã đăng ký để xem:\n- Trạng thái hiện tại\n- Kỹ thuật viên phụ trách\n- Danh sách linh kiện đang thay\n- Thời gian dự kiến hoàn thành`,
  },
  {
    keywords: ['iphone', 'apple', 'ios', 'macbook', 'ipad'],
    reply: `FixMate chuyên sửa chữa thiết bị Apple với kỹ thuật viên được đào tạo chuyên sâu:\n\n- **iPhone** (tất cả đời từ 8 đến 15 Pro Max)\n- **MacBook** (Air, Pro — Intel & Apple Silicon M1/M2/M3)\n- **iPad** (Air, Pro, Mini, standard)\n- **AirPods** (thay pin, sửa tai nghe)\n\nLinh kiện sử dụng 100% OEM genuine, bảo hành 6–24 tháng.`,
  },
  {
    keywords: ['samsung', 'android', 'oppo', 'xiaomi', 'realme', 'vivo'],
    reply: `FixMate sửa chữa toàn bộ hệ thống Android:\n\n- **Samsung** (S, A, Note, Z Fold/Flip series)\n- **OPPO, Realme** (Find X, Reno, A series)\n- **Xiaomi, Poco** (tất cả đời)\n- **Vivo, Tecno, Infinix**\n\nThay màn hình, pin, camera, loa, sạc — linh kiện chính hãng, bảo hành ghi rõ ràng.`,
  },
  {
    keywords: ['laptop', 'máy tính', 'dell', 'hp', 'asus', 'lenovo', 'acer'],
    reply: `Dịch vụ sửa chữa Laptop tại FixMate:\n\n- **Thay màn hình:** 800K–4.500K tùy model\n- **Thay pin:** 400K–1.800K\n- **Vệ sinh tản nhiệt:** 200K–400K\n- **Nâng cấp RAM/SSD:** từ 150K công + giá linh kiện\n- **Sửa mainboard:** tư vấn trực tiếp\n\nHỗ trợ tất cả thương hiệu: Dell, HP, Asus, Lenovo, Acer, MSI, Gigabyte.`,
  },
  {
    keywords: ['linh kiện', 'chính hãng', 'zin', 'fake', 'giả', 'oem'],
    reply: `FixMate **cam kết 100% linh kiện chính hãng (OEM genuine):**\n\n✅ Nguồn gốc rõ ràng với chứng chỉ nhập khẩu\n✅ Khách hàng có quyền xem tem hộp linh kiện trước khi thay\n✅ Kỹ thuật viên ký tên lên linh kiện cũ và trả lại cho khách\n✅ **Cam kết đền gấp đôi** nếu phát hiện linh kiện giả\n\nGiá cao hơn một chút, nhưng **không bao giờ phải sửa lại**.`,
  },
];

const DEFAULT_REPLY = `Cảm ơn bạn đã liên hệ FixMate! Tôi chưa có thông tin cụ thể cho câu hỏi này.\n\nBạn có thể:\n- Gọi hotline **1900 6868** (08:00–21:00 mỗi ngày)\n- [Đặt lịch kiểm tra miễn phí](/booking)\n- [Xem bảng giá đầy đủ](/services)\n\nKỹ thuật viên sẽ tư vấn chính xác sau khi kiểm tra thiết bị.`;

const findReply = (message) => {
  const lower = message.toLowerCase();
  for (const rule of RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.reply;
    }
  }
  return DEFAULT_REPLY;
};

// ─── POST /api/chat ───────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({
        error: 'message is required',
      });
    }

    // TODO: Replace this with RAG pipeline
    // const ragResponse = await ragService.query(message, history);
    // return res.json({ reply: ragResponse.answer, sources: ragResponse.sources });

    // Simulate slight response delay (realistic AI feel)
    await new Promise((r) => setTimeout(r, 300 + Math.random() * 400));

    const reply = findReply(message.trim());

    return res.json({
      reply,
      sources: [],           // Will be populated by RAG
      model: 'rule-based',   // Will change to 'rag-v1' once integrated
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[/api/chat] Error:', err.message);
    return res.status(500).json({
      reply: 'Xin lỗi, hệ thống đang gặp sự cố. Vui lòng thử lại sau hoặc gọi 1900 6868.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
});

module.exports = router;
