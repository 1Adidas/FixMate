import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot, Send, User, Sparkles, Phone, MessageSquare, Clock, MapPin,
  ShieldCheck, RefreshCw, AlertCircle, ChevronRight, HelpCircle
} from 'lucide-react';
import { chatbotApi } from '../../api/chatbot.api';
import { useAuth } from '../../context/AuthContext';

export const CustomerSupportPage = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: `Xin chào ${user?.full_name || 'quý khách'}! Tôi là Trợ Lý Kỹ Thuật AI của FixMate. Tôi có thể hỗ trợ bạn tra cứu tiến độ sửa chữa, báo giá linh kiện, hướng dẫn xử lý sự cố thiết bị hoặc đặt lịch hẹn. Bạn cần tôi giúp gì hôm nay?`,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Generate or get session ID
  const [sessionId] = useState(() => {
    let s = sessionStorage.getItem('fixmate_chat_session');
    if (!s) {
      s = `cust-session-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      sessionStorage.setItem('fixmate_chat_session', s);
    }
    return s;
  });

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Handle Send Message
  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await chatbotApi.sendMessage(text, sessionId);
      const botReply =
        res.data?.fulfillmentText ||
        res.data?.fulfillmentMessages?.[0]?.text?.text?.[0] ||
        res.data?.reply ||
        'Xin lỗi, tôi chưa hiểu rõ yêu cầu. Quý khách có thể mô tả cụ thể hơn hoặc liên hệ Hotline 1900 8888 để được kỹ thuật viên hỗ trợ ngay nhé!';

      const botMsg = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: botReply,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('Lỗi khi gửi tin nhắn cho Chatbot:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: 'bot',
          text: 'Hệ thống đang bảo trì trợ lý AI tạm thời. Vui lòng gọi trực tiếp hotline kỹ thuật 1900 8888 để được hỗ trợ tức thì.',
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Quick Prompt chips
  const QUICK_PROMPTS = [
    'Kiểm tra tiến độ đơn sửa chữa của tôi',
    'Báo giá thay pin & màn hình iPhone',
    'Máy bị rơi vào nước nên làm gì trước?',
    'Địa chỉ và thời gian làm việc của trung tâm?',
    'Chính sách bảo hành linh kiện ra sao?',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Trung Tâm Hỗ Trợ & Trợ Lý AI</h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Trực Tuyến 24/7
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Giải đáp tức thì các thắc mắc về kỹ thuật, bảng giá và cập nhật tiến độ đơn hàng thông minh
          </p>
        </div>

        <Link
          to="/customer/booking"
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors self-start sm:self-auto"
        >
          Đặt lịch sửa trực tiếp
        </Link>
      </div>

      {/* Main Grid: Chatbot on left, Contact info on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chat Window */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col h-[650px]">
          {/* Chat Header */}
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  FixMate AI Assistant
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                </h3>
                <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Sẵn sàng phản hồi mọi lúc
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setMessages([
                  {
                    id: 'welcome-reset',
                    sender: 'bot',
                    text: 'Cuộc trò chuyện đã được làm mới. Tôi có thể giúp gì cho bạn?',
                    time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                  },
                ]);
              }}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-xl transition-colors"
              title="Làm mới hội thoại"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Messages List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/40">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${
                  m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    m.sender === 'user'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-indigo-600 shadow-xs'
                  }`}
                >
                  {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div>
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      m.sender === 'user'
                        ? 'bg-indigo-600 text-white rounded-tr-xs'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs shadow-xs'
                    }`}
                  >
                    {m.text}
                  </div>
                  <span
                    className={`text-[10px] text-slate-400 mt-1 block ${
                      m.sender === 'user' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {m.time}
                  </span>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-xs border border-slate-200 text-slate-500 text-xs flex items-center gap-2 shadow-xs">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce"></div>
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]"></div>
                  <span>FixMate AI đang soạn câu trả lời...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-4 py-2.5 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto scrollbar-none">
            {QUICK_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(p)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 text-xs font-medium whitespace-nowrap transition-colors border border-slate-200/60"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-4 bg-white border-t border-slate-200/80">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Nhập câu hỏi của bạn (VD: Kiểm tra đơn RP-20260918-0001, giá thay pin...)"
                className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || loading}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-colors disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Support Channels & Info */}
        <div className="lg:col-span-4 space-y-4">
          {/* Hotline Card */}
          <div
            style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)' }}
            className="text-white p-6 rounded-3xl shadow-md"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center">
                <Phone className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-indigo-200 font-semibold block">
                  Tổng Đài Hỗ Trợ 24/7
                </span>
                <span className="text-xl font-extrabold tracking-wide">1900 8888</span>
              </div>
            </div>
            <p className="text-xs text-indigo-100 leading-relaxed mb-4">
              Gọi trực tiếp để được kỹ thuật viên trưởng tư vấn chẩn đoán ban đầu và sắp xếp lịch tiếp nhận ưu tiên.
            </p>
            <a
              href="tel:19008888"
              className="w-full py-2.5 bg-white text-indigo-700 rounded-xl text-xs font-bold text-center block shadow-xs hover:bg-indigo-50 transition-colors"
            >
              Gọi Ngay Bây Giờ
            </a>
          </div>

          {/* Working Hours & Address */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 text-xs">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              Thời Gian Làm Việc
            </h4>
            <div className="space-y-1.5 text-slate-600">
              <div className="flex justify-between">
                <span>Thứ 2 - Thứ 6:</span>
                <span className="font-bold text-slate-800">08:00 - 20:30</span>
              </div>
              <div className="flex justify-between">
                <span>Thứ 7 & Chủ Nhật:</span>
                <span className="font-bold text-slate-800">08:30 - 21:00</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Các ngày Lễ Tết:</span>
                <span>Mở cửa bình thường</span>
              </div>
            </div>

            <hr className="border-slate-100" />

            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-600" />
              Trụ Sở Trung Tâm Tiếp Nhận
            </h4>
            <p className="text-slate-600 leading-relaxed">
              Tòa Nhà FixMate, 123 Đường Cầu Giấy, Quận Cầu Giấy, TP. Hà Nội. (Có chỗ đỗ ô tô miễn phí)
            </p>
          </div>

          {/* Quick FAQ Link Card */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
            <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-500" />
              Câu Hỏi Thường Gặp
            </h4>
            <div className="space-y-2">
              <Link
                to="/customer/services"
                className="p-2 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-between text-xs font-semibold text-slate-700 transition-colors"
              >
                <span>Xem bảng giá các loại máy</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                to="/customer/warranty"
                className="p-2 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-between text-xs font-semibold text-slate-700 transition-colors"
              >
                <span>Chính sách đổi trả & bảo hành</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                to="/customer/orders"
                className="p-2 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-between text-xs font-semibold text-slate-700 transition-colors"
              >
                <span>Tra cứu hóa đơn & biên bản</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerSupportPage;
