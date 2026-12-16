import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wrench,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Calendar,
  Search,
  ArrowRight,
  Zap,
  Award,
  Star,
  Users,
  ChevronRight,
  Check,
  MapPin,
  PhoneCall,
  ThumbsUp,
  BadgeCheck,
  Cpu,
  Eye,
  MessageSquare,
  TrendingUp,
  Sparkles,
  Package,
  Smartphone,
  Laptop,
  Tablet,
  Monitor,
  Watch,
  Headphones,
} from 'lucide-react';
import { servicesApi } from '../../api/services.api';
import { formatCurrency } from '../../utils/formatters';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';

const getServiceCardVisuals = (srv) => {
  const name = (srv.service_name || '').toLowerCase();
  const cat = (srv.category?.category_name || '').toLowerCase();

  if (name.includes('pin') || cat.includes('pin') || name.includes('sạc')) {
    return {
      icon: Zap,
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      iconBg: 'bg-emerald-500/10 text-emerald-600',
      warranty: '12 Tháng (1 đổi 1)',
      tagline: 'Pin chuẩn Zin · Không báo ảo',
    };
  }
  if (name.includes('laptop') || name.includes('macbook') || cat.includes('laptop')) {
    return {
      icon: Laptop,
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      iconBg: 'bg-indigo-500/10 text-indigo-600',
      warranty: '12–24 Tháng',
      tagline: 'Linh kiện bóc máy · Vệ sinh miễn phí',
    };
  }
  if (name.includes('màn') || name.includes('kính') || cat.includes('màn')) {
    return {
      icon: Smartphone,
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200/80',
      iconBg: 'bg-blue-500/10 text-blue-600',
      warranty: '12 Tháng (1 đổi 1)',
      tagline: 'Màn Zin sắc nét · Cảm ứng mượt mà',
    };
  }
  return {
    icon: Wrench,
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200/80',
    iconBg: 'bg-sky-500/10 text-sky-600',
    warranty: '12 Tháng',
    tagline: 'Linh kiện chính hãng · Ký tên linh kiện',
  };
};

export const LandingPage = () => {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { user, isAuthenticated, role } = useAuth();
  const [trackKeyword, setTrackKeyword] = useState('');
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(false);

  // Quick booking state on hero
  const [quickDevice, setQuickDevice] = useState('1'); // 1: Điện thoại
  const [quickPhone, setQuickPhone] = useState(user?.phone || '');
  const [quickIssue, setQuickIssue] = useState('');

  useEffect(() => {
    if (user?.phone && !quickPhone) {
      setQuickPhone(user.phone);
    }
  }, [user?.phone]);

  const getBookingUrl = (params = {}) => {
    const basePath = (isAuthenticated && role === 'Customer') ? '/customer/booking' : '/booking';
    const qs = new URLSearchParams(params).toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  // 6 Card-Style Device Selectors (Sharp vector icons, cohesive visual palette)
  const quickDeviceCards = [
    { id: '1', label: 'Điện thoại', icon: Smartphone },
    { id: '2', label: 'Laptop & Mac', icon: Laptop },
    { id: '3', label: 'iPad / Tablet', icon: Tablet },
    { id: '4', label: 'PC Gaming', icon: Monitor },
    { id: '5', label: 'Apple Watch', icon: Watch },
    { id: '6', label: 'Tai nghe', icon: Headphones },
  ];

  const deviceCategories = [
    {
      id: 1,
      title: 'Điện Thoại Thông Minh',
      sub: 'iPhone, Samsung Galaxy, Xiaomi, OPPO...',
      image: '/images/cat-phone-repair.jpg',
      priceFrom: '350.000đ',
      badge: 'Lấy ngay 30 phút',
      badgeColor: 'text-emerald-700 bg-emerald-50',
      services: [
        'Thay màn hình OLED & ép kính zin',
        'Thay pin dung lượng chuẩn / bóc máy',
        'Sửa mất nguồn, chập sóng, vô nước',
        'Thay cụm camera, chân sạc Type-C/Lightning',
      ],
    },
    {
      id: 2,
      title: 'Laptop & MacBook',
      sub: 'MacBook Pro/Air M-series, Dell XPS, ThinkPad, Asus...',
      image: '/images/cat-laptop-repair.jpg',
      priceFrom: '250.000đ',
      badge: 'Bảo hành 12–24T',
      badgeColor: 'text-blue-700 bg-blue-50',
      services: [
        'Sửa nguồn IC nguồn, bo mạch mainboard',
        'Nâng cấp ổ cứng NVMe Gen 4 & RAM bus cao',
        'Thay cụm phím, pin zin, hàn bản lề gãy',
        'Vệ sinh tra keo tản nhiệt gốm Thermal Grizzly',
      ],
    },
    {
      id: 3,
      title: 'Máy Tính Bảng (Tablet)',
      sub: 'iPad Pro M4/M2, iPad Air, Galaxy Tab S-series...',
      image: '/images/cat-tablet-repair.jpg',
      priceFrom: '400.000đ',
      badge: 'Phòng sạch ép chân không',
      badgeColor: 'text-orange-700 bg-orange-50',
      services: [
        'Tách kính và ép màn hình công nghệ OCA',
        'Thay cell pin dung lượng cao chứng nhận CE',
        'Khắc phục cong vỏ nhôm, gãy socket cáp sạc',
        'Xử lý lỗi treo logo táo, mất Face ID / True Tone',
      ],
    },
    {
      id: 4,
      title: 'PC Gaming & Máy Bộ Đồ Họa',
      sub: 'Workstation, PC gaming Intel Core / AMD Ryzen...',
      image: '/images/cat-pc-repair.jpg',
      priceFrom: '200.000đ',
      badge: 'Hỗ trợ tận nơi',
      badgeColor: 'text-slate-800 bg-slate-100',
      services: [
        'Cứu dữ liệu ổ cứng bad sector chuyên sâu',
        'Xử lý màn hình xanh (BSOD), đơ giật, tụt FPS',
        'Bảo dưỡng hệ thống tản nhiệt nước Custom / AIO',
        'Sửa bo mạch nguồn, card đồ họa VGA rời',
      ],
    },
    {
      id: 5,
      title: 'Đồng Hồ Thông Minh (Smartwatch)',
      sub: 'Apple Watch Ultra / Series, Samsung Galaxy Watch...',
      image: '/images/cat-watch-repair.jpg',
      priceFrom: '300.000đ',
      badge: 'Kiểm tra áp suất kháng nước',
      badgeColor: 'text-emerald-700 bg-emerald-50',
      services: [
        'Ép kính cong sapphire Apple Watch',
        'Thay pin zin nguyên bản hiển thị 100% dung lượng',
        'Sửa nút Digital Crown, cảm ứng liệt góc',
        'Chạy keo chống nước áp suất cao tiêu chuẩn 5ATM',
      ],
    },
    {
      id: 6,
      title: 'Tai Nghe & Thiết Bị Âm Thanh',
      sub: 'AirPods Pro 2, AirPods Max, Sony WH-1000XM, Marshall...',
      image: '/images/cat-audio-repair.jpg',
      priceFrom: '250.000đ',
      badge: 'Pin chính hãng',
      badgeColor: 'text-purple-700 bg-purple-50',
      services: [
        'Thay pin tai đơn lẻ (L/R) & pin hộp sạc (dock)',
        'Sửa màng loa rè, mất tính năng chống ồn chủ động ANC',
        'Vệ sinh sóng siêu âm khử khuẩn màng lọc âm thanh',
        'Khắc phục lỗi mất kết nối Bluetooth, không nhận micro',
      ],
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Tiếp Nhận & Ký Tên Linh Kiện',
      desc: 'Khách hàng tự tay ký tên lên màn hình, pin, mainboard. Nhận phiếu tiếp nhận in mã vạch theo dõi minh bạch.',
      icon: Calendar,
      tag: 'Minh bạch 100%',
      color: 'text-blue-400',
      bg: 'bg-blue-500/20',
    },
    {
      step: '02',
      title: 'Đo Kiểm Pan Bệnh & Báo Giá',
      desc: 'KTV dùng đồng hồ đo xung, test linh kiện và báo giá niêm yết trọn gói. Khách không đồng ý không mất khoản phí nào.',
      icon: Search,
      tag: 'Miễn phí 100%',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/20',
    },
    {
      step: '03',
      title: 'Phân Bổ KTV Đúng Chuyên Môn',
      desc: 'Hệ thống tự động điều phối cho KTV đúng dòng máy: Chuyên viên Apple, Android hoặc Laptop chuyên sâu.',
      icon: Users,
      tag: 'Đúng tay nghề',
      color: 'text-violet-400',
      bg: 'bg-violet-500/20',
    },
    {
      step: '04',
      title: 'Sửa Chữa Trực Tiếp & KCS 12 Bước',
      desc: 'Khách ngồi quan sát KTV thao tác qua vách kính. Sau khi sửa, máy phải vượt qua 12 tiêu chí kiểm định nghiêm ngặt.',
      icon: Wrench,
      tag: 'Xem trực tiếp',
      color: 'text-orange-400',
      bg: 'bg-orange-500/20',
    },
    {
      step: '05',
      title: 'Bàn Giao Máy & Kích Hoạt Bảo Hành',
      desc: 'Khách test mọi chức năng hài lòng mới thanh toán. Kích hoạt bảo hành điện tử 6–24 tháng tra cứu bằng số điện thoại.',
      icon: ShieldCheck,
      tag: 'Bảo hành 24T',
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/20',
    },
  ];

  const customerReviews = [
    {
      name: 'Anh Nguyễn Thành Long',
      role: 'Chủ doanh nghiệp · Cầu Giấy, HN',
      service: 'Sửa MacBook Pro M1 16"',
      rating: 5,
      date: '15/09/2026',
      avatar: '/images/avatar-customer-long.jpg',
      content:
        'MacBook vô nước tưởng hỏng mainboard, được KTV xử lý trong 2 tiếng, cứu trọn vẹn dữ liệu hợp đồng. Rất hài lòng với sự tận tâm và minh bạch!',
    },
    {
      name: 'Chị Trần Thảo My',
      role: 'Content Creator · Q.10, TP.HCM',
      service: 'Ép kính iPhone 15 Pro Max',
      rating: 5,
      date: '18/09/2026',
      avatar: '/images/avatar-customer-my.jpg',
      content:
        'Nơi khác báo thay cụm màn 5 triệu. Qua đây được thợ ép lại kính zin hơn 800k. Ngồi phòng mát quan sát trực tiếp, cảm ứng mượt y như máy mới!',
    },
    {
      name: 'Anh Lê Hoàng Dũng',
      role: 'Lập trình viên · Đống Đa, HN',
      service: 'Nâng cấp SSD & Vệ sinh Dell XPS',
      rating: 5,
      date: '20/09/2026',
      avatar: '/images/avatar-customer-dung.jpg',
      content:
        'Thích nhất tính năng tra cứu đơn hàng real-time. Ngồi công ty xem được KTV nhận máy, đo đạc kết quả ra sao, linh kiện xuất kho lúc nào. Quá xịn!',
    },
    {
      name: 'Chị Đặng Thu Hà',
      role: 'Marketing Lead · Ba Đình, HN',
      service: 'Thay màn hình iPhone 14 Pro OLED',
      rating: 5,
      date: '21/09/2026',
      avatar: '/images/avatar-customer-ha.jpg',
      content:
        'Màn hình hiển thị màu sắc chuẩn xác, True Tone và 120Hz mượt mà. Được ký tên lên từng linh kiện bóc máy nên cực kỳ yên tâm, không sợ tráo đồ.',
    },
    {
      name: 'Anh Phạm Minh Quân',
      role: 'Kỹ sư công trình · Bình Thạnh, HCM',
      service: 'Thay pin Pisen iPhone 13 Pro Max',
      rating: 5,
      date: '22/09/2026',
      avatar: '/images/avatar-customer-quan.jpg',
      content:
        'Pin dùng cả ngày on screen 9 tiếng mát rượi, không hề báo bảo trì. Thợ thay lấy ngay trong 20 phút, bảo hành điện tử 12 tháng tra bằng SĐT tiện lợi.',
    },
    {
      name: 'Anh Vũ Đức Anh',
      role: 'Game Streamer · Cầu Giấy, HN',
      service: 'Sửa nguồn & Vệ sinh PC Gaming',
      rating: 5,
      date: '23/09/2026',
      avatar: '/images/avatar-customer-ducanh.jpg',
      content:
        'Dàn PC sập nguồn giữa lúc livestream, đem qua được KTV bắt bệnh thay tụ lọc nguồn và tra keo xịn, máy chạy êm ru không còn kêu to hay nóng nữa.',
    },
    {
      name: 'Chị Hoàng Khánh Linh',
      role: 'Dược sĩ · Hai Bà Trưng, HN',
      service: 'Ép kính Apple Watch Series 8',
      rating: 5,
      date: '23/09/2026',
      avatar: '/images/avatar-customer-linh.jpg',
      content:
        'Đồng hồ va đập nứt kính góc, thợ bóc tách ép keo OCA viền phẳng lì, chống nước thử áp suất đạt chuẩn. Dịch vụ chuyên nghiệp vượt mong đợi!',
    },
    {
      name: 'Anh Ngô Quốc Bảo',
      role: 'Nhiếp ảnh gia · Quận 1, TP.HCM',
      service: 'Thay cụm sạc Type-C iPad Pro M2',
      rating: 5,
      date: '24/09/2026',
      avatar: '/images/avatar-customer-long.jpg',
      content:
        'Cổng sạc chập chờn không nhận truyền file máy ảnh. KTV đo mạch xử lý đúng 45 phút lấy liền, chi phí niêm yết rõ ràng không phát sinh thêm khoản nào.',
    },
  ];

  const commitments = [
    { icon: ShieldCheck, text: 'Linh kiện chính hãng nguyên seal, đền gấp đôi nếu phát hiện tráo đổi', color: 'text-emerald-400' },
    { icon: Eye, text: 'Quan sát trực tiếp toàn bộ thao tác sửa chữa tại bàn kỹ thuật', color: 'text-blue-400' },
    { icon: ThumbsUp, text: 'Hoàn tiền 100% nếu thiết bị tái phát lỗi sau thời gian bảo hành', color: 'text-violet-400' },
    { icon: Cpu, text: 'Cho mượn máy dự phòng miễn phí nếu máy cần giữ qua đêm để kiểm tra sâu', color: 'text-orange-400' },
  ];

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setLoadingServices(true);
      const res = await servicesApi.getAll({ limit: 8 });
      const list = res?.data?.data || res?.data || [];
      setServices(Array.isArray(list) ? list : []);
    } catch (err) {
      console.warn('Lỗi tải danh mục dịch vụ:', err.message);
    } finally {
      setLoadingServices(false);
    }
  };

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (!trackKeyword.trim()) return;
    navigate(`/tracking?q=${encodeURIComponent(trackKeyword.trim())}`);
  };

  const handleQuickBookingSubmit = (e) => {
    e.preventDefault();
    navigate(getBookingUrl({
      category: quickDevice,
      phone: quickPhone || user?.phone || '',
      issue: quickIssue
    }));
  };

  const hotline = settings.store_hotline || '1900 6868';
  const promoBadge = settings.hero_promo_badge || 'Trung Tâm Sửa Chữa Thiết Bị Số Chuẩn ESD Quốc Tế';
  const branches = Array.isArray(settings.branches) && settings.branches.length > 0 ? settings.branches : [];

  return (
    <div className="bg-white text-slate-800">
      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 1 — HERO WITH REAL WORKSHOP BACKGROUND & QUICK BOOKING
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[600px] lg:min-h-[650px] flex items-center overflow-hidden">
        {/* Real photo background of the technician workshop */}
        <img
          src="/images/hero-workshop-new.jpg"
          alt="Xưởng kỹ thuật sửa chữa FixMate"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105"
        />
        {/* Elegant modern dark tech overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/90 to-blue-950/80 backdrop-blur-[1px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 pb-16 lg:pb-16 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              {/* Eyebrow badge (from Admin settings) */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{promoBadge}</span>
              </div>

              {/* Main Headline (Refined scale, no oversized font-black) */}
              <h1 className="text-2xl sm:text-3xl lg:text-3xl font-bold tracking-tight text-white leading-snug">
                Sửa Chữa Thiết Bị Số <br />
                <span className="text-blue-400">Minh Bạch Trước Mắt</span>
                <span className="text-slate-300 font-semibold"> & </span>
                <span className="text-amber-400">Lấy Ngay 30 Phút</span>
              </h1>

              {/* Subtitle */}
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-xl font-normal">
                Xem trực tiếp kỹ thuật viên thao tác qua vách kính trong suốt · Khách tự tay ký tên lên linh kiện · Bảo hành điện tử 6–24 tháng tra cứu bằng số điện thoại.
              </p>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={getBookingUrl()}
                  className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 group"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đặt Lịch Tiếp Nhận Ngay</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                {isAuthenticated && role === 'Customer' && (
                  <Link
                    to="/customer/orders"
                    className="px-5 py-3.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white font-bold text-sm backdrop-blur-md transition-all flex items-center gap-2 shadow-md shadow-emerald-950/20"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                    <span>Đơn Hàng Của Bạn</span>
                  </Link>
                )}

                <a
                  href={`tel:${hotline.replace(/\s/g, '')}`}
                  className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-md transition-all flex items-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-amber-400" />
                  <span>Hotline: {hotline}</span>
                </a>
              </div>

              {/* Search Bar for Order Tracking */}
              <div className="pt-2 max-w-lg">
                <form
                  onSubmit={handleQuickTrack}
                  className="flex items-center gap-2 p-1.5 rounded-xl bg-white/10 backdrop-blur-md shadow-inner"
                >
                  <div className="flex-1 flex items-center gap-2 px-3 py-1.5">
                    <Search className="w-4 h-4 text-slate-300 shrink-0" />
                    <input
                      type="text"
                      value={trackKeyword}
                      onChange={(e) => setTrackKeyword(e.target.value)}
                      placeholder="Tra cứu tiến độ: Mã đơn RP-2026... hoặc SĐT"
                      className="w-full bg-transparent text-white placeholder-slate-400 text-xs sm:text-sm focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shrink-0 transition-colors shadow"
                  >
                    Tra Cứu
                  </button>
                </form>
              </div>

              {/* Technician On-Duty Strip */}
              <div className="flex items-center gap-3 pt-2 text-xs text-slate-300">
                <img
                  src="/images/vn-chief-tech.jpg"
                  alt="Kỹ sư trưởng"
                  className="w-8 h-8 rounded-full object-cover shadow-sm"
                />
                <div>
                  <span className="text-white font-semibold">KS. Nguyễn Văn Tuấn</span>
                  <span className="text-slate-400 text-[11px] block">Trưởng ca kỹ thuật trực tiếp giám sát hôm nay</span>
                </div>
              </div>
            </div>

            {/* Right — Interactive Quick Booking Form with Modern Vector Tiles */}
            <div className="lg:col-span-5">
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-7 shadow-2xl shadow-slate-950/20 border border-white/80 text-slate-800 relative ring-1 ring-slate-900/5">
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20 shrink-0">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-black text-base sm:text-lg text-slate-900 tracking-tight leading-tight">
                        Đặt Lịch Tiếp Nhận Nhanh
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 whitespace-nowrap">
                        Ưu tiên lấy ngay · <span className="text-blue-600 font-semibold">Giảm 10% phí công</span>
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-2xs shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Online 24/7
                  </span>
                </div>

                <form onSubmit={handleQuickBookingSubmit} className="mt-4 space-y-3.5">
                  {/* Card-Style Device Selector with Sharp Vector Icons */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold text-slate-700">
                        Chọn dòng thiết bị cần kiểm tra:
                      </label>
                      <span className="text-[10px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200/60">
                        Đo kiểm 0đ
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                      {quickDeviceCards.map((item) => {
                        const isSelected = quickDevice === item.id;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setQuickDevice(item.id)}
                            className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-2xl transition-all duration-200 text-center relative cursor-pointer group ${
                              isSelected
                                ? 'bg-blue-50/90 border-2 border-blue-600 text-blue-900 shadow-xs ring-2 ring-blue-500/10 -translate-y-0.5'
                                : 'bg-slate-50/80 hover:bg-slate-100/90 border border-slate-200/80 text-slate-700 hover:border-slate-300 hover:-translate-y-0.5'
                            }`}
                          >
                            {isSelected && (
                              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                                isSelected
                                  ? 'bg-blue-600 text-white shadow-xs shadow-blue-600/30'
                                  : 'bg-white text-slate-600 border border-slate-200/70 group-hover:text-blue-600 group-hover:border-blue-200 shadow-2xs'
                              }`}
                            >
                              <Icon className="w-4.5 h-4.5" />
                            </div>
                            <span
                              className={`text-[11px] mt-1.5 font-bold truncate max-w-full leading-tight ${
                                isSelected ? 'text-blue-700' : 'text-slate-700 group-hover:text-slate-900'
                              }`}
                            >
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Mô tả tình trạng lỗi</label>
                    <div className="relative">
                      <Wrench className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={quickIssue}
                        onChange={(e) => setQuickIssue(e.target.value)}
                        placeholder="VD: Vỡ màn hình, chai pin, không lên nguồn..."
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none border border-slate-200/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all shadow-2xs"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {['Vỡ màn hình', 'Chai pin', 'Không lên nguồn', 'Vào nước'].map((tag) => {
                        const active = quickIssue.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() =>
                              setQuickIssue((prev) => {
                                if (!prev) return tag;
                                if (prev.includes(tag)) {
                                  return prev
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter((s) => s !== tag)
                                    .join(', ');
                                }
                                return `${prev}, ${tag}`;
                              })
                            }
                            className={`px-2 py-0.5 rounded-lg text-[10.5px] font-semibold border transition-colors ${
                              active
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-700'
                            }`}
                          >
                            {active ? `✓ ${tag}` : `+ ${tag}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-700">
                        Số điện thoại liên hệ <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] text-slate-400 font-normal">KTV gọi lại trong 5p</span>
                    </div>
                    <div className="relative">
                      <PhoneCall className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        required
                        value={quickPhone}
                        onChange={(e) => setQuickPhone(e.target.value)}
                        placeholder="Nhập số điện thoại của bạn..."
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none border border-slate-200/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="pt-1.5">
                    <button
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.99] text-white font-bold text-xs sm:text-sm rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-md shadow-blue-600/25 cursor-pointer group"
                    >
                      <Calendar className="w-4 h-4 text-blue-200" />
                      <span>Xác Nhận Đặt Lịch Tiếp Nhận</span>
                      <ArrowRight className="w-4 h-4 text-blue-200 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                    <p className="text-[11px] text-center text-slate-400 mt-2 flex items-center justify-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Kỹ thuật viên liên hệ xác nhận trong 5 phút sau khi gửi yêu cầu</span>
                    </p>
                  </div>
                </form>

                {/* Branch quick pills */}
                <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1.5 font-medium text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    {branches.length || 3} Chi nhánh Hà Nội & TP.HCM
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold border border-emerald-200/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Mở cửa (08:00 - 21:00)
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 2 — STATS COUNTER STRIP (BORDERLESS FLAT DESIGN)
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              {
                num: '15.000+',
                label: 'Ca Sửa Chữa Hoàn Tất',
                sub: 'Số liệu tích lũy từ 2018',
                icon: ShieldCheck,
                color: 'text-blue-600',
                bg: 'bg-blue-50',
              },
              {
                num: '99.2%',
                label: 'Khách Hàng Hài Lòng',
                sub: 'Đánh giá 5 sao thực tế',
                icon: Star,
                color: 'text-amber-500',
                bg: 'bg-amber-50',
              },
              {
                num: '30 Phút',
                label: 'Lấy Máy Ngay Tại Chỗ',
                sub: 'Thay pin & màn hình phổ thông',
                icon: Zap,
                color: 'text-orange-500',
                bg: 'bg-orange-50',
              },
              {
                num: '24 Tháng',
                label: 'Bảo Hành Điện Tử',
                sub: 'Tra cứu theo số điện thoại',
                icon: Award,
                color: 'text-emerald-600',
                bg: 'bg-emerald-50',
              },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50/70 hover:bg-slate-100/70 transition-colors">
                <div className={`w-11 h-11 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className={`text-xl sm:text-2xl font-black ${stat.color} leading-none tracking-tight`}>
                    {stat.num}
                  </div>
                  <div className="text-xs font-bold text-slate-800 mt-1">{stat.label}</div>
                  <div className="text-[11px] text-slate-400">{stat.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 3 — REAL WORKSHOP & STORE ENVIRONMENT (REAL PHOTOS)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 bg-gradient-to-b from-white via-slate-50/50 to-white bg-subtle-dots">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Cơ Sở Vật Chất Chuẩn Mực</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Không Gian Sửa Chữa Minh Bạch & Hiện Đại
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed font-normal">
              Mọi quy trình từ tiếp nhận máy, đo kiểm pan bệnh vi mạch đến bàn giao đều diễn ra công khai, khách hàng trực tiếp kiểm tra và quan sát.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                image: '/images/vn-store-reception.jpg',
                badge: 'Quầy Tiếp Nhận & Tư Vấn',
                title: 'Không Gian Tiếp Đón Tiện Nghi',
                desc: 'Khách hàng lấy số thứ tự, thưởng thức trà nước trong phòng máy lạnh và nhận biên bản bàn giao có mã vạch định danh.',
                check: 'Kiểm tra pan bệnh & báo giá miễn phí 100%',
              },
              {
                image: '/images/technician-microscope.jpg',
                badge: 'Bàn Kỹ Thuật Vi Mạch',
                title: 'Kính Hiển Vi & Trạm Hàn Chuyên Dụng',
                desc: 'Trang bị kính hiển vi quang học 20x, trạm hàn JBC kiểm soát nhiệt độ và thảm silicon chống tĩnh điện ESD an toàn tuyệt đối.',
                check: 'Khách ngồi quan sát KTV thao tác qua vách kính',
              },
              {
                image: '/images/vn-handover-customer.jpg',
                badge: 'Đồng Kiểm Bàn Giao',
                title: 'Nghiệm Thu 12 Tiêu Chí Chất Lượng',
                desc: 'Kỹ thuật viên cùng khách hàng đồng kiểm từng chức năng, dán tem niêm phong QR và bàn giao linh kiện cũ mang về.',
                check: 'Khách hoàn toàn ưng ý mới tiến hành thanh toán',
              },
            ].map((facility, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col group"
              >
                <div className="relative h-48 sm:h-52 overflow-hidden bg-slate-100">
                  <img
                    src={facility.image}
                    alt={facility.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-900/80 text-white backdrop-blur-sm">
                    {facility.badge}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {facility.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed mt-1.5">
                      {facility.desc}
                    </p>
                  </div>
                  <div className="pt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                    <Check className="w-4 h-4 shrink-0 text-emerald-500" />
                    <span>{facility.check}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 4 — 6 DEVICE CATEGORIES (BORDERLESS CLEAN CARDS)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 bg-gradient-to-b from-slate-50 via-blue-50/20 to-slate-50 bg-subtle-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white text-slate-700 text-xs font-semibold shadow-2xs">
              <Wrench className="w-3.5 h-3.5 text-blue-600" />
              <span>Chuyên Môn Hóa Từng Dòng Máy</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Danh Mục Thiết Bị Tiếp Nhận Sửa Chữa
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto font-normal">
              Đội ngũ kỹ thuật viên được đào tạo chứng chỉ chuyên sâu độc lập theo từng thương hiệu và chủng loại phần cứng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {deviceCategories.map((dev) => (
              <div
                key={dev.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Real Device Repair Photo */}
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img
                      src={dev.image}
                      alt={dev.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                    <span className={`absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-lg ${dev.badgeColor} bg-white/95 backdrop-blur-sm`}>
                      {dev.badge}
                    </span>
                    <h3 className="absolute bottom-3 left-4 text-base font-black text-white drop-shadow-md">
                      {dev.title}
                    </h3>
                  </div>

                  {/* Body Content */}
                  <div className="p-5">
                    <p className="text-xs text-slate-500 font-medium">{dev.sub}</p>

                    <div className="mt-4 space-y-2">
                      {dev.services.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer action */}
                <div className="px-5 pb-5 pt-2 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Giá từ</span>
                    <strong className="text-base font-black text-blue-600">{dev.priceFrom}</strong>
                  </div>
                  <Link
                    to={getBookingUrl({ category: dev.id })}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm group-hover:bg-blue-600"
                  >
                    <span>Đặt Lịch Ngay</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 5 — 5-STEP WORKFLOW (CLEAN TECH AMBIENT BACKGROUND)
      ═══════════════════════════════════════════════════════════════════ */}
      <section
        className="py-12 sm:py-16 text-white relative overflow-hidden"
        style={{ backgroundImage: "url('/images/bg-circuit-tech.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        {/* Dark overlay to ensure readability + color tint */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-900/80 to-blue-950/90 pointer-events-none" />
        {/* Soft radial glows on top of overlay */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/8 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center space-y-2 mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-500/15 text-blue-300 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5 text-blue-400" />
              <span>Chuẩn Hóa Khép Kín</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              5 Bước Sửa Chữa Minh Bạch Tuyệt Đối
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto font-normal">
              Không tráo đồ, không báo sai pan bệnh. Mọi tiến trình đều được gửi tin nhắn cập nhật trạng thái thời gian thực.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {workflowSteps.map((st, idx) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.step}
                  className="relative bg-slate-800/70 border border-slate-700/60 hover:border-blue-500/50 p-5 rounded-2xl flex flex-col justify-between hover:bg-slate-800/95 transition-all shadow-md group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl font-black font-mono text-blue-400">{st.step}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-slate-300">
                        {st.tag}
                      </span>
                    </div>
                    <div className={`w-10 h-10 rounded-xl ${st.bg} ${st.color} flex items-center justify-center mb-3 group-hover:scale-105 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1.5">{st.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{st.desc}</p>
                  </div>

                  {idx < 4 && (
                    <div className="hidden lg:flex absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 w-5 h-5 rounded-full bg-blue-600 text-white items-center justify-center shadow-md">
                      <ChevronRight className="w-3 h-3" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 6 — TRANSPARENT PRICING FROM SYSTEM (CLEAN FLAT CARDS)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 bg-gradient-to-b from-white via-slate-50/60 to-white bg-subtle-dots">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Báo Giá Trọn Gói · Không Phát Sinh</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Bảng Giá Dịch Vụ Phổ Biến Lấy Ngay
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-normal">
                Giá đã bao gồm tiền linh kiện bóc máy, công thợ tháo lắp và bảo hành điện tử chính thức.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-blue-600 text-xs font-bold transition-colors self-start md:self-auto shrink-0"
            >
              <span>Xem toàn bộ bảng giá</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingServices ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Đang tải danh sách dịch vụ...
            </div>
          ) : services.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {services.map((srv) => {
                const visual = getServiceCardVisuals(srv);
                const IconComponent = visual.icon;

                return (
                  <div
                    key={srv.id}
                    className="group relative bg-white rounded-3xl p-5 border border-slate-200/80 hover:border-blue-400/80 shadow-xs hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    {/* Top Accent Gradient Bar on Hover */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Top Header & Info */}
                    <div className="space-y-3">
                      {/* Category Badge & Duration */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${visual.iconBg}`}>
                            <IconComponent className="w-3.5 h-3.5" />
                          </div>
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${visual.badgeColor} truncate`}>
                            {srv.category?.category_name || 'Dịch vụ'}
                          </span>
                        </div>

                        <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-full shrink-0">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {srv.estimated_time_minutes || 60}p
                        </span>
                      </div>

                      {/* Service Name */}
                      <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-blue-600 transition-colors">
                        {srv.service_name}
                      </h4>

                      {/* Reassurance Tags */}
                      <div className="space-y-1.5 pt-0.5 border-t border-slate-100/70">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate">{visual.tagline}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Bảo hành {visual.warranty}</span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom: Pricing & Call to Action */}
                    <div className="mt-5 pt-3.5 border-t border-slate-100 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                            Giá niêm yết
                          </div>
                          <div className="text-lg sm:text-xl font-black text-blue-600 tracking-tight mt-0.5">
                            {formatCurrency(srv.base_price)}
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md">
                          Đã gồm VAT
                        </span>
                      </div>

                      <Link
                        to={getBookingUrl({ serviceId: srv.id, serviceName: srv.service_name })}
                        className="w-full py-2.5 px-4 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white group-hover:bg-blue-600 group-hover:text-white font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 border border-blue-200/70 group-hover:border-blue-600 shadow-2xs group-hover:shadow-md group-hover:shadow-blue-500/20"
                      >
                        <span>Đặt Lịch Hẹn</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center bg-slate-50 rounded-2xl">
              <Package className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500">Đang đồng bộ dữ liệu dịch vụ từ hệ thống...</p>
              <Link to="/services" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline">
                Xem trang bảng giá đầy đủ <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION: MIDDLE PROMO CTA BANNER (HIGH-TECH CIRCUIT CARD)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-8 sm:py-12 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="relative rounded-3xl py-12 sm:py-14 px-6 sm:px-14 overflow-hidden border border-blue-400/30 shadow-xl shadow-slate-900/10 transition-all duration-300"
            style={{
              backgroundImage: "url('/images/bg-circuit-tech.jpg')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Dark sapphire overlay ensuring high contrast, perfect text readability and depth */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-blue-950/90 to-indigo-950/95 pointer-events-none" />

            {/* High-tech ambient lighting orbs */}
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-36 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
              {/* Left: Icon & headline */}
              <div className="flex-1 space-y-4 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 backdrop-blur-md text-blue-200 text-[11px] font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full">
                  <Zap className="w-3 h-3 text-amber-300" />
                  <span>Hỗ Trợ Nhanh · Ưu Đãi Trực Tuyến</span>
                </div>

                <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white leading-tight">
                  Cần Sửa Máy Lấy Ngay?<br />
                  <span className="text-amber-400 drop-shadow-sm">Kiểm Tra Pan Bệnh Miễn Phí 100%</span>
                </h2>

                <p className="text-slate-200 text-xs sm:text-sm max-w-lg mx-auto lg:mx-0 leading-relaxed font-normal">
                  Đặt hẹn trước để được ưu tiên ca sửa, KTV chuẩn bị sẵn linh kiện zin bóc máy trước khi bạn đến cửa hàng.
                </p>

                {/* Stat chips */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
                  <span className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/15 text-white text-[11px] font-medium px-3.5 py-1.5 rounded-full hover:bg-white/15 transition-colors">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Bảo hành 6–24 tháng
                  </span>
                  <span className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/15 text-white text-[11px] font-medium px-3.5 py-1.5 rounded-full hover:bg-white/15 transition-colors">
                    <Clock className="w-3.5 h-3.5 text-cyan-300" />
                    Lấy ngay 30 phút
                  </span>
                  <span className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/15 text-white text-[11px] font-medium px-3.5 py-1.5 rounded-full hover:bg-white/15 transition-colors">
                    <BadgeCheck className="w-3.5 h-3.5 text-amber-300" />
                    Linh kiện chính hãng
                  </span>
                </div>
              </div>

              {/* Right: CTA buttons */}
              <div className="flex flex-col items-center gap-3 shrink-0">
                <Link
                  to={getBookingUrl()}
                  className="px-7 py-3.5 rounded-xl bg-white hover:bg-blue-50 text-blue-700 font-bold text-sm shadow-md shadow-black/10 active:scale-[0.98] transition-all flex items-center gap-2 group w-full sm:w-auto justify-center"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đặt Lịch Tiếp Nhận Ưu Tiên</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href={`tel:${hotline.replace(/\s/g, '')}`}
                  className="px-7 py-3.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/30 text-white font-semibold text-sm backdrop-blur-md active:scale-[0.98] transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
                >
                  <PhoneCall className="w-4 h-4 text-amber-300" />
                  <span>Gọi Ngay {hotline}</span>
                </a>
                <p className="text-slate-300/80 text-[10px] mt-0.5">KTV liên hệ xác nhận trong 5 phút</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 7 — CHIEF ENGINEER & TECHNICAL COMMITMENT (HIGH-TECH LAB BG)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-14 sm:py-20 text-white relative overflow-hidden bg-slate-950">
        {/* Background circuit board image with soft focus and calibrated opacity */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none scale-105 filter blur-[0.5px]"
          style={{ backgroundImage: "url('/images/bg-engineer-commitment.jpg')" }}
        />

        {/* Ambient Dark Navy & Slate Gradient Layers for 100% text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/98 via-slate-950/85 to-slate-950/95 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-transparent to-slate-950/90 pointer-events-none" />

        {/* Subtle luminous ambient glows */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[350px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

        {/* Sleek border divider lines for top and bottom */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            
            {/* Left — Brand Commitment */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 backdrop-blur-md text-blue-200 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
                <span>Cam Kết Chất Lượng {settings.store_name || 'FixMate'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white leading-snug">
                Bảo Vệ Quyền Lợi Tuyệt Đối Cho Thiết Bị Của Bạn
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal max-w-xl">
                Mỗi thiết bị khi rời khỏi bàn kỹ thuật đều trải qua quy trình KCS 12 bước nghiêm ngặt, được dán tem niêm phong điện tử và kích hoạt bảo hành bằng số điện thoại chính chủ.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {commitments.map((c, idx) => {
                  const Icon = c.icon;
                  return (
                    <div
                      key={idx}
                      className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 hover:border-blue-400/40 hover:bg-slate-900 transition-all duration-200 group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-400/20 group-hover:bg-blue-500/25 transition-colors flex items-center justify-center shrink-0">
                        <Icon className={`w-5 h-5 ${c.color}`} />
                      </div>
                      <span className="text-xs text-slate-200 font-medium leading-relaxed mt-0.5">{c.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right — Real Chief Engineer Profile Card with Authentic Photo */}
            <div className="lg:col-span-5 bg-slate-900/85 backdrop-blur-xl border border-slate-700/70 hover:border-blue-400/30 rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl shadow-black/50 relative overflow-hidden transition-all">
              {/* Inner ambient corner glow */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/15 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src="/images/vn-chief-tech.jpg"
                    alt="Kỹ sư trưởng Nguyễn Văn Tuấn"
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-2 ring-blue-400/30 shadow-lg"
                  />
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900 ring-1 ring-emerald-400" title="Đang trực ca" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-blue-500/20 border border-blue-400/30 text-blue-300">
                    Trưởng Bộ Phận Kỹ Thuật
                  </span>
                  <h4 className="text-base sm:text-lg font-black text-white mt-1.5">Kỹ Sư Nguyễn Văn Tuấn</h4>
                  <p className="text-xs text-slate-300 font-medium">10+ năm kinh nghiệm vi mạch Apple & Laptop Gaming</p>
                  <p className="text-[11px] text-emerald-400 font-semibold mt-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Chứng chỉ phần cứng Apple ACTC
                  </p>
                </div>
              </div>

              <div className="relative z-10 p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 backdrop-blur-sm">
                <MessageSquare className="w-4 h-4 text-amber-400 mb-2" />
                <p className="text-xs text-slate-200 italic leading-relaxed">
                  "Chúng tôi cam kết coi máy của khách hàng như tài sản quý giá của chính mình: cẩn trọng trong từng mối hàn vi mạch, đo kiểm đúng pan bệnh thực tế, tuyệt đối không tráo đổi linh kiện."
                </p>
              </div>

              {/* Team Workbench Photo */}
              <div className="relative z-10 rounded-2xl overflow-hidden relative h-32 border border-white/10">
                <img
                  src="/images/vn-techs-bench.jpg"
                  alt="Đội ngũ kỹ thuật viên FixMate"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex items-end p-3">
                  <span className="text-[11px] text-slate-200 font-medium">Đội ngũ kỹ thuật viên chứng chỉ ESD đang trực ca</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 8 — REAL CUSTOMER REVIEWS (AUTHENTIC FACES & STORIES)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 bg-gradient-to-b from-slate-50 via-blue-50/15 to-slate-50 bg-subtle-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Phản Hồi Từ Khách Hàng Thực Tế</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Khách Hàng Nói Gì Sau Khi Sửa Máy Tại {settings.store_name || 'FixMate'}?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto font-normal">
              Hơn 15.000 khách hàng cá nhân và doanh nghiệp đã tin tưởng dịch vụ minh bạch tại {branches.length} chi nhánh.
            </p>
          </div>

          {/* Horizontal Auto-Scroll Marquee Container (Continuous smooth marquee, pauses on hover) */}
          <div className="relative overflow-hidden py-4 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 group">
            <div
              id="reviews-marquee-track"
              className="flex gap-5 animate-marquee group-hover:[animation-play-state:paused]"
            >
              {[...customerReviews, ...customerReviews].map((rev, idx) => (
                <div
                  key={idx}
                  className="w-[310px] sm:w-[335px] shrink-0 bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400/80 shadow-xs hover:shadow-sm transition-all duration-300 p-5 sm:p-5.5 flex flex-col justify-between select-none cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        ))}
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">{rev.date}</span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed font-normal min-h-[4rem] line-clamp-3">
                      "{rev.content}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center gap-3">
                    <img
                      src={rev.avatar}
                      alt={rev.name}
                      className="w-10 h-10 rounded-full object-cover shrink-0 ring-1 ring-slate-100 shadow-2xs"
                    />
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-bold text-slate-900 truncate">{rev.name}</h5>
                      <p className="text-[11px] text-slate-400 truncate">{rev.role}</p>
                      <p className="text-[11px] text-blue-600 font-medium truncate mt-0.5">{rev.service}</p>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 shrink-0 border border-emerald-200/60">
                      Đã xác thực
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real Branches Showcase with Dynamic Branches from Admin Settings */}
          <div className="mt-12 bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              
              {/* Left storefront photo banner */}
              <div className="lg:col-span-5 relative min-h-[240px] overflow-hidden">
                <img
                  src="/images/vn-storefront.jpg"
                  alt="Mặt tiền cơ sở chi nhánh FixMate"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/60 to-transparent p-6 sm:p-8 flex flex-col justify-end text-white">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-300 mb-2">
                    <MapPin className="w-4 h-4 text-blue-400" />
                    <span>Hệ Thống Tiếp Nhận Toàn Quốc</span>
                  </div>
                  <h4 className="text-xl font-black">
                    {branches.length} Chi Nhánh Trực Thuộc
                  </h4>
                  <p className="text-xs text-slate-300 mt-1">Hà Nội & TP. Hồ Chí Minh · Mở cửa {settings.opening_hours || '08:00 – 21:00 mỗi ngày'}</p>
                </div>
              </div>

              {/* Right branches list */}
              <div className="lg:col-span-7 p-6 sm:p-8 space-y-3.5">
                {branches.map((branch, i) => (
                  <div
                    key={branch.id || i}
                    className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50/70 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900">{branch.name}</span>
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded ml-auto">
                          ● {branch.status || 'Đang mở cửa'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{branch.address}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs">
                        {branch.note && <span className="text-slate-400 text-[11px]">{branch.note}</span>}
                        {branch.hotline && (
                          <a href={`tel:${branch.hotline.replace(/\s/g, '')}`} className="text-blue-600 font-bold hover:underline ml-auto">
                            Hotline: {branch.hotline}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 9 — REAL NEWS & TECH ADVICE (EDITORIAL STYLE)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 bg-gradient-to-b from-white via-slate-50/50 to-white bg-subtle-dots">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider">Cẩm Nang Sửa Chữa & Khuyến Mãi</span>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">Tin Tức Công Nghệ Mới Nhất</h2>
            </div>
            <Link
              to="/news"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
            >
              Xem tất cả bài viết <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                slug: 'khuyen-mai-thay-pin-iphone-thang-10',
                category: 'Khuyến mãi',
                catBg: 'bg-orange-500 text-white',
                image: '/images/store-counter-new.jpg',
                title: 'Tháng 10: Ưu đãi thay pin iPhone chính hãng giảm đến 30% — Áp dụng dòng iPhone 12 trở lên',
                date: '01/10/2026',
                readTime: '3 phút đọc',
                views: '1.240 lượt xem',
              },
              {
                slug: 'quy-trinh-kcs-12-buoc-dam-bao-chat-luong',
                category: 'Kiến thức kỹ thuật',
                catBg: 'bg-blue-600 text-white',
                image: '/images/vn-techs-bench.jpg',
                title: 'Quy trình KCS 12 bước kiểm định thiết bị sau sửa chữa — Cam kết chất lượng từng ca máy',
                date: '20/09/2026',
                readTime: '5 phút đọc',
                views: '2.180 lượt xem',
              },
              {
                slug: 'canh-bao-man-hinh-gia-iphone-15',
                category: 'Cảnh báo linh kiện',
                catBg: 'bg-rose-600 text-white',
                image: '/images/genuine-parts.jpg',
                title: 'Cảnh báo màn hình iPhone 15 lô trôi nổi trên thị trường — 5 cách phân biệt màn hình OLED zin tại chỗ',
                date: '10/09/2026',
                readTime: '6 phút đọc',
                views: '3.420 lượt xem',
              },
            ].map((item) => (
              <Link
                key={item.slug}
                to={`/news/${item.slug}`}
                className="group block bg-white rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className={`absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-lg ${item.catBg} shadow-sm`}>
                      {item.category}
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{item.date} · {item.readTime}</span>
                  <span className="text-blue-600 font-semibold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                    Đọc tiếp <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 sm:hidden text-center">
            <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
              Xem tất cả bài viết <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
