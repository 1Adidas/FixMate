import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Check,
  Save,
  RefreshCw,
  Search,
  Shield,
  CheckCheck,
  XCircle,
  KeyRound,
  Users
} from 'lucide-react';
import Button from '../../components/common/Button';
import { rolesApi } from '../../api/roles.api';
import toast from 'react-hot-toast';

export const RolesPage = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [rolePermissions, setRolePermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchPerm, setSearchPerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([
        rolesApi.getRoles(),
        rolesApi.getPermissions(),
      ]);

      const loadedRoles = rolesRes?.data?.data || rolesRes?.data || [];
      const loadedPerms = permsRes?.data?.data || permsRes?.data || [];

      setRoles(loadedRoles);
      setPermissions(loadedPerms);

      const mapping = {};
      loadedRoles.forEach((r) => {
        const pIds = (r.permissions || r.Permissions || []).map((p) => p.id);
        mapping[r.id] = new Set(pIds);
      });
      setRolePermissions(mapping);

      if (loadedRoles.length > 0 && !selectedRoleId) {
        setSelectedRoleId(loadedRoles[0].id);
      }
    } catch (err) {
      toast.error('Không thể tải cấu hình phân quyền');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePermission = (roleId, permId) => {
    setRolePermissions((prev) => {
      const currentSet = new Set(prev[roleId] || []);
      if (currentSet.has(permId)) {
        currentSet.delete(permId);
      } else {
        currentSet.add(permId);
      }
      return {
        ...prev,
        [roleId]: currentSet,
      };
    });
  };

  const handleSelectAll = (roleId) => {
    const allIds = new Set(permissions.map((p) => p.id));
    setRolePermissions((prev) => ({
      ...prev,
      [roleId]: allIds,
    }));
    toast.success('Đã chọn tất cả quyền cho vai trò này');
  };

  const handleDeselectAll = (roleId) => {
    setRolePermissions((prev) => ({
      ...prev,
      [roleId]: new Set(),
    }));
    toast.success('Đã bỏ chọn tất cả quyền');
  };

  const handleSaveRole = async (roleId) => {
    setSaving(true);
    try {
      const permIds = Array.from(rolePermissions[roleId] || []);
      await rolesApi.assignPermissions(roleId, permIds);
      toast.success('Đã lưu cấu hình phân quyền thành công!');
      loadData();
    } catch (err) {
      toast.error(err.message || 'Lỗi khi lưu phân quyền');
    } finally {
      setSaving(false);
    }
  };

  const activeRole = roles.find((r) => r.id === selectedRoleId);

  const filteredPermissions = permissions.filter((p) => {
    if (!searchPerm.trim()) return true;
    const q = searchPerm.toLowerCase();
    const code = (p.permission_name || p.permission_code || p.name || '').toLowerCase();
    const desc = (p.description || '').toLowerCase();
    return code.includes(q) || desc.includes(q);
  });

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Phân quyền vai trò người dùng (RBAC)</h1>
            <p className="text-xs text-slate-500">Quản lý ma trận quyền truy cập theo từng vai trò</p>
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
        </div>
      </div>

      {/* Role Selection Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {roles.map((r) => {
          const isSelected = r.id === selectedRoleId;
          const permCount = rolePermissions[r.id]?.size ?? 0;

          return (
            <div
              key={r.id}
              onClick={() => setSelectedRoleId(r.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50/50 shadow-xs ring-2 ring-blue-500/10'
                  : 'border-slate-200/80 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    r.role_name === 'Admin'
                      ? 'bg-purple-100 text-purple-700'
                      : r.role_name === 'Technician'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs sm:text-sm text-slate-900 block">{r.role_name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">ID: #{r.id}</span>
                  </div>
                </div>

                <span className="text-[11px] font-bold text-blue-700 bg-white px-2.5 py-1 rounded-full border border-blue-200">
                  {permCount} quyền
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-2.5 font-normal">
                {r.description || 'Vai trò phân quyền hệ thống'}
              </p>
            </div>
          );
        })}
      </div>

      {/* Permissions Matrix for Selected Role */}
      {activeRole && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  Danh Sách Quyền: <span className="text-blue-600">{activeRole.role_name}</span>
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                  Đã kích hoạt {rolePermissions[activeRole.id]?.size || 0}/{permissions.length} quyền
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Tích chọn các quyền mà nhóm người dùng này được phép thao tác trên phần mềm
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectAll(activeRole.id)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <CheckCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Chọn tất cả</span>
              </button>

              <button
                type="button"
                onClick={() => handleDeselectAll(activeRole.id)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5 text-rose-500" />
                <span>Bỏ chọn hết</span>
              </button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => handleSaveRole(activeRole.id)}
                loading={saving}
                icon={Save}
              >
                Lưu Cấu Hình Quyền
              </Button>
            </div>
          </div>

          {/* Quick Search Permissions */}
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm kiếm mã quyền hoặc mô tả..."
              value={searchPerm}
              onChange={(e) => setSearchPerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Permissions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredPermissions.map((perm) => {
              const isChecked = rolePermissions[activeRole.id]?.has(perm.id);

              return (
                <div
                  key={perm.id}
                  onClick={() => handleTogglePermission(activeRole.id, perm.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start justify-between select-none ${
                    isChecked
                      ? 'border-blue-300 bg-blue-50/50 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="pr-2 space-y-0.5">
                    <span className="font-mono text-xs font-bold text-slate-900 block">
                      {perm.permission_name || perm.permission_code || perm.name}
                    </span>
                    <p className="text-xs text-slate-500 leading-snug">
                      {perm.description || 'Cho phép truy cập và thao tác chức năng'}
                    </p>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isChecked
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesPage;
