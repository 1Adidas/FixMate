import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Wrench,
  Search,
  Clock,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Filter,
  RefreshCw,
  ChevronRight,
  Sparkles,
  Smartphone,
  Laptop,
  Tablet,
  Watch,
  Monitor,
  Headphones,
  SlidersHorizontal,
  LayoutGrid,
  List,
  PhoneCall,
  X,
  Info,
  Check,
  Zap,
  Award,
  HelpCircle,
  Calculator,
  Plus,
  ChevronUp,
  ChevronDown,
  Layers,
  Trash2,
  Tag,
  Shield,
} from 'lucide-react';
import { servicesApi } from '../../api/services.api';
import { brandsApi } from '../../api/brands.api';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';
import {
  classifyCatalogItem,
  inferDeviceCategoryFromService,
  normalizeCatalogText,
} from '../../utils/deviceCatalogFilter';

// 6 Danh mục thiết bị chính với icon và từ khóa thông minh
const DEVICE_QUICK_TABS = [
  { id: 'all', label: 'Tất Cả Thiết Bị', icon: Sparkles, keyword: '' },
  { id: 'phone', label: 'Điện Thoại', icon: Smartphone, keyword: 'iphone,samsung,oled,điện thoại,xiaomi,oppo,vivo,pixel,redmi' },
  { id: 'laptop', label: 'Laptop & MacBook', icon: Laptop, keyword: 'laptop,macbook,dell,asus,hp,lenovo,thinkpad,tuf,rog,acer,msi' },
  { id: 'tablet', label: 'Máy Tính Bảng', icon: Tablet, keyword: 'ipad,tablet,tab,máy tính bảng' },
  { id: 'pc', label: 'PC & Máy Bàn', icon: Monitor, keyword: 'pc,máy bàn,case,gaming,mainboard,nguồn,gpu,vga,ram,cpu' },
  { id: 'audio', label: 'Watch & Âm Thanh', icon: Watch, keyword: 'watch,đồng hồ,tai nghe,airpods,loa,sony,sound' },
];

// Khung giá nhanh
const PRICE_RANGES = [
  { id: 'all', label: 'Mọi Mức Giá' },
  { id: 'under_500k', label: 'Dưới 500.000đ', min: 0, max: 500000 },
  { id: '500k_1500k', label: '500k – 1.5 Triệu', min: 500000, max: 1500000 },
  { id: '1500k_3000k', label: '1.5tr – 3 Triệu', min: 1500000, max: 3000000 },
  { id: 'above_3000k', label: 'Trên 3 Triệu', min: 3000000, max: Infinity },
];

// Helper visual for service cards
const getServiceVisual = (srv) => {
  const name = (srv.service_name || '').toLowerCase();
  const cat = (srv.category?.category_name || '').toLowerCase();

  if (name.includes('pin') || cat.includes('pin') || name.includes('sạc')) {
    return {
      icon: Zap,
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      iconBg: 'bg-emerald-50 text-emerald-600',
      tagline: 'Pin Zin chuẩn · Ký tên linh kiện',
    };
  }
  if (name.includes('laptop') || name.includes('macbook') || cat.includes('laptop')) {
    return {
      icon: Laptop,
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      iconBg: 'bg-indigo-50 text-indigo-600',
      tagline: 'Linh kiện bóc máy · Miễn phí tra keo',
    };
  }
  if (name.includes('màn') || name.includes('kính') || cat.includes('màn')) {
    return {
      icon: Smartphone,
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200/80',
      iconBg: 'bg-blue-50 text-blue-600',
      tagline: 'Màn Zin sắc nét · Cảm ứng mượt mà',
    };
  }
  if (name.includes('pc') || name.includes('máy bàn') || name.includes('gaming')) {
    return {
      icon: Monitor,
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200/80',
      iconBg: 'bg-purple-50 text-purple-600',
      tagline: 'Đo xung vi mạch · Tra keo xịn',
    };
  }
  return {
    icon: Wrench,
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200/80',
    iconBg: 'bg-sky-50 text-sky-600',
    tagline: 'Linh kiện chính hãng · KCS 12 bước',
  };
};

export const PublicServicesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings } = useSettings();
  const { user, isAuthenticated, role } = useAuth();
  const hotline = settings?.store_hotline || settings?.hotline || '1900 6868';

  const getBookingUrl = (params = {}) => {
    const basePath = (isAuthenticated && role === 'Customer') ? '/customer/booking' : '/booking';
    const qs = new URLSearchParams(params).toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const [services, setServices] = useState([]);
  const [serviceCategories, setServiceCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filter States
  const [activeDeviceTab, setActiveDeviceTab] = useState('all');
  const [selectedServiceCatId, setSelectedServiceCatId] = useState('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'price_asc' | 'price_desc' | 'time_asc'
  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Modal Chi Tiết Dịch Vụ
  const [detailModalService, setDetailModalService] = useState(null);

  // Combo Estimator State (Khách chọn dịch vụ để tính tổng chi phí)
  const [selectedComboIds, setSelectedComboIds] = useState([]);
  const [comboDrawerExpanded, setComboDrawerExpanded] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null && q !== undefined) {
      setKeyword(q);
    }
  }, [searchParams]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [srvRes, catRes] = await Promise.all([
        servicesApi.getAll({ limit: 100 }),
        brandsApi.getServiceCategories().catch(() => ({ data: [] })),
      ]);
      const sList = srvRes?.data?.data || srvRes?.data || [];
      const cList = catRes?.data?.data || catRes?.data || [];
      setServices(Array.isArray(sList) ? sList : []);
      setServiceCategories(Array.isArray(cList) ? cList : []);
    } catch (err) {
      console.warn('Lỗi tải bảng giá dịch vụ:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Device counts calculation
  const deviceCounts = useMemo(() => {
    const visibleServices = services.filter((s) => !/\btest\b/i.test(s.service_name || ''));
    const counts = { all: visibleServices.length };
    DEVICE_QUICK_TABS.forEach((tab) => {
      if (tab.id === 'all') return;
      counts[tab.id] = visibleServices.filter((s) => {
        const cls = classifyCatalogItem(s);
        if (cls.isUniversal) return true;
        if (tab.id === 'audio') {
          return cls.targetTypes.includes('audio') || cls.targetTypes.includes('watch');
        }
        return cls.targetTypes.includes(tab.id);
      }).length;
    });
    return counts;
  }, [services]);

  // Service categories tương ứng thiết bị đang chọn
  const visibleServiceCategories = useMemo(() => {
    const visibleServices = services.filter((s) => !/\btest\b/i.test(s.service_name || ''));
    if (activeDeviceTab === 'all') return serviceCategories;
    const deviceServices = visibleServices.filter((srv) => {
      const cls = classifyCatalogItem(srv);
      if (cls.isUniversal) return true;
      if (activeDeviceTab === 'audio') {
        return cls.targetTypes.includes('audio') || cls.targetTypes.includes('watch');
      }
      return cls.targetTypes.includes(activeDeviceTab);
    });
    return serviceCategories.filter((cat) =>
      deviceServices.some((s) => String(s.category_id) === String(cat.id))
    );
  }, [services, serviceCategories, activeDeviceTab]);

  useEffect(() => {
    if (
      selectedServiceCatId !== 'all' &&
      !visibleServiceCategories.some((c) => String(c.id) === String(selectedServiceCatId))
    ) {
      setSelectedServiceCatId('all');
    }
  }, [selectedServiceCatId, visibleServiceCategories]);

  // Filter logic
  const filteredServices = useMemo(() => {
    const kwNorm = normalizeCatalogText(keyword);
    return services.filter((srv) => {
      if (/\btest\b/i.test(srv.service_name || '') && !kwNorm.includes('test')) {
        return false;
      }

      // 1. Lọc theo Device Tab bằng phân loại thông minh
      if (activeDeviceTab !== 'all') {
        const cls = classifyCatalogItem(srv);
        const matchTab =
          cls.isUniversal ||
          (activeDeviceTab === 'audio'
            ? cls.targetTypes.includes('audio') || cls.targetTypes.includes('watch')
            : cls.targetTypes.includes(activeDeviceTab));
        if (!matchTab) return false;
      }

      // 2. Lọc theo Danh mục dịch vụ (Service Category)
      if (selectedServiceCatId !== 'all') {
        if (String(srv.category_id) !== String(selectedServiceCatId)) {
          return false;
        }
      }

      // 3. Lọc theo Mức giá
      if (selectedPriceRange !== 'all') {
        const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
        if (range) {
          const price = parseFloat(srv.base_price || 0);
          if (price < range.min || price > range.max) {
            return false;
          }
        }
      }

      // 4. Lọc theo Từ khóa tìm kiếm
      if (kwNorm) {
        const matchName = normalizeCatalogText(srv.service_name || '').includes(kwNorm);
        const matchDesc = normalizeCatalogText(srv.description || '').includes(kwNorm);
        const matchCat = normalizeCatalogText(srv.category?.category_name || '').includes(kwNorm);
        if (!matchName && !matchDesc && !matchCat) {
          return false;
        }
      }

      return true;
    });
  }, [services, activeDeviceTab, selectedServiceCatId, selectedPriceRange, keyword]);

  // Sort logic
  const sortedServices = useMemo(() => {
    const list = [...filteredServices];
    if (sortBy === 'price_asc') {
      return list.sort((a, b) => parseFloat(a.base_price || 0) - parseFloat(b.base_price || 0));
    }
    if (sortBy === 'price_desc') {
      return list.sort((a, b) => parseFloat(b.base_price || 0) - parseFloat(a.base_price || 0));
    }
    if (sortBy === 'time_asc') {
      return list.sort((a, b) => (a.estimated_time_minutes || 60) - (b.estimated_time_minutes || 60));
    }
    return list;
  }, [filteredServices, sortBy]);

  // Toggle Combo Service (1 đơn combo chỉ gom các dịch vụ tương thích cùng 1 loại thiết bị)
  const toggleComboService = (id) => {
    setSelectedComboIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length > 0) {
        const targetSrv = services.find((s) => s.id === id);
        const existingSrvs = services.filter((s) => prev.includes(s.id));
        if (targetSrv && existingSrvs.length > 0) {
          let commonTypes = new Set(classifyCatalogItem(existingSrvs[0], 'service').deviceTypes || []);
          for (const ex of existingSrvs.slice(1)) {
            const exTypes = new Set(classifyCatalogItem(ex, 'service').deviceTypes || []);
            commonTypes = new Set([...commonTypes].filter((t) => exTypes.has(t)));
          }
          const targetTypes = classifyCatalogItem(targetSrv, 'service').deviceTypes || [];
          const hasOverlap = targetTypes.some((t) => commonTypes.has(t));
          if (!hasOverlap && commonTypes.size > 0 && targetTypes.length > 0) {
            toast.error('Mỗi đơn Combo áp dụng cho 1 thiết bị cùng loại (VD: cùng Điện thoại hoặc cùng Laptop). Hãy đặt riêng đơn khác cho thiết bị khác loại!');
            return prev;
          }
        }
      }
      return [...prev, id];
    });
  };

  const comboTotal = useMemo(() => {
    const selected = services.filter((s) => selectedComboIds.includes(s.id));
    const subtotal = selected.reduce((sum, s) => sum + parseFloat(s.base_price || 0), 0);
    // Giảm 10% khi làm combo từ 2 dịch vụ trở lên
    const discount = selected.length >= 2 ? subtotal * 0.1 : 0;
    const finalPrice = subtotal - discount;
    const totalMinutes = selected.reduce((sum, s) => sum + (s.estimated_time_minutes || 45), 0);
    return { subtotal, discount, finalPrice, count: selected.length, totalMinutes, selectedServices: selected };
  }, [services, selectedComboIds]);

  // Quick reset filter
  const resetFilters = () => {
    setActiveDeviceTab('all');
    setSelectedServiceCatId('all');
    setSelectedPriceRange('all');
    setSortBy('default');
    setKeyword('');
    setSearchParams({});
  };

  return (
    <div className="bg-slate-50 bg-subtle-grid min-h-screen pb-24">
      {/* ── Breadcrumb Hero Banner (Sleek Tech Gradient) ────────────────────── */}
      <section
        className="relative py-8 sm:py-12 overflow-hidden text-white bg-slate-950"
        style={{
          backgroundImage: "url('/images/bg-breadcrumb-hero.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Dark overlay — giữ chữ trắng nổi rõ */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-blue-950/90 pointer-events-none" />
        {/* Ambient lighting */}
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-blue-300/80 text-xs mb-2.5 font-normal">
            <Link to="/" className="hover:text-white transition-colors">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-white font-medium">Dịch vụ & Bảng giá</span>
          </nav>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-[11px] font-medium border border-blue-400/20">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span>Bảng Giá Niêm Yết Minh Bạch Toàn Quốc</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Bảng Giá Dịch Vụ Sửa Chữa Thiết Bị Số
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed font-normal">
                Giá trọn gói đã bao gồm linh kiện bóc máy, công thợ kỹ thuật & VAT. Kiểm tra lỗi miễn phí 100%, bảo hành 6–24 tháng 1 đổi 1.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 shrink-0">
              <PhoneCall className="w-4 h-4 text-emerald-400" />
              <div>
                <p className="text-[10px] text-blue-200">Tư vấn báo giá ngay:</p>
                <p className="text-xs font-bold text-white tracking-wide">
                  {hotline}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4 text-xs text-blue-200/90 font-normal border-t border-white/10 mt-4">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Linh kiện chuẩn Zin 100% nguyên seal
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Xem trực tiếp lấy ngay 30–60 phút
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Sửa không dứt điểm – Hoàn tiền 100%
            </span>
          </div>
        </div>
      </section>

      {/* ── 1. Device Category Quick Selector (Card-Style Icon Tiles) ───────── */}
      <section className="bg-white border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
          <div className="flex items-center justify-between pb-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
              <span>Chọn Nhóm Thiết Bị:</span>
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {services.length} Dịch vụ niêm yết
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {DEVICE_QUICK_TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeDeviceTab === tab.id;
              const count = deviceCounts[tab.id];

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDeviceTab(tab.id)}
                  className={`flex items-center gap-2.5 p-3 rounded-2xl transition-all text-left border ${isSelected
                      ? 'bg-blue-600 border-blue-600 text-white font-bold shadow-sm'
                      : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100 text-slate-700 font-semibold'
                    }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform ${isSelected ? 'bg-white/20 text-white' : 'bg-white text-blue-600 shadow-2xs border border-slate-200/60'
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs truncate block">{tab.label}</span>
                    <span
                      className={`text-[10px] block font-normal ${isSelected ? 'text-blue-100' : 'text-slate-400'
                        }`}
                    >
                      {count !== undefined ? `${count} dịch vụ` : ''}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 2. Search, Filter Chips & View Controls Bar ─────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        {/* Top Control Bar */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm nhanh: màn hình iPhone 15, pin MacBook, ép kính Samsung, vệ sinh laptop..."
                className="w-full pl-10 pr-9 py-2.5 bg-slate-50 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 border border-slate-200/80 outline-none"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => setKeyword('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort & View Mode Switcher */}
            <div className="flex items-center gap-2.5 shrink-0">
              {/* Sort Dropdown */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 rounded-2xl text-xs font-semibold text-slate-700 border border-slate-200/80 outline-none cursor-pointer"
                >
                  <option value="default">Sắp xếp: Mặc định</option>
                  <option value="price_asc">Giá: Thấp đến cao</option>
                  <option value="price_desc">Giá: Cao đến thấp</option>
                  <option value="time_asc">Thời gian: Nhanh nhất</option>
                </select>
              </div>

              {/* View Toggle */}
              <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200/60">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  title="Dạng lưới thẻ"
                  className={`p-1.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  title="Dạng bảng so sánh"
                  className={`p-1.5 rounded-xl transition-all ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Service Category & Price Range Filter Pills (Clean wrapped multi-row, no horizontal clipping) */}
          <div className="pt-3.5 border-t border-slate-100 space-y-2.5">
            {/* Service Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3" />
                Hạng mục:
              </span>
              <button
                type="button"
                onClick={() => setSelectedServiceCatId('all')}
                className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${selectedServiceCatId === 'all'
                    ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100'
                  }`}
              >
                Tất cả
              </button>
              {visibleServiceCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedServiceCatId(String(cat.id))}
                  className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${String(selectedServiceCatId) === String(cat.id)
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                      : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  {cat.category_name}
                </button>
              ))}
            </div>

            {/* Price Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100/70">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
                Khoảng giá:
              </span>
              {PRICE_RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedPriceRange(r.id)}
                  className={`whitespace-nowrap px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${selectedPriceRange === r.id
                      ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold'
                      : 'bg-white border-slate-200/70 text-slate-500 hover:text-slate-800 hover:border-slate-300'
                    }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Filter Summary & Result Count */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mt-4 px-1">
          <p className="text-xs text-slate-500 font-medium">
            {loading ? (
              'Đang tải bảng giá...'
            ) : sortedServices.length > 0 ? (
              <span>
                Tìm thấy <strong className="text-slate-900">{sortedServices.length}</strong> dịch vụ phù hợp
                {keyword && (
                  <span> cho từ khóa "<strong className="text-blue-600">{keyword}</strong>"</span>
                )}
              </span>
            ) : (
              'Không tìm thấy dịch vụ nào phù hợp với bộ lọc hiện tại'
            )}
          </p>

          <div className="flex items-center gap-3">
            {(keyword || activeDeviceTab !== 'all' || selectedServiceCatId !== 'all' || selectedPriceRange !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Xóa bộ lọc</span>
              </button>
            )}
          </div>
        </div>

        {/* Combo Savings Tip Banner */}
        <div className="mt-3.5 bg-gradient-to-r from-blue-50/90 via-indigo-50/70 to-emerald-50/90 border border-blue-200/70 rounded-2xl p-3 sm:p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-800 text-xs">Dự Toán Combo Dịch Vụ — Tiết Kiệm Thêm 10%</span>
              <p className="text-slate-500 font-normal text-[11px] mt-0.5">
                Bấm nút <span className="font-semibold text-blue-700 bg-white px-1.5 py-0.5 rounded border border-blue-200">+ Combo</span> trên mỗi thẻ để tính tổng chi phí và tự động nhận chiết khấu 10% khi làm từ 2 dịch vụ.
              </p>
            </div>
          </div>
          {selectedComboIds.length > 0 ? (
            <button
              type="button"
              onClick={() => setComboDrawerExpanded((v) => !v)}
              className="shrink-0 px-3.5 py-1.5 bg-blue-600 text-white font-semibold rounded-xl text-xs hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Đang chọn {selectedComboIds.length} dịch vụ</span>
              {comboDrawerExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          ) : (
            <span className="text-[11px] text-slate-500 font-medium shrink-0 bg-white/90 px-2.5 py-1 rounded-lg border border-slate-200/60 hidden sm:inline-block">
              Bấm "+ Combo" ở bất kỳ thẻ nào để thử tính giá
            </span>
          )}
        </div>
      </section>

      {/* ── 3. Main Services Display (Grid or Table) ────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white rounded-3xl shadow-sm text-slate-400 border border-slate-200/80">
            <RefreshCw className="w-7 h-7 animate-spin text-blue-600" />
            <p className="text-sm font-semibold text-slate-600">Đang tải bảng giá dịch vụ mới nhất...</p>
          </div>
        ) : sortedServices.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl shadow-sm p-8 space-y-3 border border-slate-200/80">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Không Tìm Thấy Dịch Vụ Phù Hợp</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Không tìm thấy dịch vụ theo điều kiện lọc của bạn. Bạn có thể xóa bộ lọc hoặc liên hệ hotline để được kỹ thuật viên báo giá trực tiếp.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors"
              >
                Xem Toàn Bộ Dịch Vụ
              </button>
              <a
                href={`tel:${hotline.replace(/\s/g, '')}`}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5 text-blue-600" />
                <span>Gọi Hotline {hotline}</span>
              </a>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          /* ── GRID CARDS VIEW ──────────────────────────────────────────────── */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {sortedServices.map((srv) => {
              const isComboSelected = selectedComboIds.includes(srv.id);
              const warrantyMonths = srv.warranty_months || 12;
              const visual = getServiceVisual(srv);
              const IconComponent = visual.icon;

              return (
                <div
                  key={srv.id}
                  className={`group relative rounded-3xl p-5 transition-all duration-300 flex flex-col justify-between overflow-hidden ${isComboSelected
                      ? 'bg-blue-50/50 border border-blue-500 shadow-md shadow-blue-500/10 -translate-y-1'
                      : 'bg-white border border-slate-200/80 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1'
                    }`}
                >
                  {/* Top Accent Gradient Bar on Hover */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Active Combo Ribbon Indicator */}
                  {isComboSelected && (
                    <div className="absolute -top-1 right-4 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold shadow-xs flex items-center gap-1 z-10">
                      <Check className="w-3 h-3" />
                      <span>Đã trong combo (-10%)</span>
                    </div>
                  )}

                  <div className="space-y-3">
                    {/* Top Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${visual.iconBg}`}>
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${visual.badgeColor} truncate`}
                          title={srv.category?.category_name}
                        >
                          {(srv.category?.category_name || 'Dịch vụ').replace(/^Thay thế\s+/i, '')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] text-slate-500 font-medium bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {srv.estimated_time_minutes || 45}p
                        </span>
                        <button
                          type="button"
                          onClick={() => setDetailModalService(srv)}
                          className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Xem quy trình và chi tiết"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Service Name */}
                    <h3
                      onClick={() => setDetailModalService(srv)}
                      className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-blue-600 transition-colors cursor-pointer"
                      title="Bấm để xem chi tiết"
                    >
                      {srv.service_name}
                    </h3>

                    {/* Trust Highlights */}
                    <div className="space-y-1.5 pt-0.5 border-t border-slate-100/70 text-[11px]">
                      <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Bảo hành {warrantyMonths} tháng (1 đổi 1)</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="truncate">{visual.tagline}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Price + Actions */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                          Giá niêm yết trọn gói
                        </span>
                        <strong className="text-lg sm:text-xl font-black text-blue-600 tracking-tight mt-0.5 block">
                          {formatCurrency(srv.base_price)}
                        </strong>
                      </div>
                      <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md">
                        Đã gồm VAT
                      </span>
                    </div>

                    {/* Action Buttons: 1-Click Booking + Integrated Combo Toggle */}
                    <div className="flex items-center gap-2">
                      <Link
                        to={getBookingUrl({
                          serviceId: srv.id,
                          serviceName: srv.service_name,
                          category: inferDeviceCategoryFromService(srv),
                        })}
                        className="flex-1 py-2.5 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm shadow-blue-500/20 active:scale-95"
                      >
                        <span>Đặt Lịch Ngay</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => toggleComboService(srv.id)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all border cursor-pointer active:scale-95 shrink-0 ${isComboSelected
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                            : 'bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border-slate-200/80 hover:border-blue-300'
                          }`}
                        title={isComboSelected ? 'Đã chọn combo (-10%) · Bấm để bỏ chọn' : 'Thêm vào combo dự toán để nhận giảm 10%'}
                      >
                        {isComboSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-white" />
                            <span className="hidden sm:inline">Đã chọn</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5 text-blue-600" />
                            <span>+ Combo</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── DETAILED TABLE VIEW (BẢNG BÁO GIÁ SO SÁNH) ────────────────────── */
          <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-slate-200/80">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 uppercase font-bold text-[11px] tracking-wider border-b border-slate-200/80">
                    <th className="py-3.5 px-5">Tên Dịch Vụ & Phân Loại</th>
                    <th className="py-3.5 px-4">Thời Gian Xử Lý</th>
                    <th className="py-3.5 px-4">Chế Độ Bảo Hành</th>
                    <th className="py-3.5 px-5">Giá Niêm Yết Trọn Gói</th>
                    <th className="py-3.5 px-5 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedServices.map((srv) => {
                    const isComboSelected = selectedComboIds.includes(srv.id);
                    return (
                      <tr key={srv.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* Name & Category */}
                        <td className="py-4 px-5">
                          <div
                            onClick={() => setDetailModalService(srv)}
                            className="font-bold text-sm text-slate-900 leading-snug cursor-pointer hover:text-blue-600 transition-colors"
                          >
                            {srv.service_name}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/60">
                              {srv.category?.category_name || 'Phần cứng'}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Linh kiện chuẩn Zin · Ký tên linh kiện
                            </span>
                          </div>
                        </td>

                        {/* Time */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 bg-slate-50 border border-slate-200/60 px-2.5 py-1 rounded-lg">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            {srv.estimated_time_minutes || 45} phút
                          </span>
                        </td>

                        {/* Warranty */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 rounded-lg">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            {srv.warranty_months || 12} Tháng 1 đổi 1
                          </span>
                        </td>

                        {/* Price */}
                        <td className="py-4 px-5 whitespace-nowrap">
                          <div className="text-base font-bold text-blue-600">
                            {formatCurrency(srv.base_price)}
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium">
                            Đã gồm công thợ & VAT
                          </span>
                        </td>

                        {/* Action */}
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => toggleComboService(srv.id)}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center gap-1 cursor-pointer border ${isComboSelected
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                  : 'bg-slate-50 border-slate-200/80 hover:bg-blue-50 text-slate-700 hover:text-blue-700'
                                }`}
                            >
                              {isComboSelected ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Đã chọn</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3 h-3 text-blue-600" />
                                  <span>+ Combo</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDetailModalService(srv)}
                              className="px-3 py-1.5 bg-slate-50 border border-slate-200/80 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                            >
                              Chi tiết
                            </button>
                            <Link
                              to={getBookingUrl({
                                serviceId: srv.id,
                                serviceName: srv.service_name,
                                category: inferDeviceCategoryFromService(srv),
                              })}
                              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1"
                            >
                              <span>Đặt hẹn</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ── 4. Interactive Combo Estimate Widget (Dự Toán Chi Phí) ──────────── */}
      {selectedComboIds.length > 0 && (
        <section className="fixed bottom-4 left-4 right-4 z-40 max-w-3xl mx-auto animate-in slide-in-from-bottom-3 duration-200">
          <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-2xl shadow-xl shadow-black/30 border border-slate-700/60 overflow-hidden ring-1 ring-white/10">
            {/* Expandable Selected Services Breakdown Panel */}
            {comboDrawerExpanded && (
              <div className="p-3.5 sm:p-4 border-b border-slate-800 bg-slate-900/95 max-h-64 overflow-y-auto space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      Dịch vụ trong combo ({comboTotal.count})
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedComboIds([])}
                    className="text-xs text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa tất cả</span>
                  </button>
                </div>

                {/* List of items */}
                <div className="space-y-1.5">
                  {comboTotal.selectedServices.map((srv) => (
                    <div
                      key={srv.id}
                      className="flex items-center justify-between gap-3 p-2 rounded-xl bg-slate-800/60 border border-slate-700/40 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0 text-[10px] font-bold">
                          ✓
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-100 truncate text-xs">{srv.service_name}</p>
                          <p className="text-[10px] text-slate-400">
                            {srv.category?.category_name || 'Kỹ thuật'} · ~{srv.estimated_time_minutes || 45}p
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-semibold text-amber-300 text-xs">
                          {formatCurrency(srv.base_price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleComboService(srv.id)}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-700/60 transition-colors cursor-pointer"
                          title="Xóa dịch vụ này khỏi combo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Breakdown Summary Box */}
                <div className="pt-2 border-t border-slate-800/80 text-[11px] flex flex-wrap items-center justify-between gap-2 text-slate-400">
                  <div className="flex items-center gap-3">
                    <span>Niêm yết: <strong className="text-slate-200">{formatCurrency(comboTotal.subtotal)}</strong></span>
                    {comboTotal.discount > 0 && (
                      <span className="text-emerald-400 font-semibold">
                        Giảm combo 10%: -{formatCurrency(comboTotal.discount)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-blue-300 text-[11px]">
                    <Clock className="w-3 h-3" />
                    <span>Xử lý: ~{comboTotal.totalMinutes} phút</span>
                  </div>
                </div>
              </div>
            )}

            {/* Main Bar Summary Row — Compact, elegant, single line */}
            <div className="px-3.5 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-3">
              {/* Left: Info & Pricing */}
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <span className="px-2 py-1 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-semibold flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                  <Layers className="w-3.5 h-3.5 text-blue-400" />
                  <span>Combo ({comboTotal.count})</span>
                </span>

                {comboTotal.discount > 0 ? (
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-medium whitespace-nowrap">
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                    Giảm 10%
                  </span>
                ) : (
                  <span className="hidden md:inline-block px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300/90 text-[11px] font-normal whitespace-nowrap">
                    +1 dịch vụ nhận giảm 10%
                  </span>
                )}

                <div className="flex items-baseline gap-1.5 whitespace-nowrap min-w-0">
                  <span className="text-xs text-slate-400 font-normal hidden sm:inline">Tổng:</span>
                  <strong className="text-sm sm:text-base font-bold text-amber-300 tracking-tight">
                    {formatCurrency(comboTotal.finalPrice)}
                  </strong>
                  {comboTotal.discount > 0 && (
                    <span className="text-[11px] text-slate-500 line-through hidden sm:inline ml-0.5">
                      {formatCurrency(comboTotal.subtotal)}
                    </span>
                  )}
                </div>
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setComboDrawerExpanded((v) => !v)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/80 text-slate-300 hover:text-white text-xs font-medium border border-slate-700/70 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>{comboDrawerExpanded ? 'Thu gọn' : 'Xem chi tiết'}</span>
                  {comboDrawerExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedComboIds([])}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                  title="Xóa combo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                <Link
                  to={getBookingUrl({ serviceIds: selectedComboIds.join(',') })}
                  className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-semibold transition-all shadow-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Đặt Lịch Combo</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── 5. Service Detail Modal ─────────────────────────────────────────── */}
      {detailModalService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200 border border-slate-200/80">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="space-y-1 pr-4">
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 inline-block border border-blue-200/60">
                  {detailModalService.category?.category_name || 'Dịch vụ kỹ thuật'}
                </span>
                <h3 className="text-base font-black text-slate-900 leading-snug">
                  {detailModalService.service_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalService(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Price & Time Strip */}
            <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-slate-50 text-center border border-slate-200/60">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Giá Trọn Gói</span>
                <strong className="text-sm font-black text-blue-600 mt-0.5 block">
                  {formatCurrency(detailModalService.base_price)}
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Thời Gian Sửa</span>
                <strong className="text-sm font-bold text-slate-800 mt-0.5 block">
                  {detailModalService.estimated_time_minutes || 45} phút
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Bảo Hành</span>
                <strong className="text-sm font-bold text-emerald-600 mt-0.5 block">
                  {detailModalService.warranty_months || 12} Tháng
                </strong>
              </div>
            </div>

            {/* 4-Step Standard Execution Workflow */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Quy Trình Tiếp Nhận & Thực Hiện Chuẩn KCS:
              </h4>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <span>Đo kiểm pan bệnh công khai trước mặt khách hàng, báo giá miễn phí 100%.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <span>Khách tự tay ký tên niêm phong lên màn hình, mainboard và pin máy.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <span>Thay thế linh kiện bóc máy chuẩn Zin tại bàn kỹ thuật có kính hiển vi.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-[11px]">
                    4
                  </span>
                  <span>Nghiệm thu 12 tiêu chí chất lượng KCS, kích hoạt bảo hành điện tử theo SĐT.</span>
                </div>
              </div>
            </div>

            {/* Security & Customer Note */}
            <div className="p-3 rounded-xl bg-amber-50 text-[11px] text-amber-900 space-y-1 border border-amber-200/60">
              <strong>Lưu ý bảo vệ dữ liệu:</strong>
              <p>Hệ thống FixMate cam kết bảo mật 100% dữ liệu cá nhân. Khách hàng được bàn giao lại toàn bộ linh kiện cũ đã thay thế để đối chứng.</p>
            </div>

            {/* Modal Actions */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDetailModalService(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Đóng
              </button>
              <Link
                to={getBookingUrl({
                  serviceId: detailModalService.id,
                  serviceName: detailModalService.service_name,
                  category: inferDeviceCategoryFromService(detailModalService),
                })}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-blue-600/20"
              >
                <Calendar className="w-4 h-4" />
                <span>Đặt Lịch Tiếp Nhận Dịch Vụ Này</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ── 6. 4 Golden Service Commitments ─────────────────────────────────── */}
      <section className="bg-white py-14 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Tiêu Chuẩn Dịch Vụ Vàng</span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Cam Kết Minh Bạch Về Báo Giá & Chất Lượng</h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
              Không vẽ bệnh, không đội giá, linh kiện chính hãng nguyên seal có nguồn gốc rõ ràng.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Ký Tên Lên Linh Kiện',
                desc: 'Khách tự tay ký tên lên màn hình, pin và mainboard trước khi kỹ thuật viên thao tác.',
                color: 'text-blue-600',
                bg: 'bg-blue-50',
              },
              {
                icon: Zap,
                title: 'Xem Trực Tiếp Lấy Ngay',
                desc: 'Khách ngồi xem KTV sửa trực tiếp qua vách kính trong phòng máy lạnh mát mẻ.',
                color: 'text-amber-600',
                bg: 'bg-amber-50',
              },
              {
                icon: Award,
                title: 'Bảo Hành 1 Đổi 1',
                desc: 'Bảo hành điện tử 6 - 24 tháng kích hoạt qua số điện thoại, đổi mới nếu phát sinh lỗi.',
                color: 'text-emerald-600',
                bg: 'bg-emerald-50',
              },
              {
                icon: CheckCircle2,
                title: 'Hoàn Tiền 100%',
                desc: 'Khách không hài lòng về chất lượng sửa chữa hoặc lỗi tái phát — hoàn tiền toàn bộ.',
                color: 'text-indigo-600',
                bg: 'bg-indigo-50',
              },
            ].map((c, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-50 hover:bg-slate-100/80 transition-colors space-y-2.5 border border-slate-200/60">
                <div className={`w-10 h-10 rounded-xl ${c.bg} ${c.color} flex items-center justify-center shrink-0`}>
                  <c.icon className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">{c.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. Bottom CTA Consultation Strip ────────────────────────────────── */}
      <section className="text-white py-12 sm:py-14 relative overflow-hidden bg-slate-950">
        {/* Tech Circuit Board Background Artwork */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none filter brightness-110"
          style={{ backgroundImage: "url('/images/bg-circuit-tech.jpg')" }}
        />

        {/* Sophisticated Dark Sapphire & Navy Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-blue-950/85 to-indigo-950/92 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-transparent to-slate-950/75 pointer-events-none" />

        {/* Balanced Luminous Ambient Lighting (spread naturally across view) */}
        <div className="absolute -top-20 left-1/4 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-32 bg-cyan-500/12 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 right-1/4 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Seamless Hairline Divider Lines for Clean Transition */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/35 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/25 to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shrink-0 shadow-sm hidden sm:flex">
              <Headphones className="w-6 h-6 text-blue-300" />
            </div>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-[10px] font-semibold">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Hỗ Trợ Kỹ Thuật Trực Tuyến 24/7</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Chưa tìm thấy bệnh của thiết bị?
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed font-normal">
                Kỹ thuật viên trưởng luôn trực tuyến hỗ trợ chẩn đoán từ xa và báo giá minh bạch miễn phí trong 5 phút.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <a
              href={`tel:${hotline.replace(/\s/g, '')}`}
              className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-xs backdrop-blur-md transition-all flex items-center gap-2 shadow-xs hover:border-white/30"
            >
              <PhoneCall className="w-4 h-4 text-emerald-400" />
              <span>Hotline Kỹ Thuật: {hotline}</span>
            </a>
            <Link
              to={getBookingUrl()}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-blue-600/30 transition-all flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Đặt Lịch Kiểm Tra Máy Miễn Phí</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PublicServicesPage;
