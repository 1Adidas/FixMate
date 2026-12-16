import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench,
  MapPin,
  PhoneCall,
  Mail,
  ShieldCheck,
  Clock,
  Award,
  Headphones,
  ArrowRight,
  CheckCircle2,
  Send,
  Sparkles,
  Lock,
  FileCheck,
  Building,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const TRUST_BADGES = [
  {
    icon: ShieldCheck,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50 border-emerald-200/60',
    label: 'Linh Kiện Chuẩn Zin 100%',
    sub: 'Đền bù gấp đôi nếu phát hiện linh kiện nhái',
  },
  {
    icon: Clock,
    color: 'text-blue-500',
    bg: 'bg-blue-50 border-blue-200/60',
    label: 'Lấy Ngay Sau 30 - 45 Phút',
    sub: 'Thay màn hình, thay pin trực tiếp trước mặt khách',
  },
  {
    icon: Award,
    color: 'text-violet-500',
    bg: 'bg-violet-50 border-violet-200/60',
    label: 'Bảo Hành Điện Tử 6 - 24 Tháng',
    sub: 'Tra cứu theo số điện thoại trên toàn quốc',
  },
  {
    icon: Headphones,
    color: 'text-amber-500',
    bg: 'bg-amber-50 border-amber-200/60',
    label: 'Khám Bệnh & Đo Kiểm Miễn Phí',
    sub: 'Báo giá minh bạch, khách không sửa không mất phí',
  },
];

const SERVICES_LINKS = [
  ['Sửa chữa điện thoại iPhone', '/services'],
  ['Thay màn hình Samsung & Xiaomi', '/services'],
  ['Sửa laptop & MacBook chuyên sâu', '/services'],
  ['Thay pin chuẩn dung lượng bóc máy', '/services'],
  ['Ép kính màn hình chân không', '/services'],
  ['Cứu dữ liệu & sửa mainboard', '/services'],
];

const UTILITY_LINKS = [
  ['Bảng giá niêm yết trọn gói', '/services'],
  ['Đặt lịch sửa chữa trực tuyến', '/booking'],
  ['Tra cứu tiến độ đơn hàng', '/tracking'],
  ['Cẩm nang & Mẹo sử dụng', '/news'],
  ['Quy trình KCS 12 tiêu chí', '/news/quy-trinh-kcs-12-buoc-dam-bao-chat-luong'],
  ['Chính sách bảo hành điện tử', '/news/ra-mat-he-thong-bao-hanh-dien-tu'],
];

export const PublicFooter = () => {
  const { settings } = useSettings();
  const { isAuthenticated, role } = useAuth();
  const isCustomer = isAuthenticated && role === 'Customer';
  const [callbackPhone, setCallbackPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const utilityLinks = useMemo(() => {
    return [
      ['Bảng giá niêm yết trọn gói', '/services'],
      ['Đặt lịch sửa chữa trực tuyến', isCustomer ? '/customer/booking' : '/booking'],
      ['Tra cứu tiến độ đơn hàng', '/tracking'],
      ...(isCustomer
        ? [
            ['Quản lý đơn sửa của tôi', '/customer/orders'],
            ['Sổ bảo hành điện tử của tôi', '/customer/warranty'],
          ]
        : [
            ['Chính sách bảo hành điện tử', '/news/ra-mat-he-thong-bao-hanh-dien-tu'],
          ]),
      ['Cẩm nang & Mẹo sử dụng', '/news'],
      ['Quy trình KCS 12 tiêu chí', '/news/quy-trinh-kcs-12-buoc-dam-bao-chat-luong'],
    ];
  }, [isCustomer]);

  const hotline = settings?.store_hotline || settings?.hotline || '1900 6868';
  const email = settings?.store_email || 'hotro@fixmate.vn';
  const openingHours = settings?.opening_hours || '08:00 – 21:00 mỗi ngày, kể cả Chủ Nhật & Lễ';
  const branches = Array.isArray(settings?.branches) && settings.branches.length > 0
    ? settings.branches
    : [
        { name: 'Chi nhánh Cầu Giấy (Hà Nội)', address: '123 Cầu Giấy, Q. Cầu Giấy', hotline: '024 7300 6868' },
        { name: 'Chi nhánh Hai Bà Trưng (Hà Nội)', address: '456 Lê Duẩn, Q. Hai Bà Trưng', hotline: '024 7300 6869' },
        { name: 'Chi nhánh Quận 10 (TP.HCM)', address: '789 Cách Mạng Tháng 8, P.15, Q.10', hotline: '028 7300 6868' },
      ];

  const handleCallbackSubmit = (e) => {
    e.preventDefault();
    const phone = callbackPhone.trim();
    if (!phone || phone.length < 9) {
      toast.error('Vui lòng nhập số điện thoại hợp lệ');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      toast.success('Đã tiếp nhận yêu cầu! Kỹ thuật viên sẽ gọi lại cho bạn trong 5 phút.');
      setCallbackPhone('');
      setSubmitting(false);
    }, 500);
  };

  return (
    <footer className="relative overflow-hidden">
      {/* ── Trust Badges Strip (Layered subtle gradient, not flat 1-color) ─── */}
      <div className="bg-gradient-to-r from-slate-50 via-blue-50/20 to-slate-50 border-t border-b border-slate-200/70 bg-subtle-grid relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TRUST_BADGES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-white/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-150 shadow-2xs hover-lift flex items-start gap-3 transition-all"
                >
                  <div className={`w-9 h-9 rounded-xl ${item.bg} ${item.color} flex items-center justify-center shrink-0 border`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-slate-800 leading-snug">{item.label}</h5>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Main Dark Footer (Rich dark gradient with ambient glow) ───────── */}
      <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-400 relative overflow-hidden">
        {/* Soft Ambient Light Glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">

            {/* Brand Block (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-md">
                  <Wrench className="w-4 h-4 text-white" />
                </div>
                <div>
                  <span className="font-bold text-base text-white tracking-tight leading-none block">
                    Fix<span className="text-blue-400">Mate</span>
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium tracking-wider uppercase block mt-0.5">
                    Hệ thống sửa chữa thiết bị số
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Hệ thống tiếp nhận, điều phối và kiểm định chất lượng sửa chữa điện thoại, laptop, thiết bị số theo chuẩn KCS 12 tiêu chí. Minh bạch linh kiện, bảo hành điện tử Cloud toàn quốc.
              </p>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>
                    Tổng đài hỗ trợ: <a href={`tel:${hotline.replace(/\s/g, '')}`} className="font-semibold text-white hover:text-amber-400 transition-colors">{hotline}</a>
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <a href={`mailto:${email}`} className="text-slate-300 hover:text-white transition-colors">{email}</a>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{openingHours}</span>
                </div>
              </div>

              {/* Fast Phone Callback Box */}
              <div className="pt-2">
                <span className="text-[11px] font-semibold text-slate-300 block mb-1.5">
                  Yêu cầu kỹ thuật viên gọi lại tư vấn miễn phí:
                </span>
                <form onSubmit={handleCallbackSubmit} className="flex items-center gap-2">
                  <input
                    type="tel"
                    value={callbackPhone}
                    onChange={(e) => setCallbackPhone(e.target.value)}
                    placeholder="Nhập số điện thoại của bạn..."
                    className="px-3 py-2 rounded-xl bg-slate-800/90 border border-slate-700/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 flex-1 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-shimmer px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl transition-all shrink-0 flex items-center gap-1 shadow-sm active:scale-95"
                  >
                    <span>{submitting ? '...' : 'Gọi Lại'}</span>
                    <Send className="w-3 h-3" />
                  </button>
                </form>
              </div>
            </div>

            {/* Spacer (1 col on large screens) */}
            <div className="hidden lg:block lg:col-span-1" />

            {/* Dịch vụ phổ biến (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Dịch Vụ Nổi Bật
              </h5>
              <ul className="space-y-2 text-xs">
                {SERVICES_LINKS.map(([name, path]) => (
                  <li key={name}>
                    <Link
                      to={path}
                      className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 group"
                    >
                      <span className="w-1 h-1 rounded-full bg-slate-600 group-hover:bg-blue-400 transition-colors shrink-0" />
                      <span className="group-hover:translate-x-0.5 transition-transform">{name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tiện ích & Hỗ trợ (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Tiện Ích & Hỗ Trợ
              </h5>
              <ul className="space-y-2 text-xs">
                {utilityLinks.map(([name, path]) => (
                  <li key={name}>
                    <Link
                      to={path}
                      className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 group"
                    >
                      <span className="w-1 h-1 rounded-full bg-slate-600 group-hover:bg-blue-400 transition-colors shrink-0" />
                      <span className="group-hover:translate-x-0.5 transition-transform">{name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hệ thống chi nhánh (3 cols) */}
            <div className="lg:col-span-3 space-y-3">
              <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Hệ Thống Chi Nhánh
              </h5>
              <ul className="space-y-3 text-xs">
                {branches.map((b, idx) => (
                  <li key={b.id || idx} className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800/60">
                    <p className="font-semibold text-slate-200 text-xs mb-0.5">{b.name}</p>
                    <p className="flex items-start gap-1 text-slate-400 text-[11px] leading-snug">
                      <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-slate-500" />
                      {b.address}
                    </p>
                    {b.hotline && (
                      <a
                        href={`tel:${b.hotline.replace(/\s/g, '')}`}
                        className="inline-flex items-center gap-1 mt-1 text-amber-400 hover:text-amber-300 font-medium transition-colors text-[11px]"
                      >
                        <PhoneCall className="w-2.5 h-2.5" />
                        <span>{b.hotline}</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

        {/* ── Bottom Legal & Certifications Bar ────────────────────────────── */}
        <div className="bg-slate-950/80 border-t border-slate-800/80 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <p>© 2026 {settings?.store_name || 'FixMate'} Technology JSC · GPĐKKD số: 0101234567 do Sở KH&ĐT cấp</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/services" className="hover:text-slate-300 transition-colors">Báo giá niêm yết</Link>
              <Link to="/news" className="hover:text-slate-300 transition-colors">Chính sách bảo hành</Link>
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Đã thông báo Bộ Công Thương
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
