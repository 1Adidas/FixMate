import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Smartphone,
  User,
  Phone,
  Wrench,
  Calendar,
  AlertCircle,
  FileText,
  ChevronRight,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
  Cpu,
  Printer,
  Sparkles,
  Filter
} from 'lucide-react';
import { ordersApi } from '../../api/orders.api';
import toast from 'react-hot-toast';

export const DeviceWarrantyLookupPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialKeyword = searchParams.get('keyword') || '';

  const [keyword, setKeyword] = useState(initialKeyword);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [warrantyFilter, setWarrantyFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'EXPIRED' | 'APPLE' | 'SAMSUNG' | 'LAPTOP'

  useEffect(() => {
    // Auto load records on initial mount or when URL search param changes
    handleSearch(null, initialKeyword);
  }, [initialKeyword]);

  const handleSearch = async (e, customKeyword = keyword) => {
    if (e) e.preventDefault();

    setLoading(true);
    try {
      const q = customKeyword !== undefined ? customKeyword.trim() : keyword.trim();
      const res = await ordersApi.getDeviceWarrantyHistory({
        keyword: q || undefined,
      });
      const data = res?.data?.data || res?.data || [];
      setResults(data);
      if (data.length > 0) {
        setSelectedOrder(data[0]);
      } else {
        setSelectedOrder(null);
      }
    } catch (err) {
      console.error(err);
      toast.error('Không thể tra cứu lịch sử bảo hành');
      setResults([]);
      setSelectedOrder(null);
    } finally {
      setLoading(false);
    }
  };

  // Tính số ngày bảo hành còn lại dựa trên ngày hoàn thành / bàn giao
  const calculateWarrantyStatus = (order) => {
    if (!order) return { isUnderWarranty: false, daysLeft: 0, text: 'Hết hạn bảo hành', expiresDate: 'N/A' };
    
    let expiresAt;
    if (order.warranty_expiry_date) {
      expiresAt = new Date(order.warranty_expiry_date);
    } else {
      const baseDate = new Date(order.updated_at || order.created_at || Date.now());
      const months = Number(order.warranty_period_months) || 6;
      expiresAt = new Date(baseDate.getTime());
      expiresAt.setMonth(expiresAt.getMonth() + months);
    }

    const now = new Date();
    const diffTime = expiresAt.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      return {
        isUnderWarranty: true,
        daysLeft: diffDays,
        expiresDate: expiresAt.toLocaleDateString('vi-VN'),
        text: `Còn bảo hành (${diffDays} ngày)`,
      };
    }
    return {
      isUnderWarranty: false,
      daysLeft: 0,
      expiresDate: expiresAt.toLocaleDateString('vi-VN'),
      text: 'Hết hạn bảo hành',
    };
  };

  // Filtered results by Quick Filter Chips
  const filteredResults = useMemo(() => {
    return results.filter((ord) => {
      const w = calculateWarrantyStatus(ord);
      if (warrantyFilter === 'ACTIVE') return w.isUnderWarranty;
      if (warrantyFilter === 'EXPIRED') return !w.isUnderWarranty;
      if (warrantyFilter === 'APPLE') {
        const brand = (ord.device?.brand?.brand_name || '').toLowerCase();
        const model = (ord.device?.model_name || '').toLowerCase();
        return brand.includes('apple') || model.includes('iphone') || model.includes('ipad') || model.includes('mac');
      }
      if (warrantyFilter === 'SAMSUNG') {
        const brand = (ord.device?.brand?.brand_name || '').toLowerCase();
        const model = (ord.device?.model_name || '').toLowerCase();
        return brand.includes('samsung') || model.includes('galaxy');
      }
      if (warrantyFilter === 'LAPTOP') {
        const cat = (ord.device?.category?.category_name || '').toLowerCase();
        const model = (ord.device?.model_name || '').toLowerCase();
        return cat.includes('laptop') || model.includes('dell') || model.includes('thinkpad') || model.includes('asus');
      }
      return true;
    });
  }, [results, warrantyFilter]);

  const handleSelectQuickPreset = (preset) => {
    setWarrantyFilter(preset);
    if (filteredResults.length > 0 && !filteredResults.some(r => r.id === selectedOrder?.id)) {
      setSelectedOrder(filteredResults[0]);
    }
  };

  const handlePrintWarranty = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* POS Top Header */}
      <div className="pos-header flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Tra cứu bảo hành & Hồ sơ thiết bị</h1>
            <p className="text-[11px] text-slate-500">Tra cứu nhanh theo SĐT, IMEI, Số Serial, Tên khách hoặc Mã phiếu sửa chữa</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedOrder && (
            <button
              type="button"
              onClick={handlePrintWarranty}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" />
              <span>In phiếu bảo hành</span>
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Sparkles className="h-3.5 w-3.5" /> Dữ liệu tức thì
          </span>
        </div>
      </div>

      {/* Search Input Box & Quick Filter Pills */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
        <form onSubmit={(e) => handleSearch(e)} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Nhập Số điện thoại, Số Serial, IMEI, Tên khách hoặc Mã đơn (Ví dụ: 0901234567, iPhone 14, RP-2026...)"
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium"
            />
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Search className="h-3.5 w-3.5" />
              <span>{loading ? 'Đang tra...' : 'Tra cứu ngay'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setKeyword('');
                setWarrantyFilter('ALL');
                handleSearch(null, '');
              }}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors flex items-center gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Tất cả</span>
            </button>
          </div>
        </form>

        {/* Quick Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 mr-1 flex items-center gap-1 shrink-0">
            <Filter className="h-3 w-3 text-blue-600" /> Lọc nhanh:
          </span>
          {[
            { id: 'ALL', label: `Tất cả hồ sơ (${results.length})` },
            { id: 'ACTIVE', label: 'Còn bảo hành' },
            { id: 'EXPIRED', label: 'Hết hạn bảo hành' },
            { id: 'APPLE', label: 'Apple / iPhone' },
            { id: 'SAMSUNG', label: 'Samsung' },
            { id: 'LAPTOP', label: 'Laptop' },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => handleSelectQuickPreset(chip.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition-colors ${
                warrantyFilter === chip.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Content Area */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-2xs">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent mb-3" />
          <p className="text-xs text-slate-500 font-medium">Đang truy vấn lịch sử bảo hành và sửa chữa thiết bị...</p>
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center shadow-2xs">
          <AlertCircle className="h-10 w-10 text-amber-500 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">Không tìm thấy hồ sơ bảo hành phù hợp</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {keyword
              ? `Không có thiết bị hoặc phiếu sửa chữa nào khớp với từ khóa "${keyword}".`
              : 'Chưa có hồ sơ nào trong danh mục bộ lọc hiện tại.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setKeyword('');
              setWarrantyFilter('ALL');
              handleSearch(null, '');
            }}
            className="mt-3 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-lg text-xs"
          >
            Xem toàn bộ lịch sử máy
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Cột danh sách kết quả (Left - 5 cols) */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>Tìm thấy <strong>{filteredResults.length}</strong> thiết bị liên quan</span>
              <span>Bấm để xem chi tiết</span>
            </div>

            <div className="space-y-2 max-h-[680px] overflow-y-auto pr-1">
              {filteredResults.map((ord) => {
                const isSelected = selectedOrder?.id === ord.id;
                const warranty = calculateWarrantyStatus(ord);

                return (
                  <div
                    key={ord.id}
                    onClick={() => setSelectedOrder(ord)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-500 shadow-xs ring-1 ring-blue-400/30'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-slate-900">
                          #{ord.order_code || ord.id}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-medium">
                          {ord.status?.status_name || 'Đã sửa'}
                        </span>
                      </div>
                      {warranty.isUnderWarranty ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ShieldCheck className="h-3 w-3 text-emerald-600" />
                          Còn BH ({warranty.daysLeft}d)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          Hết BH
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Smartphone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {ord.device?.brand?.brand_name} {ord.device?.model_name || 'Thiết bị'}
                      </span>
                    </div>

                    <div className="mt-1 text-[11px] text-slate-500 font-mono">
                      IMEI: {ord.imei || ord.device?.imei || ord.device?.serial_number || 'Chưa lưu IMEI'}
                    </div>

                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-1.5">
                      <span className="flex items-center gap-1 truncate max-w-[170px]">
                        <User className="h-3 w-3 text-slate-400 shrink-0" />
                        <strong className="text-slate-700">{ord.customer?.full_name || 'Khách vãng lai'}</strong>
                      </span>
                      <span className="font-mono text-slate-500">
                        {new Date(ord.created_at).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cột chi tiết bảo hành và lịch sử (Right - 7 cols) */}
          <div className="lg:col-span-7">
            {selectedOrder ? (
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-4">
                {/* Header chi tiết */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900 font-mono">
                        #{selectedOrder.order_code || selectedOrder.id}
                      </h2>
                      <span className="text-xs px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold border border-blue-100">
                        {selectedOrder.status?.status_name || 'Tiếp nhận'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Ngày tiếp nhận: {new Date(selectedOrder.created_at).toLocaleString('vi-VN')}
                    </p>
                  </div>

                  {/* Warranty Status Card */}
                  {(() => {
                    const w = calculateWarrantyStatus(selectedOrder);
                    return (
                      <div className={`px-3 py-2 rounded-lg border text-right ${
                        w.isUnderWarranty ? 'bg-emerald-50/80 border-emerald-200' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <div className="flex items-center justify-end gap-1.5 text-xs font-bold">
                          {w.isUnderWarranty ? (
                            <>
                              <ShieldCheck className="h-4 w-4 text-emerald-600" />
                              <span className="text-emerald-800">CÒN THỜI HẠN BẢO HÀNH</span>
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="h-4 w-4 text-slate-500" />
                              <span className="text-slate-700">HẾT HẠN BẢO HÀNH</span>
                            </>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {w.isUnderWarranty
                            ? `Còn lại ${w.daysLeft} ngày (Đến ngày: ${w.expiresDate})`
                            : `Đã hết hạn ngày: ${w.expiresDate}`}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Thông tin thiết bị & Khách hàng */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Khách hàng */}
                  <div className="p-3 bg-slate-50/80 rounded-lg border border-slate-100 space-y-1.5">
                    <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-blue-600" />
                      Thông tin khách hàng
                    </div>
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Họ và tên:</span>
                        <span className="font-semibold text-slate-900">{selectedOrder.customer?.full_name || 'Khách vãng lai'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Điện thoại:</span>
                        <span className="font-mono font-medium text-slate-900">{selectedOrder.customer?.phone || 'Chưa có'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Email:</span>
                        <span className="text-slate-700 truncate max-w-[180px]">{selectedOrder.customer?.email || '—'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Thiết bị */}
                  <div className="p-3 bg-slate-50/80 rounded-lg border border-slate-100 space-y-1.5">
                    <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Smartphone className="h-3.5 w-3.5 text-blue-600" />
                      Chi tiết thiết bị & Phần cứng
                    </div>
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Hãng / Model:</span>
                        <span className="font-semibold text-slate-900">
                          {selectedOrder.device?.brand?.brand_name} {selectedOrder.device?.model_name || 'Thiết bị'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Số Serial / IMEI:</span>
                        <span className="font-mono font-bold text-blue-700">
                          {selectedOrder.imei || selectedOrder.device?.imei || selectedOrder.device?.serial_number || 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-slate-200">
                        <span className="text-slate-500">Mã tem niêm phong:</span>
                        <span className="font-mono font-bold text-emerald-700">
                          {selectedOrder.warranty_seal_code || 'TEM-RF-2026'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mô tả pan bệnh & Lỗi ban đầu */}
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                    Hiện tượng lỗi ban đầu khách khai báo
                  </div>
                  <div className="p-2.5 bg-amber-50/60 border border-amber-200/60 rounded-lg text-xs text-amber-900 leading-relaxed font-medium">
                    {selectedOrder.issue_description || 'Không có ghi chú mô tả lỗi.'}
                  </div>
                </div>

                {/* Kỹ thuật viên phụ trách & Chi phí */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-slate-500" />
                    <span className="text-slate-500">KTV phụ trách lần sửa này:</span>
                    <span className="font-bold text-slate-900">
                      {selectedOrder.technician?.full_name || 'Chưa gán'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Tổng chi phí sửa:</span>
                    <span className="font-mono font-bold text-sm text-blue-600">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedOrder.total_cost || 0)}
                    </span>
                  </div>
                </div>

                {/* Linh kiện đã thay thế trong đơn này */}
                {selectedOrder.orderSpareParts && selectedOrder.orderSpareParts.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Cpu className="h-3.5 w-3.5 text-indigo-600" />
                      Linh kiện đã thay thế (Có dán tem bảo hành)
                    </div>
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                          <tr>
                            <th className="py-2 px-3">Tên linh kiện</th>
                            <th className="py-2 px-3 text-center">Số lượng</th>
                            <th className="py-2 px-3 text-right">Đơn giá</th>
                            <th className="py-2 px-3 text-center">Bảo hành linh kiện</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedOrder.orderSpareParts.map((item, i) => (
                            <tr key={i} className="hover:bg-slate-50/60">
                              <td className="py-2 px-3 font-medium text-slate-800">
                                {item.sparePart?.part_name || 'Linh kiện'}
                              </td>
                              <td className="py-2 px-3 text-center text-slate-600">{item.quantity || 1}</td>
                              <td className="py-2 px-3 text-right font-mono text-slate-700">
                                {new Intl.NumberFormat('vi-VN').format(item.price_at_time || item.sparePart?.unit_price || 0)} đ
                              </td>
                              <td className="py-2 px-3 text-center">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-100">
                                  <CheckCircle2 className="h-2.5 w-2.5" /> 6 Tháng
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default DeviceWarrantyLookupPage;
