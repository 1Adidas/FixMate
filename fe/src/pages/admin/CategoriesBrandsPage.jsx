import React, { useState, useEffect } from 'react';
import {
  Tag,
  Smartphone,
  Layers,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  FolderTree,
  Building2,
  SlidersHorizontal
} from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import Table from '../../components/common/Table';
import { brandsApi } from '../../api/brands.api';
import toast from 'react-hot-toast';

export const CategoriesBrandsPage = () => {
  const [activeTab, setActiveTab] = useState('brands'); // 'brands' | 'device_cat' | 'service_cat'
  const [brands, setBrands] = useState([]);
  const [deviceCats, setDeviceCats] = useState([]);
  const [serviceCats, setServiceCats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal create
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bRes, dRes, sRes] = await Promise.all([
        brandsApi.getBrands().catch(() => ({ data: [] })),
        brandsApi.getDeviceCategories().catch(() => ({ data: [] })),
        brandsApi.getServiceCategories().catch(() => ({ data: [] })),
      ]);
      setBrands(bRes?.data || []);
      setDeviceCats(dRes?.data || []);
      setServiceCats(sRes?.data || []);
    } catch (err) {
      toast.error('Không thể tải dữ liệu danh mục');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Vui lòng nhập tên');
      return;
    }

    setSubmitting(true);
    try {
      if (activeTab === 'brands') {
        await brandsApi.createBrand({ brand_name: name.trim(), description });
        toast.success('Thêm thương hiệu thành công!');
      } else if (activeTab === 'device_cat') {
        await brandsApi.createDeviceCategory({ category_name: name.trim(), description });
        toast.success('Thêm danh mục thiết bị thành công!');
      } else {
        await brandsApi.createServiceCategory({ category_name: name.trim(), description });
        toast.success('Thêm nhóm dịch vụ thành công!');
      }

      setIsCreateOpen(false);
      setName('');
      setDescription('');
      loadData();
    } catch (err) {
      toast.error(err.message || 'Lỗi thêm mới');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xác nhận xóa mục danh mục này?')) return;
    try {
      if (activeTab === 'brands') {
        await brandsApi.deleteBrand(id);
      } else if (activeTab === 'device_cat') {
        await brandsApi.deleteDeviceCategory(id);
      } else {
        await brandsApi.deleteServiceCategory(id);
      }
      toast.success('Đã xóa thành công!');
      loadData();
    } catch (err) {
      toast.error(err.message || 'Lỗi xóa');
    }
  };

  const filterList = (list, key) => {
    if (!searchTerm.trim()) return list;
    const q = searchTerm.toLowerCase();
    return list.filter(item =>
      (item[key] || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q)
    );
  };

  const brandColumns = [
    {
      header: 'Tên Thương Hiệu',
      accessor: 'brand_name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 font-black text-xs flex items-center justify-center border border-slate-200 shrink-0">
            {row.brand_name?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-xs text-slate-900">{row.brand_name}</div>
            <div className="text-[11px] text-slate-400">ID: #{row.id}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Mô Tả & Ghi Chú',
      accessor: 'description',
      render: (row) => (
        <span className="text-xs text-slate-600">{row.description || 'Hãng sản xuất chính hãng'}</span>
      ),
    },
    {
      header: 'Thao Tác',
      align: 'right',
      render: (row) => (
        <button
          onClick={() => handleDelete(row.id)}
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
          title="Xóa thương hiệu"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  const deviceCatColumns = [
    {
      header: 'Tên Loại Thiết Bị',
      accessor: 'category_name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200 shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-xs text-slate-900">{row.category_name}</div>
            <div className="text-[11px] text-slate-400">Danh mục thiết bị</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Mô Tả Nhóm',
      accessor: 'description',
      render: (row) => (
        <span className="text-xs text-slate-600">{row.description || 'Thiết bị tiếp nhận sửa chữa'}</span>
      ),
    },
    {
      header: 'Thao Tác',
      align: 'right',
      render: (row) => (
        <button
          onClick={() => handleDelete(row.id)}
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
          title="Xóa loại thiết bị"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  const serviceCatColumns = [
    {
      header: 'Nhóm Dịch Vụ Sửa Chữa',
      accessor: 'category_name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center border border-emerald-200 shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-xs text-slate-900">{row.category_name}</div>
            <div className="text-[11px] text-slate-400">Gói nghiệp vụ</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Mô Tả',
      accessor: 'description',
      render: (row) => (
        <span className="text-xs text-slate-600">{row.description || 'Nhóm dịch vụ tiêu chuẩn'}</span>
      ),
    },
    {
      header: 'Thao Tác',
      align: 'right',
      render: (row) => (
        <button
          onClick={() => handleDelete(row.id)}
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
          title="Xóa nhóm dịch vụ"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  const currentCount =
    activeTab === 'brands'
      ? brands.length
      : activeTab === 'device_cat'
      ? deviceCats.length
      : serviceCats.length;

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <FolderTree className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Thương hiệu & Danh mục thiết bị</h1>
            <p className="text-xs text-slate-500">Quản lý hãng sản xuất, loại thiết bị và phân nhóm dịch vụ</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm {activeTab === 'brands' ? 'hãng' : activeTab === 'device_cat' ? 'thiết bị' : 'dịch vụ'}</span>
          </button>
        </div>
      </div>

      {/* 3 Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div
          onClick={() => setActiveTab('brands')}
          className={`p-3 rounded-lg border cursor-pointer transition-all ${
            activeTab === 'brands'
              ? 'bg-blue-50/70 border-blue-500 shadow-xs ring-1 ring-blue-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Hãng sản xuất</span>
            <Building2 className={`w-4 h-4 ${activeTab === 'brands' ? 'text-blue-600' : 'text-slate-400'}`} />
          </div>
          <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 block">
            {brands.length} hãng
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Apple, Samsung, Xiaomi...</span>
        </div>

        <div
          onClick={() => setActiveTab('device_cat')}
          className={`p-3 rounded-lg border cursor-pointer transition-all ${
            activeTab === 'device_cat'
              ? 'bg-blue-50/70 border-blue-500 shadow-xs ring-1 ring-blue-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Loại thiết bị</span>
            <Smartphone className={`w-4 h-4 ${activeTab === 'device_cat' ? 'text-blue-600' : 'text-slate-400'}`} />
          </div>
          <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 block">
            {deviceCats.length} loại
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Điện thoại, Laptop, iPad...</span>
        </div>

        <div
          onClick={() => setActiveTab('service_cat')}
          className={`p-3 rounded-lg border cursor-pointer transition-all ${
            activeTab === 'service_cat'
              ? 'bg-blue-50/70 border-blue-500 shadow-xs ring-1 ring-blue-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Nhóm dịch vụ</span>
            <Layers className={`w-4 h-4 ${activeTab === 'service_cat' ? 'text-blue-600' : 'text-slate-400'}`} />
          </div>
          <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 block">
            {serviceCats.length} nhóm
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Thay màn hình, pin, nguồn...</span>
        </div>
      </div>

      {/* Filter and Tabs Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setActiveTab('brands')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 shrink-0 ${
              activeTab === 'brands'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Thương Hiệu ({brands.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('device_cat')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 shrink-0 ${
              activeTab === 'device_cat'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Loại Thiết Bị ({deviceCats.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('service_cat')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-2 shrink-0 ${
              activeTab === 'service_cat'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Nhóm Dịch Vụ ({serviceCats.length})</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm kiếm danh mục..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        {activeTab === 'brands' && (
          <Table
            columns={brandColumns}
            data={filterList(brands, 'brand_name')}
            loading={loading}
            emptyMessage="Chưa có thương hiệu nào được tạo"
          />
        )}

        {activeTab === 'device_cat' && (
          <Table
            columns={deviceCatColumns}
            data={filterList(deviceCats, 'category_name')}
            loading={loading}
            emptyMessage="Chưa có loại thiết bị nào được tạo"
          />
        )}

        {activeTab === 'service_cat' && (
          <Table
            columns={serviceCatColumns}
            data={filterList(serviceCats, 'category_name')}
            loading={loading}
            emptyMessage="Chưa có nhóm dịch vụ nào được tạo"
          />
        )}
      </div>

      {/* Add Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        maxWidth="max-w-md"
        title={`Thêm ${
          activeTab === 'brands'
            ? 'Thương Hiệu Mới'
            : activeTab === 'device_cat'
            ? 'Loại Thiết Bị Mới'
            : 'Nhóm Dịch Vụ Mới'
        }`}
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsCreateOpen(false)}
              disabled={submitting}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleCreate}
              loading={submitting}
            >
              Lưu Danh Mục
            </Button>
          </div>
        }
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Input
            label={
              activeTab === 'brands'
                ? 'Tên Thương Hiệu (Hãng) *'
                : activeTab === 'device_cat'
                ? 'Tên Loại Thiết Bị *'
                : 'Tên Nhóm Dịch Vụ *'
            }
            placeholder={
              activeTab === 'brands'
                ? 'VD: Apple, Samsung, Xiaomi, Dell...'
                : activeTab === 'device_cat'
                ? 'VD: Điện thoại, Laptop, Máy tính bảng...'
                : 'VD: Thay màn hình, Ép kính cảm ứng...'
            }
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mô Tả Danh Mục
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Thông tin ghi chú hoặc đặc điểm phân loại..."
              className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CategoriesBrandsPage;
