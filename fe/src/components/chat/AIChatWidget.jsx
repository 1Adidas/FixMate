import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  MessageCircle, X, Send, Bot, User, Loader2,
  RotateCcw, Sparkles, ChevronRight, Calendar,
  Search, CheckCircle, AlertCircle, Phone, Minimize2,
  Maximize2, Clock, ChevronDown, DollarSign, ShieldCheck,
  MapPin, MessageSquare, Wrench, ArrowUpRight,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { API_ORIGIN } from '../../api/client';

// ─── Config ──────────────────────────────────────────────────────────────────
const AI_CHAT_ENDPOINT = `${API_ORIGIN}/api/ai/chat`;

// ─── Quick Suggestions (Compact with Lucide icons) ───────────────────────────
const SUGGESTIONS = [
  { text: 'Thay màn hình iPhone bao nhiêu?', icon: DollarSign, color: '#f59e0b' },
  { text: 'Đặt lịch sửa máy', icon: Calendar, color: '#3b82f6' },
  { text: 'Tra cứu đơn sửa chữa', icon: Search, color: '#6366f1' },
  { text: 'Chính sách bảo hành', icon: ShieldCheck, color: '#10b981' },
  { text: 'Giờ mở cửa & địa chỉ', icon: MapPin, color: '#ef4444' },
];

// ─── Welcome Message (Concise & Neat) ─────────────────────────────────────────
const WELCOME_MSG = {
  id: 'welcome',
  role: 'assistant',
  content: 'Dạ, em chào anh/chị! Em là **Linh** — Trợ lý AI của **FixMate** ạ.\n\nEm luôn sẵn sàng hỗ trợ anh/chị:\n- Báo giá sửa chữa & linh kiện chính hãng\n- Đặt lịch hẹn mang máy đến cửa hàng\n- Tra cứu tiến độ đơn sửa chữa theo mã/SĐT\n\nAnh/chị đang cần kiểm tra thiết bị gì ạ?',
  ts: Date.now(),
};

// ─── Markdown Renderer (Compact text, XSS-safe) ──────────────────────────────
const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const MsgContent = ({ text }) => {
  const lines = String(text || '').split('\n');
  return (
    <div className="ai-msg-content">
      {lines.map((line, i) => {
        const safeLine = escapeHtml(line);
        // Bold **text**
        const boldLine = safeLine.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Inline code `text`
        const codeLine = boldLine.replace(/`(.*?)`/g, '<code class="ai-code-inline">$1</code>');

        if (line.startsWith('- ') || line.startsWith('• ')) {
          return (
            <div key={i} className="ai-msg-bullet">
              <span className="ai-bullet-dot" />
              <span dangerouslySetInnerHTML={{ __html: codeLine.slice(2) }} />
            </div>
          );
        }
        if (line.match(/^\d+\./)) {
          return (
            <div key={i} className="ai-msg-numbered">
              <span dangerouslySetInnerHTML={{ __html: codeLine }} />
            </div>
          );
        }
        if (line.startsWith('#')) {
          return (
            <div key={i} className="ai-msg-heading" dangerouslySetInnerHTML={{
              __html: codeLine.replace(/^#+\s/, '')
            }} />
          );
        }
        if (line === '') return <div key={i} className="ai-msg-spacer" />;
        return (
          <p key={i} className="ai-msg-para" dangerouslySetInnerHTML={{ __html: codeLine }} />
        );
      })}
    </div>
  );
};

// ─── Message Bubble ───────────────────────────────────────────────────────────
const MessageBubble = ({ msg, isLast }) => {
  const isBot = msg.role === 'assistant';
  const timeStr = new Date(msg.ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`ai-msg-row ${isBot ? 'ai-msg-bot' : 'ai-msg-user'}`}>
      {isBot && (
        <div className="ai-avatar ai-avatar-bot" title="Linh - FixMate AI">
          <Bot size={13} />
        </div>
      )}
      <div className={`ai-bubble ${isBot ? 'ai-bubble-bot' : 'ai-bubble-user'}`}>
        {isBot ? (
          <MsgContent text={msg.content} />
        ) : (
          <p className="ai-msg-user-text">{msg.content}</p>
        )}
        <span className="ai-msg-time">{timeStr}</span>
      </div>
      {!isBot && (
        <div className="ai-avatar ai-avatar-user" title="Bạn">
          <User size={13} />
        </div>
      )}
    </div>
  );
};

// ─── Typing Indicator ─────────────────────────────────────────────────────────
const TypingIndicator = () => (
  <div className="ai-msg-row ai-msg-bot">
    <div className="ai-avatar ai-avatar-bot">
      <Bot size={13} />
    </div>
    <div className="ai-bubble ai-bubble-bot ai-typing">
      <span className="ai-dot" />
      <span className="ai-dot" />
      <span className="ai-dot" />
    </div>
  </div>
);

// ─── Main AI Chat Widget ──────────────────────────────────────────────────────
export default function AIChatWidgetV2() {
  const { settings: appSettings } = useSettings() || {};
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [unread, setUnread] = useState(0);
  const [showTeaser, setShowTeaser] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  const dismissTeaser = useCallback(() => {
    setShowTeaser(false);
  }, []);

  // Auto scroll (only when there are user/bot exchanges beyond welcome msg)
  useEffect(() => {
    if (open && !minimized) {
      if (messages.length > 1 || loading) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [messages, loading, open, minimized]);

  // Focus input when opened & ensure scrolled to top initially
  useEffect(() => {
    if (open && !minimized) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setUnread(0);
      setShowTeaser(false);
      if (messages.length === 1) {
        setTimeout(() => {
          const el = document.querySelector('.ai-messages');
          if (el) el.scrollTop = 0;
        }, 50);
      }
    }
  }, [open, minimized]);

  const handleSend = useCallback(async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    setInput('');
    const userMsg = { id: Date.now(), role: 'user', content: msg, ts: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    try {
      const history = messages
        .filter(m => m.id !== 'welcome')
        .slice(-8)
        .map(m => ({ role: m.role, content: m.content }));

      const token = localStorage.getItem('repair_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const resp = await fetch(AI_CHAT_ENDPOINT, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: msg,
          session_id: sessionId,
          history,
        }),
        signal: abortRef.current.signal,
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();

      // Save session ID
      if (data.session_id && !sessionId) {
        setSessionId(data.session_id);
      }

      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.reply || 'Dạ, em xin lỗi đã để anh/chị đợi lâu. Vui lòng gửi lại câu hỏi giúp em nhé!',
        ts: Date.now(),
        intent: data.intent,
        orderCode: data.order_code,
        sources: data.sources || [],
      };

      setMessages(prev => [...prev, botMsg]);

      if (!open || minimized) {
        setUnread(prev => prev + 1);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        const isNetworkErr = err.message?.includes('fetch') || err.message?.includes('network') || err.message?.includes('Failed');
        const errMsg = {
          id: Date.now() + 1,
          role: 'assistant',
          content: isNetworkErr
            ? 'Dạ, hệ thống đang kết nối lại. Anh/chị vui lòng thử lại sau ít giây, hoặc gọi tổng đài miễn phí **1800-6868** nhé!'
            : 'Dạ, có chút gián đoạn. Anh/chị thử lại hoặc gọi tổng đài **1800-6868** để em hỗ trợ trực tiếp nhé!',
          ts: Date.now(),
        };
        setMessages(prev => [...prev, errMsg]);
      }
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, sessionId, open, minimized]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReset = () => {
    if (abortRef.current) abortRef.current.abort();
    setMessages([WELCOME_MSG]);
    setSessionId(null);
    setInput('');
    setLoading(false);
    if (sessionId) {
      const token = localStorage.getItem('repair_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      fetch(`${API_ORIGIN}/api/ai/session/${sessionId}`, { method: 'DELETE', headers }).catch(() => {});
    }
  };

  return (
    <>
      {/* ── Inject Compact Light Styles ── */}
      <style>{AI_CHAT_STYLES}</style>

      {/* ── Floating Launcher with Gentle Glow & Explicit Agent Label ── */}
      {!open && (
        <div className="ai-launcher-container">
          {/* Gentle Teaser Bubble above button */}
          {showTeaser && (
            <div className="ai-teaser-pill" onClick={() => { setOpen(true); dismissTeaser(); }}>
              <div className="ai-teaser-dot" />
              <span>Cần hỗ trợ? <strong>Chat với Trợ lý AI</strong></span>
              <button
                className="ai-teaser-close"
                onClick={(e) => { e.stopPropagation(); dismissTeaser(); }}
                title="Đóng thông báo"
              >
                <X size={11} />
              </button>
            </div>
          )}

          {/* Main Launcher Button (Compact Pill shaped) */}
          <button
            id="ai-chat-toggle"
            className="ai-launcher-btn"
            onClick={() => { setOpen(true); setUnread(0); dismissTeaser(); }}
            aria-label="Mở chat với Trợ lý AI"
          >
            <div className="ai-launcher-avatar">
              <Bot size={17} />
              <span className="ai-online-ping" />
              <span className="ai-online-dot" />
            </div>
            <div className="ai-launcher-text">
              <div className="ai-launcher-title">
                Trợ lý AI • Chat ngay
                <Sparkles size={11} className="ai-launcher-sparkle" />
              </div>
              <div className="ai-launcher-sub">Báo giá & đặt lịch 24/7</div>
            </div>
            {unread > 0 && (
              <span className="ai-badge">{unread}</span>
            )}
          </button>
        </div>
      )}

      {/* ── Compact Chat Window (Light Theme, 330px x 470px) ── */}
      {open && (
        <div className={`ai-window ${minimized ? 'ai-window-minimized' : ''}`}>
          {/* Header */}
          <div className="ai-header">
            <div className="ai-header-info">
              <div className="ai-header-avatar">
                <Bot size={16} />
                <span className="ai-online-dot" />
              </div>
              <div>
                <div className="ai-header-name">Linh — Trợ lý AI FixMate</div>
                <div className="ai-header-status">
                  <span className="ai-status-dot" />
                  Sẵn sàng hỗ trợ 24/7
                </div>
              </div>
            </div>
            <div className="ai-header-actions">
              <button
                className="ai-icon-btn"
                onClick={handleReset}
                title="Làm mới cuộc trò chuyện"
              >
                <RotateCcw size={13} />
              </button>
              <button
                className="ai-icon-btn"
                onClick={() => setMinimized(v => !v)}
                title={minimized ? "Mở rộng" : "Thu nhỏ"}
              >
                {minimized ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
              </button>
              <button
                className="ai-icon-btn ai-close-btn"
                onClick={() => setOpen(false)}
                title="Đóng chat"
              >
                <X size={13} />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages Body */}
              <div className="ai-messages">
                {messages.map((msg, idx) => (
                  <MessageBubble
                    key={msg.id}
                    msg={msg}
                    isLast={idx === messages.length - 1}
                  />
                ))}
                {loading && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Suggestions (Compact Chips) */}
              {messages.length <= 2 && !loading && (
                <div className="ai-suggestions">
                  {SUGGESTIONS.map((s, i) => {
                    const IconComp = s.icon;
                    return (
                      <button
                        key={i}
                        className="ai-suggestion-chip"
                        onClick={() => handleSend(s.text)}
                      >
                        <IconComp size={11} style={{ color: s.color, flexShrink: 0 }} />
                        <span>{s.text}</span>
                        <ChevronRight size={10} className="ai-chip-arrow" />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Compact Input Area */}
              <div className="ai-input-area">
                <div className="ai-input-wrapper">
                  <textarea
                    ref={inputRef}
                    id="ai-chat-input"
                    className="ai-input"
                    placeholder="Nhắn tin cho Linh..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    disabled={loading}
                    aria-label="Tin nhắn chat AI"
                  />
                  <button
                    id="ai-send-btn"
                    className={`ai-send-btn ${input.trim() && !loading ? 'ai-send-active' : ''}`}
                    onClick={() => handleSend()}
                    disabled={!input.trim() || loading}
                    aria-label="Gửi tin nhắn"
                  >
                    {loading ? <Loader2 size={13} className="ai-spin" /> : <Send size={13} />}
                  </button>
                </div>
                <div className="ai-input-footer">
                  <span className="ai-footer-powered">
                    <Sparkles size={9} style={{ color: '#6366f1' }} /> Powered by FixMate AI
                  </span>
                  <a href="tel:18006868" className="ai-hotline-link">
                    <Phone size={9} /> 1800-6868
                  </a>
                </div>
              </div>
            </>
          )}

          {/* Minimized state */}
          {minimized && (
            <div className="ai-minimized-bar" onClick={() => setMinimized(false)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="ai-status-dot" />
                <span>Trợ lý AI đang chờ hỗ trợ...</span>
              </div>
              <ChevronDown size={14} />
            </div>
          )}
        </div>
      )}
    </>
  );
}

// ─── Compact Light Theme Styles ───────────────────────────────────────────────
const AI_CHAT_STYLES = `
/* ─── Launcher Container & Gentle Pulsing Glow ─── */
.ai-launcher-container {
  position: fixed;
  bottom: 18px;
  right: 18px;
  z-index: 9998;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

/* Teaser Bubble (Friendly prompt so users know it's AI agent chat) */
.ai-teaser-pill {
  display: flex;
  align-items: center;
  gap: 7px;
  background: #ffffff;
  color: #1e293b;
  padding: 6px 10px 6px 12px;
  border-radius: 16px;
  font-size: 11.5px;
  font-weight: 500;
  box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(15, 23, 42, 0.06);
  cursor: pointer;
  animation: gentleFloat 3s ease-in-out infinite;
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid #e2e8f0;
}
.ai-teaser-pill:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px -2px rgba(99, 102, 241, 0.2);
}
.ai-teaser-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  animation: blink 2s ease-in-out infinite;
}
.ai-teaser-close {
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  border-radius: 4px;
}
.ai-teaser-close:hover { color: #475569; background: #f1f5f9; }

@keyframes gentleFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

/* ─── Launcher Button with Gentle Soft Breathing Glow ─── */
.ai-launcher-btn {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 5px 12px 5px 7px;
  border-radius: 26px;
  background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
  border: none;
  cursor: pointer;
  color: #ffffff;
  box-shadow: 0 6px 18px -3px rgba(37, 99, 235, 0.42);
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
}
.ai-launcher-btn:hover {
  transform: scale(1.04) translateY(-2px);
  box-shadow: 0 10px 24px -2px rgba(79, 70, 229, 0.6);
}
.ai-launcher-btn:active { transform: scale(0.97); }

@keyframes softGlow {
  0%, 100% {
    box-shadow: 0 6px 18px -2px rgba(79, 70, 229, 0.42), 0 0 0 0 rgba(99, 102, 241, 0.4);
  }
  50% {
    box-shadow: 0 8px 24px -1px rgba(79, 70, 229, 0.58), 0 0 0 6px rgba(99, 102, 241, 0.12);
  }
}

.ai-launcher-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  position: relative;
  flex-shrink: 0;
}
.ai-online-ping {
  position: absolute;
  bottom: 0px;
  right: 0px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #34d399;
  animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
  opacity: 0.75;
}
@keyframes ping {
  75%, 100% { transform: scale(2); opacity: 0; }
}
.ai-online-dot {
  position: absolute;
  bottom: 0px;
  right: 0px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #10b981;
  border: 1.5px solid #ffffff;
}

.ai-launcher-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}
.ai-launcher-title {
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
  display: flex;
  align-items: center;
  gap: 4px;
  letter-spacing: -0.01em;
}
.ai-launcher-sparkle {
  color: #fbbf24;
  animation: sparkle 2s ease-in-out infinite;
}
@keyframes sparkle {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.25) rotate(15deg); }
}
.ai-launcher-sub {
  font-size: 9.5px;
  color: #e0e7ff;
  font-weight: 400;
  opacity: 0.9;
}

.ai-badge {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ef4444;
  color: white;
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
}

/* ─── Compact Chat Window (335px x 485px) ─── */
.ai-window {
  position: fixed;
  bottom: 22px;
  right: 22px;
  width: 335px;
  height: 485px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 16px 40px -8px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  z-index: 9999;
  overflow: hidden;
  animation: slideUp 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  font-family: inherit;
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(12px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.ai-window-minimized {
  height: auto !important;
  min-height: 0;
}

/* ─── Compact Header ─── */
.ai-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 12px;
  background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
  color: #ffffff;
  flex-shrink: 0;
  box-shadow: 0 1px 4px rgba(79, 70, 229, 0.12);
}
.ai-header-info { display: flex; align-items: center; gap: 8px; }
.ai-header-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  position: relative;
  flex-shrink: 0;
}
.ai-header-name {
  font-weight: 600;
  font-size: 12.5px;
  color: #ffffff;
  line-height: 1.2;
}
.ai-header-status {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  color: #e0e7ff;
}
.ai-status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #34d399;
  animation: blink 2s ease-in-out infinite;
}
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
.ai-header-actions { display: flex; gap: 4px; }
.ai-icon-btn {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: none;
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}
.ai-icon-btn:hover { background: rgba(255, 255, 255, 0.28); }
.ai-close-btn:hover { background: rgba(239, 68, 68, 0.8); }

/* ─── Messages Area (Compact) ─── */
.ai-messages {
  flex: 1;
  overflow-y: auto;
  padding: 10px 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #f8fafc;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}
.ai-messages::-webkit-scrollbar { width: 4px; }
.ai-messages::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 2px;
}

.ai-msg-row {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  max-width: 100%;
}
.ai-msg-bot { align-self: flex-start; }
.ai-msg-user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.ai-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}
.ai-avatar-bot {
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  color: white;
}
.ai-avatar-user {
  background: linear-gradient(135deg, #0284c7, #0ea5e9);
  color: white;
}

.ai-bubble {
  max-width: 235px;
  padding: 7px 10px;
  border-radius: 12px;
  font-size: 12px;
  line-height: 1.45;
  position: relative;
  word-break: break-word;
}
.ai-bubble-bot {
  background: #ffffff;
  color: #1e293b;
  border-bottom-left-radius: 3px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}
.ai-bubble-user {
  background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
  color: #ffffff;
  border-bottom-right-radius: 3px;
  box-shadow: 0 2px 6px rgba(79, 70, 229, 0.25);
}

.ai-msg-time {
  display: block;
  font-size: 9px;
  margin-top: 3px;
  text-align: right;
}
.ai-bubble-bot .ai-msg-time { color: #94a3b8; }
.ai-bubble-user .ai-msg-time { color: rgba(255, 255, 255, 0.7); }

/* ─── Content Formatting ─── */
.ai-msg-content { display: flex; flex-direction: column; gap: 3px; }
.ai-msg-para { margin: 0; font-size: 12px; color: #1e293b; }
.ai-msg-bullet {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  font-size: 11.5px;
  color: #334155;
}
.ai-bullet-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #6366f1;
  margin-top: 6px;
  flex-shrink: 0;
}
.ai-msg-numbered { font-size: 11.5px; color: #334155; }
.ai-msg-heading { font-weight: 600; font-size: 12.5px; color: #1e1b4b; }
.ai-msg-spacer { height: 3px; }
.ai-msg-user-text { margin: 0; font-size: 12px; color: #ffffff; }
.ai-code-inline {
  background: #f1f5f9;
  color: #4f46e5;
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 11px;
  border: 1px solid #e2e8f0;
}

/* ─── Typing ─── */
.ai-typing {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  min-width: 50px;
}
.ai-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #6366f1;
  animation: typing 1.4s ease-in-out infinite;
}
.ai-dot:nth-child(2) { animation-delay: 0.2s; }
.ai-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes typing {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-4px); opacity: 1; }
}

/* ─── Suggestions (Compact Chips) ─── */
.ai-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding: 6px 10px 8px;
  background: #f8fafc;
  border-top: 1px solid #f1f5f9;
  flex-shrink: 0;
}
.ai-suggestion-chip {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  color: #334155;
  font-size: 10.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
}
.ai-suggestion-chip:hover {
  background: #eef2ff;
  border-color: #c7d2fe;
  color: #4338ca;
  transform: translateY(-1px);
}
.ai-chip-arrow {
  color: #94a3b8;
}

/* ─── Compact Input Area ─── */
.ai-input-area {
  border-top: 1px solid #e2e8f0;
  padding: 7px 10px 7px;
  flex-shrink: 0;
  background: #ffffff;
}
.ai-input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 5px 6px 5px 10px;
  transition: all 0.2s ease;
}
.ai-input-wrapper:focus-within {
  background: #ffffff;
  border-color: #6366f1;
  box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.12);
}
.ai-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #0f172a;
  font-size: 12px;
  resize: none;
  max-height: 70px;
  line-height: 1.4;
  font-family: inherit;
}
.ai-input::placeholder { color: #94a3b8; }
.ai-input:disabled { opacity: 0.5; }

.ai-send-btn {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  border: none;
  background: #e2e8f0;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  flex-shrink: 0;
}
.ai-send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.ai-send-active {
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  color: white;
  box-shadow: 0 2px 6px rgba(79, 70, 229, 0.35);
}
.ai-send-active:hover { transform: scale(1.05); }

.ai-spin { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.ai-input-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 2px 0;
  font-size: 9.5px;
  color: #64748b;
}
.ai-footer-powered {
  display: flex;
  align-items: center;
  gap: 3px;
}
.ai-hotline-link {
  display: flex;
  align-items: center;
  gap: 3px;
  color: #4f46e5;
  text-decoration: none;
  font-weight: 600;
}

/* ─── Minimized Bar ─── */
.ai-minimized-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  background: #ffffff;
  color: #334155;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  border-top: 1px solid #e2e8f0;
}
.ai-minimized-bar:hover { background: #f8fafc; color: #0f172a; }

/* ─── Responsive (Mobile View) ─── */
@media (max-width: 480px) {
  .ai-window {
    bottom: 0;
    right: 0;
    left: 0;
    width: 100%;
    border-radius: 16px 16px 0 0;
    height: 80vh;
  }
  .ai-launcher-container { bottom: 16px; right: 16px; }
  .ai-launcher-text { display: none; }
  .ai-launcher-btn { padding: 8px; border-radius: 50%; }
}
`;
