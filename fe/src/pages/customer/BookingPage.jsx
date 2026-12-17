import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Calendar,
  Smartphone,
  Laptop,
  Tablet,
  Watch,
  Monitor,
  Wrench,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  Search,
  Check,
  ShieldCheck,
  MapPin,
  Phone,
  PhoneCall,
  User,
  AlertCircle,
  FileText,
  Sparkles,
  Lock,
  Headphones,
  Printer,
  ChevronRight,
  Copy,
  Tag,
  Percent,
  X,
  Store,
  Home,
  CheckCircle,
  Zap,
  Info,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { ordersApi } from '../../api/orders.api';
import { servicesApi } from '../../api/services.api';
import { brandsApi } from '../../api/brands.api';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency, formatDate, formatLocalDateIso, getApiErrorMessage } from '../../utils/formatters';
import {
  resolveDeviceContext,
  filterAndSortCatalog,
  getSuggestedIssuesByCategory,
  sortBrandsForCategory,
  inferDeviceCategoryFromService,
} from '../../utils/deviceCatalogFilter';
import { validatePhone, validateCustomerName } from '../../utils/bookingValidator';
import toast from 'react-hot-toast';

const TIME_SLOTS = [
  { id: 'morning_early', time: '08:30 - 10:00', label: 'Sáng sớm', badge: 'Vắng khách' },
  { id: 'morning_late', time: '10:00 - 12:00', label: 'Buổi trưa', badge: 'Lấy trước chiều' },
  { id: 'afternoon_early', time: '13:30 - 15:30', label: 'Đầu giờ chiều', badge: 'Phổ biến' },
  { id: 'afternoon_late', time: '15:30 - 17:30', label: 'Cuối giờ chiều', badge: 'Lấy ngay tan ca' },
  { id: 'evening', time: '18:00 - 20:30', label: 'Buổi tối', badge: 'Hỗ trợ muộn' },
];

const STORE_BRANCHES = [
  {
    id: 'cau_giay',
    name: 'Chi nhánh Cầu Giấy',
    address: '123 Cầu Giấy, Q. Cầu Giấy, Hà Nội',
    phone: '024 7300 6868',
    hours: '08:00 - 21:00',
  },
  {
    id: 'le_duan',
    name: 'Chi nhánh Hai Bà Trưng',
    address: '456 Lê Duẩn, Q. Hai Bà Trưng, Hà Nội',
    phone: '024 7300 6869',
    hours: '08:00 - 21:00',
  },
  {
    id: 'q10_hcm',
    name: 'Chi nhánh Quận 10',
    address: '789 Cách Mạng Tháng 8, Quận 10, TP.HCM',
    phone: '028 7300 6868',
    hours: '08:00 - 21:30',
  },
];

const DEVICE_CATEGORY_ICONS = {
  1: Smartphone,
  2: Laptop,
  3: Tablet,
  4: Monitor,
  5: Watch,
  6: Headphones,
};

const SMART_MODEL_SUGGESTIONS = {
  1: {
    Apple: ['iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 14 Pro Max', 'iPhone 13', 'iPhone 12', 'iPhone 11'],
    Samsung: ['Galaxy S24 Ultra', 'Galaxy S23 Ultra', 'Galaxy Z Fold 5', 'Galaxy Z Flip 5', 'Galaxy A54 5G'],
    Xiaomi: ['Xiaomi 14 Ultra', 'Xiaomi 13 Pro', 'Redmi Note 13 Pro', 'POCO F5', 'Xiaomi 12T'],
    Oppo: ['Oppo Find X6 Pro', 'Oppo Reno 11 Pro', 'Oppo Reno 10', 'Oppo A78'],
    default: ['iPhone 15 Pro Max', 'Galaxy S24 Ultra', 'iPhone 14 Pro', 'Xiaomi 13 Pro', 'iPhone 13'],
  },
  2: {
    Apple: ['MacBook Air M2', 'MacBook Pro 14" M3', 'MacBook Air M1', 'MacBook Pro 16"', 'MacBook Pro 13"'],
    Dell: ['Dell XPS 15', 'Dell XPS 13 Plus', 'Dell Inspiron 5510', 'Dell Latitude 7420', 'Dell Vostro 3510'],
    Asus: ['Asus TUF Gaming F15', 'ROG Zephyrus G14', 'Asus ZenBook 14 OLED', 'VivoBook 15'],
    HP: ['HP Envy 13', 'HP Pavilion 15', 'HP Spectre x360', 'HP Omen 16'],
    Lenovo: ['ThinkPad T14 Gen 3', 'Lenovo Legion 5 Pro', 'IdeaPad 5 Pro', 'ThinkBook 14'],
    default: ['MacBook Air M2', 'Dell XPS 15', 'MacBook Pro 14"', 'Asus TUF F15', 'ThinkPad T14'],
  },
  3: {
    Apple: ['iPad Pro 11 M2', 'iPad Pro 12.9 M2', 'iPad Air 5 M1', 'iPad Gen 10', 'iPad Mini 6'],
    Samsung: ['Galaxy Tab S9 Ultra', 'Galaxy Tab S9+', 'Galaxy Tab S8', 'Galaxy Tab A9+'],
    default: ['iPad Pro 11 M2', 'iPad Air 5 M1', 'iPad Gen 10', 'Galaxy Tab S9', 'iPad Mini 6'],
  },
  4: {
    default: ['PC Gaming Core i5/i7', 'Case Văn Phòng Dell Vostro', 'iMac 24 inch M1/M3', 'Màn hình Dell UltraSharp 27"', 'Màn hình LG 27 inch 4K'],
  },
  5: {
    Apple: ['Apple Watch Ultra 2', 'Apple Watch Series 9', 'Apple Watch SE 2', 'Apple Watch Series 8'],
    Samsung: ['Galaxy Watch 6 Classic', 'Galaxy Watch 6', 'Galaxy Watch 5 Pro'],
    default: ['Apple Watch Series 9', 'Apple Watch Ultra 2', 'Galaxy Watch 6', 'Apple Watch SE'],
  },
  6: {
    Apple: ['AirPods Pro 2', 'AirPods 3', 'AirPods Max'],
    Sony: ['Sony WH-1000XM5', 'Sony WF-1000XM5', 'Sony WH-1000XM4'],
    default: ['AirPods Pro 2', 'AirPods 3', 'Sony WH-1000XM5', 'Tai nghe Gaming Razer'],
  },
};

const formatCategoryName = (name) => {
  if (!name) return 'Thiết bị';
  const clean = name.trim();
  if (/laptop/i.test(clean)) return 'Laptop & MacBook';
  if (/điện thoại/i.test(clean)) return 'Điện thoại';
  if (/máy tính bảng|tablet|ipad/i.test(clean)) return 'Máy tính bảng';
  if (/để bàn|pc/i.test(clean)) return 'PC & Máy bàn';
  if (/đồng hồ|smartwatch|watch/i.test(clean)) return 'Smartwatch';
  if (/tai nghe|âm thanh/i.test(clean)) return 'Tai nghe & Âm thanh';
  return clean;
};

export const BookingPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, role } = useAuth();
  const isCustomer = isAuthenticated && role === 'Customer';
  const { settings } = useSettings();

  const branchList = useMemo(() => {
    const rawBranches = settings?.branches;
    const hotline = settings?.hotline;
    if (Array.isArray(rawBranches) && rawBranches.length > 0) {
      return rawBranches.map((b, idx) => ({
        id: b.id || `branch_${idx}`,
        name: b.name || `Chi nhánh ${idx + 1}`,
        address: b.address,
        phone: b.phone || hotline || '1900 6868',
        hours: b.hours || '08:00 - 21:00',
      }));
    }
    return STORE_BRANCHES;
  }, [settings]);

  const [step, setStep] = useState(1);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Danh mục, Hãng & Dịch vụ từ API
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [services, setServices] = useState([]);

  // Form State - Step 1: Thiết Bị
  const [selectedCategoryId, setSelectedCategoryId] = useState(() => {
    const cat = searchParams.get('category');
    return cat ? Number(cat) : 1;
  });
  const [selectedBrandId, setSelectedBrandId] = useState(1);
  const [modelName, setModelName] = useState(searchParams.get('model') || '');
  const [deviceColor, setDeviceColor] = useState('');
  const [passcode, setPasscode] = useState('');

  // Form State - Step 2: Dịch Vụ & Lỗi
  const [selectedServiceIds, setSelectedServiceIds] = useState(() => {
    const sIds = searchParams.get('serviceIds');
    if (sIds) {
      return sIds.split(',').map((id) => Number(id.trim())).filter(Boolean);
    }
    const sId = searchParams.get('serviceId');
    return sId ? [Number(sId)] : [];
  });
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceFilterTab, setServiceFilterTab] = useState('all');
  const [onlyMatchDeviceServices, setOnlyMatchDeviceServices] = useState(true);
  const [issueDescription, setIssueDescription] = useState(searchParams.get('issue') || '');
  const [isUrgent, setIsUrgent] = useState(false);
  const [keepOldParts, setKeepOldParts] = useState(true);

  // Form State - Step 3: Lịch Hẹn & Địa Điểm
  const [receiveMethod, setReceiveMethod] = useState('at_store'); // 'at_store' | 'at_home'
  const [selectedBranch, setSelectedBranch] = useState(STORE_BRANCHES[0].address);

  useEffect(() => {
    if (branchList.length > 0 && (!selectedBranch || !branchList.some((b) => b.address === selectedBranch || b.name === selectedBranch))) {
      setSelectedBranch(branchList[0].address);
    }
  }, [branchList, selectedBranch]);

  const [appointmentDate, setAppointmentDate] = useState(() => {
    return formatLocalDateIso(new Date());
  });
  const [appointmentSlot, setAppointmentSlot] = useState(TIME_SLOTS[0].time);

  // Form State - Step 4: Thông Tin Khách Hàng
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState(user?.address || '');
  const [customerNote, setCustomerNote] = useState('');

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.full_name) setFullName((prev) => prev || user.full_name);
      if (user.phone) setPhone((prev) => prev || user.phone);
      if (user.email) setEmail((prev) => prev || user.email);
      if (user.address) setAddress((prev) => prev || user.address);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoadingInitial(true);
      const [catRes, bndRes, srvRes] = await Promise.all([
        brandsApi.getDeviceCategories().catch(() => ({ data: [] })),
        brandsApi.getBrands().catch(() => ({ data: [] })),
        servicesApi.getAll({ limit: 100 }).catch(() => ({ data: [] })),
      ]);

      const catList = catRes?.data?.data || catRes?.data || [];
      const bndList = bndRes?.data?.data || bndRes?.data || [];
      const srvList = srvRes?.data?.data || srvRes?.data || [];

      setCategories(Array.isArray(catList) ? catList : []);
      setBrands(Array.isArray(bndList) ? bndList : []);
      setServices(Array.isArray(srvList) ? srvList : []);

      // Tự động suy luận loại thiết bị & hãng đầu phù hợp nếu đi từ nút "Đặt sửa" của một dịch vụ cụ thể
      const hasUrlCat = Boolean(searchParams.get('category'));
      const urlFirstServiceId = searchParams.get('serviceId') || searchParams.get('serviceIds')?.split(',')[0];
      if (!hasUrlCat && urlFirstServiceId && Array.isArray(srvList)) {
        const preSrv = srvList.find((s) => String(s.id) === String(urlFirstServiceId.trim()));
        if (preSrv) {
          const inferredCat = inferDeviceCategoryFromService(preSrv);
          setSelectedCategoryId(inferredCat);
          const topBrand = sortBrandsForCategory(bndList, inferredCat)[0];
          if (topBrand) setSelectedBrandId(topBrand.id);
        }
      }
    } catch (err) {
      console.warn('Lỗi tải dữ liệu khởi tạo:', err.message);
    } finally {
      setLoadingInitial(false);
    }
  };

  const selectedBrandObj = useMemo(() => {
    return brands.find((b) => b.id === selectedBrandId) || null;
  }, [brands, selectedBrandId]);

  // Dynamic Model Suggestions based on Category and Brand
  const quickSuggestions = useMemo(() => {
    const catMap = SMART_MODEL_SUGGESTIONS[selectedCategoryId];
    if (!catMap) return SMART_MODEL_SUGGESTIONS[1].default;

    const brandName = selectedBrandObj?.brand_name || '';
    if (brandName && catMap[brandName]) {
      return catMap[brandName];
    }
    return catMap.default || SMART_MODEL_SUGGESTIONS[1].default;
  }, [selectedCategoryId, selectedBrandObj]);

  const toggleService = (srvId) => {
    setSelectedServiceIds((prev) =>
      prev.includes(srvId) ? prev.filter((id) => id !== srvId) : [...prev, srvId]
    );
  };

  const toggleIssueTag = (tagText) => {
    setIssueDescription((prev) => {
      if (!prev) return tagText;
      if (prev.includes(tagText)) {
        return prev
          .split('; ')
          .filter((t) => t.trim() !== tagText.trim())
          .join('; ');
      }
      return `${prev}; ${tagText}`;
    });
  };

  const selectedServicesList = useMemo(() => {
    return services.filter((s) => selectedServiceIds.includes(s.id));
  }, [services, selectedServiceIds]);

  const rawEstimatedCost = useMemo(() => {
    return selectedServicesList.reduce((sum, s) => sum + parseFloat(s.base_price || 0), 0);
  }, [selectedServicesList]);

  const comboDiscount = selectedServicesList.length >= 2 ? rawEstimatedCost * 0.1 : 0;
  const finalEstimatedCost = rawEstimatedCost - comboDiscount;

  const bookingDeviceCtx = useMemo(() => {
    const catObj = categories.find((c) => c.id === selectedCategoryId);
    const bndObj = brands.find((b) => b.id === selectedBrandId);
    return resolveDeviceContext({
      category_id: selectedCategoryId,
      category_name: catObj?.category_name || '',
      brand_name: bndObj?.brand_name || '',
      model_name: modelName,
    });
  }, [categories, brands, selectedCategoryId, selectedBrandId, modelName]);

  // Filter tabs for services in Step 2 (chỉ hiển thị nhóm dịch vụ phù hợp với loại thiết bị đang đặt)
  const serviceCategoriesTabs = useMemo(() => {
    const devicePool = filterAndSortCatalog(services, bookingDeviceCtx, {
      onlyCompatibleType: onlyMatchDeviceServices && Boolean(bookingDeviceCtx.deviceType),
      hideTestItems: true,
    });
    const map = new Map();
    devicePool.forEach((s) => {
      if (s.category?.category_name) {
        map.set(String(s.category_id || s.category.id), s.category.category_name);
      }
    });
    return [
      { id: 'all', name: 'Tất cả dịch vụ' },
      ...Array.from(map.entries()).map(([id, name]) => ({ id, name })),
    ];
  }, [services, bookingDeviceCtx, onlyMatchDeviceServices]);

  useEffect(() => {
    if (
      serviceFilterTab !== 'all' &&
      !serviceCategoriesTabs.some((t) => String(t.id) === String(serviceFilterTab))
    ) {
      setServiceFilterTab('all');
    }
  }, [serviceFilterTab, serviceCategoriesTabs]);

  const displayedBrands = useMemo(
    () => sortBrandsForCategory(brands, selectedCategoryId),
    [brands, selectedCategoryId]
  );

  useEffect(() => {
    if (displayedBrands.length > 0 && !displayedBrands.some((b) => String(b.id) === String(selectedBrandId))) {
      setSelectedBrandId(displayedBrands[0].id);
    }
  }, [displayedBrands, selectedBrandId]);

  const suggestedIssues = useMemo(
    () => getSuggestedIssuesByCategory(bookingDeviceCtx),
    [bookingDeviceCtx]
  );

  const filteredServices = useMemo(() => {
    const tabFiltered = services.filter((srv) => {
      const matchTab =
        serviceFilterTab === 'all' ||
        String(srv.category_id) === String(serviceFilterTab) ||
        String(srv.category?.id) === String(serviceFilterTab);
      return matchTab;
    });
    return filterAndSortCatalog(tabFiltered, bookingDeviceCtx, {
      onlyCompatibleType: onlyMatchDeviceServices && Boolean(bookingDeviceCtx.deviceType),
      searchKeyword: serviceSearch,
      hideTestItems: true,
    });
  }, [services, serviceSearch, serviceFilterTab, bookingDeviceCtx, onlyMatchDeviceServices]);

  const presetDates = useMemo(() => {
    const list = [];
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    for (let i = 0; i < 4; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const iso = formatLocalDateIso(d);
      const label = i === 0 ? 'Hôm nay' : i === 1 ? 'Ngày mai' : i === 2 ? 'Ngày kia' : days[d.getDay()];
      const dayFormatted = `${d.getDate()}/${d.getMonth() + 1}`;
      list.push({ iso, label, dayFormatted });
    }
    return list;
  }, []);

  const handleSubmitBooking = async (e) => {
    if (e) e.preventDefault();

    const nameCheck = validateCustomerName(fullName);
    if (!nameCheck.isValid) {
      toast.error(nameCheck.message);
      setStep(4);
      return;
    }

    const phoneCheck = validatePhone(phone);
    if (!phoneCheck.isValid) {
      toast.error(phoneCheck.message);
      setStep(4);
      return;
    }

    if (!modelName.trim() || modelName.trim().length < 2) {
      toast.error('Vui lòng nhập Tên dòng máy (Ví dụ: iPhone 15 Pro, Dell XPS...)');
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const fullNote = [
        receiveMethod === 'at_store' ? `Cửa hàng: ${selectedBranch}` : `Nhận tại nhà: ${address}`,
        passcode ? `Mật khẩu test: ${passcode}` : 'Không cài mật khẩu',
        keepOldParts ? 'Giữ lại linh kiện cũ' : null,
        isUrgent ? 'ƯU TIÊN LẤY NGAY 30 PHÚT' : null,
        customerNote ? `Ghi chú: ${customerNote}` : null,
      ]
        .filter(Boolean)
        .join(' | ');

      const payload = {
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        model_name: modelName.trim(),
        category_id: selectedCategoryId,
        brand_id: selectedBrandId,
        device_color: deviceColor.trim() || undefined,
        issue_description: issueDescription.trim() || 'Khách yêu cầu đo kiểm pan bệnh tổng quát & tư vấn báo giá trực tiếp',
        service_ids: selectedServiceIds,
        receive_method: receiveMethod,
        appointment_date: appointmentDate,
        appointment_slot: appointmentSlot,
        customer_note: fullNote,
        passcode: passcode.trim() || undefined,
        is_urgent: isUrgent,
      };

      const res = await ordersApi.publicBooking(payload);
      const resultData = res?.data || res;
      setBookingSuccessData(resultData);
      toast.success('Đặt lịch tiếp nhận máy thành công!');
    } catch (err) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Không thể tạo đơn đặt lịch. Vui lòng thử lại'), { duration: 6000 });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyOrderCode = (code) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    toast.success('Đã sao chép mã phiếu hẹn!');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // ──────────────────────────────────────────────────────────────────────────
  // MÀN HÌNH XÁC NHẬN PHIẾU TIẾP NHẬN ĐIỆN TỬ
  // ──────────────────────────────────────────────────────────────────────────
  if (bookingSuccessData) {
    const orderCode =
      bookingSuccessData.order_code ||
      bookingSuccessData.order?.order_code ||
      bookingSuccessData.data?.order_code;

    return (
      <div className="min-h-screen bg-slate-50 bg-subtle-grid py-12 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
            {/* Header Ticket */}
            <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 p-6 sm:p-8 text-white relative">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shrink-0">
                    <Wrench className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                      FixMate Service
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-white">Phiếu Tiếp Nhận Điện Tử</h2>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold self-start sm:self-auto">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Đã Khởi Tạo Thành Công</span>
                </div>
              </div>
            </div>

            {/* Mã Tra Cứu Barcode */}
            <div className="p-6 sm:p-8 text-center bg-blue-50/40 border-b border-dashed border-blue-200/80 space-y-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Mã Phiếu Tiếp Nhận
              </span>
              <div className="flex items-center justify-center gap-2.5">
                <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-blue-700">
                  #{orderCode}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyOrderCode(orderCode)}
                  className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors shadow-2xs"
                  title="Sao chép mã"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
                </button>
              </div>

              <div className="flex justify-center items-center gap-1 font-mono text-[10px] text-slate-400 select-none tracking-widest pt-1">
                ||| | ||||| || |||||| | ||| |||| | ||||| ||||||| | |||
              </div>
              <p className="text-xs text-slate-600 max-w-md mx-auto pt-1 font-normal leading-relaxed">
                Quý khách chỉ cần đọc số điện thoại <strong>{phone}</strong> hoặc mã <strong>#{orderCode}</strong> khi đến chi nhánh để được ưu tiên xử lý không cần chờ đợi.
              </p>
            </div>

            {/* Thông Tin Tóm Tắt */}
            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
                  <div className="flex items-center gap-2 font-semibold text-slate-900 border-b border-slate-200 pb-2">
                    <Smartphone className="w-4 h-4 text-blue-600" />
                    <span>Thiết Bị & Khách Hàng</span>
                  </div>
                  <div className="space-y-1.5 text-slate-600 font-normal">
                    <div className="flex justify-between">
                      <span>Khách hàng:</span>
                      <span className="text-slate-800 font-semibold">{fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Số điện thoại:</span>
                      <span className="text-slate-800 font-semibold">{phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Dòng máy:</span>
                      <span className="text-blue-700 font-semibold">{modelName}</span>
                    </div>
                    <div className="pt-1.5 border-t border-slate-200/50">
                      <span className="text-slate-500">Mô tả sự cố:</span>
                      <p className="text-slate-700 font-normal mt-0.5">{issueDescription}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
                  <div className="flex items-center gap-2 font-semibold text-slate-900 border-b border-slate-200 pb-2">
                    <Calendar className="w-4 h-4 text-indigo-600" />
                    <span>Thời Gian & Chi Nhánh</span>
                  </div>
                  <div className="space-y-1.5 text-slate-600 font-normal">
                    <div className="flex justify-between">
                      <span>Hình thức:</span>
                      <span className="text-slate-800 font-semibold">
                        {receiveMethod === 'at_home' ? 'Giao nhận tại nhà' : 'Tại cửa hàng'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ngày hẹn:</span>
                      <span className="text-slate-800 font-semibold">{formatDate(appointmentDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Khung giờ:</span>
                      <span className="text-blue-700 font-semibold">{appointmentSlot}</span>
                    </div>
                    <div className="pt-1.5 border-t border-slate-200/50">
                      <span className="text-slate-500">Địa chỉ:</span>
                      <p className="text-slate-700 font-normal mt-0.5">
                        {receiveMethod === 'at_store' ? selectedBranch : address}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Kỹ Thuật Viên Tiếp Nhận Đơn (AI Phân Công Tự Động) */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/60 border border-indigo-200/80 space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-indigo-100">
                  <div className="flex items-center gap-2 font-bold text-indigo-950">
                    <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                      <Wrench className="w-3.5 h-3.5" />
                    </div>
                    <span>Kỹ Thuật Viên Phụ Trách (AI Tự Động Điều Phối)</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-indigo-100 text-indigo-700 border border-indigo-200">
                    <Sparkles className="w-3 h-3 text-indigo-600" />
                    <span>Phù hợp chuyên môn</span>
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Kỹ thuật viên:</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {bookingSuccessData?.technician?.full_name || bookingSuccessData?.order?.technician?.full_name || 'Kỹ thuật viên chuyên môn'}
                    </span>
                    <span className="text-[11px] text-indigo-600 font-medium block mt-0.5">
                      {bookingSuccessData?.technician?.specialty || 'Chuyên viên kỹ thuật trực tiếp'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Hotline KTV trực:</span>
                    <span className="font-bold font-mono text-slate-800">
                      {bookingSuccessData?.technician?.phone || bookingSuccessData?.order?.technician?.phone || '1900 6868'}
                    </span>
                    <span className="text-[11px] text-emerald-600 font-medium block mt-0.5">
                      ● Đã sẵn sàng tiếp nhận
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Trạng thái tiếp nhận:</span>
                    <span className="font-semibold text-blue-700 block">
                      Đã phân công trực tiếp
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      KTV sẽ chủ động liên hệ kiểm tra thiết bị khi đến giờ hẹn
                    </span>
                  </div>
                </div>
                {bookingSuccessData?.dispatch_reason && (
                  <div className="text-[11px] text-indigo-900/80 bg-indigo-50/60 p-2 rounded-xl border border-indigo-100/80 font-normal">
                    💡 <em>{bookingSuccessData.dispatch_reason}</em>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-slate-100">
                {isCustomer && (
                  <Link
                    to="/customer/orders"
                    className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Xem Trong Đơn Của Tôi</span>
                  </Link>
                )}
                <Link
                  to={`/tracking?q=${encodeURIComponent(orderCode)}`}
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Theo Dõi Tiến Độ Đơn</span>
                </Link>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4 text-slate-600" />
                  <span>In Phiếu Hẹn</span>
                </button>

                <Link
                  to="/"
                  className="w-full sm:w-auto px-5 py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors text-center"
                >
                  Về Trang Chủ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // MAIN BOOKING INTERFACE
  // ──────────────────────────────────────────────────────────────────────────
  const stepsConfig = [
    { num: 1, title: 'Thiết Bị', subtitle: 'Loại máy & hãng', icon: Smartphone },
    { num: 2, title: 'Dịch Vụ & Lỗi', subtitle: 'Gói sửa hoặc pan bệnh', icon: Wrench },
    { num: 3, title: 'Lịch Hẹn', subtitle: 'Chi nhánh & giờ hẹn', icon: Calendar },
    { num: 4, title: 'Xác Nhận', subtitle: 'Thông tin & nhận mã', icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 bg-subtle-grid pb-24">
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
            <Link to="/services" className="hover:text-white transition-colors">Dịch vụ</Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-white font-medium">Đặt lịch sửa chữa</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 backdrop-blur-md text-[11px] font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                <span>Tiếp nhận ưu tiên — Không cần xếp hàng chờ đợi</span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white leading-tight">
                Đặt Lịch Sửa Chữa & Bảo Hành Trực Tuyến
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 mt-1.5 max-w-xl leading-relaxed font-normal">
                Kỹ thuật viên chuyên nghiệp & linh kiện sẵn sàng trước giờ hẹn. Quan sát trực tiếp toàn bộ quá trình sửa chữa lấy ngay.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15 shrink-0">
              <PhoneCall className="w-4 h-4 text-emerald-400" />
              <div>
                <p className="text-[10px] text-blue-200">Tư vấn trực tiếp:</p>
                <p className="text-xs font-bold text-white tracking-wide">
                  {settings?.store_hotline || settings?.hotline || '1900 6868'}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Trust highlight pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t border-white/15">
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-amber-400/15 border border-amber-400/25 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
              </span>
              <span>Tiếp nhận máy ngay trong 5 phút</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-emerald-400/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              </span>
              <span>Linh kiện Zin 100% · Ký tên bảo đảm</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-blue-400/15 border border-blue-400/25 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-300" />
              </span>
              <span>Miễn phí đo kiểm & tư vấn pan bệnh</span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-5 relative z-20">
        {/* Customer Reassurance & Quick Switch Banner */}
        {isCustomer && (
          <div className="mb-4 p-4 rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-md border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-2">
                  <span>Chào {user?.full_name || 'Quý khách'}!</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold border border-emerald-400/30">
                    Đã tự động điền thông tin
                  </span>
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Bạn có thể tiếp tục biểu mẫu này hoặc chuyển sang Cổng Khách Hàng để chọn nhanh thiết bị bạn đã lưu.
                </p>
              </div>
            </div>
            <Link
              to="/customer/booking"
              className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-xs shrink-0 self-start sm:self-auto"
            >
              <span>Vào Cổng Đặt Lịch Riêng</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* ── Connected Stepper Progress Bar ────────────────────────────── */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-3 sm:p-4 mb-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {stepsConfig.map((s) => {
              const isCurrent = step === s.num;
              const isCompleted = step > s.num;

              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    if (s.num <= step || (s.num === 2 && modelName.trim())) {
                      setStep(s.num);
                    }
                  }}
                  className={`p-3 rounded-2xl text-left transition-all flex items-center gap-3 ${
                    isCurrent
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                      : isCompleted
                      ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                      isCurrent
                        ? 'bg-white/20 text-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isCompleted ? <Check className="w-4 h-4" /> : s.num}
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`block text-xs font-semibold leading-tight truncate ${
                        isCurrent ? 'text-white' : isCompleted ? 'text-emerald-900' : 'text-slate-800'
                      }`}
                    >
                      {s.title}
                    </span>
                    <span
                      className={`text-[10px] block truncate font-normal ${
                        isCurrent ? 'text-blue-100' : isCompleted ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    >
                      {s.subtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* ── Two Column Layout (Form 8 cols + Sticky Sidebar 4 cols) ─────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT FORM (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
              {/* ──────────────────────────────────────────────────────────── */}
              {/* STEP 1: CHỌN THIẾT BỊ */}
              {/* ──────────────────────────────────────────────────────────── */}
              {step === 1 && (
                <div className="space-y-6">
                  <div className="border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-1.5 text-blue-600 font-semibold text-xs uppercase tracking-wider mb-1">
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Bước 1 trên 4</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                      Chọn Loại Thiết Bị & Tên Dòng Máy
                    </h2>
                    <p className="text-xs text-slate-500 font-normal mt-0.5">
                      Kỹ thuật viên sẽ căn cứ vào đây để chuẩn bị trước linh kiện tương thích và dụng cụ bóc tách chuyên dụng
                    </p>
                  </div>

                  {/* 1.1 Loại thiết bị */}
                  <div className="space-y-2.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      1. Chọn nhóm thiết bị cần sửa (*)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {categories.map((cat) => {
                        const isSel = selectedCategoryId === cat.id;
                        const CatIcon = DEVICE_CATEGORY_ICONS[cat.id] || Smartphone;

                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setSelectedCategoryId(cat.id)}
                            className={`p-3.5 rounded-2xl text-left flex items-center gap-3 transition-colors border ${
                              isSel
                                ? 'bg-blue-50/70 border-blue-500 text-blue-900'
                                : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100/80 text-slate-700'
                            }`}
                          >
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                isSel ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200/60'
                              }`}
                            >
                              <CatIcon className="w-4.5 h-4.5" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-semibold block truncate">
                                {formatCategoryName(cat.category_name)}
                              </span>
                              <span className="text-[10px] text-slate-400 block font-normal">
                                {isSel ? 'Đang chọn' : 'Bấm chọn'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 1.2 Thương hiệu */}
                  <div className="space-y-2.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      2. Hãng sản xuất (*)
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {displayedBrands.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBrandId(b.id)}
                          className={`py-2 px-3 rounded-xl text-xs text-center transition-all border ${
                            selectedBrandId === b.id
                              ? 'bg-blue-600 border-blue-600 text-white font-semibold shadow-xs'
                              : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100 text-slate-700 font-medium'
                          }`}
                        >
                          {b.brand_name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 1.3 Model Name & Quick Suggestions */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        3. Tên dòng máy cụ thể (*)
                      </label>
                      <span className="text-[11px] text-blue-600 font-medium flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Gợi ý 1 chạm:
                      </span>
                    </div>

                    <input
                      type="text"
                      required
                      value={modelName}
                      onChange={(e) => setModelName(e.target.value)}
                      placeholder="Ví dụ: iPhone 15 Pro Max, MacBook Air M2, Dell XPS 15, Galaxy S24..."
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm outline-none"
                    />

                    {/* Quick suggestion pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {quickSuggestions.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setModelName(m)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/60 text-slate-600 text-[11px] font-normal transition-colors"
                        >
                          + {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 1.4 Màu sắc & Mật khẩu test */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Màu sắc thiết bị (tùy chọn)
                      </label>
                      <input
                        type="text"
                        value={deviceColor}
                        onChange={(e) => setDeviceColor(e.target.value)}
                        placeholder="Titan Tự Nhiên, Midnight, Bạc, Đen..."
                        className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-xs outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-slate-700">
                          Mật khẩu màn hình (nếu có)
                        </label>
                        <span className="text-[10px] text-slate-400 font-normal">Không bắt buộc</span>
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          placeholder="Mã PIN để test loa, camera sau sửa"
                          className="w-full px-4 py-2.5 pr-8 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-xs outline-none"
                        />
                        <Lock className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Navigation CTA */}
                  <div className="pt-4 flex justify-end border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        if (!modelName.trim()) {
                          toast.error('Vui lòng nhập tên dòng máy cụ thể để tiếp tục');
                          return;
                        }
                        setStep(2);
                      }}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
                    >
                      <span>Tiếp Theo: Chọn Gói Dịch Vụ & Lỗi</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────── */}
              {/* STEP 2: DỊCH VỤ & TRIỆU CHỨNG */}
              {/* ──────────────────────────────────────────────────────────── */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-1.5 text-blue-600 font-semibold text-xs uppercase tracking-wider mb-1">
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Bước 2 trên 4</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                      Chọn Gói Dịch Vụ Sửa Chữa Hoặc Báo Pan Bệnh
                    </h2>
                    <p className="text-xs text-slate-500 font-normal mt-0.5">
                      Báo giá niêm yết công khai trọn gói gồm công thợ và VAT — Tự động giảm ngay 10% khi chọn từ 2 dịch vụ
                    </p>
                  </div>

                  {/* 2.1 Services Filter & Picker */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <span>1. Chọn gói dịch vụ cần làm</span>
                        {selectedServiceIds.length > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                            Đã chọn {selectedServiceIds.length}
                          </span>
                        )}
                      </label>

                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={serviceSearch}
                          onChange={(e) => setServiceSearch(e.target.value)}
                          placeholder="Tìm nhanh dịch vụ (pin, màn...)"
                          className="w-full pl-9 pr-7 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 transition-all"
                        />
                        {serviceSearch && (
                          <button
                            type="button"
                            onClick={() => setServiceSearch('')}
                            className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Category Filter Tabs */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {serviceCategoriesTabs.length > 2 && (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                          {serviceCategoriesTabs.map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setServiceFilterTab(tab.id)}
                              className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all border ${
                                serviceFilterTab === tab.id
                                  ? 'bg-blue-600 border-blue-600 text-white font-semibold shadow-xs'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {tab.name}
                            </button>
                          ))}
                        </div>
                      )}
                      {bookingDeviceCtx.deviceType && (
                        <button
                          type="button"
                          onClick={() => setOnlyMatchDeviceServices((v) => !v)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                            onlyMatchDeviceServices
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {onlyMatchDeviceServices
                            ? `✓ Đúng loại: ${bookingDeviceCtx.deviceTypeLabel}`
                            : `Hiện tất cả (${services.length})`}
                        </button>
                      )}
                    </div>

                    {/* Services Scroll Container */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                      {filteredServices.map((srv) => {
                        const isChecked = selectedServiceIds.includes(srv.id);
                        return (
                          <div
                            key={srv.id}
                            onClick={() => toggleService(srv.id)}
                            className={`p-3.5 rounded-2xl cursor-pointer transition-all border flex items-center justify-between gap-3 ${
                              isChecked
                                ? 'bg-blue-50/80 border-blue-500 text-blue-950 shadow-xs'
                                : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100/70 text-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 transition-colors border ${
                                  isChecked
                                    ? 'bg-blue-600 border-blue-600 text-white'
                                    : 'bg-white border-slate-300 text-transparent'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <span className="text-xs font-semibold block truncate text-slate-900">
                                  {srv.service_name}
                                </span>
                                <span className="text-[10px] text-slate-400 block font-normal">
                                  ⏱️ {srv.estimated_time_minutes || 45} phút • 🛡️ BH 12 tháng
                                </span>
                              </div>
                            </div>

                            <span className="text-xs font-bold text-blue-600 shrink-0">
                              {formatCurrency(srv.base_price)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2.2 Quick Issue Tags */}
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        2. Hoặc chọn nhanh triệu chứng pan bệnh:
                      </label>
                      <span className="text-[10px] text-slate-400 font-normal">Bấm để thêm vào mô tả</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {suggestedIssues.map((issue) => {
                        const isSelected = issueDescription.includes(issue);
                        return (
                          <button
                            key={issue}
                            type="button"
                            onClick={() => toggleIssueTag(issue)}
                            className={`px-3 py-1.5 rounded-xl text-xs transition-all border ${
                              isSelected
                                ? 'bg-indigo-600 border-indigo-600 text-white font-semibold shadow-xs'
                                : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100 text-slate-600 font-normal'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {issue}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2.3 Issue Description Textarea */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      3. Chi tiết tình trạng hư hỏng / Ghi chú cho thợ:
                    </label>
                    <textarea
                      rows={2}
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.target.value)}
                      placeholder="Mô tả cụ thể máy bị rơi vỡ, sập nguồn, dính nước, đã từng sửa chữa ở đâu chưa..."
                      className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-xs resize-none outline-none"
                    />
                  </div>

                  {/* 2.4 Options Checkboxes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={keepOldParts}
                        onChange={(e) => setKeepOldParts(e.target.checked)}
                        className="w-4 h-4 rounded text-blue-600 accent-blue-600 shrink-0"
                      />
                      <span className="text-xs text-slate-700 font-normal">
                        Giữ lại linh kiện cũ đã thay thế để đối chứng
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 hover:bg-amber-100/70 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={isUrgent}
                        onChange={(e) => setIsUrgent(e.target.checked)}
                        className="w-4 h-4 rounded text-amber-600 accent-amber-600 shrink-0"
                      />
                      <span className="text-xs text-amber-900 font-semibold">
                        Xử lý ưu tiên lấy ngay trong 30 - 45 phút
                      </span>
                    </label>
                  </div>

                  {/* Navigation CTA */}
                  <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Bước 1: Thiết Bị</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
                    >
                      <span>Tiếp Theo: Chọn Điểm Hẹn & Giờ</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────── */}
              {/* STEP 3: ĐỊA ĐIỂM & GIỜ HẸN */}
              {/* ──────────────────────────────────────────────────────────── */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-1.5 text-blue-600 font-semibold text-xs uppercase tracking-wider mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Bước 3 trên 4</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                      Chọn Chi Nhánh Hoặc Yêu Cầu Sửa Tận Nơi
                    </h2>
                    <p className="text-xs text-slate-500 font-normal mt-0.5">
                      Đến trực tiếp để quan sát thợ sửa lấy ngay hoặc nhân viên tới tiếp nhận máy niêm phong tại nhà
                    </p>
                  </div>

                  {/* 3.1 Hình thức tiếp nhận */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div
                      onClick={() => setReceiveMethod('at_store')}
                      className={`p-4 rounded-2xl cursor-pointer transition-all border flex items-start gap-3.5 ${
                        receiveMethod === 'at_store'
                          ? 'bg-blue-50/80 border-blue-500 text-blue-950 shadow-xs'
                          : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          receiveMethod === 'at_store' ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        <Store className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900">Mang Máy Đến Cửa Hàng</div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-snug font-normal">
                          Xem trực tiếp kỹ thuật viên thao tác, phòng máy lạnh nước uống miễn phí, nhận máy ngay trong ngày.
                        </p>
                      </div>
                    </div>

                    <div
                      onClick={() => setReceiveMethod('at_home')}
                      className={`p-4 rounded-2xl cursor-pointer transition-all border flex items-start gap-3.5 ${
                        receiveMethod === 'at_home'
                          ? 'bg-blue-50/80 border-blue-500 text-blue-950 shadow-xs'
                          : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          receiveMethod === 'at_home' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        <Home className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900">Giao Nhận / Sửa Tận Nơi</div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-snug font-normal">
                          Kỹ thuật viên mang túi chống sốc & biên bản niêm phong chữ ký tới tận nhà nhận máy.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 3.2 Chọn Chi Nhánh (Nếu chọn tại cửa hàng) */}
                  {receiveMethod === 'at_store' && (
                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        2. Chọn chi nhánh tiếp nhận thuận tiện (*)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {branchList.map((branch) => {
                          const isSelected = selectedBranch === branch.address || selectedBranch === branch.name;
                          return (
                            <div
                              key={branch.id}
                              onClick={() => setSelectedBranch(branch.address)}
                              className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${
                                isSelected
                                  ? 'bg-blue-50/80 border-blue-500 text-blue-950 shadow-xs'
                                  : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-900 mb-1">
                                <MapPin className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                                <span className="truncate">{branch.name}</span>
                              </div>
                              <p className="text-[11px] text-slate-500 leading-snug line-clamp-2 font-normal">
                                {branch.address}
                              </p>
                              <span className="text-[10px] text-emerald-600 font-medium block mt-1.5">
                                🕒 {branch.hours}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 3.3 Chọn Ngày Hẹn */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        3. Chọn ngày tiếp nhận (*)
                      </label>
                      <span className="text-[10px] text-slate-400">Có thể chọn ngày khác</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {presetDates.map((item) => {
                        const isSel = appointmentDate === item.iso;
                        return (
                          <button
                            key={item.iso}
                            type="button"
                            onClick={() => setAppointmentDate(item.iso)}
                            className={`p-3 rounded-xl text-center transition-all border ${
                              isSel
                                ? 'bg-blue-600 border-blue-600 text-white font-semibold shadow-xs'
                                : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100 text-slate-700 font-normal'
                            }`}
                          >
                            <span className="block text-xs">{item.label}</span>
                            <span className={`text-[10px] block mt-0.5 ${isSel ? 'text-blue-100' : 'text-slate-400'}`}>
                              {item.dayFormatted}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3.4 Khung giờ hẹn */}
                  <div className="space-y-2.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      4. Khung giờ hẹn mong muốn (*)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {TIME_SLOTS.map((slot) => {
                        const isSel = appointmentSlot === slot.time;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => setAppointmentSlot(slot.time)}
                            className={`p-3 rounded-xl text-left transition-all border ${
                              isSel
                                ? 'bg-blue-50/80 border-blue-500 text-blue-900 font-semibold shadow-xs'
                                : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold">{slot.time}</span>
                              <span
                                className={`text-[9px] px-2 py-0.5 rounded-full ${
                                  isSel ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {slot.badge}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 block mt-0.5 font-normal">
                              {slot.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Navigation CTA */}
                  <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Bước 2: Dịch Vụ</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
                    >
                      <span>Tiếp Theo: Thông Tin Khách Hàng</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────── */}
              {/* STEP 4: THÔNG TIN KHÁCH HÀNG & XÁC NHẬN */}
              {/* ──────────────────────────────────────────────────────────── */}
              {step === 4 && (
                <div className="space-y-6">
                  <div className="border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-1.5 text-blue-600 font-semibold text-xs uppercase tracking-wider mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Bước 4 trên 4</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                      Thông Tin Khách Hàng Để Cấp Mã Tiếp Nhận
                    </h2>
                    <p className="text-xs text-slate-500 font-normal mt-0.5">
                      Mã phiếu hẹn và hóa đơn bảo hành điện tử sẽ được cấp ngay sau khi xác nhận
                    </p>
                  </div>

                  {user && (
                    <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200/60 flex items-center gap-2 text-xs text-blue-800">
                      <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Đã tự động điền thông tin từ tài khoản của bạn. Bạn có thể sửa đổi nếu cần.</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Họ và tên của bạn (*)
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ví dụ: Trần Văn Nam"
                          className="w-full px-4 py-3 pl-9 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm outline-none"
                        />
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Số điện thoại liên hệ (*)
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Ví dụ: 0912 345 678"
                          className="w-full px-4 py-3 pl-9 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm outline-none"
                        />
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Email (nhận hóa đơn điện tử)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@email.com (tùy chọn)"
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-xs outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Địa chỉ {receiveMethod === 'at_home' ? '(* nhận máy tận nơi)' : '(tùy chọn)'}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required={receiveMethod === 'at_home'}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Số nhà, đường, phường, quận..."
                          className="w-full px-4 py-3 pl-9 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-xs outline-none"
                        />
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Summary Box before submit */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-xs">
                    <div className="font-semibold text-slate-900 border-b border-slate-200/70 pb-2 flex items-center justify-between">
                      <span>Tóm Tắt Phiếu Hẹn:</span>
                      <span className="text-blue-600 font-semibold">{appointmentSlot} • {formatDate(appointmentDate)}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 font-normal">
                      <div>
                        <span>Thiết bị: </span>
                        <strong className="text-slate-800 font-semibold">{modelName}</strong>
                      </div>
                      <div>
                        <span>Hình thức: </span>
                        <strong className="text-slate-800 font-semibold">
                          {receiveMethod === 'at_home' ? 'Giao nhận tại nhà' : 'Tại cửa hàng'}
                        </strong>
                      </div>
                      <div>
                        <span>Dịch vụ: </span>
                        <span className="text-slate-800 font-medium">
                          {selectedServicesList.length > 0
                            ? selectedServicesList.map((s) => s.service_name).join(', ')
                            : 'Đo kiểm pan bệnh tổng quát'}
                        </span>
                      </div>
                      <div>
                        <span>Tạm tính: </span>
                        <strong className="text-blue-700 font-bold">
                          {finalEstimatedCost > 0 ? formatCurrency(finalEstimatedCost) : 'Miễn phí đo kiểm'}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Submit CTA */}
                  <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Bước 3: Lịch Hẹn</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSubmitBooking}
                      disabled={submitting}
                      className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-2"
                    >
                      {submitting ? (
                        <span>Đang Tạo Phiếu Tiếp Nhận...</span>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Xác Nhận Đặt Lịch & Tạo Phiếu</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ──────────────────────────────────────────────────────────── */}
          {/* RIGHT SIDEBAR (4 cols) - STICKY LIVE SUMMARY & TRUST WIDGETS */}
          {/* ──────────────────────────────────────────────────────────── */}
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            {/* Live Appointment Preview Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                    Phiếu Hẹn Dự Kiến
                  </h4>
                </div>
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                  Bước {step}/4
                </span>
              </div>

              <div className="space-y-3 text-xs font-normal text-slate-600">
                {/* Device summary */}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-slate-500">Thiết bị:</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {modelName.trim() || 'Chưa chọn máy'}
                  </span>
                </div>

                {/* Services list with remove tag */}
                <div className="border-t border-slate-100 pt-2.5 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Dịch vụ ({selectedServicesList.length}):</span>
                    {selectedServicesList.length === 0 && (
                      <span className="text-[11px] text-slate-400 italic">Kiểm tra tổng quát</span>
                    )}
                  </div>

                  {selectedServicesList.length > 0 && (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                      {selectedServicesList.map((srv) => (
                        <div
                          key={srv.id}
                          className="flex items-center justify-between text-[11px] p-1.5 rounded-xl bg-slate-50 border border-slate-150"
                        >
                          <span className="truncate max-w-[140px] text-slate-800 font-medium">
                            {srv.service_name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-semibold text-blue-600">
                              {formatCurrency(srv.base_price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleService(srv.id)}
                              className="text-slate-400 hover:text-rose-500 p-0.5"
                              title="Bỏ chọn"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {comboDiscount > 0 && (
                    <div className="flex justify-between items-center text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200/60">
                      <span className="flex items-center gap-1 font-medium">
                        <Percent className="w-3 h-3" />
                        Ưu Đãi Combo 10%:
                      </span>
                      <strong className="font-semibold">-{formatCurrency(comboDiscount)}</strong>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                    <span className="font-semibold text-slate-800">Tổng Chi Phí:</span>
                    <span className="text-base font-bold text-blue-600">
                      {finalEstimatedCost > 0 ? formatCurrency(finalEstimatedCost) : 'Báo sau đo kiểm'}
                    </span>
                  </div>
                </div>

                {/* Appointment time */}
                <div className="border-t border-slate-100 pt-2.5 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Thời gian:</span>
                    <span className="text-slate-800 font-semibold">{appointmentSlot} • {formatDate(appointmentDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Địa điểm:</span>
                    <span className="text-slate-800 font-medium truncate max-w-[170px]" title={receiveMethod === 'at_store' ? selectedBranch : address || 'Nhận tại nhà'}>
                      {receiveMethod === 'at_store' ? selectedBranch : 'Tại nhà'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Real Shop Photo & Guarantees */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200/80">
              <div className="relative">
                <img
                  src="/images/hero-workshop-new.jpg"
                  alt="Đội ngũ kỹ thuật viên FixMate"
                  className="w-full h-32 object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3">
                  <span className="text-[10px] font-medium text-white bg-blue-600/90 backdrop-blur-sm px-2 py-0.5 rounded-lg">
                    Đội ngũ KTV Chuyên Nghiệp
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-2.5 text-xs">
                <h5 className="font-semibold text-slate-800 text-[11px] uppercase tracking-wider">
                  Cam Kết Tại FixMate
                </h5>
                <ul className="space-y-1.5 text-slate-600 font-normal">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Ký tên trực tiếp lên linh kiện trước khi tháo máy.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Xem trực tiếp thao tác tháo lắp qua vách kính.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Đo kiểm pan bệnh miễn phí 100% không phát sinh.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Cloud Warranty Card */}
            <div className="p-4 rounded-3xl bg-gradient-to-tr from-slate-950 via-slate-900 to-blue-950 text-white text-xs space-y-1.5 shadow-sm border border-slate-800">
              <div className="font-semibold flex items-center gap-2 text-blue-400 text-xs">
                <ShieldCheck className="w-4 h-4" />
                <span>Bảo Hành Điện Tử Cloud</span>
              </div>
              <p className="text-slate-300 leading-relaxed text-[11px] font-normal">
                Tất cả ca sửa đều được lưu trữ trên hệ thống máy chủ điện tử. Khách hàng chỉ cần đọc số điện thoại là được bảo hành trên toàn quốc.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
