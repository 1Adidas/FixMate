import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FilePlus2,
  User,
  Smartphone,
  AlertCircle,
  Clock,
  DollarSign,
  CheckCircle2,
  Search,
  KeyRound,
  ArrowRight,
  RotateCcw,
  Camera,
  Upload,
  Trash2,
  Printer,
  BatteryCharging,
  Power,
  PackageCheck,
  Zap,
  UserPlus,
} from 'lucide-react';
import PrintOrderVoucherModal from '../../components/orders/PrintOrderVoucherModal';
import Modal from '../../components/common/Modal';
import { ordersApi } from '../../api/orders.api';
import { brandsApi } from '../../api/brands.api';
import { customersApi } from '../../api/customers.api';
import { usersApi } from '../../api/users.api';
import { uploadApi } from '../../api/upload.api';
import { getApiErrorMessage } from '../../utils/formatters';
import {
  resolveDeviceContext,
  sortBrandsForCategory,
  getModelSuggestions,
} from '../../utils/deviceCatalogFilter';
import { validatePhone } from '../../utils/bookingValidator';

// =========================================================================
// DANH MỤC GỢI Ý CHỌN NHANH DÀNH CHO TIẾP NHẬN QUẦY (QUICK SELECT PRESETS)
// =========================================================================
const COLOR_PRESETS = [
  'Đen nhám',
  'Bạc',
  'Xám / Space Gray',
  'Titan tự nhiên',
  'Trắng',
  'Vàng / Gold',
  'Xanh navy',
  'Tím',
];

const CAPACITY_PRESETS_BY_TYPE = {
  laptop: ['8GB / 256GB', '8GB / 512GB', '16GB / 512GB', '16GB / 1TB', '32GB / 1TB'],
  pc: ['16GB / 512GB SSD', '16GB / 1TB NVMe', '32GB / 1TB SSD', '64GB / 2TB'],
  default: ['64GB', '128GB', '256GB', '512GB', '1TB'],
};

const BATTERY_PRESETS = [
  '100%',
  '90%',
  '85%',
  '< 80%',
  'Phồng pin',
  'Không sạc',
];

const PASSCODE_PRESETS = [
  'Không MK',
  '000000',
  '123456',
  'Chưa có',
  'Hình vẽ L',
];

const ACCESSORIES_PRESETS_BY_TYPE = {
  laptop: ['Sạc zin theo máy', 'Túi chống sốc', 'Chuột / USB Receiver', 'Cáp nguồn', 'Không phụ kiện'],
  pc: ['Dây nguồn PSU', 'Bàn phím / Chuột', 'Cáp HDMI / DP', 'Chỉ nhận Case', 'Không phụ kiện'],
  watch: ['Dây đeo zin', 'Đế sạc từ tính', 'Không phụ kiện'],
  audio: ['Hộp sạc', 'Dây sạc Type-C / Lightning', 'Không phụ kiện'],
  default: ['Cáp sạc', 'Củ sạc', 'Ốp lưng', 'Hộp máy', 'Khay SIM', 'Không phụ kiện'],
};

const SYMPTOM_PRESETS_BY_TYPE = {
  laptop: [
    {
      group: 'Tản nhiệt & Hiệu năng',
      items: ['Máy quá nóng', 'Quạt kêu to', 'Tự sập khi tải nặng', 'Chạy chậm / Đơ lag'],
    },
    {
      group: 'Nguồn, Pin & Sạc',
      items: ['Pin chai / Rút sạc tắt', 'Không lên nguồn', 'Không nhận sạc', 'Phồng pin'],
    },
    {
      group: 'Màn hình, Phím & Vỏ',
      items: ['Sọc / Tối màn hình', 'Bàn phím liệt / Kẹt phím', 'Lỗi Trackpad', 'Gãy bản lề vỏ'],
    },
    {
      group: 'Phần mềm & Nước',
      items: ['Lỗi Windows / macOS', 'Hỏng SSD / Cứu dữ liệu', 'Đổ nước vào máy', 'Mất Wifi / Loa'],
    },
  ],
  default: [
    {
      group: 'Màn hình',
      items: ['Vỡ kính', 'Sọc màn', 'Chảy mực', 'Liệt cảm ứng', 'Mất hiển thị'],
    },
    {
      group: 'Nguồn & Pin',
      items: ['Mất nguồn', 'Treo logo', 'Chai pin', 'Phồng pin', 'Không sạc', 'Nóng máy'],
    },
    {
      group: 'Camera & Loa',
      items: ['Vỡ kính cam', 'Rung / Mờ cam', 'Loa trong rè/nhỏ', 'Loa ngoài rè', 'Mất mic', 'Mất FaceID/Vân tay'],
    },
    {
      group: 'Vỏ sườn & Nước',
      items: ['Vào nước', 'Cong sườn / Móp viền', 'Vỡ nắp lưng'],
    },
  ],
};

const CONDITION_PRESETS_BY_TYPE = {
  laptop: ['Máy đẹp 99%', 'Trầy xước nhẹ vỏ', 'Cấn góc máy', 'Hở / Xệ bản lề', 'Mòn phím / Trackpad', 'Thiếu ốc đáy'],
  default: ['Máy đẹp 99%', 'Trầy xước nhẹ', 'Cấn móp viền', 'Nứt kính lưng', 'Màn xước mèo', 'Thiếu ốc đít'],
};

const DEPOSIT_PRESETS = [
  { label: '0 đ', value: 0 },
  { label: '200k', value: 200000 },
  { label: '500k', value: 500000 },
  { label: '1 triệu', value: 1000000 },
  { label: '50%', type: 'half' },
  { label: '100%', type: 'full' },
];

const APPOINTMENT_PRESETS = [
  { label: 'Hôm nay', days: 0 },
  { label: 'Sáng mai', days: 1 },
  { label: '2 ngày', days: 2 },
  { label: '3 ngày', days: 3 },
  { label: '1 tuần', days: 7 },
];

export const TechDeviceIntakePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Quick Add Customer State
  const [isQuickCustOpen, setIsQuickCustOpen] = useState(false);
  const [quickCustName, setQuickCustName] = useState('');
  const [quickCustPhone, setQuickCustPhone] = useState('');
  const [quickCustEmail, setQuickCustEmail] = useState('');
  const [quickCustAddress, setQuickCustAddress] = useState('');
  const [submittingCust, setSubmittingCust] = useState(false);

  // Form fields with deep workflow information
  const [formData, setFormData] = useState({
    customer_id: '',
    brand_id: '',
    category_id: '',
    model_name: '',
    serial_number: '',
    imei: '',
    device_color: '',
    device_capacity: '',
    power_status: 'on',
    battery_health: '',
    included_accessories: '',
    passcode: '',
    is_urgent: false,
    customer_backup_consent: true,
    issue_description: '',
    condition_notes: '',
    condition_screen: 'Nguyên vẹn, không nứt vỡ',
    condition_back: 'Trầy nhẹ bình thường',
    condition_water: false,
    technician_diagnosis: '',
    repair_method: '',
    estimated_duration_minutes: 90,
    labor_cost: '',
    parts_cost: '',
    estimated_cost: '',
    deposit_amount: '',
    payment_method: 'cash',
    customer_sim_card: false,
    customer_memory_card: false,
    internal_tech_notes: '',
    warranty_period_months: 6,
    appointment_date: '',
    // VAT Invoice
    need_vat: false,
    vat_tax_percent: 8,
    vat_company_name: '',
    vat_tax_code: '',
    vat_company_address: '',
  });

  const [devicePhotos, setDevicePhotos] = useState([]);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const sortedBrands = useMemo(
    () => sortBrandsForCategory(brands, formData.category_id),
    [brands, formData.category_id]
  );

  const selectedBrand = brands.find((b) => String(b.id) === String(formData.brand_id));
  const selectedCategory = categories.find((c) => String(c.id) === String(formData.category_id));

  const intakeDeviceCtx = useMemo(
    () =>
      resolveDeviceContext({
        category_id: formData.category_id,
        category_name: selectedCategory?.category_name || '',
        brand_name: selectedBrand?.brand_name || '',
        model_name: formData.model_name,
      }),
    [formData.category_id, formData.model_name, selectedCategory, selectedBrand]
  );

  const currentBrandModels = useMemo(
    () => getModelSuggestions(intakeDeviceCtx, selectedBrand?.brand_name || ''),
    [intakeDeviceCtx, selectedBrand]
  );

  const activeDeviceType = intakeDeviceCtx.deviceType || 'phone';
  const CAPACITY_PRESETS = CAPACITY_PRESETS_BY_TYPE[activeDeviceType] || CAPACITY_PRESETS_BY_TYPE.default;
  const ACCESSORIES_PRESETS = ACCESSORIES_PRESETS_BY_TYPE[activeDeviceType] || ACCESSORIES_PRESETS_BY_TYPE.default;
  const SYMPTOM_PRESETS =
    activeDeviceType === 'laptop' || activeDeviceType === 'pc'
      ? SYMPTOM_PRESETS_BY_TYPE.laptop
      : SYMPTOM_PRESETS_BY_TYPE.default;
  const CONDITION_PRESETS =
    activeDeviceType === 'laptop' || activeDeviceType === 'pc'
      ? CONDITION_PRESETS_BY_TYPE.laptop
      : CONDITION_PRESETS_BY_TYPE.default;

  // Helpers chọn nhanh
  const handleToggleAccessory = (acc) => {
    if (acc === 'Không phụ kiện' || acc === 'Không kèm phụ kiện') {
      setFormData((prev) => ({
        ...prev,
        included_accessories: prev.included_accessories === 'Không phụ kiện' ? '' : 'Không phụ kiện',
      }));
      return;
    }
    setFormData((prev) => {
      let current = prev.included_accessories
        ? prev.included_accessories.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
      current = current.filter(
        (s) => s !== 'Không phụ kiện' && s !== 'Không kèm phụ kiện' && s !== 'Không giữ phụ kiện'
      );
      if (current.includes(acc)) {
        current = current.filter((s) => s !== acc);
      } else {
        current.push(acc);
      }
      return { ...prev, included_accessories: current.join(', ') };
    });
  };

  const handleToggleSymptom = (item) => {
    setFormData((prev) => {
      let current = prev.issue_description
        ? prev.issue_description.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
      if (current.includes(item)) {
        current = current.filter((s) => s !== item);
      } else {
        current.push(item);
      }
      return { ...prev, issue_description: current.join(', ') };
    });
  };

  const handleToggleCondition = (cond) => {
    setFormData((prev) => {
      let current = prev.condition_notes
        ? prev.condition_notes.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
      if (current.includes(cond)) {
        current = current.filter((s) => s !== cond);
      } else {
        current.push(cond);
      }
      return { ...prev, condition_notes: current.join(', ') };
    });
  };

  const handleSelectDeposit = (dep) => {
    if (dep.type === 'half') {
      setFormData((prev) => ({
        ...prev,
        deposit_amount: Math.round((prev.estimated_cost || 0) * 0.5),
      }));
    } else if (dep.type === 'full') {
      setFormData((prev) => ({
        ...prev,
        deposit_amount: prev.estimated_cost || 0,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        deposit_amount: dep.value,
      }));
    }
  };

  const handleSelectAppointment = (apt) => {
    const d = new Date();
    if (apt.days) {
      d.setDate(d.getDate() + apt.days);
    }
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    setFormData((prev) => ({
      ...prev,
      appointment_date: `${yyyy}-${mm}-${dd}`,
    }));
  };

  const handlePhotoSelect = (e) => {
    const files = Array.from(e.target.files);
    const newPhotos = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setDevicePhotos((prev) => [...prev, ...newPhotos]);
  };

  const handleRemovePhoto = (index) => {
    setDevicePhotos((prev) => {
      const target = prev[index];
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [brandRes, catRes, custRes] = await Promise.all([
        brandsApi.getBrands().catch(() => ({ data: [] })),
        brandsApi.getDeviceCategories().catch(() => ({ data: [] })),
        customersApi.getAll({ limit: 100 }).catch(() => ({ data: [] })),
      ]);

      const bList = brandRes?.data?.data || brandRes?.data || [];
      const cList = catRes?.data?.data || catRes?.data || [];
      const uList = custRes?.data?.rows || custRes?.data?.customers || custRes?.data || [];

      setBrands(bList);
      setCategories(cList);
      setCustomers(uList);

      if (bList.length > 0) setFormData((prev) => ({ ...prev, brand_id: bList[0].id }));
      if (cList.length > 0) setFormData((prev) => ({ ...prev, category_id: cList[0].id }));
      if (uList.length > 0) {
        setSelectedCustomer(uList[0]);
        setFormData((prev) => ({ ...prev, customer_id: uList[0].id }));
      }
    } catch (err) {
      console.error(err);
      toast.error('Không thể tải dữ liệu ban đầu');
    }
  };

  const handleQuickCreateCustomer = async (e) => {
    e.preventDefault();
    if (!quickCustName.trim() || quickCustName.trim().length < 2) {
      toast.error('Vui lòng nhập họ tên khách hàng hợp lệ');
      return;
    }
    const phoneCheck = validatePhone(quickCustPhone);
    if (!phoneCheck.isValid) {
      toast.error(phoneCheck.message);
      return;
    }
    setSubmittingCust(true);
    try {
      const email = quickCustEmail.trim() || `khach_${Date.now()}@repairsystem.vn`;
      const res = await usersApi.create({
        full_name: quickCustName.trim(),
        phone: quickCustPhone.trim(),
        email,
        password: 'Cust@123',
        address: quickCustAddress.trim() || null,
        role_id: 3,
      });
      const newCust = res?.data?.user || res?.data || res;
      toast.success('Đã tạo hồ sơ khách hàng mới!');
      setCustomers((prev) => [newCust, ...prev]);
      setSelectedCustomer(newCust);
      setFormData((prev) => ({ ...prev, customer_id: newCust.id }));
      setIsQuickCustOpen(false);
      setQuickCustName('');
      setQuickCustPhone('');
      setQuickCustEmail('');
      setQuickCustAddress('');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi khi tạo khách hàng'));
    } finally {
      setSubmittingCust(false);
    }
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.full_name?.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone?.includes(customerSearch) ||
      c.email?.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const handleSelectCustomer = (cust) => {
    setSelectedCustomer(cust);
    setFormData((prev) => ({ ...prev, customer_id: cust.id }));
    setCustomerSearch('');
  };

  const calculateTotal = (labor, parts) => {
    const l = parseFloat(labor) || 0;
    const p = parseFloat(parts) || 0;
    return l + p;
  };

  const handleLaborChange = (val) => {
    const total = calculateTotal(val, formData.parts_cost);
    setFormData((prev) => ({
      ...prev,
      labor_cost: val,
      estimated_cost: total,
    }));
  };

  const handlePartsChange = (val) => {
    const total = calculateTotal(formData.labor_cost, val);
    setFormData((prev) => ({
      ...prev,
      parts_cost: val,
      estimated_cost: total,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customer_id) {
      toast.error('Vui lòng chọn hoặc thêm khách hàng');
      return;
    }
    if (!formData.model_name.trim()) {
      toast.error('Vui lòng nhập tên model thiết bị');
      return;
    }
    if (!formData.issue_description.trim()) {
      toast.error('Vui lòng nhập mô tả lỗi');
      return;
    }

    setLoading(true);
    try {
      const initialCondition = {
        notes: formData.condition_notes,
        screen: formData.condition_screen,
        back: formData.condition_back,
        water_damaged: formData.condition_water,
      };

      const totalCostVal = formData.estimated_cost ? Number(formData.estimated_cost) : calculateTotal(formData.labor_cost, formData.parts_cost);

      const orderPayload = {
        customer_id: Number(formData.customer_id),
        brand_id: Number(formData.brand_id),
        category_id: Number(formData.category_id),
        model_name: formData.model_name.trim(),
        serial_number: formData.serial_number.trim() || 'Chưa rõ',
        imei: formData.imei.trim() || null,
        device_color: formData.device_color.trim() || null,
        device_capacity: formData.device_capacity.trim() || null,
        power_status: formData.power_status,
        battery_health: formData.battery_health || null,
        included_accessories: formData.included_accessories || null,
        is_urgent: Boolean(formData.is_urgent),
        customer_backup_consent: Boolean(formData.customer_backup_consent),
        issue_description: formData.issue_description.trim(),
        passcode: formData.passcode.trim() || null,
        initial_condition_checklist: initialCondition,
        technician_diagnosis: formData.technician_diagnosis || null,
        repair_method: formData.repair_method || null,
        estimated_duration_minutes: Number(formData.estimated_duration_minutes) || 60,
        labor_cost: Number(formData.labor_cost) || 0,
        parts_cost: Number(formData.parts_cost) || 0,
        total_cost: totalCostVal,
        deposit_amount: formData.deposit_amount ? Number(formData.deposit_amount) : 0,
        payment_method: formData.payment_method || 'cash',
        customer_sim_card: Boolean(formData.customer_sim_card),
        customer_memory_card: Boolean(formData.customer_memory_card),
        internal_tech_notes: formData.internal_tech_notes || null,
        warranty_period_months: Number(formData.warranty_period_months) || 6,
        appointment_date: formData.appointment_date || null,
        vat_tax_percent: formData.need_vat ? Number(formData.vat_tax_percent) : 0,
        vat_company_name: formData.need_vat ? formData.vat_company_name : null,
        vat_tax_code: formData.need_vat ? formData.vat_tax_code : null,
        vat_company_address: formData.need_vat ? formData.vat_company_address : null,
      };

      const res = await ordersApi.createOrder(orderPayload);
      const newOrder = res?.data?.data || res?.data || res;

      const fullOrderForPrint = {
        ...newOrder,
        Customer: selectedCustomer,
        customer: selectedCustomer,
        CustomerDevice: {
          device_name: formData.model_name,
          model_name: formData.model_name,
          serial_number: formData.serial_number || 'N/A',
          imei: formData.imei,
          brand: brands.find((b) => b.id === Number(formData.brand_id))?.brand_name || 'Khác',
        },
        device: {
          model_name: formData.model_name,
          serial_number: formData.serial_number || 'N/A',
        },
        imei: formData.imei,
        device_color: formData.device_color,
        device_capacity: formData.device_capacity,
        power_status: formData.power_status,
        battery_health: formData.battery_health,
        included_accessories: formData.included_accessories,
        is_urgent: formData.is_urgent,
        passcode: formData.passcode,
        deposit_amount: formData.deposit_amount || 0,
        payment_method: formData.payment_method,
        initial_condition_checklist: initialCondition,
        customer_sim_card: formData.customer_sim_card,
        customer_memory_card: formData.customer_memory_card,
        labor_cost: formData.labor_cost || 0,
        parts_cost: formData.parts_cost || 0,
        total_cost: totalCostVal,
        warranty_period_months: formData.warranty_period_months,
      };

      setCreatedOrder(fullOrderForPrint);

      // Tự động tải lên ảnh hiện trạng máy tiếp nhận nếu có
      if (devicePhotos.length > 0 && newOrder?.id) {
        for (const item of devicePhotos) {
          try {
            await uploadApi.addOrderAttachment(
              newOrder.id,
              item.file,
              'before_repair',
              'Ảnh ngoại quan lúc tiếp nhận máy'
            );
          } catch (pErr) {
            console.warn('Lỗi tải ảnh:', pErr);
          }
        }
      }

      toast.success(`Tiếp nhận thiết bị thành công! Mã đơn: ${newOrder?.order_code || 'ORD'}`);
    } catch (err) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Lỗi khi tạo đơn tiếp nhận thiết bị'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCreatedOrder(null);
    setDevicePhotos((prev) => {
      prev.forEach((p) => p?.preview && URL.revokeObjectURL(p.preview));
      return [];
    });
    setFormData((prev) => ({
      ...prev,
      model_name: '',
      serial_number: '',
      imei: '',
      device_color: '',
      device_capacity: '',
      battery_health: '',
      included_accessories: '',
      issue_description: '',
      condition_notes: '',
      passcode: '',
      labor_cost: '',
      parts_cost: '',
      estimated_cost: '',
      deposit_amount: '',
      appointment_date: '',
    }));
  };

  return (
    <div className="space-y-4">
      {/* POS Top Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
            <FilePlus2 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Tiếp nhận máy sửa chữa</h1>
            <p className="text-[11px] text-slate-500">Khảo sát tình trạng & in biên nhận tại quầy</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Làm mới form</span>
          </button>
        </div>
      </div>

      {createdOrder ? (
        /* Thẻ thông báo tiếp nhận thành công */
        <div className="bg-white border border-emerald-200 rounded-xl p-6 shadow-xs max-w-2xl mx-auto text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
              Khởi tạo phiếu thành công
            </span>
            <h2 className="text-2xl font-black text-slate-900 font-mono mt-0.5">
              #{createdOrder.order_code}
            </h2>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-left text-xs space-y-2 font-medium">
            <div className="flex justify-between">
              <span className="text-slate-500">Khách hàng:</span>
              <span className="text-slate-900 font-bold">
                {selectedCustomer?.full_name} ({selectedCustomer?.phone})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Thiết bị:</span>
              <span className="text-slate-900 font-semibold">
                {formData.model_name} — Màu: {formData.device_color} ({formData.device_capacity})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Serial / IMEI:</span>
              <span className="text-blue-700 font-mono font-bold">
                {formData.serial_number || '—'} / {formData.imei || '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Nguồn:</span>
              <span className="text-slate-900 font-semibold">
                {formData.power_status === 'on' ? 'Còn nguồn bình thường' : formData.power_status === 'dead' ? 'Mất nguồn' : 'Treo logo'}
              </span>
            </div>
            {formData.passcode && (
              <div className="flex justify-between">
                <span className="text-slate-500">Mật khẩu:</span>
                <span className="text-amber-700 font-mono font-bold">{formData.passcode}</span>
              </div>
            )}
            {formData.deposit_amount > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">Tiền cọc:</span>
                <span className="text-emerald-700 font-bold font-mono">
                  {Number(formData.deposit_amount).toLocaleString('vi-VN')} đ
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setIsPrintOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors flex items-center gap-2"
            >
              <Printer className="h-4 w-4" />
              <span>In Phiếu (K80 / A4 / A5)</span>
            </button>
            <button
              onClick={() => navigate('/tech/tasks')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors flex items-center gap-2"
            >
              <span>Vào bàn việc</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={handleReset}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Tiếp nhận máy khác</span>
            </button>
          </div>

          {/* Modal in phiếu */}
          <PrintOrderVoucherModal
            isOpen={isPrintOpen}
            onClose={() => setIsPrintOpen(false)}
            order={createdOrder}
          />
        </div>
      ) : (
        /* Form tiếp nhận */
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* CỘT TRÁI: Thông tin khách hàng & Cấu hình phần cứng (7 cols) */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* 1. Khách hàng */}
            <div className="pos-card p-4 space-y-3 border-t-2 border-t-blue-600">
              <div className="flex items-center justify-between">
                <h3 className="pos-section-title mb-0 border-b-0 pb-0">
                  <span className="w-5 h-5 rounded-md bg-blue-600 text-white text-[10px] font-black inline-flex items-center justify-center">
                    1
                  </span>
                  <User className="h-3.5 w-3.5 text-blue-600" />
                  <span>Khách hàng bàn giao</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsQuickCustOpen(true)}
                  className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-bold hover:underline"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ Thêm mới</span>
                </button>
              </div>

              {selectedCustomer ? (
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                      <span>{selectedCustomer.full_name}</span>
                      <span className="text-[10px] bg-blue-600 text-white px-2 py-0.2 rounded-full font-mono">
                        #{selectedCustomer.id}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 font-mono">
                      SĐT: {selectedCustomer.phone || 'Chưa có'} | Email: {selectedCustomer.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-bold"
                  >
                    Đổi khách khác
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Tìm kiếm khách hàng theo tên hoặc số điện thoại..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg bg-white">
                    {filteredCustomers.length === 0 ? (
                      <div className="p-3 text-center text-xs text-slate-400">Không tìm thấy khách hàng</div>
                    ) : (
                      filteredCustomers.slice(0, 10).map((c) => (
                        <div
                          key={c.id}
                          onClick={() => handleSelectCustomer(c)}
                          className="p-2.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between text-xs transition-colors"
                        >
                          <div>
                            <span className="font-bold text-slate-800">{c.full_name}</span>
                            <span className="text-slate-400 text-[11px] ml-2 font-mono">{c.phone}</span>
                          </div>
                          <span className="text-[10px] text-blue-600 font-semibold">Chọn</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Cấu hình phần cứng & Định danh máy */}
            <div className="pos-card p-4 space-y-3 border-t-2 border-t-indigo-600">
              <h3 className="pos-section-title">
                <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-[10px] font-black inline-flex items-center justify-center">
                  2
                </span>
                <Smartphone className="h-3.5 w-3.5 text-indigo-600" />
                <span>Thông tin thiết bị</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Hãng sản xuất</label>
                  <select
                    value={formData.brand_id}
                    onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {sortedBrands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.brand_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Loại thiết bị</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.category_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Tên Model máy */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-medium text-slate-600">Tên Model máy *</label>
                    <span className="text-[10px] text-blue-600 font-semibold">Gợi ý</span>
                  </div>
                  <input
                    type="text"
                    required
                    list="model-suggestions"
                    placeholder={
                      activeDeviceType === 'laptop'
                        ? 'VD: Dell XPS 15, MacBook Air M2...'
                        : activeDeviceType === 'tablet'
                        ? 'VD: iPad Pro 11 M2, Galaxy Tab S9...'
                        : 'VD: iPhone 15 Pro, Galaxy S24...'
                    }
                    value={formData.model_name}
                    onChange={(e) => setFormData({ ...formData, model_name: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <datalist id="model-suggestions">
                    {currentBrandModels.map((m) => (
                      <option key={m} value={m} />
                    ))}
                  </datalist>
                  <div className="flex flex-wrap gap-1 mt-1 max-h-16 overflow-y-auto">
                    {currentBrandModels.map((m) => {
                      const isSelected = formData.model_name === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setFormData({ ...formData, model_name: m })}
                          className={`micro-chip ${isSelected ? 'micro-chip-active' : 'micro-chip-default'}`}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Màu sắc máy */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-medium text-slate-600">Màu sắc</label>
                    <span className="text-[10px] text-slate-400">Chọn nhanh</span>
                  </div>
                  <input
                    type="text"
                    placeholder="VD: Titan sa mạc..."
                    value={formData.device_color}
                    onChange={(e) => setFormData({ ...formData, device_color: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1 max-h-16 overflow-y-auto">
                    {COLOR_PRESETS.map((c) => {
                      const isSelected = formData.device_color === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setFormData({ ...formData, device_color: c })}
                          className={`micro-chip ${isSelected ? 'micro-chip-active' : 'micro-chip-default'}`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Dung lượng bộ nhớ */}
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Bộ nhớ</label>
                  <input
                    type="text"
                    placeholder="VD: 256GB..."
                    value={formData.device_capacity}
                    onChange={(e) => setFormData({ ...formData, device_capacity: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {CAPACITY_PRESETS.map((cap) => {
                      const isSelected = formData.device_capacity === cap;
                      return (
                        <button
                          key={cap}
                          type="button"
                          onClick={() => setFormData({ ...formData, device_capacity: cap })}
                          className={`micro-chip ${isSelected ? 'micro-chip-active' : 'micro-chip-default'}`}
                        >
                          {cap}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Số Serial</label>
                  <input
                    type="text"
                    placeholder="VD: C02D1234..."
                    value={formData.serial_number}
                    onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Số IMEI</label>
                  <input
                    type="text"
                    placeholder="VD: 3567890..."
                    value={formData.imei}
                    onChange={(e) => setFormData({ ...formData, imei: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Tình trạng nguồn & % Pin */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1 flex items-center gap-1">
                    <Power className="w-3 h-3 text-blue-600" />
                    Tình trạng nguồn
                  </label>
                  <select
                    value={formData.power_status}
                    onChange={(e) => setFormData({ ...formData, power_status: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="on">Còn nguồn (Lên màn hình)</option>
                    <option value="bootloop">Treo logo / Bootloop</option>
                    <option value="dead">Mất nguồn hoàn toàn</option>
                    <option value="intermittent">Nguồn chập chờn</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1 flex items-center gap-1">
                    <BatteryCharging className="w-3 h-3 text-emerald-600" />
                    Pin lúc nhận (%)
                  </label>
                  <input
                    type="text"
                    placeholder="VD: 86%, Phồng pin..."
                    value={formData.battery_health}
                    onChange={(e) => setFormData({ ...formData, battery_health: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {BATTERY_PRESETS.map((b) => {
                      const isSelected = formData.battery_health === b;
                      return (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setFormData({ ...formData, battery_health: b })}
                          className={`micro-chip ${
                            isSelected
                              ? 'bg-emerald-600 text-white font-bold'
                              : 'micro-chip-default'
                          }`}
                        >
                          {b}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mật khẩu & Phụ kiện */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1 flex items-center gap-1">
                    <KeyRound className="h-3 w-3 text-amber-500" />
                    Mật khẩu máy
                  </label>
                  <input
                    type="text"
                    placeholder="VD: 123456..."
                    value={formData.passcode}
                    onChange={(e) => setFormData({ ...formData, passcode: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {PASSCODE_PRESETS.map((p) => {
                      const isSelected = formData.passcode === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setFormData({ ...formData, passcode: p })}
                          className={`micro-chip ${isSelected ? 'micro-chip-amber-active' : 'micro-chip-default'}`}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-medium text-slate-600 flex items-center gap-1">
                      <PackageCheck className="h-3 w-3 text-blue-600" />
                      Phụ kiện kèm theo
                    </label>
                    <span className="text-[10px] text-blue-600 font-semibold">Chọn nhiều</span>
                  </div>
                  <input
                    type="text"
                    placeholder="VD: Cáp sạc, ốp lưng..."
                    value={formData.included_accessories}
                    onChange={(e) => setFormData({ ...formData, included_accessories: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {ACCESSORIES_PRESETS.map((acc) => {
                      const isSelected =
                        acc === 'Không phụ kiện'
                          ? formData.included_accessories === 'Không phụ kiện'
                          : formData.included_accessories.includes(acc);
                      return (
                        <button
                          key={acc}
                          type="button"
                          onClick={() => handleToggleAccessory(acc)}
                          className={`micro-chip ${isSelected ? 'micro-chip-active' : 'micro-chip-default'}`}
                        >
                          {isSelected ? `✓ ${acc}` : `+ ${acc}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Checkboxes: Giữ SIM, Thẻ nhớ, Hỏa tốc, Đồng ý rủi ro dữ liệu */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 text-xs text-slate-700 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.customer_sim_card}
                    onChange={(e) => setFormData({ ...formData, customer_sim_card: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                  />
                  <span>Giữ thẻ SIM</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-slate-700 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.customer_memory_card}
                    onChange={(e) => setFormData({ ...formData, customer_memory_card: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                  />
                  <span>Giữ thẻ nhớ MicroSD</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-rose-700 font-bold select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_urgent}
                    onChange={(e) => setFormData({ ...formData, is_urgent: e.target.checked })}
                    className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 h-3.5 w-3.5"
                  />
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-rose-600" />
                    Đơn hỏa tốc (Lấy ngay)
                  </span>
                </label>

                <label className="flex items-center gap-2 text-xs text-slate-700 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.customer_backup_consent}
                    onChange={(e) => setFormData({ ...formData, customer_backup_consent: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                  />
                  <span>Khách đã sao lưu dữ liệu</span>
                </label>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: Triệu chứng, Ngoại quan & Bóc tách tài chính (5 cols) */}
          <div className="lg:col-span-5 space-y-3.5">
            {/* 3. Triệu chứng & Ngoại quan */}
            <div className="pos-card p-4 space-y-3 border-t-2 border-t-amber-500">
              <h3 className="pos-section-title">
                <span className="w-5 h-5 rounded-md bg-amber-500 text-white text-[10px] font-black inline-flex items-center justify-center">
                  3
                </span>
                <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                <span>Tình trạng & Lỗi máy</span>
              </h3>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-medium text-slate-600">Mô tả lỗi & Yêu cầu *</label>
                  {formData.issue_description && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, issue_description: '' })}
                      className="text-[10px] text-rose-600 hover:text-rose-800 font-semibold"
                    >
                      Xóa
                    </button>
                  )}
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Mô tả lỗi hoặc chọn nhanh bên dưới..."
                  value={formData.issue_description}
                  onChange={(e) => setFormData({ ...formData, issue_description: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
                
                {/* Bộ nút chọn nhanh Pan Bệnh thường gặp — bố cục lưới 2 cột gọn dễ quét */}
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 p-2.5 bg-slate-50/90 border border-slate-200/80 rounded-xl">
                  {SYMPTOM_PRESETS.map((grp) => (
                    <div key={grp.group} className="space-y-1 bg-white p-2 rounded-lg border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">{grp.group}</span>
                      <div className="flex flex-wrap gap-1">
                        {grp.items.map((item) => {
                          const isSelected = formData.issue_description.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => handleToggleSymptom(item)}
                              className={`micro-chip ${
                                isSelected
                                  ? 'micro-chip-amber-active'
                                  : 'micro-chip-default'
                              }`}
                            >
                              {isSelected ? `✓ ${item}` : `+ ${item}`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-medium text-slate-600">Ngoại quan lúc nhận</label>
                  <span className="text-[10px] text-slate-400">Chọn nhanh</span>
                </div>
                <textarea
                  rows={2}
                  value={formData.condition_notes}
                  onChange={(e) => setFormData({ ...formData, condition_notes: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
                <div className="flex flex-wrap gap-1 mt-1">
                  {CONDITION_PRESETS.map((cond) => {
                    const isSelected = formData.condition_notes.includes(cond);
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => handleToggleCondition(cond)}
                        className={`micro-chip ${isSelected ? 'micro-chip-active' : 'micro-chip-default'}`}
                      >
                        {isSelected ? `✓ ${cond}` : `+ ${cond}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ảnh ngoại quan */}
              <div className="p-2.5 bg-blue-50/40 rounded-lg border border-blue-100 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                    <Camera className="h-3.5 w-3.5 text-blue-600" />
                    Ảnh ngoại quan máy
                  </label>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {devicePhotos.length > 0 ? `Đã chọn ${devicePhotos.length} ảnh` : 'Chụp vết xước, nứt vỡ'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <label className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1 shadow-xs">
                    <Upload className="h-3 w-3" />
                    <span>Chọn ảnh</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                  </label>
                </div>

                {devicePhotos.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {devicePhotos.map((photo, pIdx) => (
                      <div key={pIdx} className="relative w-10 h-10 rounded overflow-hidden border border-slate-200 group">
                        <img src={photo.preview} alt="Thumb" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(pIdx)}
                          className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 4. Bóc tách tài chính, tiền cọc & Hóa đơn VAT */}
            <div className="pos-card p-4 space-y-3 border-t-2 border-t-emerald-600">
              <h3 className="pos-section-title">
                <span className="w-5 h-5 rounded-md bg-emerald-600 text-white text-[10px] font-black inline-flex items-center justify-center">
                  4
                </span>
                <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                <span>Chi phí & Thanh toán</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Tiền công (đ)</label>
                  <input
                    type="number"
                    min="0"
                    step="50000"
                    placeholder="VD: 300000"
                    value={formData.labor_cost}
                    onChange={(e) => handleLaborChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Tiền linh kiện (đ)</label>
                  <input
                    type="number"
                    min="0"
                    step="50000"
                    placeholder="VD: 1200000"
                    value={formData.parts_cost}
                    onChange={(e) => handlePartsChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Tổng chi phí dự kiến</label>
                  <input
                    type="number"
                    min="0"
                    step="50000"
                    value={formData.estimated_cost}
                    onChange={(e) => setFormData({ ...formData, estimated_cost: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-blue-50/80 border border-blue-200 rounded-lg text-xs font-mono font-black text-blue-700 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Tiền cọc trước</label>
                  <input
                    type="number"
                    min="0"
                    step="50000"
                    placeholder="VD: 300000"
                    value={formData.deposit_amount}
                    onChange={(e) => setFormData({ ...formData, deposit_amount: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-emerald-700 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {DEPOSIT_PRESETS.map((dep) => (
                      <button
                        key={dep.label}
                        type="button"
                        onClick={() => handleSelectDeposit(dep)}
                        className="micro-chip bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                      >
                        {dep.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Bảo hành</label>
                  <select
                    value={formData.warranty_period_months}
                    onChange={(e) => setFormData({ ...formData, warranty_period_months: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="1">1 Tháng</option>
                    <option value="3">3 Tháng</option>
                    <option value="6">6 Tháng (Tiêu chuẩn)</option>
                    <option value="12">12 Tháng (Chính hãng)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-indigo-600" />
                    Hẹn trả máy
                  </label>
                  <input
                    type="date"
                    value={formData.appointment_date}
                    onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {APPOINTMENT_PRESETS.map((apt) => (
                      <button
                        key={apt.label}
                        type="button"
                        onClick={() => handleSelectAppointment(apt)}
                        className="micro-chip bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                      >
                        {apt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tùy chọn hóa đơn VAT */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.need_vat}
                    onChange={(e) => setFormData({ ...formData, need_vat: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                  />
                  <span>Yêu cầu hóa đơn VAT (Doanh nghiệp)</span>
                </label>

                {formData.need_vat && (
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
                    <div>
                      <label className="block text-[10px] font-medium text-slate-600 mb-0.5">Tên công ty / Đơn vị</label>
                      <input
                        type="text"
                        placeholder="VD: CÔNG TY TNHH..."
                        value={formData.vat_company_name}
                        onChange={(e) => setFormData({ ...formData, vat_company_name: e.target.value })}
                        className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-medium text-slate-600 mb-0.5">Mã số thuế</label>
                        <input
                          type="text"
                          placeholder="VD: 0312345678"
                          value={formData.vat_tax_code}
                          onChange={(e) => setFormData({ ...formData, vat_tax_code: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-slate-600 mb-0.5">Thuế suất</label>
                        <select
                          value={formData.vat_tax_percent}
                          onChange={(e) => setFormData({ ...formData, vat_tax_percent: e.target.value })}
                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                        >
                          <option value="8">8% (Giảm thuế)</option>
                          <option value="10">10% (Chuẩn)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Nút gửi tạo đơn kèm tóm tắt nhanh */}
            <div className="pos-card p-3.5 space-y-2.5 bg-gradient-to-br from-slate-50 to-blue-50/40">
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-slate-500 font-medium">Tổng báo giá tạm tính:</span>
                <span className="font-mono tabular-nums font-black text-sm text-blue-700">
                  {Number(formData.estimated_cost || 0) > 0
                    ? `${Number(formData.estimated_cost).toLocaleString('vi-VN')} đ`
                    : 'Đo kiểm báo giá sau'}
                </span>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-blue-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FilePlus2 className="h-4 w-4" />
                <span>{loading ? 'Đang khởi tạo...' : 'Khởi Tạo Phiếu Tiếp Nhận Máy'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Modal Thêm Khách Hàng Nhanh Tại Bàn */}
      {isQuickCustOpen && (
        <Modal
          isOpen={isQuickCustOpen}
          onClose={() => setIsQuickCustOpen(false)}
          title="Thêm Khách Hàng Mới Tại Quầy"
          description="Đăng ký nhanh hồ sơ khách hàng mới để bàn giao phiếu tiếp nhận"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <button
                type="button"
                onClick={() => setIsQuickCustOpen(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleQuickCreateCustomer}
                disabled={submittingCust}
                className="px-4 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg disabled:opacity-50"
              >
                {submittingCust ? 'Đang lưu...' : 'Lưu Khách Hàng'}
              </button>
            </div>
          }
        >
          <form onSubmit={handleQuickCreateCustomer} className="space-y-3 py-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Họ và tên khách hàng *
              </label>
              <input
                type="text"
                required
                value={quickCustName}
                onChange={(e) => setQuickCustName(e.target.value)}
                placeholder="VD: Nguyễn Văn A..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Số điện thoại liên hệ *
              </label>
              <input
                type="text"
                required
                value={quickCustPhone}
                onChange={(e) => setQuickCustPhone(e.target.value)}
                placeholder="VD: 0912345678..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email (Tùy chọn)
              </label>
              <input
                type="email"
                value={quickCustEmail}
                onChange={(e) => setQuickCustEmail(e.target.value)}
                placeholder="VD: khachhang@gmail.com (để trống sẽ tự sinh)"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Địa chỉ (Tùy chọn)
              </label>
              <input
                type="text"
                value={quickCustAddress}
                onChange={(e) => setQuickCustAddress(e.target.value)}
                placeholder="VD: 123 Lê Lợi, Q.1, TP.HCM"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default TechDeviceIntakePage;
