import React, { useState, useEffect, useMemo } from 'react';
import { Layers, Search, RefreshCw, Clock, Shield } from 'lucide-react';
import Button from '../../components/common/Button';
import Table from '../../components/common/Table';
import { servicesApi } from '../../api/services.api';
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

export const TechServicesLookupPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [partCatFilter, setPartCatFilter] = useState('all');

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    setLoading(true);
    try {
      const res = await servicesApi.getAll({ limit: 100 });
      setServices(res?.data?.rows || res?.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể tra cứu bảng giá dịch vụ'));
    } finally {
      setLoading(false);
    }
  };

  const deviceScopedServices = useMemo(() => {
    const q = normalizeCatalogText(search);
    return services.filter((srv) => {
      if (/\btest\b/i.test(srv.service_name || '') && !q.includes('test')) return false;
      if (deviceFilter !== 'all') {
        const cls = classifyCatalogItem(srv);
        if (!cls.isUniversal && !cls.targetTypes.includes(deviceFilter)) return false;
      }
      return true;
    });
  }, [services, search, deviceFilter]);

  const categoryTabs = useMemo(() => {
    const raw = getPartCategoryOptionsForDevice(
      deviceFilter === 'all' ? null : deviceFilter,
      deviceScopedServices
    );
    return raw.filter((o) => o.id === 'all' || o.count > 0);
  }, [deviceFilter, deviceScopedServices]);

  useEffect(() => {
    if (partCatFilter !== 'all' && !categoryTabs.some((t) => t.id === partCatFilter)) {
      setPartCatFilter('all');
    }
  }, [partCatFilter, categoryTabs]);

  const filteredServices = useMemo(() => {
    const q = normalizeCatalogText(search);
    return deviceScopedServices.filter((srv) => {
      if (partCatFilter !== 'all' && classifyPartCategory(srv) !== partCatFilter) return false;
      if (q) {
        const matchName = normalizeCatalogText(srv.service_name || '').includes(q);
        const matchDesc = normalizeCatalogText(srv.description || '').includes(q);
        const matchCat = normalizeCatalogText(
          srv.category?.category_name || srv.DeviceCategory?.category_name || srv.category_name || ''
        ).includes(q);
        if (!matchName && !matchDesc && !matchCat) return false;
      }
      return true;
    });
  }, [deviceScopedServices, partCatFilter, search]);

  const columns = [
    {
      header: 'Tên Gói Dịch Vụ Sửa Chữa',
      accessor: 'service_name',
      render: (row) => (
        <div>
          <div className="font-bold text-xs text-slate-900">{row.service_name}</div>
          <div className="text-[11px] text-slate-500 line-clamp-1">
            {row.description || 'Không có ghi chú thêm'}
          </div>
        </div>
      ),
    },
    {
      header: 'Loại Thiết Bị / Nhóm',
      accessor: 'category',
      render: (row) => {
        const cls = classifyCatalogItem(row);
        const deviceLabel =
          cls.isUniversal || cls.targetTypes.length === 0
            ? 'Đa thiết bị'
            : cls.targetTypes.map((t) => DEVICE_TYPE_LABELS[t] || t).join(' / ');
        return (
          <div className="flex flex-wrap gap-1">
            <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
              {deviceLabel}
            </span>
            {(row.category?.category_name || row.DeviceCategory?.category_name || row.category_name) && (
              <span className="text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                {row.category?.category_name || row.DeviceCategory?.category_name || row.category_name}
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Thời Gian Thực Hiện',
      accessor: 'estimated_hours',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs text-slate-600">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {row.estimated_time_minutes ? `${row.estimated_time_minutes} phút` : `${row.estimated_hours || 1} giờ`}
        </span>
      ),
    },
    {
      header: 'Bảo Hành Sau Sửa',
      accessor: 'warranty_months',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-xs text-slate-600">
          <Shield className="w-3.5 h-3.5 text-emerald-500" />
          {row.warranty_months || 3} tháng
        </span>
      ),
    },
    {
      header: 'Đơn Giá Tiêu Chuẩn',
      accessor: 'price',
      render: (row) => (
        <span className="text-xs font-bold text-emerald-600 font-mono">
          {formatCurrency(row.base_price || row.price || 0)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Bảng giá dịch vụ sửa chữa</h1>
              <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                {filteredServices.length}/{services.length} gói
              </span>
            </div>
            <p className="text-xs text-slate-500">Đơn giá tiền công thợ tiêu chuẩn và thời hạn bảo hành</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadServices}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Lọc nhanh theo loại thiết bị */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-semibold text-slate-500 mr-1">Thiết bị:</span>
        {DEVICE_FILTER_OPTIONS.map((dt) => {
          const visiblePool = services.filter((s) => !/\btest\b/i.test(s.service_name || ''));
          const count =
            dt.id === 'all'
              ? visiblePool.length
              : visiblePool.filter((s) => {
                  const cls = classifyCatalogItem(s);
                  return cls.isUniversal || cls.targetTypes.includes(dt.id);
                }).length;
          if (dt.id !== 'all' && count === 0) return null;
          return (
            <button
              key={dt.id}
              type="button"
              onClick={() => setDeviceFilter(dt.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                deviceFilter === dt.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {dt.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Nhóm dịch vụ tương ứng thiết bị */}
      {categoryTabs.length > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {categoryTabs.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setPartCatFilter(cat.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                partCatFilter === cat.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.label} ({cat.count})
            </button>
          ))}
        </div>
      )}

      {/* Search toolbar */}
      <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-xs flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadServices()}
            placeholder="Tìm nhanh: thay pin, laptop dell, macbook, iphone, vệ sinh..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>
        {search && (
          <Button size="sm" variant="secondary" onClick={() => setSearch('')}>
            Xóa lọc
          </Button>
        )}
        <Button size="sm" variant="primary" onClick={loadServices}>
          Làm mới
        </Button>
      </div>

      {/* Table */}
      <Table columns={columns} data={filteredServices} loading={loading} />
    </div>
  );
};

export default TechServicesLookupPage;
