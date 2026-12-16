import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench, Search, RefreshCw, Clock, ShieldCheck, CheckCircle2, ArrowRight,
  Sparkles, DollarSign, Zap
} from 'lucide-react';
import { servicesApi } from '../../api/services.api';
import { brandsApi } from '../../api/brands.api';
import {
  DEVICE_TYPE_LABELS,
  classifyCatalogItem,
  normalizeCatalogText,
} from '../../utils/deviceCatalogFilter';

export const CustomerServicesPage = () => {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Load services and categories
  const fetchData = async () => {
    try {
      setLoading(true);
      const [srvRes, catRes] = await Promise.all([
        servicesApi.getAll({ limit: 100 }),
        brandsApi.getServiceCategories().catch(() => ({ data: [] })),
      ]);

      setServices(srvRes.data?.data || srvRes.data || []);
      setCategories(catRes.data?.data || catRes.data || []);
    } catch (err) {
      console.error('Lỗi khi tải bảng giá dịch vụ:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter services
  const filteredServices = useMemo(() => {
    const q = normalizeCatalogText(search);
    return services.filter((srv) => {
      if (/\btest\b/i.test(srv.service_name || '') && !q.includes('test')) {
        return false;
      }
      if (deviceFilter !== 'all') {
        const cls = classifyCatalogItem(srv);
        if (!cls.isUniversal && !cls.targetTypes.includes(deviceFilter)) return false;
      }
      // Category filter
      if (activeCategory !== 'all' && String(srv.category_id) !== String(activeCategory)) {
        return false;
      }
      // Search
      if (q) {
        const nameMatch = normalizeCatalogText(srv.service_name || '').includes(q);
        const descMatch = normalizeCatalogText(srv.description || '').includes(q);
        if (!nameMatch && !descMatch) return false;
      }
      return true;
    });
  }, [services, activeCategory, deviceFilter, search]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div
        style={{ background: 'linear-gradient(135deg, #4338ca 0%, #6d28d9 50%, #312e81 100%)' }}
        className="relative overflow-hidden rounded-3xl p-7 text-white shadow-xl"
      >
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold mb-3 border border-white/20">
            <Sparkles className="w-4 h-4 text-amber-300" />
            Minh Bạch 100% - Không Phát Sinh
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Bảng Giá Dịch Vụ Sửa Chữa Niêm Yết
          </h1>
          <p className="text-indigo-100 text-sm mt-2 leading-relaxed">
            Mọi chi phí đều được công khai trọn gói bao gồm linh kiện chính hãng, công lắp đặt và bảo hành chu đáo. Khách hàng luôn được báo giá trước khi làm.
          </p>
        </div>

        <div className="absolute -right-6 -bottom-8 opacity-15 pointer-events-none">
          <Wrench className="w-64 h-64 text-white" />
        </div>
      </div>

      {/* Category Tabs & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3.5">
        {/* Device Type Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap mr-1">Theo thiết bị:</span>
          {[
            { id: 'all', label: 'Tất cả thiết bị' },
            { id: 'phone', label: DEVICE_TYPE_LABELS.phone },
            { id: 'laptop', label: DEVICE_TYPE_LABELS.laptop },
            { id: 'pc', label: DEVICE_TYPE_LABELS.pc },
            { id: 'tablet', label: DEVICE_TYPE_LABELS.tablet },
          ].map((dt) => (
            <button
              key={dt.id}
              type="button"
              onClick={() => setDeviceFilter(dt.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                deviceFilter === dt.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {dt.label}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
              activeCategory === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            Tất cả dịch vụ ({services.length})
          </button>
          {categories.map((c) => {
            const count = services.filter((s) => String(s.category_id) === String(c.id)).length;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCategory(String(c.id))}
                className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                  activeCategory === String(c.id)
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {c.category_name} ({count})
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm dịch vụ (thay màn hình, ép kính, thay pin, sửa Face ID, vệ sinh laptop...)"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
          <p className="text-slate-600 font-medium">Đang tải biểu phí dịch vụ niêm yết...</p>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <Wrench className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">Không tìm thấy gói dịch vụ phù hợp</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Vui lòng thử tìm với từ khóa khác hoặc liên hệ trực tiếp với kỹ thuật viên để được tư vấn riêng.
          </p>
          <Link
            to="/customer/booking"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
          >
            Đặt lịch kiểm tra trực tiếp
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((srv) => {
            const price = Number(srv.base_price || 0);

            return (
              <div
                key={srv.id}
                className="bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-200 hover:shadow-md transition-all p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Category badge */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-100">
                      {srv.category?.category_name || 'Kỹ thuật chuyên sâu'}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      30 - 60 phút
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 leading-snug">
                    {srv.service_name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                    {srv.description || 'Dịch vụ xử lý kỹ thuật chuẩn hãng, kiểm tra và bàn giao tại chỗ bảo đảm an toàn dữ liệu.'}
                  </p>

                  {/* Key Highlights */}
                  <div className="mt-4 space-y-1.5 pt-3 border-t border-slate-100 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Bảo hành: <strong>3 - 6 tháng 1 đổi 1</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Miễn phí vệ sinh & sấy máy</span>
                    </div>
                  </div>
                </div>

                {/* Pricing & Booking Button */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Giá niêm yết</span>
                    <div className="text-lg font-black text-emerald-600">
                      {price > 0 ? `${price.toLocaleString('vi-VN')} đ` : 'Liên hệ báo giá'}
                    </div>
                  </div>

                  <Link
                    to={`/customer/booking?serviceId=${srv.id}&note=${encodeURIComponent(srv.service_name)}`}
                    className="flex items-center gap-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                  >
                    Đặt sửa ngay <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4 Guarantees Banner */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-white/5 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-indigo-400">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <span>Lấy Liền Tại Chỗ</span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">Quy trình sửa chữa công khai, khách hàng có thể ngồi xem trực tiếp kỹ thuật viên thao tác.</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/5 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-emerald-400">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <span>Linh Kiện Chuẩn Zin</span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">Cam kết chỉ sử dụng linh kiện đạt tiêu chuẩn nhà sản xuất, nguyên seal đầy đủ tem mác.</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/5 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-amber-400">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span>Bảo Hành Toàn Diện</span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">Chính sách bảo hành điện tử rõ ràng, không thủ tục rườm rà, kích hoạt trực tiếp trên web.</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/5 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-teal-400">
            <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
              <DollarSign className="w-4 h-4" />
            </div>
            <span>Hoàn Tiền 100%</span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">Hoàn tiền 100% nếu quý khách không hài lòng về chất lượng sửa chữa hoặc lỗi tái phát nhiều lần.</p>
        </div>
      </div>
    </div>
  );
};

export default CustomerServicesPage;
