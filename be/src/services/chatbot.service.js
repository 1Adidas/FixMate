'use strict';

const { Op } = require('sequelize');
const {
  RepairOrder, OrderStatusHistory, OrderStatus,
  CustomerDevice, User, ChatHistory, ChatbotKnowledge, Service,
} = require('../models');
const { generateSessionId } = require('../utils/orderCode');
const { validateVietnamesePhone } = require('../utils/phoneValidator');
const { inspectDeviceModel } = require('../utils/antiJunkValidator');

const detectInvalidOrMisleadingQuery = (text) => {
  if (!text) return null;
  const rawLower = text.toLowerCase().trim();
  const norm = rawLower.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

  if (/#?rp[-_\s]?\d{8}[-_\s]?\w{4}/i.test(text)) return null;

  // 1. Prompt injection / Jailbreak
  if (/(ignore|disregard|forget).*(instructions|prompt|rules)/i.test(norm) ||
      /(bo qua|quen di).*(chi dan|huong dan|quy tac|system prompt)/i.test(norm) ||
      /\b(act as dan|jailbreak|system prompt)\b/i.test(norm)) {
    return 'Dạ em là AI Assistant của FixMate. Em luôn tuân thủ tiêu chuẩn phục vụ của FixMate và xin phép từ chối các yêu cầu can thiệp hệ thống ạ. Bạn cần hỗ trợ gì về thiết bị điện thoại hay laptop không ạ? 😊';
  }

  // 2. Vulgar / Abusive
  if (/\b(đm|dcm|vcl|vkl|đéo|cặc|lồn|buồi|đĩ|óc chó|súc vật|thằng chó|con chó|thằng ngu|đồ ngu|cút đi|biến đi)\b/i.test(rawLower) ||
      /\b(dm|dcm|vcl|vkl|thang cho|thang ngu|do ngu|cut di|bien di)\b/i.test(norm)) {
    return 'Dạ, em xin phép trao đổi bằng ngôn từ lịch sự để có thể hỗ trợ tốt nhất ạ. Nếu thiết bị của bạn gặp vấn đề, bạn cho em biết tên máy và tình trạng cụ thể nhé!';
  }

  // 3. Illegal
  if (/(be khoa|mo khoa|pha khoa).*(icloud|may|dien thoai).*(trom|an cap|nhat duoc)/i.test(norm) ||
      /\bhack\s*(tai khoan|nick|facebook|zalo|mat khau)\b/i.test(norm) ||
      /(cai|phan mem|theo doi|nghe len|doc trom|dinh vi).*(nguoi khac|vo|chong|nguoi yeu|ban gai)/i.test(norm) ||
      /\b(hóa\s+đơn\s+(?:vat\s+|đỏ\s+)?khống|xuất\s+khống|mua\s+bán\s+hóa\s+đơn|hóa\s+đơn\s+giả|hoa\s+don\s+gia|xuat\s+khong\s+hoa\s+don|lam\s+giay\s+to\s+gia|lam\s+bang\s+lai\s+gia|cccd\s+gia)\b/i.test(rawLower)) {
    return 'Dạ, FixMate hoạt động minh bạch 100% và tuân thủ pháp luật. Bên em tuyệt đối không nhận phá khóa thiết bị trộm cắp, hack tài khoản hay cài phần mềm theo dõi ạ!';
  }

  // 4. Financial loans / Pawnshop (checked before vehicles)
  if (/\b(cam do|cam may|cam dien thoai|cam laptop|cho vay|vay tien|vay nong|the chap|mua xac may|cam so do|cam cavet|cam bang lai|cam xe)\b/i.test(norm)) {
    return 'Dạ, FixMate là trung tâm dịch vụ sửa chữa và bảo hành thiết bị công nghệ, bên em hoàn toàn không cung cấp dịch vụ cầm đồ hay cho vay tài chính ạ! 🔒';
  }

  // 5. Maps & traffic (checked before vehicles)
  if (/\b(tuyen xe buyt|xe bus so may|xe buyt so may|di xe buyt|di xe bus|tuyen bus|ket xe khong|tac duong khong|tinh hinh giao thong)\b/i.test(norm) &&
      !/(iphone|samsung|laptop|pin|man hinh|sua|thay)/i.test(norm)) {
    return 'Dạ em là AI hỗ trợ kỹ thuật sửa chữa thiết bị công nghệ của FixMate ạ! Để tra cứu đường đi hoặc tuyến xe buýt thuận tiện nhất, bạn có thể xem địa chỉ chi nhánh FixMate (123 Cầu Giấy, HN | 789 CMT8, Q10, TP.HCM) trên Google Maps nhé! 😊';
  }

  // 6. Non-electronic (vehicles, appliances, grooming)
  const isStoreParking = /\b(gui xe|do xe|dau xe|cho gui|cho do|bai gui|bai do|cho de xe)\b/i.test(norm);
  if (!isStoreParking && /\b(xe may|xe dap|o to|xe hoi|xe tai|xe tang|tau ngam|may bay)\b/i.test(norm)) {
    return 'Dạ, FixMate là trung tâm chuyên về thiết bị công nghệ số (Điện thoại, Laptop, Tablet, PC, Smartwatch). Bên em chưa cung cấp dịch vụ sửa chữa xe cộ hay phương tiện giao thông ạ! Rất mong bạn thông cảm! 🙏';
  }
  if (/\b(tu lanh|may giat|dieu hoa|may lanh|binh nong lanh|lo vi song|noi com dien|bep tu|bep ga|may hut bui|quat tran|quat cay|cat toc|goi dau|massage|lam mong|lam nail)\b/i.test(norm)) {
    return 'Dạ, FixMate là trung tâm chuyên về thiết bị công nghệ số (Điện thoại, Laptop, Tablet, PC, Smartwatch). Bên em chưa cung cấp dịch vụ sửa chữa đồ điện lạnh/gia dụng gia đình hay làm đẹp ạ! Rất mong bạn thông cảm! 🙏';
  }

  // 7. Mechanical watch
  if (/\b(dong ho co|co khi|automatic|rolex|seiko co|orient co)\b/i.test(norm) && !/smartwatch|apple watch|galaxy watch/i.test(norm)) {
    return 'Dạ, FixMate chuyên về thiết bị điện tử và đồng hồ thông minh (Smartwatch). Bên em chưa nhận sửa chữa đồng hồ cơ truyền thống ạ! 🙏';
  }

  // 8. Off-topic (cooking, weather, poetry, homework, crypto)
  if (/\b(cach nau|cong thuc|nau bun|nau pho|hom nay an gi|du bao thoi tiet|thoi tiet|troi mua|lam bai tho|viet bai tho|ke chuyen ma|giai phuong trinh|giai bai toan|viet code python|gia bitcoin|tien ao)\b/i.test(norm) &&
      !/(iphone|samsung|laptop|dell|macbook|sua|thay|pin|man hinh)/i.test(norm)) {
    return 'Dạ em là AI Assistant chuyên trách của FixMate. Em chỉ hỗ trợ tư vấn dịch vụ và giải đáp kỹ thuật cho thiết bị công nghệ số (điện thoại, laptop, PC, tablet) ạ. Bạn cần hỗ trợ thiết bị gì nhắn em nhé! 😊';
  }

  // 9. Flirting / Personal questions
  if (/(em co nguoi yeu|linh co nguoi yeu|co ban trai|lam nguoi yeu|yeu anh khong|xin so lam quen|xin zalo|xin fb|em bao nhieu tuoi|em sinh nam|di cafe voi anh|em co xinh khong|em la nguoi that hay robot)/i.test(norm)) {
    return 'Dạ em là Linh — Trợ lý AI của FixMate ạ! 😊 Em chỉ là nhân viên ảo hỗ trợ kỹ thuật và đặt lịch sửa chữa thôi ạ. Nếu máy của bạn đang cần kiểm tra hay sửa chữa gì, em rất sẵn lòng hỗ trợ ngay nhé!';
  }

  // 10. Unrelated commerce / goods / food
  if (/\b(co ban|ban|mua|order)\s+(tra sua|ca phe|nuoc ngot|quan ao|giay dep|my pham|tui xach|ve xem phim|sim so dep|the cao|banh mi|com trua)\b/i.test(norm) ||
      /\b(cho thue|thue)\s+(phong tro|nha tro|can ho)\b/i.test(norm)) {
    return 'Dạ, FixMate là trung tâm chuyên về dịch vụ sửa chữa và linh kiện thiết bị công nghệ số (Điện thoại, Laptop, PC, Tablet, Smartwatch) ạ! Bên em không kinh doanh các mặt hàng ăn uống hay tiêu dùng khác ạ! 😊';
  }

  // 11. Recruitment / HR / Solicitations
  if (/\b(co tuyen|tuyen|tuyen dung|co nhan|nhan|nhan dao tao)\s+(nhan vien|ktv|ky thuat vien|tho|tho phu|hoc viec|hoc vien|part time)\b/i.test(norm) ||
      /\b(xin viec|nop cv|nop ho so|phong van|dich vu seo|chay ads|hop tac kinh doanh|hoc nghe|day nghe)\b/i.test(norm)) {
    return 'Dạ khung chat này chuyên hỗ trợ kỹ thuật và đặt lịch sửa chữa cho khách hàng ạ! 😊 Về tuyển dụng, bạn vui lòng gửi CV về hr@fixmate.vn hoặc gọi 1900 6868; về hợp tác kinh doanh xin gửi về contact@fixmate.vn nhé!';
  }

  // 12. Entertainment piracy / games
  if (/\b(tai game|cach tai game|lien quan|free fire|genshin|gta|fifa|xoilac|phim lau|hack game)\b/i.test(norm) ||
      /\b(xin key|xin crack|huong dan crack|key crack|be khoa|crack)\s+(key\s+|crack\s+)?(office|windows|win|photoshop|autocad|premiere)/i.test(norm)) {
    return 'Dạ, FixMate chỉ hỗ trợ cài đặt các hệ điều hành và phần mềm văn phòng bản quyền chính hãng thôi ạ. Bên em không hỗ trợ chia sẻ link tải phim, game giải trí hay crack phần mềm để đảm bảo an toàn thiết bị cho bạn nhé! 😊';
  }

  // 13. Fortune telling / Astrology / Lottery
  if (/\b(xem boi|boi tinh duyen|boi toan|tu vi|phong thuy|cung hoang dao|so menh|hop tuoi|tuoi hop|hop lam an|danh de|so de|xo so|kqxs|lo de|bao lo|ca do|ca cuoc)\b/i.test(norm) ||
      /\btuoi\s+(ty|suu|dan|mao|thin|ti|ngo|mui|than|dau|tuat|hoi)\b/i.test(norm)) {
    return 'Dạ em là Trợ lý AI công nghệ của FixMate, em chỉ am hiểu về kỹ thuật sửa chữa điện thoại, máy tính thôi ạ! 😅 Em không có khả năng xem tử vi, phong thủy hay bói toán ạ!';
  }

  // 14. Trivia / Riddles
  if (/\b(do vui|cau do|do meo|do anh|do em|do linh|con gi.*(bon|hai|ba) chan|tai sao bau troi|thu do cua nuoc|ai la nguoi dau tien)\b/i.test(norm)) {
    return 'Dạ câu đố rất thú vị ạ! 😊 Tuy nhiên, em là AI chuyên trách hỗ trợ khách hàng của trung tâm sửa chữa FixMate, em xin phép tập trung giải đáp các vấn đề về thiết bị công nghệ số (điện thoại, laptop, iPad, PC) cho bạn nhé!';
  }

  // 15. Emotional distress
  if (/\b(that tinh|chan doi|muon chet|be tac|cuoc song be tac|cai nhau voi|tam trang toi te|khoc ca dem|tram cam)\b/i.test(norm)) {
    return 'Dạ em rất chia sẻ với tâm trạng của bạn lúc này ạ. Mong bạn hãy dành chút thời gian nghỉ ngơi hoặc trò chuyện cùng người thân, bạn bè nhé. Em chỉ là trợ lý ảo hỗ trợ kỹ thuật công nghệ nên không thể chia sẻ nhiều về đời sống tâm lý. Chúc bạn luôn mạnh khỏe và bình an ạ! 🍀';
  }

  // 15. Gibberish / keyboard smashing
  if (/(.)\1{4,}/.test(text) || /[bcdfghjklmnpqrstvwxz]{5,}/i.test(norm) || /^(ha|hi|he){3,}$/i.test(norm) || /^(abc|xyz|test|admin|qwerty)$/i.test(norm)) {
    return 'Dạ em chưa nhận diện được nội dung tin nhắn do ký tự chưa rõ ràng. Bạn gửi lại giúp em tên thiết bị và tình trạng hư hỏng để em tư vấn chi tiết nhé! 😊';
  }

  // 16. Phóng tránh số điện thoại spam / ảo / không đúng định dạng
  const phoneCandidateMatch = text.match(/(?:0|\+84)\d{8,11}\b/);
  if (phoneCandidateMatch) {
    const phoneCheck = validateVietnamesePhone(phoneCandidateMatch[0]);
    if (!phoneCheck.isValid) {
      return `Dạ số điện thoại **${phoneCandidateMatch[0]}** chưa hợp lệ: ${phoneCheck.message} Bạn vui lòng gửi lại đúng số điện thoại di động thực tế để bên em hỗ trợ nhé! 📱`;
    }
  }

  // 17. Model máy chưa ra mắt / không tồn tại / máy phím bấm đời cũ
  const devIssue = inspectDeviceModel(text, false);
  if (devIssue) {
    return devIssue.message;
  }

  return null;
};

/**
 * Xử lý webhook từ AI Chatbot (Dialogflow / Gemini / Rasa / Web chat)
 * Phục vụ 2 Use Case chính:
 * 1. Tư vấn lỗi cơ bản & FAQ
 * 2. Hướng dẫn khách đặt lịch & tra cứu tiến độ
 */
const handleChatbotWebhook = async (payload) => {
  const queryText = (payload.queryResult?.queryText || payload.message || '').trim();
  const lowerQuery = queryText.toLowerCase();

  let intent = payload.queryResult?.intent?.displayName
    || payload.intent
    || '';

  const parameters = payload.queryResult?.parameters
    || payload.parameters
    || {};
  const sessionId  = payload.session || payload.session_id || generateSessionId();
  const userId     = payload.user_id || null;

  let responseText = '';
  let data         = null;

  try {
    // ----------------------------------------------------
    // Kiểm tra câu hỏi cố tình sai lệch / ngoài phạm vi
    // ----------------------------------------------------
    const refusalReply = detectInvalidOrMisleadingQuery(queryText);
    if (refusalReply) {
      responseText = refusalReply;
      return { fulfillmentText: responseText, data: null };
    }
    // ----------------------------------------------------
    // Phân loại intent tự động nếu chưa có từ platform
    // ----------------------------------------------------
    if (!intent) {
      if (/rp-\d{8}-\w{4}/i.test(queryText) || lowerQuery.includes('đơn') || lowerQuery.includes('tiến độ') || lowerQuery.includes('trạng thái')) {
        intent = 'check_order_status';
      } else if (lowerQuery.includes('giá') || lowerQuery.includes('chi phí') || lowerQuery.includes('bảng giá')) {
        intent = 'get_service_price';
      } else if (lowerQuery.includes('đặt lịch') || lowerQuery.includes('hẹn sửa') || lowerQuery.includes('hướng dẫn đặt')) {
        intent = 'guide_booking';
      } else if (lowerQuery.includes('pin') || lowerQuery.includes('màn hình') || lowerQuery.includes('sạc') || lowerQuery.includes('nước') || lowerQuery.includes('nguồn') || lowerQuery.includes('nóng') || lowerQuery.includes('treo')) {
        intent = 'consult_error';
      } else if (lowerQuery.includes('giờ') || lowerQuery.includes('mở cửa') || lowerQuery.includes('thời gian làm')) {
        intent = 'get_working_hours';
      } else if (lowerQuery.includes('địa chỉ') || lowerQuery.includes('ở đâu') || lowerQuery.includes('chi nhánh')) {
        intent = 'get_address';
      } else if (lowerQuery.includes('chào') || lowerQuery.includes('hello') || lowerQuery.includes('hi')) {
        intent = 'welcome';
      }
    }

    // ----------------------------------------------------
    // Xử lý từng Intent
    // ----------------------------------------------------
    switch (intent) {

      // ----- 1. Tra cứu tiến độ đơn hàng -----
      case 'check_order_status':
      case 'kiểm tra đơn hàng':
      case 'order.status': {
        // Tách mã đơn hàng nếu có trong text hoặc parameters
        const matchCode = queryText.match(/RP-\d{8}-[A-Za-z0-9]+/i);
        const orderCode = (parameters.order_code || parameters.orderCode || (matchCode ? matchCode[0] : '')).trim().toUpperCase();

        if (!orderCode) {
          responseText = '📋 Bạn vui lòng cung cấp mã đơn hàng để tôi tra cứu nhé! Mã đơn có định dạng **RP-YYYYMMDD-XXXX** (ví dụ: RP-20260916-A1B2).';
          break;
        }

        const order = await RepairOrder.findOne({
          where: { order_code: orderCode },
          include: [
            { model: OrderStatus, as: 'status' },
            {
              model: OrderStatusHistory, as: 'statusHistory',
              include: [{ model: OrderStatus, as: 'status' }],
              order: [['created_at', 'DESC']],
              limit: 3,
            },
            {
              model: CustomerDevice, as: 'device',
              attributes: ['model_name', 'serial_number'],
            },
            { model: User, as: 'technician', attributes: ['full_name', 'phone'] },
          ],
        });

        if (!order) {
          responseText = `😕 Tôi không tìm thấy đơn hàng có mã **${orderCode}**. Bạn vui lòng kiểm tra lại mã hoặc liên hệ hotline để được hỗ trợ.`;
          break;
        }

        const lastHistory = order.statusHistory?.[0];
        const lastNote    = lastHistory?.note || 'Không có ghi chú thêm';
        const techName    = order.technician?.full_name || 'Đang phân công';

        responseText = [
          `📋 **Thông tin tiến độ đơn hàng: ${orderCode}**`,
          `📱 Thiết bị: ${order.device?.model_name || 'Không xác định'}`,
          `📌 Trạng thái hiện tại: **${order.status?.status_name || 'Đang cập nhật'}**`,
          `👨‍🔧 Kỹ thuật viên phụ trách: ${techName}`,
          `📝 Mô tả lỗi: ${order.issue_description || 'Không có'}`,
          `💬 Cập nhật mới nhất: ${lastNote}`,
          order.expected_completion
            ? `📅 Ngày hẹn hoàn thành dự kiến: ${new Date(order.expected_completion).toLocaleDateString('vi-VN')}`
            : '',
          order.total_cost > 0
            ? `💰 Tổng chi phí: ${parseFloat(order.total_cost).toLocaleString('vi-VN')} VNĐ`
            : '',
        ].filter(Boolean).join('\n');

        data = {
          order_code: order.order_code,
          status_name: order.status?.status_name,
          status_id: order.status?.id,
        };
        break;
      }

      // ----- 2. Tư vấn lỗi cơ bản & FAQ -----
      case 'consult_error':
      case 'tư vấn lỗi':
      case 'troubleshoot': {
        if (lowerQuery.includes('nước') || lowerQuery.includes('vào nước')) {
          responseText = '⚠️ **Xử lý khẩn cấp khi thiết bị vào nước:**\n1. **Tắt nguồn ngay lập tức**, tuyệt đối không cố bật máy.\n2. Không cắm sạc pin.\n3. Dùng khăn mềm lau khô bên ngoài, tháo SIM/thẻ nhớ.\n4. **Không** dùng máy sấy nhiệt độ cao hoặc cho vào thùng gạo.\n5. Mang máy đến cửa hàng sớm nhất để kỹ thuật viên vệ sinh sấy mạch chuyên dụng!';
        } else if (lowerQuery.includes('pin') || lowerQuery.includes('chai pin') || lowerQuery.includes('phồng')) {
          responseText = '🔋 **Dấu hiệu pin chai / hỏng:**\n• Pin tụt nhanh, máy hay sập nguồn đột ngột khi còn 20-30%.\n• Lưng máy bị kênh/phồng (cần thay ngay vì nguy cơ cháy nổ).\n• Máy sạc rất nhanh đầy hoặc sạc mãi không vào.\n👉 Hãy đặt lịch dịch vụ **Thay pin chính hãng** để được bảo hành và an toàn sử dụng!';
        } else if (lowerQuery.includes('màn hình') || lowerQuery.includes('sọc') || lowerQuery.includes('vỡ') || lowerQuery.includes('liệt')) {
          responseText = '📱 **Tư vấn lỗi màn hình:**\n• Màn hình sọc, chớp tắt, đốm đen hoặc liệt cảm ứng thường do va đập hoặc ẩm.\n• Trường hợp chỉ vỡ mặt kính và cảm ứng/hiển thị bình thường: có thể **ép kính** tiết kiệm chi phí.\n• Trường hợp mất hiển thị, sọc panel: cần **thay toàn bộ cụm màn hình**.\n👉 Bạn có thể đặt lịch kiểm tra trực tiếp miễn phí tại cửa hàng!';
        } else if (lowerQuery.includes('nguồn') || lowerQuery.includes('không lên') || lowerQuery.includes('sập nguồn')) {
          responseText = '🔌 **Thiết bị mất nguồn:**\n• Thử cắm sạc khoảng 15-20 phút bằng bộ sạc chính hãng khác.\n• Thử nhấn giữ tổ hợp phím Nguồn + Giảm âm lượng 10-15 giây (Hard Reset).\n• Nếu máy vẫn không phản hồi, có thể do IC nguồn, chạm mạch bo mạch chính (mainboard).\n👉 Bạn hãy gửi yêu cầu sửa chữa để kỹ thuật viên đo mạch kiểm tra chi tiết.';
        } else {
          // Tra cứu trong chatbot_knowledge_base
          const kb = await ChatbotKnowledge.findOne({
            where: {
              [Op.or]: [
                { question_pattern: { [Op.like]: `%${queryText}%` } },
                { intent: 'consult_error' },
              ],
            },
          });
          responseText = kb?.answer_text || '💡 Bạn đang gặp sự cố gì với thiết bị? (Ví dụ: rơi vào nước, chai pin, vỡ màn hình, mất nguồn...). Bạn vui lòng mô tả chi tiết để tôi tư vấn giải pháp và ước lượng chi phí nhé!';
        }
        break;
      }

      // ----- 3. Hỏi giá dịch vụ (Tra cứu database thực tế) -----
      case 'get_service_price':
      case 'hỏi giá dịch vụ': {
        const keywordMatch = queryText.replace(/giá|chi phí|bao nhiêu|tiền|sửa|thay/gi, '').trim();
        let services = [];

        if (keywordMatch) {
          services = await Service.findAll({
            where: { service_name: { [Op.like]: `%${keywordMatch}%` } },
            limit: 5,
          });
        }

        if (services.length === 0) {
          services = await Service.findAll({ limit: 5 });
        }

        if (services.length > 0) {
          const listText = services.map((s) =>
            `• **${s.service_name}**: từ ${parseFloat(s.base_price).toLocaleString('vi-VN')} VNĐ (~${s.estimated_time_minutes || 60} phút)`
          ).join('\n');

          responseText = `💰 **Bảng giá dịch vụ tham khảo:**\n${listText}\n\n*(Giá chính xác sẽ được kỹ thuật viên báo sau khi kiểm tra cụ thể tình trạng linh kiện).*`;
        } else {
          responseText = '💰 Bảng giá dịch vụ sửa chữa dao động tùy theo dòng thiết bị và loại linh kiện. Bạn vui lòng liên hệ hotline hoặc đặt lịch để được kiểm tra và báo giá miễn phí!';
        }
        break;
      }

      // ----- 4. Hướng dẫn khách đặt lịch sửa chữa -----
      case 'guide_booking':
      case 'book_appointment':
      case 'đặt lịch sửa':
      case 'hướng dẫn đặt lịch': {
        responseText = [
          '📅 **HƯỚNG DẪN ĐẶT LỊCH SỬA CHỮA (4 BƯỚC ĐƠN GIẢN):**',
          '1️⃣ **Bước 1**: Đăng nhập tài khoản khách hàng trên hệ thống.',
          '2️⃣ **Bước 2**: Vào mục **"Thiết bị của tôi"** để thêm thông tin thiết bị cần sửa (hãng, dòng máy, số serial).',
          '3️⃣ **Bước 3**: Chọn **"Tạo đơn sửa chữa"**, mô tả lỗi đang gặp phải và chọn ngày giờ hẹn bạn muốn mang máy đến.',
          '4️⃣ **Bước 4**: Nhận **Mã đơn hàng** và theo dõi tiến độ sửa chữa trực tiếp trên ứng dụng!',
          '',
          '📞 Ngoài ra, bạn có thể gọi hotline **1800-xxxx** (miễn phí) để được chuyên viên đặt lịch giữ chỗ ngay.',
        ].join('\n');
        break;
      }

      // ----- 5. Thời gian làm việc -----
      case 'get_working_hours':
      case 'giờ làm việc': {
        responseText = '🕐 **Giờ làm việc:**\n• Thứ 2 - Chủ Nhật: **08:00 - 20:00** (không nghỉ trưa, phục vụ cả ngày lễ).\n📞 Hotline hỗ trợ 24/7: **1800-xxxx** (miễn phí).';
        break;
      }

      // ----- 6. Địa chỉ cửa hàng -----
      case 'get_address':
      case 'địa chỉ': {
        responseText = '📍 **Hệ thống trung tâm sửa chữa:**\n• CS1: 123 Nguyễn Văn A, Quận 1, TP. Hồ Chí Minh\n• CS2: 456 Lê Văn B, Quận Bình Thạnh, TP. Hồ Chí Minh\n• CS3: 789 Cầu Giấy, Quận Cầu Giấy, Hà Nội\n🚗 Có chỗ để xe máy & ô tô rộng rãi, phòng chờ máy lạnh phục vụ nước miễn phí.';
        break;
      }

      // ----- 7. Lời chào -----
      case 'welcome':
      case 'chào':
      case 'Default Welcome Intent': {
        responseText = [
          '👋 Xin chào! Tôi là **AI Assistant** của Hệ thống Quản lý Sửa chữa.',
          'Tôi có thể hỗ trợ bạn:',
          '• 🔍 **Tra cứu tiến độ sửa chữa**: "Kiểm tra đơn RP-20260916-XXXX"',
          '• 💡 **Tư vấn lỗi & khắc phục cơ bản**: "Tư vấn lỗi chai pin", "Máy rơi vào nước"',
          '• 💰 **Báo giá dịch vụ**: "Giá thay màn hình", "Giá thay pin"',
          '• 📅 **Hướng dẫn đặt lịch**: "Cách đặt lịch sửa"',
          '• ℹ️ **Thông tin cửa hàng**: Địa chỉ, giờ làm việc',
          '',
          'Bạn cần tôi hỗ trợ vấn đề gì hôm nay? 😊',
        ].join('\n');
        break;
      }

      // ----- 8. Fallback (Tự động tìm kiếm Knowledge Base) -----
      default: {
        const kb = await ChatbotKnowledge.findOne({
          where: {
            [Op.or]: [
              { question_pattern: { [Op.like]: `%${queryText}%` } },
              { intent: { [Op.like]: `%${queryText}%` } },
            ],
          },
        });

        if (kb) {
          responseText = kb.answer_text;
        } else {
          responseText = [
            'Xin lỗi, tôi chưa hiểu rõ yêu cầu của bạn. Bạn có thể thử:',
            '• **Tra cứu đơn hàng**: gửi mã đơn dạng `RP-20260916-XXXX`',
            '• **Hỏi giá**: "Giá thay màn hình iPhone"',
            '• **Tư vấn lỗi**: "Máy bị rơi vào nước", "Pin bị phồng"',
            '• **Đặt lịch**: "Hướng dẫn đặt lịch"',
          ].join('\n');
        }
      }
    }
  } catch (error) {
    console.error('[Chatbot Service Error]:', error.message);
    responseText = 'Xin lỗi, hệ thống đang gặp sự cố xử lý. Vui lòng liên hệ hotline 1800-xxxx để được hỗ trợ trực tiếp.';
  }

  // Ghi lịch sử hội thoại
  try {
    const senderTypeUser = 'USER';
    const senderTypeBot  = 'BOT';

    if (queryText) {
      await ChatHistory.create({
        user_id:     userId,
        session_id:  sessionId,
        sender_type: senderTypeUser,
        message:     queryText,
      });
    }

    await ChatHistory.create({
      user_id:     userId,
      session_id:  sessionId,
      sender_type: senderTypeBot,
      message:     responseText,
    });
  } catch (historyErr) {
    console.error('[Chatbot] Lỗi lưu lịch sử chat:', historyErr.message);
  }

  return { fulfillmentText: responseText, data };
};

/**
 * Lấy lịch sử chat theo session_id (kiểm tra quyền sở hữu cho Customer)
 */
const getChatHistory = async (sessionId, currentUser = null) => {
  const rows = await ChatHistory.findAll({
    where: { session_id: sessionId },
    order: [['created_at', 'ASC']],
    include: [{ model: User, as: 'user', attributes: ['id', 'full_name'] }],
  });

  if (currentUser) {
    const roleName = currentUser.role ? currentUser.role.role_name : null;
    if (roleName === 'Customer') {
      const hasOtherUserMsg = rows.some((r) => r.user_id !== null && Number(r.user_id) !== Number(currentUser.id));
      const ownsSession = rows.length === 0 || rows.some((r) => Number(r.user_id) === Number(currentUser.id));
      if (hasOtherUserMsg || !ownsSession) {
        const err = new Error('Bạn không có quyền xem lịch sử trò chuyện này');
        err.statusCode = 403;
        throw err;
      }
    }
  }

  return rows;
};

module.exports = { handleChatbotWebhook, getChatHistory };
