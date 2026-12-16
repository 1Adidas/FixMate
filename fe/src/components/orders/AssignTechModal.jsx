import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { usersApi } from '../../api/users.api';
import { ordersApi } from '../../api/orders.api';
import toast from 'react-hot-toast';
import { UserCheck } from 'lucide-react';

export const AssignTechModal = ({ isOpen, onClose, order, onSuccess }) => {
  const [technicians, setTechnicians] = useState([]);
  const [selectedTechId, setSelectedTechId] = useState('');
  const [loadingTechs, setLoadingTechs] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedTechId(order?.technician_id || '');
      loadTechnicians();
    }
  }, [isOpen, order]);

  const loadTechnicians = async () => {
    setLoadingTechs(true);
    try {
      const res = await usersApi.getTechnicianWorkload();
      setTechnicians(res?.data || []);
    } catch (err) {
      console.error(err);
      try {
        const fallback = await usersApi.getTechnicians();
        setTechnicians(fallback?.data || []);
      } catch (fErr) {
        toast.error('Không thể tải danh sách kỹ thuật viên');
      }
    } finally {
      setLoadingTechs(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedTechId) {
      toast.error('Vui lòng chọn kỹ thuật viên');
      return;
    }

    setSubmitting(true);
    try {
      await ordersApi.assignTechnician(order.id, Number(selectedTechId));
      toast.success('Phân công kỹ thuật viên thành công!');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Lỗi phân công kỹ thuật viên');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Phân Công Kỹ Thuật Viên Phụ Trách"
      description={`Phiếu #${order?.order_code || order?.id} — ${order?.CustomerDevice?.device_name || 'Thiết bị'}`}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleAssign}
            loading={submitting}
            icon={UserCheck}
          >
            Xác Nhận Phân Công
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <label className="block text-xs font-semibold text-slate-700">
          Danh Sách Kỹ Thuật Viên Có Thể Nhận Việc
        </label>

        {loadingTechs ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Đang tải danh sách kỹ thuật viên...
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {technicians.map((tech) => {
              const techId = tech.id || tech.technician?.id;
              const fullName = tech.full_name || tech.technician?.full_name || 'Kỹ thuật viên';
              const email = tech.email || tech.technician?.email || '';
              const isSelected = String(selectedTechId) === String(techId);
              const activeCount = tech.active_orders_count ?? tech.active_tasks_count ?? tech.workload ?? 0;

              return (
                <div
                  key={techId}
                  onClick={() => setSelectedTechId(techId)}
                  className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {fullName.charAt(0) || 'K'}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{fullName}</div>
                      <div className="text-[11px] text-slate-500">{email}</div>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                      activeCount > 4
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : activeCount > 2
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {activeCount} đơn đang sửa
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default AssignTechModal;
