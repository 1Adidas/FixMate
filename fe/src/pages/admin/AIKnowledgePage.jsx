import React, { useState, useEffect, useRef } from 'react';
import {
  Brain, Upload, RefreshCw, CheckCircle, AlertCircle,
  Loader2, Database, FileText, Bot, Cpu, Activity,
  Plus, Trash2, Cloud, Zap, BookOpen, MessageSquare,
  Edit3, Search, X, Check, Save, FileCode, FolderOpen,
  ArrowRight, FileCheck, HelpCircle
} from 'lucide-react';
import api from '../../api/client';
import toast from 'react-hot-toast';

export default function AIKnowledgePage() {
  const [activeTab, setActiveTab] = useState('files'); // 'files' | 'db' | 'chat'
  const [stats, setStats] = useState(null);
  const [llmStatus, setLlmStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  // Documents state
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Edit Modal state
  const [editingDoc, setEditingDoc] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Create Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createType, setCreateType] = useState('text'); // 'text' | 'upload'
  const [newFilename, setNewFilename] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [creatingDoc, setCreatingDoc] = useState(false);

  // Delete Modal state
  const [deletingFilename, setDeletingFilename] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Re-indexing state
  const [reindexing, setReindexing] = useState(false);

  // Test Chat state
  const [testMsg, setTestMsg] = useState('');
  const [testReply, setTestReply] = useState('');
  const [testSources, setTestSources] = useState([]);
  const [testing, setTesting] = useState(false);

  const fileInputRef = useRef(null);

  // Load stats and document files
  const loadData = async () => {
    try {
      const [statsRes, llmRes, docsRes] = await Promise.all([
        api.get('/ai/stats').catch(() => null),
        api.get('/ai/llm-status').catch(() => null),
        api.get('/ai/documents').catch(() => null),
      ]);
      setStats(statsRes || null);
      setLlmStatus(llmRes || null);
      if (docsRes?.documents) {
        setDocuments(docsRes.documents);
      }
    } catch (e) {
      console.error('Failed to load AI knowledge data:', e);
    } finally {
      setLoading(false);
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Handle Full Re-index
  const handleReindex = async () => {
    setReindexing(true);
    try {
      const res = await api.post('/ai/reindex');
      toast.success(res?.message || 'Đã đồng bộ và nạp lại toàn bộ tài liệu cho RAG!');
      await loadData();
    } catch {
      toast.error('Lỗi khi nạp lại tài liệu. Kiểm tra AI service!');
    } finally {
      setReindexing(false);
    }
  };

  // Open Edit Modal & Fetch Document Content
  const handleOpenEdit = async (filename) => {
    try {
      const res = await api.get(`/ai/documents/${encodeURIComponent(filename)}`);
      const doc = res?.document;
      if (doc) {
        setEditingDoc(doc);
        setEditTitle(doc.title || '');
        setEditContent(doc.content || '');
      }
    } catch {
      toast.error('Không thể mở tài liệu!');
    }
  };

  // Save Document Edit
  const handleSaveEdit = async () => {
    if (!editingDoc || !editContent.trim()) {
      toast.error('Nội dung không được để trống!');
      return;
    }
    setSavingEdit(true);
    try {
      const res = await api.put(`/ai/documents/${encodeURIComponent(editingDoc.filename)}`, {
        title: editTitle,
        content: editContent,
      });
      toast.success(res?.message || 'Đã cập nhật tài liệu và nạp lại cho RAG!');
      setEditingDoc(null);
      await loadData();
    } catch {
      toast.error('Lỗi khi lưu tài liệu!');
    } finally {
      setSavingEdit(false);
    }
  };

  // Create New Document
  const handleCreateDoc = async () => {
    if (!newFilename.trim() || !newContent.trim()) {
      toast.error('Vui lòng nhập tên file và nội dung!');
      return;
    }

    let finalName = newFilename.trim();
    if (!finalName.includes('.')) finalName += '.md';

    setCreatingDoc(true);
    try {
      const res = await api.post('/ai/documents', {
        filename: finalName,
        title: newTitle || finalName,
        content: newContent,
      });
      toast.success(res?.message || 'Đã tạo tài liệu và nạp vào RAG thành công!');
      setIsCreateOpen(false);
      setNewFilename('');
      setNewTitle('');
      setNewContent('');
      await loadData();
    } catch {
      toast.error('Lỗi khi tạo tài liệu!');
    } finally {
      setCreatingDoc(false);
    }
  };

  // Delete Document
  const handleDeleteDoc = async () => {
    if (!deletingFilename) return;
    setIsDeleting(true);
    try {
      const res = await api.delete(`/ai/documents/${encodeURIComponent(deletingFilename)}`);
      toast.success(res?.message || 'Đã xóa tài liệu khỏi RAG!');
      setDeletingFilename(null);
      await loadData();
    } catch {
      toast.error('Lỗi khi xóa tài liệu!');
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle File Upload (.pdf, .docx, .txt, .md) thông qua Backend proxy có xác thực Admin
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['.pdf', '.docx', '.txt', '.md', '.markdown'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowedTypes.includes(ext)) {
      toast.error('Chỉ hỗ trợ file PDF, DOCX, TXT, MD!');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('source', 'admin_upload');

    const toastId = toast.loading(`Đang tải lên và nạp '${file.name}' vào RAG...`);
    try {
      const resp = await api.post('/ai/knowledge/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      toast.success(resp?.message || 'Tải và nạp tài liệu thành công!', { id: toastId });
      setIsCreateOpen(false);
      await loadData();
    } catch {
      toast.error('Lỗi khi tải file. Vui lòng kiểm tra AI service!', { id: toastId });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Test Chat
  const handleTestChat = async () => {
    if (!testMsg.trim()) return;
    setTesting(true);
    setTestReply('');
    setTestSources([]);
    try {
      const resp = await api.post('/ai/chat', {
        message: testMsg,
        session_id: 'admin_test_session',
      });
      setTestReply(resp?.reply || 'Không có phản hồi');
      setTestSources(resp?.sources || []);
    } catch {
      setTestReply('Lỗi kết nối AI service. Đảm bảo service đang chạy trên port 8000!');
    } finally {
      setTesting(false);
    }
  };

  // Filter documents
  const filteredDocs = documents.filter((d) => {
    const q = searchQuery.toLowerCase();
    return d.filename.toLowerCase().includes(q) || (d.title && d.title.toLowerCase().includes(q));
  });

  const statsCards = [
    {
      label: 'Tổng Tài Liệu RAG',
      value: stats?.total_documents ?? '—',
      icon: <Database size={22} />,
      color: '#4f46e5',
      lightBg: '#eef2ff',
      detail: `${stats?.file_chunks_count || 0} chunks từ files + ${stats?.services_count || 0} DV`,
    },
    {
      label: 'File Tri Thức Đã Nạp',
      value: documents.length || stats?.document_files_count || '0',
      icon: <FileCode size={22} />,
      color: '#0891b2',
      lightBg: '#ecfeff',
      detail: 'Tự động học từ thư mục docs',
    },
    {
      label: 'Dữ liệu MySQL',
      value: (stats?.services_count || 0) + (stats?.parts_count || 0) + (stats?.faqs_count || 0) || '—',
      icon: <RefreshCw size={22} />,
      color: '#059669',
      lightBg: '#ecfdf5',
      detail: `${stats?.services_count || 0} DV • ${stats?.parts_count || 0} Phụ tùng • ${stats?.faqs_count || 0} FAQ`,
    },
    {
      label: 'Trạng thái AI Service',
      value: stats?.initialized ? 'RAG Sẵn Sàng' : 'Đang khởi động',
      icon: <Activity size={22} />,
      color: stats?.initialized ? '#059669' : '#d97706',
      lightBg: stats?.initialized ? '#ecfdf5' : '#fffbeb',
      isText: true,
      detail: llmStatus?.available ? `LLM: ${llmStatus?.model}` : 'Smart Database Fallback',
    },
  ];

  const getExtensionBadge = (ext) => {
    switch (ext) {
      case '.md':
      case '.markdown':
        return { bg: '#eef2ff', color: '#4f46e5', border: '#c7d2fe', label: 'MARKDOWN' };
      case '.pdf':
        return { bg: '#fff1f2', color: '#e11d48', border: '#fecdd3', label: 'PDF' };
      case '.docx':
        return { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0', label: 'DOCX' };
      case '.txt':
      default:
        return { bg: '#fffbeb', color: '#d97706', border: '#fde68a', label: 'TEXT' };
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* ─── Top Header Card ─── */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
            <Brain size={26} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Quản Lý Tài Liệu RAG & Tri Thức AI
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Hệ thống tự nạp tài liệu cho AI học • Quản lý, chỉnh sửa, thêm mới file tài liệu tức thì
            </p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleReindex}
            disabled={reindexing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-all disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw size={15} className={reindexing ? "animate-spin text-blue-600" : "text-slate-500"} />
            <span>{reindexing ? 'Đang nạp lại RAG...' : 'Đồng bộ & Học lại ngay'}</span>
          </button>

          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/25 transition-all cursor-pointer"
          >
            <Plus size={16} />
            <span>Thêm tài liệu mới</span>
          </button>
        </div>
      </div>

      {/* ─── 4 Stats Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((card, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex items-center gap-4 transition-all hover:shadow-sm"
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: card.lightBg,
                color: card.color,
                borderColor: `${card.color}25`,
              }}
            >
              {card.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-slate-500 truncate">{card.label}</div>
              <div
                className={`font-bold text-slate-900 mt-0.5 tracking-tight ${card.isText ? 'text-base' : 'text-2xl'}`}
                style={{ color: card.color }}
              >
                {loading ? <Loader2 size={18} className="animate-spin text-slate-400" /> : card.value}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 truncate font-medium">
                {card.detail}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Navigation Tabs ─── */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1 overflow-x-auto">
        {[
          { id: 'files', label: `Tài Liệu Đã Nạp (${documents.length})`, icon: <FileText size={16} /> },
          { id: 'db', label: 'Dữ Liệu MySQL Hệ Thống', icon: <Database size={16} /> },
          { id: 'chat', label: 'Thử Nghiệm Chat AI (Test RAG)', icon: <Bot size={16} /> },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/20'
                  : 'bg-white hover:bg-slate-100/80 text-slate-600 border border-slate-200/80'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ─── TAB 1: Quản lý File Tài Liệu RAG ─── */}
      {activeTab === 'files' && (
        <div className="space-y-4">
          {/* Filter & Upload Toolbar */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-[260px] relative">
              <Search size={16} className="text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Tìm kiếm tài liệu theo tên file hoặc tiêu đề..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">
                Hiển thị <strong className="text-slate-800 font-semibold">{filteredDocs.length}</strong> / {documents.length} tài liệu
              </span>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <Upload size={14} className="text-slate-500" />
                <span>Tải file (.pdf, .docx, .txt, .md)</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.md,.markdown"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Document Table */}
          <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
            {loadingDocs ? (
              <div className="py-16 text-center text-slate-500">
                <Loader2 size={24} className="animate-spin mx-auto mb-2 text-blue-600" />
                <div className="text-xs font-medium">Đang tải danh sách tài liệu...</div>
              </div>
            ) : filteredDocs.length === 0 ? (
              <div className="py-16 text-center text-slate-500">
                <FolderOpen size={44} className="mx-auto mb-3 text-slate-300" />
                <div className="text-sm font-semibold text-slate-700">Chưa tìm thấy tài liệu phù hợp</div>
                <div className="text-xs text-slate-400 mt-1">
                  Hãy bấm "Thêm tài liệu mới" hoặc "Tải file lên" để nạp tài liệu cho AI học nhé!
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                      <th className="py-3.5 px-5">TÀI LIỆU & TIÊU ĐỀ</th>
                      <th className="py-3.5 px-3.5 w-28">ĐỊNH DẠNG</th>
                      <th className="py-3.5 px-3.5 w-32">RAG CHUNKS</th>
                      <th className="py-3.5 px-3.5 w-28">DUNG LƯỢNG</th>
                      <th className="py-3.5 px-3.5 w-40">CẬP NHẬT</th>
                      <th className="py-3.5 px-5 w-36 text-right">THAO TÁC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredDocs.map((doc) => {
                      const badge = getExtensionBadge(doc.extension);
                      return (
                        <tr
                          key={doc.filename}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-start gap-3">
                              <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border"
                                style={{
                                  backgroundColor: badge.bg,
                                  color: badge.color,
                                  borderColor: badge.border,
                                }}
                              >
                                <FileText size={16} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 text-xs">
                                  {doc.title}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                                  {doc.filename}
                                </div>
                                {doc.excerpt && (
                                  <div className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                    {doc.excerpt}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3.5 whitespace-nowrap">
                            <span
                              className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold border"
                              style={{
                                backgroundColor: badge.bg,
                                color: badge.color,
                                borderColor: badge.border,
                              }}
                            >
                              {badge.label}
                            </span>
                          </td>

                          <td className="py-3.5 px-3.5 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                              <Zap size={11} />
                              {doc.chunks_count} chunks
                            </span>
                          </td>

                          <td className="py-3.5 px-3.5 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                            {doc.size_formatted}
                          </td>

                          <td className="py-3.5 px-3.5 text-slate-500 text-[11px] whitespace-nowrap">
                            {doc.updated_at}
                          </td>

                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => handleOpenEdit(doc.filename)}
                                title="Xem & Chỉnh sửa nội dung tài liệu"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <Edit3 size={13} />
                                <span>Sửa</span>
                              </button>

                              <button
                                onClick={() => setDeletingFilename(doc.filename)}
                                title="Xóa tài liệu khỏi RAG"
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 transition-colors cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── TAB 2: MySQL Database System Sync ─── */}
      {activeTab === 'db' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* MySQL Sources */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Database size={17} className="text-emerald-600" />
              Dữ liệu tự động đồng bộ từ MySQL Database
            </h3>
            <p className="text-xs text-slate-500 mb-5 leading-relaxed">
              RAG Engine tự động truy vấn trực tiếp các bảng MySQL của hệ thống backend. Khi admin sửa dịch vụ, bảng giá hoặc phụ tùng trong menu quản trị, bấm đồng bộ để RAG cập nhật kiến thức mới ngay.
            </p>

            <div className="space-y-3 mb-6">
              {[
                { label: 'Bảng Dịch vụ sửa chữa (services)', count: `${stats?.services_count || 0} dịch vụ`, desc: 'Bảng giá, thời gian làm, mô tả kỹ thuật' },
                { label: 'Bảng Linh kiện kho (spare_parts)', count: `${stats?.parts_count || 0} phụ tùng`, desc: 'Tồn kho, giá bán, thời gian bảo hành' },
                { label: 'Bảng Hỏi đáp FAQ (chatbot_knowledge_base)', count: `${stats?.faqs_count || 0} câu hỏi`, desc: 'Các câu hỏi thường gặp đã được duyệt' },
                { label: 'Bảng Cài đặt hệ thống (system_settings)', count: 'Hotline, Địa chỉ, Giờ mở cửa', desc: 'Thông tin liên hệ các chi nhánh' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-xs text-slate-800">{item.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-semibold shrink-0">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={handleReindex}
              disabled={reindexing}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm shadow-emerald-600/25 transition-all disabled:opacity-60 cursor-pointer"
            >
              {reindexing ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
              <span>{reindexing ? 'Đang đồng bộ...' : 'Tải lại toàn bộ dữ liệu MySQL vào RAG'}</span>
            </button>
          </div>

          {/* Architecture Info */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Cpu size={17} className="text-indigo-600" />
              Kiến trúc Tri thức Đa tầng (Hybrid RAG)
            </h3>
            <p className="text-xs text-slate-500 mb-5 leading-relaxed">
              Sự kết hợp hoàn hảo giữa tệp tài liệu nội bộ, cơ sở dữ liệu thời gian thực và trí nhớ hội thoại.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
                <strong className="text-indigo-900 font-bold block mb-1">
                  1. Tầng File Tài Liệu (Knowledge Docs):
                </strong>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  Tự động đọc các file Markdown, PDF, Word trong thư mục <code>ai/data/knowledge_docs/</code>. Admin có thể thêm, sửa, xóa trực tiếp ngay trên giao diện này.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <strong className="text-emerald-900 font-bold block mb-1">
                  2. Tầng Database MySQL Trực Tiếp:
                </strong>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  Tự động truy xuất giá cả, danh mục, phụ tùng và FAQ mới nhất từ cơ sở dữ liệu MySQL giúp AI báo giá chính xác 100% thời gian thực.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100">
                <strong className="text-amber-900 font-bold block mb-1">
                  3. Bộ Phân Loại Ý Định & Phản Hồi Thông Minh:
                </strong>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  Tự nhiên, mềm mại, thấu hiểu cảm xúc khách hàng. Khéo léo từ chối các câu hỏi lạc đề và xử lý khẩn cấp (máy vào nước, chập nguồn).
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 3: Test AI Chat (Test RAG) ─── */}
      {activeTab === 'chat' && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs max-w-4xl space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Bot size={18} className="text-indigo-600" />
              Thử nghiệm Chat Trực Tiếp Với RAG AI
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Nhập câu hỏi bất kỳ để kiểm tra xem RAG có tìm đúng tài liệu bạn vừa thêm hoặc chỉnh sửa không.
            </p>
          </div>

          <div>
            <textarea
              placeholder="VD: Trả góp qua những ngân hàng nào? Hoặc: Ở cửa hàng có wifi và nước uống miễn phí không?..."
              value={testMsg}
              onChange={(e) => setTestMsg(e.target.value)}
              rows={3}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl p-3.5 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all resize-y"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleTestChat}
              disabled={testing || !testMsg.trim()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/25 transition-all disabled:opacity-60 cursor-pointer"
            >
              {testing ? <Loader2 size={15} className="animate-spin" /> : <Zap size={15} />}
              <span>{testing ? 'AI đang suy nghĩ...' : 'Gửi thử nghiệm'}</span>
            </button>

            {/* Quick Test Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                'Trả góp qua ngân hàng nào',
                'Có nước uống và wifi không',
                'Chính sách bảo hành màn hình',
                'Thời tiết hôm nay thế nào',
              ].map((sample) => (
                <button
                  key={sample}
                  onClick={() => setTestMsg(sample)}
                  className="bg-slate-100 hover:bg-slate-200/80 text-slate-600 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
                >
                  "{sample}"
                </button>
              ))}
            </div>
          </div>

          {testReply && (
            <div className="bg-gradient-to-br from-blue-50/60 to-indigo-50/40 border border-blue-200/80 rounded-2xl p-5 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Bot size={13} />
                  CÂU TRẢ LỜI CỦA TRỢ LÝ LINH:
                </span>
                {testSources.length > 0 && (
                  <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1.5">
                    <CheckCircle size={12} />
                    Nguồn: {testSources.map((s) => s.source || s.type).join(', ')}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                {testReply}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── MODAL 1: SỬA TÀI LIỆU (EDIT MODAL) ─── */}
      {editingDoc && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center">
                  <Edit3 size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Chỉnh Sửa File Tài Liệu RAG</h3>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    {editingDoc.filename} ({editingDoc.size_formatted})
                  </div>
                </div>
              </div>
              <button
                onClick={() => setEditingDoc(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tiêu đề tài liệu:
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl px-3.5 py-2 text-xs text-slate-800 outline-none transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Nội dung tài liệu (Markdown / Text):
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {editContent.length} ký tự • {editContent.split(/\s+/).filter(Boolean).length} từ
                  </span>
                </div>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={14}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl p-3.5 text-xs text-slate-800 font-mono leading-relaxed outline-none transition-all resize-y"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/80 flex items-center justify-end gap-3">
              <button
                onClick={() => setEditingDoc(null)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={savingEdit}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/25 transition-all disabled:opacity-60 cursor-pointer"
              >
                {savingEdit ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                <span>{savingEdit ? 'Đang lưu & nạp RAG...' : 'Lưu & Cho RAG Học Lại'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: TẠO TÀI LIỆU MỚI (CREATE MODAL) ─── */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
                  <Plus size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Thêm Tài Liệu Vào RAG</h3>
                  <div className="text-[11px] text-slate-400">Tạo văn bản trực tiếp hoặc tải file từ máy tính</div>
                </div>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Type Switcher */}
            <div className="flex border-b border-slate-200 bg-slate-50">
              <button
                onClick={() => setCreateType('text')}
                className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  createType === 'text'
                    ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText size={15} />
                <span>Tạo văn bản trực tiếp</span>
              </button>
              <button
                onClick={() => setCreateType('upload')}
                className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  createType === 'upload'
                    ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Upload size={15} />
                <span>Tải lên file (PDF, DOCX, TXT, MD)</span>
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {createType === 'text' ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Tên file (VD: <code className="text-blue-600">chinh_sach_vip.md</code>):
                      </label>
                      <input
                        type="text"
                        placeholder="vd: chinh_sach_thu_cu_doi_moi.md"
                        value={newFilename}
                        onChange={(e) => setNewFilename(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl px-3.5 py-2 text-xs text-slate-800 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Tiêu đề hiển thị:
                      </label>
                      <input
                        type="text"
                        placeholder="vd: Chính Sách Thu Cũ Đổi Mới Lên Đời"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl px-3.5 py-2 text-xs text-slate-800 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Nội dung tài liệu:
                    </label>
                    <textarea
                      placeholder={'# Tiêu Đề Tài Liệu\n\n## 1. Nội dung mục 1...\n- Chi tiết chính sách hoặc bảng giá...\n\n## 2. Nội dung mục 2...'}
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      rows={10}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl p-3.5 text-xs text-slate-800 font-mono leading-relaxed outline-none transition-all resize-y"
                    />
                  </div>
                </>
              ) : (
                <div className="py-6 text-center">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-blue-200 hover:border-blue-400 bg-blue-50/30 hover:bg-blue-50/60 rounded-2xl p-10 cursor-pointer transition-all flex flex-col items-center gap-3"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                      <Upload size={28} />
                    </div>
                    <div className="text-sm font-bold text-slate-800 mt-1">
                      Click để chọn file hoặc kéo thả file vào đây
                    </div>
                    <div className="text-xs text-slate-400">
                      Hỗ trợ: PDF (.pdf), Word (.docx), Markdown (.md), Text (.txt) — Tối đa 20MB
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {createType === 'text' && (
              <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/80 flex items-center justify-end gap-3">
                <button
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  onClick={handleCreateDoc}
                  disabled={creatingDoc}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/25 transition-all disabled:opacity-60 cursor-pointer"
                >
                  {creatingDoc ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                  <span>{creatingDoc ? 'Đang tạo & nạp...' : 'Tạo & Nạp Vào RAG'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── MODAL 3: XÁC NHẬN XÓA (DELETE CONFIRMATION) ─── */}
      {deletingFilename && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center shrink-0">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Xóa file tài liệu khỏi RAG?</h3>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  {deletingFilename}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              Hành động này sẽ xóa vĩnh viễn file tài liệu này khỏi hệ thống lưu trữ và loại bỏ toàn bộ kiến thức liên quan khỏi RAG Engine.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingFilename(null)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleDeleteDoc}
                disabled={isDeleting}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm shadow-rose-600/25 transition-all disabled:opacity-60 cursor-pointer"
              >
                {isDeleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                <span>{isDeleting ? 'Đang xóa...' : 'Xóa vĩnh viễn'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
