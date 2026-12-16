import React, { useState, useEffect, useMemo } from 'react';
import {
  Layers,
  Plus,
  RefreshCw,
  Clock,
  Shield,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  Tag,
  FolderTree,
  SlidersHorizontal,
  RotateCcw
} from 'lucide-react';
import Button from '../../components/common/Button';
import Input, { Select } from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import Table from '../../components/common/Table';
import { servicesApi } from '../../api/services.api';
import { formatCurrency } from '../../utils/formatters';
import {
  DEVICE_FILTER_OPTIONS,
  DEVICE_TYPE_LABELS,
  classifyCatalogItem,
  normalizeCatalogText,
} from '../../utils/deviceCatalogFilter';
import toast from 'react-hot-toast';

export const ServicesPage = () => {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [selectedCatFilter, setSelectedCatFilter] = useState('ALL');

  // Add/Edit modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceName, setServiceName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('1');
  const [warrantyMonths, setWarrantyMonths] = useState('3');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadServices();
    loadCategories();
  }, []);

  const loadServices = async () => {
    setLoading(true);
    try {
      const res = await servicesApi.getAll({ limit: 100 });
      setServices(res?.data?.rows || res?.data || []);
    } catch (err) {
      toast.error('Không thể tải danh sách dịch vụ');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await servicesApi.getCategories();
      setCategories(res?.data?.data || res?.data || []);
    } catch (err) {
      console.error('Lỗi nạp danh mục:', err);
    }
  };

  const handleOpenAdd = () => {
    setEditingService(null);
    setServiceName('');
    setCategoryId(categories[0]?.id || '');
    setPrice('');
    setEstimatedHours('1');
    setWarrantyMonths('3');
    setDescription('');
    setIsModalOpen(true);
  };

  const handleEdit = (row) => {
    setEditingService(row);
    setServiceName(row.service_name || row.name || '');
    setCategoryId(row.category_id || row.category?.id || '');
    setPrice(row.base_price || row.price || '');
    setEstimatedHours(
      row.estimated_time_minutes
        ? String(Math.round(row.estimated_time_minutes / 60) || 1)
        : String(row.estimated_hours || 1)
    );
    setWarrantyMonths(String(row.warranty_months || 3));
    setDescription(row.description || '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xác nhận xóa gói dịch vụ này?')) return;
    try {
      await servicesApi.delete(id);
      toast.success('Đã xóa dịch vụ thành công!');
      loadServices();
    } catch (err) {
      toast.error(err.message || 'Lỗi khi xóa dịch vụ');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!serviceName || !price) {
      toast.error('Vui lòng điền đủ tên dịch vụ và đơn giá');
      return;
    }

    setSubmitting(true);
    try {
      const hours = Number(estimatedHours || 1);
      const payload = {
        service_name: serviceName,
        category_id: categoryId ? Number(categoryId) : null,
        price: Number(price),
        base_price: Number(price),
        estimated_hours: hours,
        estimated_time_minutes: hours * 60,
        warranty_months: Number(warrantyMonths || 3),
        description: description || undefined,
      };

      if (editingService) {
        await servicesApi.update(editingService.id, payload);
        toast.success('Cập nhật gói dịch vụ thành công!');
      } else {
        await servicesApi.create(payload);
        toast.success('Tạo gói dịch vụ mới thành công!');
      }

      setIsModalOpen(false);
      loadServices();
    } catch (err) {
      toast.error(err.message || 'Lỗi lưu dịch vụ');
    } finally {
      setSubmitting(false);
    }
  };

  // Dịch vụ khớp loại thiết bị đang chọn
  const deviceScopedServices = useMemo(() => {
    if (deviceFilter === 'all') return services;
    return services.filter((s) => {
      const cls = classifyCatalogItem(s);
      return cls.isUniversal || cls.targetTypes.includes(deviceFilter);
    });
  }, [services, deviceFilter]);

  // Chỉ giữ nhóm dịch vụ có ít nhất 1 dịch vụ thuộc loại thiết bị đang chọn
  const visibleCategories = useMemo(() => {
    if (deviceFilter === 'all') return categories;
    return categories.filter((cat) =>
      deviceScopedServices.some((s) => String(s.category_id) === String(cat.id))
    );
  }, [categories, deviceScopedServices, deviceFilter]);

  useEffect(() => {
    if (
      selectedCatFilter !== 'ALL' &&
      !visibleCategories.some((c) => String(c.id) === String(selectedCatFilter))
    ) {
      setSelectedCatFilter('ALL');
    }
  }, [selectedCatFilter, visibleCategories]);

  // Filtered services (theo Thiết bị + Nhóm dịch vụ + Tìm kiếm không dấu)
  const filteredServices = useMemo(() => {
    const q = normalizeCatalogText(search);
    return deviceScopedServices.filter((s) => {
      if (selectedCatFilter !== 'ALL' && String(s.category_id) !== String(selectedCatFilter)) {
        return false;
      }
      if (q) {
        const matchName = normalizeCatalogText(s.service_name || s.name || '').includes(q);
        const matchDesc = normalizeCatalogText(s.description || '').includes(q);
        const cat = s.category || categories.find((c) => c.id === s.category_id);
        const matchCat = normalizeCatalogText(cat?.category_name || s.category_name || '').includes(q);
        return matchName || matchDesc || matchCat;
      }
      return true;
    });
  }, [deviceScopedServices, selectedCatFilter, search, categories]);

  const columns = [
    {
      header: 'Tên Dịch Vụ Sửa Chữa',
      accessor: 'service_name',
      render: (row) => (
        <div>
          <div className="font-bold text-xs text-slate-900">{row.service_name || row.name}</div>
          <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
            {row.description || 'Dịch vụ sửa chữa kỹ thuật tiêu chuẩn'}
          </div>
        </div>
      ),
    },
    {
      header: 'Thiết Bị / Nhóm Dịch Vụ',
      accessor: 'category',
      render: (row) => {
        const cat = row.category || categories.find((c) => c.id === row.category_id);
        const catName = cat?.category_name || row.category_name;
        const cls = classifyCatalogItem(row);
        const deviceLabel =
          cls.isUniversal || cls.targetTypes.length === 0
            ? 'Đa thiết bị'
            : cls.targetTypes.map((t) => DEVICE_TYPE_LABELS[t] || t).join(' / ');
        return (
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
              {deviceLabel}
            </span>
            {catName ? (
              <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-md">
                {catName}
              </span>
            ) : (
              <span className="text-[11px] text-slate-400 italic">Chưa phân nhóm</span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Thời Gian Ước Tính',
      accessor: 'estimated_time_minutes',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs text-slate-600 font-medium">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {row.estimated_time_minutes
            ? `${row.estimated_time_minutes} phút`
            : `${row.estimated_hours || 1} giờ`}
        </span>
      ),
    },
    {
      header: 'Bảo Hành',
      accessor: 'warranty_months',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
          <Shield className="w-3.5 h-3.5 text-emerald-500" />
          {row.warranty_months || 3} tháng
        </span>
      ),
    },
    {
      header: 'Đơn Giá Niêm Yết',
      accessor: 'base_price',
      render: (row) => (
        <span className="text-xs font-bold text-blue-700 font-mono">
          {formatCurrency(row.base_price || row.price || 0)}
        </span>
      ),
    },
    {
      header: 'Thao Tác',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => handleEdit(row)}
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Chỉnh sửa gói dịch vụ"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleDelete(row.id)}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Xóa dịch vụ"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-xs">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Bảng giá dịch vụ</h1>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full font-mono">
                {services.length} gói dịch vụ
              </span>
            </div>
            <p className="text-xs text-slate-500">Tiền công kỹ thuật, thời gian xử lý và chính sách bảo hành</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              loadServices();
              loadCategories();
            }}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm dịch vụ</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block">Tổng Gói Dịch Vụ</span>
          <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">
            {services.length}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Các gói sửa chữa niêm yết</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block">Nhóm Dịch Vụ Sửa Chữa</span>
          <span className="text-2xl font-black text-blue-600 font-mono mt-1 block">
            {categories.length}
          </span>
          <span className="text-[11px] text-blue-700 font-medium mt-1 block">
            Danh mục phân loại chuyên sâu
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block">Bảo Hành Phổ Biến</span>
          <span className="text-2xl font-black text-emerald-600 font-mono mt-1 block">
            3 - 6 Tháng
          </span>
          <span className="text-[11px] text-emerald-700 font-medium mt-1 block">Cam kết linh kiện chuẩn</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block">Xử Lý Trung Bình</span>
          <span className="text-2xl font-black text-purple-600 font-mono mt-1 block">
            60 - 90 Phút
          </span>
          <span className="text-[11px] text-purple-700 font-medium mt-1 block">
            Sửa nhanh lấy ngay
          </span>
        </div>
      </div>

      {/* Search, Device Type Pills & Category Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs space-y-2.5">
        {/* Device Type Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap pb-1.5 border-b border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">Thiết bị:</span>
          {DEVICE_FILTER_OPTIONS.map((dt) => {
            const count =
              dt.id === 'all'
                ? services.length
                : services.filter((s) => {
                    const cls = classifyCatalogItem(s);
                    return cls.isUniversal || cls.targetTypes.includes(dt.id);
                  }).length;
            if (dt.id !== 'all' && count === 0) return null;
            const active = deviceFilter === dt.id;
            return (
              <button
                key={dt.id}
                type="button"
                onClick={() => setDeviceFilter(dt.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <span>{dt.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category Tabs (tương ứng loại thiết bị đang chọn) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCatFilter('ALL')}
            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              selectedCatFilter === 'ALL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <span>Tất cả nhóm</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                selectedCatFilter === 'ALL' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {deviceScopedServices.length}
            </span>
          </button>

          {visibleCategories.map((cat) => {
            const count = deviceScopedServices.filter((s) => s.category_id === cat.id).length;
            const isSelected = String(selectedCatFilter) === String(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatFilter(cat.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span>{cat.category_name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search text box */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm gói dịch vụ theo tên, nhóm hoặc mô tả (không cần dấu)..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          {(search || deviceFilter !== 'all' || selectedCatFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDeviceFilter('all');
                setSelectedCatFilter('ALL');
              }}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors flex items-center gap-1 shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden p-1">
        <Table columns={columns} data={filteredServices} loading={loading} />
      </div>

      {/* Modal Add/Edit */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingService ? 'Chỉnh Sửa Gói Dịch Vụ' : 'Thêm Gói Dịch Vụ Mới'}
        description="Đăng ký mức giá tiền công sửa chữa và chính sách bảo hành"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={submitting}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              loading={submitting}
              icon={Layers}
            >
              Lưu Dịch Vụ
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-3 pt-1">
          <Input
            label="Tên Gói Dịch Vụ *"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            placeholder="VD: Thay pin chuẩn chính hãng iPhone"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nhóm Dịch Vụ Sửa Chữa *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              >
                <option value="">-- Chọn nhóm dịch vụ --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.category_name}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Đơn Giá Sửa Chữa (VNĐ) *"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="VD: 350000"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Input
              label="Thời Gian Ước Tính (Giờ)"
              type="number"
              min="0.5"
              step="0.5"
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(e.target.value)}
            />
            <Input
              label="Thời Hạn Bảo Hành (Tháng)"
              type="number"
              min="0"
              value={warrantyMonths}
              onChange={(e) => setWarrantyMonths(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mô Tả Quy Trình Sửa Chữa
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Quy trình thực hiện, cam kết linh kiện..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ServicesPage;
