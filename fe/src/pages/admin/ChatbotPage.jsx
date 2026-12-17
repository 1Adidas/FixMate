import React, { useState, useEffect } from 'react';
import {
  BotMessageSquare,
  Send,
  Plus,
  RefreshCw,
  BookOpen,
  Trash2,
} from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import { chatbotApi } from '../../api/chatbot.api';
import toast from 'react-hot-toast';

export const ChatbotPage = () => {
  // Knowledge state
  const [knowledgeList, setKnowledgeList] = useState([]);
  const [loadingKb, setLoadingKb] = useState(false);

  // Chat simulator state
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Xin chào! Tôi là Trợ lý ảo tư vấn dịch vụ sửa chữa thiết bị điện tử. Tôi có thể hỗ trợ gì cho bạn hôm nay?',
      time: 'Vừa xong',
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [botThinking, setBotThinking] = useState(false);
  const [sessionId] = useState(() => `sim-${Date.now()}`);

  // Add FAQ modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [intent, setIntent] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [submittingKb, setSubmittingKb] = useState(false);

  useEffect(() => {
    loadKnowledge();
  }, []);

  const loadKnowledge = async () => {
    setLoadingKb(true);
    try {
      const res = await chatbotApi.getKnowledge();
      setKnowledgeList(res?.data?.rows || res?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingKb(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim() || botThinking) return;

    const userText = inputMsg.trim();
    setInputMsg('');
    setMessages((prev) => [
      ...prev,
      {
        sender: 'user',
        text: userText,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);

    setBotThinking(true);
    try {
      const history = messages.slice(-8).map((message) => ({
        role: message.sender === 'user' ? 'user' : 'assistant',
        content: message.text,
      }));
      const res = await chatbotApi.sendMessage(userText, sessionId, history);
      const reply =
        res?.reply ||
        res?.fulfillmentText ||
        res?.fulfillmentMessages?.[0]?.text?.text?.[0] ||
        res?.payload?.data?.reply ||
        res?.data?.response ||
        res?.data?.reply ||
        res?.data?.message ||
        'Xin lỗi, tôi chưa hiểu rõ câu hỏi. Bạn vui lòng mô tả chi tiết hơn hoặc liên hệ nhân viên hỗ trợ nhé.';

      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: reply,
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: 'Rất tiếc, AI Chatbot đang gặp sự cố kết nối. Bạn vui lòng thử lại nhé!',
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setBotThinking(false);
    }
  };

  const handleCreateFaq = async (e) => {
    e.preventDefault();
    if (!question || !answer) {
      toast.error('Vui lòng nhập câu hỏi và câu trả lời');
      return;
    }

    setSubmittingKb(true);
    try {
      await chatbotApi.createKnowledge({
        intent: intent || 'general_faq',
        question: question.trim(),
        question_pattern: question.trim(),
        answer: answer.trim(),
        answer_text: answer.trim(),
      });
      toast.success('Thêm câu hỏi FAQ thành công!');
      setIsAddOpen(false);
      setQuestion('');
      setAnswer('');
      setIntent('');
      loadKnowledge();
    } catch (err) {
      toast.error(err.message || 'Lỗi thêm FAQ');
    } finally {
      setSubmittingKb(false);
    }
  };

  const handleDeleteFaq = async (id) => {
    if (!window.confirm('Xác nhận xóa câu hỏi tri thức này?')) return;
    try {
      await chatbotApi.deleteKnowledge(id);
      toast.success('Đã xóa tri thức FAQ');
      loadKnowledge();
    } catch (err) {
      toast.error('Lỗi khi xóa');
    }
  };

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <BotMessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Trợ lý AI & Tri thức FAQ</h1>
              <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                {knowledgeList.length} câu hỏi
              </span>
            </div>
            <p className="text-xs text-slate-500">Mô phỏng hội thoại tư vấn và quản lý dữ liệu huấn luyện chatbot</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadKnowledge}
            disabled={loadingKb}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loadingKb ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm câu hỏi FAQ</span>
          </button>
        </div>
      </div>

      {/* Grid: Left = Knowledge Base, Right = Live Chat Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Knowledge Base */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-600" />
                Kho Dữ Liệu Câu Hỏi Thường Gặp
              </h3>
              <p className="text-[11px] text-slate-500">
                AI dựa vào các câu này để trả lời tự động cho khách hàng
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={loadKnowledge}
              loading={loadingKb}
              icon={RefreshCw}
            >
              Làm mới
            </Button>
          </div>

          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto pr-1">
            {knowledgeList.length > 0 ? (
              knowledgeList.map((item) => (
                <div key={item.id} className="py-2.5 flex items-start justify-between gap-3 group">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                        {item.intent || 'FAQ'}
                      </span>
                      <span className="font-bold text-xs text-slate-900">
                        {item.question_pattern || item.question || 'Câu hỏi'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 leading-relaxed">
                      {item.answer_text || item.answer || 'Chưa có câu trả lời'}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteFaq(item.id)}
                    className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    title="Xóa câu hỏi"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-xs text-slate-400">
                Chưa có câu hỏi FAQ nào trong kho tri thức
              </div>
            )}
          </div>
        </div>

        {/* Live Simulator */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-slate-200 shadow-xs flex flex-col h-[560px] overflow-hidden">
          {/* Simulator Header */}
          <div className="p-3 bg-slate-800 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-bold text-xs">Mô Phỏng Trợ Lý AI</span>
            </div>
            <span className="text-[10px] text-emerald-300 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
              Trực Tuyến
            </span>
          </div>

          {/* Messages body */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2.5 bg-slate-50 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-xs shadow-xs ${
                    m.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 px-1">{m.time}</span>
              </div>
            ))}

            {botThinking && (
              <div className="text-[11px] text-slate-500 italic py-1">
                AI đang suy nghĩ câu trả lời...
              </div>
            )}
          </div>

          {/* Chat input form */}
          <form
            onSubmit={handleSendMessage}
            className="p-2.5 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Nhập câu hỏi: Thay màn hình iPhone giá bao nhiêu?..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
            <Button
              type="submit"
              size="sm"
              variant="primary"
              disabled={!inputMsg.trim() || botThinking}
              icon={Send}
            >
              Gửi
            </Button>
          </form>
        </div>
      </div>

      {/* Add FAQ Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Thêm Câu Hỏi Thường Gặp (FAQ)"
        description="Huấn luyện AI trả lời câu hỏi tương tự từ khách hàng"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsAddOpen(false)}
              disabled={submittingKb}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateFaq}
              loading={submittingKb}
              icon={Plus}
            >
              Lưu FAQ
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateFaq} className="space-y-3">
          <Input
            label="Nhóm Ý Định (Intent)"
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            placeholder="VD: hoi_gia_man_hinh, che_do_bao_hanh"
          />
          <Input
            label="Câu Hỏi Khách Hay Hỏi *"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="VD: Thay pin iPhone có mất chống nước không?"
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Câu Trả Lời Chuẩn Của Cửa Hàng *
            </label>
            <textarea
              rows={3}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="VD: Dạ bên em sẽ dán lại ron chống nước chuẩn chính hãng khi thay pin..."
              className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ChatbotPage;
