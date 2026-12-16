import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Package,
  AlertTriangle,
  Plus,
  RefreshCw,
  ArrowDownCircle,
  Search,
  Camera,
  Upload,
  UploadCloud,
  CheckCircle2,
  SlidersHorizontal,
  RotateCcw,
  Tag,
  DollarSign,
  Layers,
  Image as ImageIcon,
  X,
  Trash2,
  Eye,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import { inventoryApi } from '../../api/inventory.api';
import { uploadApi } from '../../api/upload.api';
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
import { API_ORIGIN } from '../../api/client';

const getFullAssetUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
};

export const InventoryPage = () => {
  const [parts, setParts] = useState([]);
  const [lowStockParts, setLowStockParts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [deviceFilter, setDeviceFilter] = useState('all'); // 'all' | 'phone' | 'laptop' | 'tablet' | 'pc' | 'watch' | 'audio'
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'screen' | 'battery' | ... | 'LOW_STOCK'
  const [stockStatusFilter, setStockStatusFilter] = useState('ALL'); // 'ALL' | 'IN_STOCK' | 'LOW_STOCK'

  // Restock modal
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);
  const [restockQty, setRestockQty] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [notes, setNotes] = useState('');
  const [submittingRestock, setSubmittingRestock] = useState(false);

  // Add Part modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [partName, setPartName] = useState('');
  const [stockQty, setStockQty] = useState('');
  const [priceSelling, setPriceSelling] = useState('');
  const [addPartImage, setAddPartImage] = useState(null);
  const [addPartImagePreview, setAddPartImagePreview] = useState(null);
  const [isAddDragOver, setIsAddDragOver] = useState(false);
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const addFileInputRef = useRef(null);

  // Upload/Change Part Image modal
  const [imageModalPart, setImageModalPart] = useState(null);
  const [modalSelectedFile, setModalSelectedFile] = useState(null);
  const [modalFilePreview, setModalFilePreview] = useState(null);
  const [isModalDragOver, setIsModalDragOver] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const modalFileInputRef = useRef(null);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    setLoading(true);
    try {
      const [allRes, lowRes] = await Promise.all([
        inventoryApi.getAll({ limit: 100 }),
        inventoryApi.getLowStock().catch(() => ({ data: { data: [] } })),
      ]);
      setParts(allRes?.data?.rows || allRes?.data || []);
      setLowStockParts(lowRes?.data?.data || lowRes?.data || []);
    } catch (err) {
      toast.error('Không thể tải dữ liệu kho linh kiện');
    } finally {
      setLoading(false);
    }
  };

  const handleRestock = async (e) => {
    e.preventDefault();
    if (!restockQty || Number(restockQty) <= 0) {
      toast.error('Vui lòng nhập số lượng hợp lệ');
      return;
    }

    setSubmittingRestock(true);
    try {
      await inventoryApi.restock(
        selectedPart.id,
        Number(restockQty),
        Number(unitCost || selectedPart.unit_price || 0),
        notes || 'Nhập thêm kho'
      );
      toast.success('Nhập thêm kho linh kiện thành công!');
      setIsRestockOpen(false);
      setRestockQty('');
      setNotes('');
      loadInventory();
    } catch (err) {
      toast.error(err.message || 'Lỗi nhập hàng');
    } finally {
      setSubmittingRestock(false);
    }
  };

  // Process selected image in Add Part modal
  const handleAddImageChange = (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Kích thước ảnh tối đa 10MB');
      return;
    }
    setAddPartImage(file);
    const reader = new FileReader();
    reader.onload = () => setAddPartImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleAddPart = async (e) => {
    e.preventDefault();
    if (!partName) {
      toast.error('Vui lòng điền tên linh kiện');
      return;
    }

    setSubmittingAdd(true);
    try {
      const res = await inventoryApi.create({
        part_name: partName,
        stock_quantity: Number(stockQty || 0),
        unit_price: Number(priceSelling || 0),
      });

      const createdPart = res?.data || res;
      const partId = createdPart?.id || createdPart?.data?.id;

      if (addPartImage && partId) {
        try {
          await uploadApi.uploadPartImage(partId, addPartImage);
        } catch (uploadErr) {
          console.error('Lỗi khi tải ảnh linh kiện:', uploadErr);
        }
      }

      toast.success('Thêm linh kiện mới thành công!');
      setIsAddOpen(false);
      setPartName('');
      setStockQty('');
      setPriceSelling('');
      setAddPartImage(null);
      setAddPartImagePreview(null);
      loadInventory();
    } catch (err) {
      toast.error(err.message || 'Lỗi thêm linh kiện');
    } finally {
      setSubmittingAdd(false);
    }
  };

  // Process selected file in Update Image modal
  const handleModalFileSelect = (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Kích thước ảnh tối đa 10MB');
      return;
    }
    setModalSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setModalFilePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveModalImage = async (e) => {
    e?.preventDefault();
    if (!modalSelectedFile || !imageModalPart) {
      toast.error('Vui lòng chọn ảnh trước khi lưu');
      return;
    }

    setUploadingImage(true);
    try {
      await uploadApi.uploadPartImage(imageModalPart.id, modalSelectedFile);
      toast.success('Cập nhật ảnh linh kiện thành công!');
      setImageModalPart(null);
      setModalSelectedFile(null);
      setModalFilePreview(null);
      loadInventory();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi khi tải ảnh'));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemovePartImage = async () => {
    if (!imageModalPart) return;
    if (!window.confirm('Bạn có chắc chắn muốn gỡ ảnh đại diện của linh kiện này?')) return;

    setUploadingImage(true);
    try {
      await inventoryApi.update(imageModalPart.id, { image_url: null });
      toast.success('Đã gỡ ảnh linh kiện');
      setImageModalPart(null);
      setModalSelectedFile(null);
      setModalFilePreview(null);
      loadInventory();
    } catch (err) {
      toast.error(err.message || 'Lỗi gỡ ảnh');
    } finally {
      setUploadingImage(false);
    }
  };

  // Linh kiện khớp loại thiết bị đang chọn (dùng để sinh bộ lọc danh mục con phù hợp)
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

  // Filtering logic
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

      if (stockStatusFilter === 'IN_STOCK' && p.stock_quantity <= 5) return false;
      if (stockStatusFilter === 'LOW_STOCK' && p.stock_quantity > 5) return false;

      return true;
    });
  }, [deviceScopedParts, search, activeTab, stockStatusFilter]);

  const countTotal = parts.length;
  const countLowStock = deviceScopedParts.filter((p) => p.stock_quantity <= 5).length;

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-xs">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Kho linh kiện & vật tư</h1>
            <p className="text-xs text-slate-500">Quản lý tồn kho, hình ảnh phụ tùng, nhập hàng và giá niêm yết</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadInventory}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPartName('');
              setStockQty('');
              setPriceSelling('');
              setAddPartImage(null);
              setAddPartImagePreview(null);
              setIsAddOpen(true);
            }}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm linh kiện</span>
          </button>
        </div>
      </div>

      {/* Lọc Theo Loại Thiết Bị (Điện thoại / Laptop / Tablet / PC / Watch / Âm thanh) */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">Thiết bị:</span>
        {DEVICE_FILTER_OPTIONS.map((dt) => {
          const count =
            dt.id === 'all'
              ? countTotal
              : parts.filter((p) => {
                  const cls = classifyCatalogItem(p);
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
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{dt.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tabs Phân Loại Danh Mục Linh Kiện Tương Ứng Thiết Bị */}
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
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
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
          <span>Sắp hết hàng (&le; 5)</span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
              activeTab === 'LOW_STOCK' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-800'
            }`}
          >
            {countLowStock}
          </span>
        </button>
      </div>

      {/* Hộp Tìm Kiếm & Lọc */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm nhanh theo tên linh kiện hoặc mã (không cần dấu)..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={stockStatusFilter}
            onChange={(e) => setStockStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:bg-white focus:ring-1 focus:ring-blue-500"
          >
            <option value="ALL">Tất cả tồn kho</option>
            <option value="IN_STOCK">Còn hàng (&gt; 5)</option>
            <option value="LOW_STOCK">Tồn thấp (&le; 5)</option>
          </select>

          {(search || deviceFilter !== 'all' || activeTab !== 'all' || stockStatusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDeviceFilter('all');
                setActiveTab('all');
                setStockStatusFilter('ALL');
              }}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>
      </div>

      {/* Bảng Danh Sách Linh Kiện */}
      <div className="pos-card overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent mb-2" />
            <p>Đang tải dữ liệu linh kiện...</p>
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
                  <th className="py-2.5 px-3 text-center w-16">Ảnh</th>
                  <th className="py-2.5 px-3">Tên linh kiện</th>
                  <th className="py-2.5 px-3 text-center">Tồn kho</th>
                  <th className="py-2.5 px-3 text-right">Giá niêm yết</th>
                  <th className="py-2.5 px-3 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredParts.map((part) => {
                  const isLow = part.stock_quantity <= 5;
                  const fullUrl = getFullAssetUrl(part.image_url);

                  return (
                    <tr key={part.id} className="hover:bg-slate-50/70 transition-colors group">
                      {/* Cột ảnh linh kiện */}
                      <td className="py-2.5 px-3 text-center">
                        <div
                          className="relative w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden mx-auto flex items-center justify-center cursor-pointer shadow-2xs hover:border-blue-500 hover:ring-2 hover:ring-blue-500/20 transition-all"
                          onClick={() => {
                            setImageModalPart(part);
                            setModalSelectedFile(null);
                            setModalFilePreview(null);
                          }}
                          title="Bấm để xem hoặc cập nhật ảnh"
                        >
                          {part.image_url ? (
                            <img
                              src={fullUrl}
                              alt={part.part_name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://placehold.co/100x100?text=Part';
                              }}
                            />
                          ) : (
                            <Package className="h-5 w-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                          )}
                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                            <Camera className="h-3.5 w-3.5" />
                          </div>
                        </div>
                      </td>

                      {/* Tên & Mã linh kiện + Thiết bị tương thích */}
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900 text-xs hover:text-blue-600 transition-colors">
                          {part.part_name}
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap mt-1">
                          <span className="text-[11px] text-slate-400 font-mono">
                            Mã: P-{part.id}
                          </span>
                          {(() => {
                            const cls = classifyCatalogItem(part);
                            const label =
                              cls.isUniversal || cls.targetTypes.length === 0
                                ? 'Đa thiết bị'
                                : cls.targetTypes.map((t) => DEVICE_TYPE_LABELS[t] || t).join(' / ');
                            return (
                              <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70 px-1.5 py-0.2 rounded">
                                {label}
                              </span>
                            );
                          })()}
                        </div>
                      </td>

                      {/* Số lượng tồn kho */}
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border font-mono ${
                            isLow
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {isLow && <AlertTriangle className="h-3 w-3" />}
                          {part.stock_quantity}
                        </span>
                      </td>

                      {/* Giá niêm yết */}
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-700 text-xs">
                        {formatCurrency(part.unit_price || 0)}
                      </td>

                      {/* Thao tác */}
                      <td className="py-2.5 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPart(part);
                              setIsRestockOpen(true);
                            }}
                            className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 shadow-2xs"
                          >
                            <ArrowDownCircle className="h-3 w-3" />
                            <span>Nhập kho</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setImageModalPart(part);
                              setModalSelectedFile(null);
                              setModalFilePreview(null);
                            }}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 hover:text-blue-600 transition-colors"
                            title="Cập nhật ảnh linh kiện"
                          >
                            <Camera className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nhập Thêm Hàng (Restock) */}
      {isRestockOpen && selectedPart && (
        <Modal
          isOpen={isRestockOpen}
          onClose={() => setIsRestockOpen(false)}
          title={`Nhập Thêm Kho: ${selectedPart.part_name}`}
          description={`Hiện tại trong kho đang có: ${selectedPart.stock_quantity} cái`}
        >
          <form onSubmit={handleRestock} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Số lượng nhập thêm *</label>
              <input
                type="number"
                min="1"
                required
                value={restockQty}
                onChange={(e) => setRestockQty(e.target.value)}
                placeholder="VD: 10"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Ghi chú nguồn nhập / Nhà cung cấp</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="VD: Nhập thêm từ linh kiện Phúc Thịnh, lô tháng 9..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsRestockOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submittingRestock}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
              >
                {submittingRestock ? 'Đang cập nhật...' : 'Xác nhận nhập kho'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Thêm Linh Kiện Mới (Kèm chọn ảnh trực tiếp) */}
      {isAddOpen && (
        <Modal
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          title="Thêm Mới Linh Kiện Vào Kho"
          description="Nhập thông tin phụ tùng và chọn ảnh minh họa để KTV dễ nhận biết"
        >
          <form onSubmit={handleAddPart} className="space-y-4 pt-1">
            {/* Tên linh kiện */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tên linh kiện *</label>
              <input
                type="text"
                required
                placeholder="VD: Màn hình iPhone 15 Pro Max ZIN, Pin Pisen..."
                value={partName}
                onChange={(e) => setPartName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>

            {/* Số lượng & Giá niêm yết */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Số lượng ban đầu</label>
                <input
                  type="number"
                  min="0"
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  placeholder="VD: 5"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Giá niêm yết (VNĐ)</label>
                <input
                  type="number"
                  min="0"
                  step="50000"
                  value={priceSelling}
                  onChange={(e) => setPriceSelling(e.target.value)}
                  placeholder="VD: 1500000"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Vùng chọn ảnh linh kiện */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ảnh minh họa linh kiện (Tùy chọn)
              </label>

              <input
                type="file"
                ref={addFileInputRef}
                accept="image/*"
                onChange={(e) => handleAddImageChange(e.target.files?.[0])}
                className="hidden"
              />

              {!addPartImagePreview ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsAddDragOver(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setIsAddDragOver(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsAddDragOver(false);
                    handleAddImageChange(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => addFileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                    isAddDragOver
                      ? 'border-blue-500 bg-blue-50/70 scale-[1.01]'
                      : 'border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/20'
                  }`}
                >
                  <UploadCloud className="h-6 w-6 text-blue-600 mx-auto mb-1.5" />
                  <p className="text-xs font-bold text-slate-700">Kéo thả ảnh hoặc bấm để chọn ảnh</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Hỗ trợ JPG, PNG, WEBP tối đa 10MB</p>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-xl p-2.5 bg-slate-50 flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-200 shrink-0 border border-slate-300">
                    <img src={addPartImagePreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{addPartImage?.name}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {(addPartImage?.size / 1024).toFixed(1)} KB
                    </p>
                    <button
                      type="button"
                      onClick={() => addFileInputRef.current?.click()}
                      className="text-[11px] text-blue-600 font-bold hover:underline mt-0.5"
                    >
                      Đổi ảnh khác
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAddPartImage(null);
                      setAddPartImagePreview(null);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submittingAdd}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors disabled:opacity-50"
              >
                {submittingAdd ? 'Đang lưu...' : 'Thêm vào kho'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Cập Nhật Ảnh Linh Kiện */}
      {imageModalPart && (
        <Modal
          isOpen={!!imageModalPart}
          onClose={() => {
            setImageModalPart(null);
            setModalSelectedFile(null);
            setModalFilePreview(null);
          }}
          title={`Ảnh Linh Kiện: ${imageModalPart.part_name}`}
          description={`Mã linh kiện: P-${imageModalPart.id} — Cập nhật hình ảnh nhận diện thực tế`}
        >
          <div className="space-y-4 pt-1">
            {/* Ảnh hiện tại & Ảnh mới */}
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 mb-2">Ảnh hiện tại</span>
                <div className="w-24 h-24 rounded-lg bg-white border border-slate-200 overflow-hidden flex items-center justify-center shadow-2xs">
                  {imageModalPart.image_url ? (
                    <img
                      src={getFullAssetUrl(imageModalPart.image_url)}
                      alt="Part"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/100x100?text=Part';
                      }}
                    />
                  ) : (
                    <Package className="h-8 w-8 text-slate-300" />
                  )}
                </div>
                {imageModalPart.image_url && (
                  <button
                    type="button"
                    onClick={handleRemovePartImage}
                    disabled={uploadingImage}
                    className="mt-2 text-[11px] text-rose-600 hover:underline inline-flex items-center gap-1 font-medium"
                  >
                    <Trash2 className="h-3 w-3" /> Gỡ ảnh
                  </button>
                )}
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 mb-2">Ảnh mới chọn</span>
                <div className="w-24 h-24 rounded-lg bg-white border border-dashed border-slate-300 overflow-hidden flex items-center justify-center shadow-2xs">
                  {modalFilePreview ? (
                    <img src={modalFilePreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-slate-300" />
                  )}
                </div>
                <span className="mt-2 text-[11px] text-slate-500 truncate max-w-[120px]">
                  {modalSelectedFile ? modalSelectedFile.name : 'Chưa chọn'}
                </span>
              </div>
            </div>

            {/* Dropzone chọn ảnh mới */}
            <input
              type="file"
              ref={modalFileInputRef}
              accept="image/*"
              onChange={(e) => handleModalFileSelect(e.target.files?.[0])}
              className="hidden"
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsModalDragOver(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsModalDragOver(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsModalDragOver(false);
                handleModalFileSelect(e.dataTransfer.files?.[0]);
              }}
              onClick={() => modalFileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                isModalDragOver
                  ? 'border-blue-500 bg-blue-50/70 scale-[1.01]'
                  : 'border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/20'
              }`}
            >
              <UploadCloud className="h-6 w-6 text-blue-600 mx-auto mb-1.5" />
              <p className="text-xs font-bold text-slate-800">
                Kéo thả ảnh mới vào đây hoặc bấm để chọn tệp
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">JPG, PNG, WEBP tối đa 10MB</p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setImageModalPart(null);
                  setModalSelectedFile(null);
                  setModalFilePreview(null);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={uploadingImage || !modalSelectedFile}
                onClick={handleSaveModalImage}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{uploadingImage ? 'Đang cập nhật...' : 'Lưu ảnh mới'}</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default InventoryPage;
