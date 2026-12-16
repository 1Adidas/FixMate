import React, { useState, useEffect, useMemo } from 'react';
import {
  Package,
  Search,
  RefreshCw,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { inventoryApi } from '../../api/inventory.api';
import { API_ORIGIN } from '../../api/client';
import { formatCurrency, getApiErrorMessage } from '../../utils/formatters';
import {
  DEVICE_FILTER_OPTIONS,
  DEVICE_TYPE_LABELS,
  classifyCatalogItem,
  classifyPartCategory,
  getPartCategoryOptionsForDevice,
  normalizeCatalogText,
} from '../../utils/deviceCatalogFilter';
import toast from 'react-hot-toast';

export const StockLookupPage = () => {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [deviceFilter, setDeviceFilter] = useState('all');

  useEffect(() => {
    loadParts();
  }, []);

  const loadParts = async () => {
    setLoading(true);
    try {
      const res = await inventoryApi.getAll({ limit: 100 });
      setParts(res?.data?.rows || res?.data?.spareParts || res?.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể tra cứu linh kiện'));
    } finally {
      setLoading(false);
    }
  };

  const deviceScopedParts = useMemo(() => {
    if (deviceFilter === 'all') return parts;
    return parts.filter((p) => {
      const cls = classifyCatalogItem(p);
      return cls.isUniversal || cls.targetTypes.includes(deviceFilter);
    });
  }, [parts, deviceFilter]);

  const categoryTabs = useMemo(() => {
    const raw = getPartCategoryOptionsForDevice(
      deviceFilter === 'all' ? null : deviceFilter,
      deviceScopedParts
    );
    return raw.filter((opt) => opt.id === 'all' || opt.count > 0);
  }, [deviceFilter, deviceScopedParts]);

  useEffect(() => {
    if (
      activeTab !== 'all' &&
      activeTab !== 'LOW_STOCK' &&
      !categoryTabs.some((t) => t.id === activeTab)
    ) {
      setActiveTab('all');
    }
  }, [activeTab, categoryTabs]);

  const filteredParts = useMemo(() => {
    const q = normalizeCatalogText(search);
    return deviceScopedParts.filter((p) => {
      if (q) {
        const matchName = normalizeCatalogText(p.part_name || '').includes(q);
        const matchCode = normalizeCatalogText(p.part_code || `P-${p.id}`).includes(q);
        if (!matchName && !matchCode) return false;
      }

      if (activeTab === 'LOW_STOCK') {
        if (p.stock_quantity > 5) return false;
      } else if (activeTab !== 'all') {
        if (classifyPartCategory(p) !== activeTab) return false;
      }

      return true;
    });
  }, [deviceScopedParts, search, activeTab]);

  const countTotal = parts.length;
  const countLowStock = deviceScopedParts.filter((p) => p.stock_quantity <= 5).length;

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Tra cứu kho linh kiện</h1>
              <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                {countTotal} linh kiện
              </span>
            </div>
            <p className="text-xs text-slate-500">Kiểm tra tồn kho thực tế và đơn giá niêm yết</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadParts}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Tabs Phân Loại Nhóm Linh Kiện Theo Thiết Bị */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-100">
        {categoryTabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setActiveTab('LOW_STOCK')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'LOW_STOCK'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
          <span>Sắp hết (&le; 5)</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
            activeTab === 'LOW_STOCK' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-800'
          }`}>
            {countLowStock}
          </span>
        </button>
      </div>

      {/* Lọc nhanh theo loại thiết bị */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-semibold text-slate-500 mr-1">Thiết bị:</span>
        {DEVICE_FILTER_OPTIONS.map((dt) => {
          const count =
            dt.id === 'all'
              ? parts.length
              : parts.filter((p) => {
                  const cls = classifyCatalogItem(p);
                  return cls.isUniversal || cls.targetTypes.includes(dt.id);
                }).length;
          if (dt.id !== 'all' && count === 0) return null;
          return (
            <button
              key={dt.id}
              type="button"
              onClick={() => setDeviceFilter(dt.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                deviceFilter === dt.id
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {dt.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Hộp Tìm Kiếm */}
      <div className="bg-white border border-slate-200 rounded-lg p-2.5 shadow-xs flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm nhanh theo tên linh kiện hoặc mã (không cần dấu)..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>

        {(search || deviceFilter !== 'all' || activeTab !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setDeviceFilter('all');
              setActiveTab('all');
            }}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors flex items-center gap-1 shrink-0"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Xóa lọc</span>
          </button>
        )}
      </div>

      {/* Bảng Linh Kiện */}
      <div className="pos-card overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent mb-2" />
            <p>Đang kiểm tra kho vật tư...</p>
          </div>
        ) : filteredParts.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Không tìm thấy linh kiện nào phù hợp.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3 text-center w-14">Ảnh</th>
                  <th className="py-2.5 px-3">Tên linh kiện</th>
                  <th className="py-2.5 px-3 text-center">Tồn kho</th>
                  <th className="py-2.5 px-3 text-right">Giá niêm yết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredParts.map((part) => {
                  const isOutOfStock = part.stock_quantity <= 0;
                  const isLow = part.stock_quantity <= 5;

                  return (
                    <tr key={part.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2 px-3 text-center">
                        <div className="w-9 h-9 rounded bg-slate-100 border border-slate-200 overflow-hidden mx-auto flex items-center justify-center">
                          {part.image_url ? (
                            <img
                              src={part.image_url.startsWith('http') ? part.image_url : `${API_ORIGIN}${part.image_url.startsWith('/') ? '' : '/'}${part.image_url}`}
                              alt={part.part_name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://placehold.co/100x100?text=Part';
                              }}
                            />
                          ) : (
                            <Package className="h-4 w-4 text-slate-400" />
                          )}
                        </div>
                      </td>

                      <td className="py-2 px-3">
                        <div className="font-bold text-slate-900 text-xs">{part.part_name}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[11px] text-slate-400 font-mono">
                            {part.part_code || `P-${part.id}`}
                          </span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                            {(() => {
                              const cls = classifyCatalogItem(part);
                              if (cls.isUniversal || cls.targetTypes.length === 0) return 'Dùng chung';
                              return cls.targetTypes.map((t) => DEVICE_TYPE_LABELS[t] || t).join(' / ');
                            })()}
                          </span>
                        </div>
                      </td>

                      <td className="py-2 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold border font-mono ${
                            isOutOfStock
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : isLow
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {isOutOfStock ? (
                            'Hết (0)'
                          ) : isLow ? (
                            <>
                              <AlertTriangle className="h-3 w-3" /> {part.stock_quantity}
                            </>
                          ) : (
                            part.stock_quantity
                          )}
                        </span>
                      </td>

                      <td className="py-2 px-3 text-right font-mono font-bold text-blue-700 text-xs">
                        {formatCurrency(part.unit_price || 0)}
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

export default StockLookupPage;
