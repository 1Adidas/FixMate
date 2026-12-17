import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Smartphone, Laptop, Tablet, Watch, HardDrive, Plus, Search, RefreshCw,
  Edit2, Trash2, CalendarCheck, Wrench, X, Check,
  AlertCircle, ExternalLink
} from 'lucide-react';
import { myDevicesApi } from '../../api/myDevices.api';
import { brandsApi } from '../../api/brands.api';
import { ordersApi } from '../../api/orders.api';
import { formatDeviceDisplayName, getApiErrorMessage } from '../../utils/formatters';
import {
  resolveDeviceContext,
  sortBrandsForCategory,
  getModelSuggestions,
} from '../../utils/deviceCatalogFilter';
import toast from 'react-hot-toast';

// Icon based on category
const getDeviceIcon = (categoryName = '') => {
  const cat = categoryName.toLowerCase();
  if (cat.includes('phone') || cat.includes('thoại')) return Smartphone;
  if (cat.includes('laptop') || cat.includes('máy tính') || cat.includes('macbook')) return Laptop;
  if (cat.includes('tablet') || cat.includes('ipad') || cat.includes('bảng')) return Tablet;
  if (cat.includes('watch') || cat.includes('đồng hồ')) return Watch;
  return HardDrive;
};

export const CustomerDevicesPage = () => {
  const [devices, setDevices] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState(null);
  const [formData, setFormData] = useState({
    category_id: '',
    brand_id: '',
    model_name: '',
    serial_number: '',
    imei: '',
    color: '',
    storage_capacity: '',
    note: '',
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // History modal
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceOrders, setDeviceOrders] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Delete confirm
  const [deletingDevice, setDeletingDevice] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch initial data
  const loadData = async () => {
    try {
      setLoading(true);
      const [devRes, brandRes, catRes] = await Promise.all([
        myDevicesApi.getMyDevices(),
        brandsApi.getBrands().catch(() => ({ data: [] })),
        brandsApi.getDeviceCategories().catch(() => ({ data: [] })),
      ]);

      setDevices(devRes.data?.data || devRes.data || []);
      setBrands(brandRes.data?.data || brandRes.data || []);
      setCategories(catRes.data?.data || catRes.data || []);
    } catch (err) {
      console.error('Lỗi khi tải danh sách thiết bị:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered devices
  const filteredDevices = useMemo(() => {
    return devices.filter((d) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase().trim();
      const model = (d.model_name || '').toLowerCase();
      const serial = (d.serial_number || '').toLowerCase();
      const imei = (d.imei || '').toLowerCase();
      const brand = (d.brand?.brand_name || '').toLowerCase();
      return model.includes(q) || serial.includes(q) || imei.includes(q) || brand.includes(q);
    });
  }, [devices, search]);

  const sortedBrandsForForm = useMemo(
    () => sortBrandsForCategory(brands, formData.category_id || 1),
    [brands, formData.category_id]
  );

  const formModelSuggestions = useMemo(() => {
    const bndObj = brands.find((b) => String(b.id) === String(formData.brand_id));
    const catObj = categories.find((c) => String(c.id) === String(formData.category_id));
    const ctx = resolveDeviceContext({
      category_id: formData.category_id,
      category_name: catObj?.category_name || '',
      brand_name: bndObj?.brand_name || '',
    });
    return getModelSuggestions(ctx, bndObj?.brand_name || '');
  }, [brands, categories, formData.category_id, formData.brand_id]);

  // Open modal for add
  const handleOpenAdd = () => {
    const initialCatId = categories[0]?.id || '';
    const initialBrandId = sortBrandsForCategory(brands, initialCatId || 1)[0]?.id || brands[0]?.id || '';
    setEditingDevice(null);
    setFormData({
      category_id: initialCatId,
      brand_id: initialBrandId,
      model_name: '',
      serial_number: '',
      imei: '',
      color: '',
      storage_capacity: '',
      note: '',
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  // Open modal for edit
  const handleOpenEdit = (device) => {
    setEditingDevice(device);
    setFormData({
      category_id: device.category_id || '',
      brand_id: device.brand_id || '',
      model_name: device.model_name || '',
      serial_number: device.serial_number || '',
      imei: device.imei || '',
      color: device.color || '',
      storage_capacity: device.storage_capacity || '',
      note: device.note || '',
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  // Handle Save
  const handleSaveDevice = async (e) => {
    e.preventDefault();
    if (!formData.model_name.trim()) {
      setErrorMsg('Vui lòng nhập tên model thiết bị');
      return;
    }

    try {
      setSaving(true);
      setErrorMsg('');
      if (editingDevice) {
        await myDevicesApi.updateMyDevice(editingDevice.id, formData);
      } else {
        await myDevicesApi.addMyDevice(formData);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể lưu thông tin thiết bị'));
    } finally {
      setSaving(false);
    }
  };

  // Handle Delete
  const handleConfirmDelete = async () => {
    if (!deletingDevice) return;
    try {
      setDeleting(true);
      await myDevicesApi.deleteMyDevice(deletingDevice.id);
      setDeletingDevice(null);
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể xóa thiết bị'));
    } finally {
      setDeleting(false);
    }
  };

  // View Repair History of device
  const handleViewHistory = async (device) => {
    setSelectedDevice(device);
    setHistoryModalOpen(true);
    try {
      setLoadingHistory(true);
      const res = await ordersApi.getOrders({ limit: 100 });
      const allOrders = res.data?.data || res.data || [];
      // filter orders matching this device
      const matched = allOrders.filter(
        (o) => o.device_id === device.id || o.device?.serial_number === device.serial_number
      );
      setDeviceOrders(matched);
    } catch (err) {
      console.error('Lỗi khi tải lịch sử sửa chữa thiết bị:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Hồ Sơ Thiết Bị Của Tôi</h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              {devices.length} Thiết bị đã lưu
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Đăng ký và lưu trữ thông tin máy móc, số serial, cấu hình để đặt lịch sửa nhanh chóng chỉ với 1 cú nhấp
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadData}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
            title="Làm mới"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Đăng Ký Thiết Bị Mới</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên máy (iPhone 14, MacBook Pro...), hãng sản xuất hoặc số Serial / IMEI..."
            className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-indigo-500 transition-colors duration-150"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Device Grid */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
          <p className="text-slate-600 font-medium">Đang tải hồ sơ thiết bị...</p>
        </div>
      ) : filteredDevices.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Smartphone className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Chưa có thiết bị nào được đăng ký</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
            {search
              ? `Không tìm thấy thiết bị nào khớp với "${search}".`
              : 'Hãy thêm các thiết bị cá nhân (Điện thoại, Laptop, iPad...) để quản lý lịch sử sửa chữa và tiện bảo hành.'}
          </p>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Đăng ký thiết bị đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDevices.map((device) => {
            const Icon = getDeviceIcon(device.category?.category_name || '');
            const brandTitle = device.brand?.brand_name || '';

            return (
              <div
                key={device.id}
                className="bg-white rounded-2xl border border-slate-200/85 hover:border-blue-300/80 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
              >
                <div className="p-5">
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                          {device.category?.category_name || 'Thiết bị công nghệ'}
                        </span>
                        <h3 className="font-bold text-slate-900 text-base leading-tight">
                          {formatDeviceDisplayName(brandTitle, device.model_name)}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(device)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Chỉnh sửa thông tin"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingDevice(device)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Xóa thiết bị"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Device Specs / Identifiers */}
                  <div className="space-y-2 bg-slate-50/80 rounded-xl p-3.5 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Số Serial:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {device.serial_number || 'Chưa cung cấp'}
                      </span>
                    </div>
                    {device.imei && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">IMEI:</span>
                        <span className="font-mono font-medium text-slate-700">{device.imei}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Màu sắc / Dung lượng:</span>
                      <span className="font-semibold text-slate-800">
                        {[device.color, device.storage_capacity].filter(Boolean).join(' • ') || 'Tiêu chuẩn'}
                      </span>
                    </div>
                    {device.note && (
                      <div className="pt-2 border-t border-slate-200/60 text-slate-600 italic">
                        "{device.note}"
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleViewHistory(device)}
                    className="text-xs font-semibold text-slate-600 hover:text-indigo-600 flex items-center gap-1.5 transition-colors"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    Lịch sử sửa
                  </button>

                  <Link
                    to={`/customer/booking?deviceId=${device.id}&model=${encodeURIComponent(device.model_name)}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    Đặt lịch sửa
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Device Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 flex flex-col">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">
                  {editingDevice ? 'Cập Nhật Hồ Sơ Thiết Bị' : 'Đăng Ký Thiết Bị Mới'}
                </h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDevice} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {errorMsg}
                </div>
              )}

              {/* Category & Brand */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Loại thiết bị</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.category_name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Hãng sản xuất</label>
                  <select
                    value={formData.brand_id}
                    onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    {sortedBrandsForForm.map((b) => (
                      <option key={b.id} value={b.id}>{b.brand_name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Model Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tên model thiết bị <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: iPhone 15 Pro Max, Dell XPS 15, MacBook Air M2..."
                  value={formData.model_name}
                  onChange={(e) => setFormData({ ...formData, model_name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                {formModelSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {formModelSuggestions.slice(0, 4).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, model_name: m }))}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors ${
                          formData.model_name === m
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Serial & IMEI */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Số Serial (S/N)</label>
                  <input
                    type="text"
                    placeholder="VD: C02G90..."
                    value={formData.serial_number}
                    onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Số IMEI (nếu có)</label>
                  <input
                    type="text"
                    placeholder="VD: 3589..."
                    value={formData.imei}
                    onChange={(e) => setFormData({ ...formData, imei: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Color & Storage */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Màu sắc</label>
                  <input
                    type="text"
                    placeholder="VD: Tím Deep Purple, Xám Titan..."
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dung lượng / Cấu hình</label>
                  <input
                    type="text"
                    placeholder="VD: 256GB, RAM 16GB..."
                    value={formData.storage_capacity}
                    onChange={(e) => setFormData({ ...formData, storage_capacity: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ghi chú riêng</label>
                <textarea
                  rows={2}
                  placeholder="Ghi chú thêm về ngoại hình, phụ kiện đi kèm..."
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                ></textarea>
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-xs transition-colors disabled:opacity-50"
                >
                  {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  {editingDevice ? 'Lưu cập nhật' : 'Đăng ký thiết bị'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModalOpen && selectedDevice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Lịch Sử Sửa Chữa: {selectedDevice.model_name}
                </h3>
                <p className="text-xs text-slate-500">
                  Số Serial: {selectedDevice.serial_number || 'N/A'}
                </p>
              </div>
              <button onClick={() => setHistoryModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {loadingHistory ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin text-indigo-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">Đang tra cứu lịch sử sửa chữa...</p>
                </div>
              ) : deviceOrders.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Wrench className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm font-medium">Thiết bị này chưa có lịch sử sửa chữa nào</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {deviceOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 flex items-center justify-between gap-4 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                            {ord.order_code}
                          </span>
                          <span className="text-xs text-slate-500">
                            {(ord.created_at || ord.createdAt) ? new Date(ord.created_at || ord.createdAt).toLocaleDateString('vi-VN') : ''}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-800 mt-1">{ord.issue_description}</p>
                        <span className="text-xs font-bold text-emerald-600">
                          {Number(ord.total_cost || ord.estimated_cost || 0).toLocaleString('vi-VN')} đ
                        </span>
                      </div>

                      <Link
                        to={`/customer/orders?keyword=${ord.order_code}`}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 flex items-center gap-1 transition-colors whitespace-nowrap"
                      >
                        Xem đơn <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                Đóng
              </button>
              <Link
                to={`/customer/booking?deviceId=${selectedDevice.id}&model=${encodeURIComponent(selectedDevice.model_name)}`}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
              >
                Đặt lịch sửa máy này
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Delete Device Modal */}
      {deletingDevice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Xóa thiết bị khỏi hồ sơ?</h3>
            <p className="text-xs text-slate-500">
              Bạn có chắc chắn muốn xóa <span className="font-bold text-slate-800">{deletingDevice.model_name}</span>? Dữ liệu các đơn sửa trước đây vẫn được lưu trong hệ thống.
            </p>

            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => setDeletingDevice(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors"
              >
                {deleting ? 'Đang xóa...' : 'Đồng ý xóa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDevicesPage;
