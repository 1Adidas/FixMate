import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { ordersApi } from '../../api/orders.api';
import toast from 'react-hot-toast';
import {
  Sparkles,
  Zap,
  UserCheck,
  Award,
  CheckCircle2,
  Wrench,
  Clock,
  Layers,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export const AiDispatchModal = ({ isOpen, onClose, order, onSuccess, onSwitchManual }) => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [selectedTechId, setSelectedTechId] = useState(null);

  useEffect(() => {
    if (isOpen && order?.id) {
      loadRecommendation();
    }
  }, [isOpen, order?.id]);

  const loadRecommendation = async () => {
    setLoading(true);
    try {
      const res = await ordersApi.getAiDispatchRecommendation(order.id);
      const data = res?.data || res;
      setRecommendation(data);
      if (data?.recommended_technician?.id) {
        setSelectedTechId(data.recommended_technician.id);
      }
    } catch (err) {
      console.error(err);
      toast.error('Không thể lấy đề xuất AI: ' + (err.message || 'Lỗi hệ thống'));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDispatch = async () => {
    if (!selectedTechId) {
      toast.error('Vui lòng chọn kỹ thuật viên để phân bổ');
      return;
    }

    setSubmitting(true);
    try {
      await ordersApi.aiDispatchOrder(order.id, { technician_id: selectedTechId });
      toast.success('Hệ thống đã phân bổ kỹ thuật viên thành công!');
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Lỗi phân bổ kỹ thuật viên');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Phân Bổ Kỹ Thuật Viên Tự Động (AI Smart Dispatch)"
      description={`Đơn sửa chữa #${order?.order_code || order?.id} — ${order?.device?.model_name || 'Thiết bị'}`}
      footer={
        <div className="flex items-center justify-between w-full">
          <button
            type="button"
            onClick={() => {
              onClose();
              onSwitchManual?.();
            }}
            className="text-xs text-slate-500 hover:text-blue-600 font-semibold underline"
          >
            Chuyển sang giao việc thủ công
          </button>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
              Đóng
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmDispatch}
              loading={submitting}
              icon={Zap}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm"
            >
              Xác Nhận Phân Bổ Đơn Này
            </Button>
          </div>
        </div>
      }
    >
      {loading ? (
        <div className="py-12 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-5 h-5 animate-spin" />
          </div>
          <div className="text-xs font-bold text-slate-800">
            AI đang phân tích thiết bị & đối chiếu tay nghề kỹ thuật viên...
          </div>
          <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
            Đang quét thương hiệu máy, triệu chứng sự cố và kiểm tra số ca sửa đang thực hiện của từng KTV.
          </p>
        </div>
      ) : recommendation ? (
        <div className="space-y-4 text-xs">
          {/* AI Recommended Winner Card */}
          {recommendation.recommended_technician && (
            <div className="p-4 rounded-2xl bg-gradient-to-tr from-blue-50 via-indigo-50 to-sky-50 border-2 border-blue-500 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Đề Xuất Tối Ưu Nhất Của AI</span>
                </div>
                <span className="text-[11px] font-black text-blue-800 bg-white px-2.5 py-0.5 rounded-full border border-blue-200">
                  Độ phù hợp: {recommendation.recommended_technician.skill_match_score}%
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-base flex items-center justify-center shadow-xs">
                  {recommendation.recommended_technician.full_name?.charAt(0) || 'K'}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-black text-slate-900">
                    {recommendation.recommended_technician.full_name}
                  </div>
                  <div className="text-[11px] font-bold text-blue-700">
                    {recommendation.recommended_technician.specialty}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5 flex items-center gap-2">
                    <span>Đang xử lý: <strong className="text-slate-900">{recommendation.recommended_technician.active_tasks} ca</strong></span>
                    <span>•</span>
                    <span>SĐT: {recommendation.recommended_technician.phone || '0912000000'}</span>
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-white/80 border border-blue-200/80 text-[11px] text-blue-950 leading-relaxed font-medium flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span><strong>Lý do AI chọn:</strong> {recommendation.reason}</span>
              </div>
            </div>
          )}

          {/* All Candidates Comparison List */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              So Sánh Năng Lực & Tải Việc Toàn Bộ Kỹ Thuật Viên:
            </label>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {recommendation.all_candidates?.map((tech) => {
                const isSelected = String(selectedTechId) === String(tech.id);
                return (
                  <div
                    key={tech.id}
                    onClick={() => setSelectedTechId(tech.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 font-bold text-blue-900 ring-1 ring-blue-500 shadow-2xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300'
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>

                      <div>
                        <div className="text-xs font-bold text-slate-900">{tech.full_name}</div>
                        <div className="text-[11px] text-slate-500">{tech.specialty}</div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-800">
                        {tech.active_tasks === 0 ? (
                          <span className="text-emerald-600">Đang rảnh (0 đơn)</span>
                        ) : (
                          <span>Đang làm {tech.active_tasks} ca</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Điểm khớp: {tech.skill_match_score}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="py-8 text-center text-xs text-slate-500">
          Không có dữ liệu phân bổ cho đơn hàng này.
        </div>
      )}
    </Modal>
  );
};

export default AiDispatchModal;
