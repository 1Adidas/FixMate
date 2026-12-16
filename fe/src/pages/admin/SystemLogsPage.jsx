import React, { useEffect, useState, useCallback } from 'react';
import {
  ScrollText,
  RefreshCw,
  Search,
  ClipboardList,
  BotMessageSquare,
  Bell,
  Clock,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { reportsApi } from '../../api/reports.api';
import { formatDateTime } from '../../utils/formatters';

const CATEGORY_TABS = [
  { id: 'all', label: 'Tất cả hoạt động' },
  { id: 'order', label: 'Biến động đơn hàng' },
  { id: 'chat', label: 'Nhật ký AI Chatbot' },
  { id: 'system', label: 'Thông báo & Hỗ trợ' },
];

const CATEGORY_BADGE = {
  order: { label: 'Đơn hàng', cls: 'bg-blue-50 text-blue-700 border-blue-200', icon: ClipboardList },
  chat: { label: 'AI Chat', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: BotMessageSquare },
  system: { label: 'Hệ thống', cls: 'bg-amber-50 text-amber-700 border-amber-200', icon: Bell },
};

export const SystemLogsPage = () => {
  const [type, setType] = useState('all');
  const [search, setSearch] = useState('');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async (selectedType = type) => {
    setLoading(true);
    try {
      const res = await reportsApi.getSystemLogs({ type: selectedType, limit: 120 });
      const items = res?.data?.items || [];
      setLogs(items);
    } catch (err) {
      toast.error(err.message || 'Không thể tải nhật ký hệ thống');
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    loadLogs(type);
  }, [type, loadLogs]);

  const filteredLogs = logs.filter((item) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(item.action || '').toLowerCase().includes(q) ||
      String(item.target || '').toLowerCase().includes(q) ||
      String(item.actor || '').toLowerCase().includes(q) ||
      String(item.detail || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <ScrollText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Nhật ký hoạt động hệ thống</h1>
            <p className="text-xs text-slate-500">
              Truy vết lịch sử xử lý đơn hàng, hội thoại AI Chatbot và yêu cầu hỗ trợ / thông báo
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadLogs(type)}
          disabled={loading}
          className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setType(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                type === tab.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã đơn, người thực hiện, nội dung..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            Hiển thị <strong className="text-slate-900">{filteredLogs.length}</strong> bản ghi nhật ký mới nhất
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs text-slate-400">Đang tải nhật ký hệ thống...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">Không có bản ghi nhật ký nào phù hợp.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-bold">Thời gian</th>
                  <th className="py-3 px-4 font-bold">Phân loại</th>
                  <th className="py-3 px-4 font-bold">Hành động / Đối tượng</th>
                  <th className="py-3 px-4 font-bold">Người thực hiện</th>
                  <th className="py-3 px-4 font-bold">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredLogs.map((log) => {
                  const meta = CATEGORY_BADGE[log.category] || CATEGORY_BADGE.system;
                  const Icon = meta.icon;
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {formatDateTime(log.created_at)}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold ${meta.cls}`}>
                          <Icon className="w-3 h-3" />
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{log.action}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{log.target}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          {log.actor}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-md">
                        <p className="line-clamp-2 leading-relaxed">{log.detail}</p>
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
  );
};

export default SystemLogsPage;
