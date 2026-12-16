import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input, { Select } from '../common/Input';
import { ordersApi } from '../../api/orders.api';
import { inventoryApi } from '../../api/inventory.api';
import { servicesApi } from '../../api/services.api';
import { formatCurrency, formatDeviceDisplayName, getApiErrorMessage } from '../../utils/formatters';
import {
  resolveDeviceContext,
  filterAndSortCatalog,
  getQuickDiagnosisForDevice,
  getPartCategoryOptionsForDevice,
} from '../../utils/deviceCatalogFilter';
import toast from 'react-hot-toast';
import {
  Wrench,
  PackagePlus,
  Layers,
  CheckCircle,
  Calculator,
  RefreshCw,
  Trash2,
  Plus,
  CheckCheck,
  RotateCcw,
  Search,
  AlertTriangle,
} from 'lucide-react';

// ─── Helper: chuẩn hóa chuỗi tiền tệ VNĐ dạng số nguyên (tránh "0.00" -> "0,00") ─
const toIntCostStr = (val) => {
  const num = Math.round(Number(val) || 0);
  return String(Math.max(0, num));
};

// ─── Helper: tính lại chi phí từ items có trong phiếu (giữ nguyên giảm giá & VAT) ──
const recalcCostsFromOrder = (orderData) => {
  if (!orderData) return { partsTotal: 0, servicesTotal: 0, grandTotal: 0 };

  const partsTotal = (orderData.orderSpareParts || []).reduce((sum, pt) => {
    const price = parseFloat(pt.price_applied || pt.sparePart?.selling_price || pt.sparePart?.unit_price || 0);
    const qty = parseInt(pt.quantity || 1, 10);
    return sum + price * qty;
  }, 0);

  const servicesTotal = (orderData.orderServices || []).reduce((sum, svc) => {
    const price = parseFloat(svc.price_applied || svc.service?.base_price || svc.service?.price || 0);
    return sum + price;
  }, 0);

  const discount = Math.max(0, parseFloat(orderData.discount_amount || 0));
  const vatPercent = Math.max(0, parseFloat(orderData.vat_tax_percent || 0));
  const taxable = Math.max(0, partsTotal + servicesTotal - discount);
  const grandTotal = Math.round(taxable * (1 + vatPercent / 100));

  return {
    partsTotal,
    servicesTotal,
    grandTotal,
  };
};

export const TaskProcessModal = ({
  isOpen,
  onClose,
  order: propOrder,
  orderId: propOrderId,
  onSuccess,
}) => {
  const targetOrderId = propOrder?.id || propOrderId;
  const [order, setOrder] = useState(propOrder || null);
  const [activeTab, setActiveTab] = useState('process');
  const [submitting, setSubmitting] = useState(false);
  const [itemActionLoading, setItemActionLoading] = useState(false);

  // Process tab state
  const [nextStatusId, setNextStatusId] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [totalCost, setTotalCost] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [techDiagnosis, setTechDiagnosis] = useState('');
  const [repairMethod, setRepairMethod] = useState('');
  const [laborCost, setLaborCost] = useState('');
  const [partsCost, setPartsCost] = useState('');

  // Parts / Services catalog state
  const [spareParts, setSpareParts] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedPartId, setSelectedPartId] = useState('');
  const [partQty, setPartQty] = useState(1);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [filterByDevice, setFilterByDevice] = useState(true);
  const [onlyMatchingBrand, setOnlyMatchingBrand] = useState(false);
  const [partCategoryFilter, setPartCategoryFilter] = useState('all');
  const [catalogSearch, setCatalogSearch] = useState('');

  // Complete tab state
  const [finalCost, setFinalCost] = useState('');
  const [completionNote, setCompletionNote] = useState('Đã kiểm tra kỹ các chức năng, thiết bị hoạt động tốt.');
  const [warrantyMonths, setWarrantyMonths] = useState('6');
  const [warrantySealCode, setWarrantySealCode] = useState('');
  const [afterRepairAdvice, setAfterRepairAdvice] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [qcChecklist, setQcChecklist] = useState({
    touch_screen: true,
    display_quality: true,
    charging: true,
    front_camera: true,
    rear_camera: true,
    speaker_mic: true,
    wifi_bluetooth: true,
    biometrics: true,
  });

  const deviceCtx = useMemo(() => resolveDeviceContext(order), [order]);

  // Gợi ý chẩn đoán & phương án nhanh (1-click, tự khớp theo Điện thoại / Laptop / PC)
  const quickDiagnosisList = useMemo(
    () => getQuickDiagnosisForDevice(deviceCtx),
    [deviceCtx]
  );

  const quickProgressNotes = [
    'Đã kiểm tra chẩn đoán xong, báo giá và chờ xác nhận.',
    'Đang tháo máy và tiến hành thay thế linh kiện.',
    'Đang xử lý bo mạch chủ vi mạch phần cứng.',
    'Đã sửa xong linh kiện, đang chạy kiểm tra độ ổn định.',
    'Đang chờ linh kiện luân chuyển từ kho tổng.',
  ];

  // Khởi tạo các giá trị form từ dữ liệu đơn hàng
  const initFormFields = useCallback((o) => {
    if (!o) return;
    setNextStatusId(o.status_id ? String(o.status_id) : '3');
    setTechDiagnosis(o.technician_diagnosis || '');
    setRepairMethod(o.repair_method || '');
    setWarrantySealCode(o.warranty_seal_code || `TEM-${Date.now().toString().slice(-6)}`);
    setAfterRepairAdvice(
      o.after_repair_advice ||
      'Quý khách vui lòng sạc bằng củ sạc chuẩn, tránh va đập mạnh và giữ gìn tem bảo hành.'
    );
    setWarrantyMonths(o.warranty_period_months ? String(o.warranty_period_months) : '6');
    setInternalNotes(o.internal_tech_notes || '');
    if (o.qc_checklist) {
      try {
        const parsed = typeof o.qc_checklist === 'string' ? JSON.parse(o.qc_checklist) : o.qc_checklist;
        setQcChecklist((prev) => ({ ...prev, ...parsed }));
      } catch (e) {
        // giữ mặc định
      }
    }
    if (o.expected_completion) {
      setExpectedDate(new Date(o.expected_completion).toISOString().slice(0, 16));
    }

    // ── Tự động tính giá từ items có trong phiếu ──
    const { partsTotal, servicesTotal, grandTotal } = recalcCostsFromOrder(o);
    const hasItems = (o.orderSpareParts?.length || 0) + (o.orderServices?.length || 0) > 0;

    if (hasItems && grandTotal > 0) {
      setPartsCost(toIntCostStr(partsTotal));
      setLaborCost(toIntCostStr(servicesTotal));
      setTotalCost(toIntCostStr(grandTotal));
      setFinalCost(toIntCostStr(grandTotal));
    } else {
      setPartsCost(toIntCostStr(o.parts_cost));
      setLaborCost(toIntCostStr(o.labor_cost));
      setTotalCost(toIntCostStr(o.total_cost));
      setFinalCost(toIntCostStr(o.total_cost));
    }
  }, []);

  // Tải linh kiện & dịch vụ
  const loadPartsAndServices = async () => {
    try {
      const [partsRes, svcRes] = await Promise.all([
        inventoryApi.getAll({ limit: 100 }).catch(() => ({ data: [] })),
        servicesApi.getAll({ limit: 100 }).catch(() => ({ data: [] })),
      ]);
      const pList = partsRes?.data?.rows || partsRes?.data || (Array.isArray(partsRes) ? partsRes : []);
      const sList = svcRes?.data?.rows || svcRes?.data || (Array.isArray(svcRes) ? svcRes : []);
      setSpareParts(pList);
      setServices(sList);
    } catch (err) {
      console.error('Lỗi nạp linh kiện & dịch vụ:', err);
    }
  };

  // Nạp lại chi tiết đơn hàng (không làm mất activeTab và không reload toàn trang)
  const reloadOrderDetail = async () => {
    if (!targetOrderId) return;
    try {
      const res = await ordersApi.getOrderById(targetOrderId);
      const data = res.data?.data || res.data;
      if (data) {
        setOrder(data);
        // Tự động tính lại chi phí và cập nhật ngay vào Tab 1
        const { partsTotal, servicesTotal, grandTotal } = recalcCostsFromOrder(data);
        const hasItems = (data.orderSpareParts?.length || 0) + (data.orderServices?.length || 0) > 0;

        if (hasItems && grandTotal > 0) {
          setPartsCost(toIntCostStr(partsTotal));
          setLaborCost(toIntCostStr(servicesTotal));
          setTotalCost(toIntCostStr(grandTotal));
          setFinalCost(toIntCostStr(grandTotal));
        } else {
          setPartsCost(toIntCostStr(data.parts_cost));
          setLaborCost(toIntCostStr(data.labor_cost));
          setTotalCost(toIntCostStr(data.total_cost));
          setFinalCost(toIntCostStr(data.total_cost));
        }
      }
    } catch (err) {
      console.error('Lỗi cập nhật lại đơn:', err);
    }
  };

  // Chỉ kích hoạt khi mở modal hoặc ID đơn thay đổi — KHÔNG reset khi propOrder thay đổi object reference!
  useEffect(() => {
    if (isOpen && targetOrderId) {
      setActiveTab('process');
      setFilterByDevice(true);
      setOnlyMatchingBrand(false);
      setPartCategoryFilter('all');
      setCatalogSearch('');
      setSelectedPartId('');
      setSelectedServiceId('');
      setPartQty(1);
      loadPartsAndServices();

      if (propOrder) {
        setOrder(propOrder);
        initFormFields(propOrder);
      }

      ordersApi
        .getOrderById(targetOrderId)
        .then((res) => {
          const data = res.data?.data || res.data;
          if (data) {
            setOrder(data);
            initFormFields(data);
          }
        })
        .catch((err) => console.error('Lỗi nạp chi tiết phiếu:', err));
    }
  }, [isOpen, targetOrderId, initFormFields]);

  // Tiếp nhận thiết bị
  const handleReceive = async () => {
    setSubmitting(true);
    try {
      await ordersApi.receiveDevice(order.id, 'Kỹ thuật viên đã nhận thiết bị tại bàn làm việc.');
      toast.success('Đã tiếp nhận thiết bị vào khâu sửa chữa!');
      setNextStatusId('3'); // chuyển sang Đang sửa/Đang kiểm tra
      await reloadOrderDetail();
      onSuccess?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể tiếp nhận'));
    } finally {
      setSubmitting(false);
    }
  };

  // Thêm linh kiện vào phiếu (tự động cập nhật tiền vào tab đầu tiên)
  const handleAddPart = async (partId = selectedPartId, qty = partQty) => {
    const pId = Number(partId);
    if (!pId) {
      toast.error('Vui lòng chọn linh kiện');
      return;
    }
    const parsedQty = Math.max(1, parseInt(qty, 10) || 1);
    const partObj = spareParts.find((p) => String(p.id) === String(pId));
    if (partObj && partObj.stock_quantity < parsedQty) {
      toast.error(`Kho chỉ còn ${partObj.stock_quantity} cái`);
      return;
    }

    setItemActionLoading(true);
    try {
      await ordersApi.addItems(order.id, {
        spare_parts: [{ spare_part_id: pId, quantity: parsedQty }],
      });
      toast.success(`Đã thêm linh kiện "${partObj?.part_name || ''}"! Giá đã nhảy vào Báo giá.`);
      setSelectedPartId('');
      setPartQty(1);

      // Cập nhật lại đơn & tự động nhảy giá tiền vào Tab 1
      await reloadOrderDetail();
      await loadPartsAndServices();
      onSuccess?.(); // Cập nhật ngầm danh sách ngoài
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi khi thêm linh kiện'));
    } finally {
      setItemActionLoading(false);
    }
  };

  // Thêm gói dịch vụ vào phiếu (tự động cập nhật tiền vào tab đầu tiên)
  const handleAddService = async (serviceId = selectedServiceId) => {
    const sId = Number(serviceId);
    if (!sId) {
      toast.error('Vui lòng chọn dịch vụ sửa chữa');
      return;
    }
    const svcObj = services.find((s) => String(s.id) === String(sId));

    setItemActionLoading(true);
    try {
      await ordersApi.addItems(order.id, {
        services: [{ service_id: sId }],
      });
      toast.success(`Đã thêm dịch vụ "${svcObj?.service_name || ''}"! Giá đã nhảy vào Báo giá.`);
      setSelectedServiceId('');

      // Tự động điền chẩn đoán và phương án nếu đang trống
      if (svcObj) {
        if (!techDiagnosis.trim()) {
          setTechDiagnosis(`Lỗi hỏng cần sửa: ${svcObj.service_name}`);
        }
        if (!repairMethod.trim()) {
          setRepairMethod(`Tiến hành: ${svcObj.service_name}, kiểm tra hoạt động ổn định`);
        }
      }

      await reloadOrderDetail();
      onSuccess?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi khi thêm dịch vụ'));
    } finally {
      setItemActionLoading(false);
    }
  };

  // Xóa dịch vụ khỏi đơn hàng
  const handleRemoveService = async (serviceId) => {
    setItemActionLoading(true);
    try {
      await ordersApi.removeService(order.id, serviceId);
      toast.success('Đã xóa dịch vụ và tính lại chi phí!');
      await reloadOrderDetail();
      onSuccess?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi khi xóa dịch vụ'));
    } finally {
      setItemActionLoading(false);
    }
  };

  // Xóa linh kiện khỏi đơn hàng (hoàn kho)
  const handleRemovePart = async (partId) => {
    setItemActionLoading(true);
    try {
      await ordersApi.removeSparePart(order.id, partId);
      toast.success('Đã xóa linh kiện, hoàn trả kho và tính lại chi phí!');
      await reloadOrderDetail();
      await loadPartsAndServices();
      onSuccess?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi khi xóa linh kiện'));
    } finally {
      setItemActionLoading(false);
    }
  };

  // ─── Tự động đồng bộ chi phí khi KTV gõ tay bổ sung ─────────────────
  const handleLaborCostChange = (val) => {
    setLaborCost(val);
    const lab = parseFloat(val) || 0;
    const par = parseFloat(partsCost) || 0;
    const totalStr = toIntCostStr(lab + par);
    setTotalCost(totalStr);
    setFinalCost(totalStr);
  };

  const handlePartsCostChange = (val) => {
    setPartsCost(val);
    const lab = parseFloat(laborCost) || 0;
    const par = parseFloat(val) || 0;
    const totalStr = toIntCostStr(lab + par);
    setTotalCost(totalStr);
    setFinalCost(totalStr);
  };

  const handleTotalCostChange = (val) => {
    setTotalCost(val);
    setFinalCost(val);
  };

  // Khôi phục giá tiền chuẩn từ danh sách linh kiện + dịch vụ
  const handleResetToComputedCosts = () => {
    const { partsTotal, servicesTotal, grandTotal } = recalcCostsFromOrder(order);
    setPartsCost(toIntCostStr(partsTotal));
    setLaborCost(toIntCostStr(servicesTotal));
    setTotalCost(toIntCostStr(grandTotal));
    setFinalCost(toIntCostStr(grandTotal));
    toast.success('Đã khôi phục chi phí tính chuẩn từ linh kiện & dịch vụ!');
  };

  // Áp dụng chip chẩn đoán nhanh 1-click
  const applyQuickDiagnosis = (item) => {
    setTechDiagnosis((prev) => (prev ? `${prev}; ${item.diag}` : item.diag));
    setRepairMethod((prev) => (prev ? `${prev}; ${item.method}` : item.method));
    toast.success(`Đã thêm gợi ý: ${item.label}`);
  };

  // Áp dụng ghi chú tiến độ nhanh
  const applyQuickNote = (noteText) => {
    setStatusNote((prev) => (prev ? `${prev} — ${noteText}` : noteText));
  };

  // Lưu cập nhật tiến độ
  const handleUpdateStatus = async () => {
    setSubmitting(true);
    try {
      if (nextStatusId && Number(nextStatusId) !== order.status_id) {
        await ordersApi.updateStatus(order.id, Number(nextStatusId), statusNote);
      }

      await ordersApi.updateCostAndTime(order.id, {
        total_cost: totalCost !== '' ? Number(totalCost) : undefined,
        labor_cost: laborCost !== '' ? Number(laborCost) : undefined,
        parts_cost: partsCost !== '' ? Number(partsCost) : undefined,
        technician_diagnosis: techDiagnosis || undefined,
        repair_method: repairMethod || undefined,
        expected_completion: expectedDate ? new Date(expectedDate).toISOString() : undefined,
        note: statusNote || 'Cập nhật tiến độ kỹ thuật',
      });

      toast.success('Đã lưu tiến độ công việc & chi phí thành công!');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi cập nhật tiến độ'));
    } finally {
      setSubmitting(false);
    }
  };

  // Nghiệm thu hoàn thành
  const handleComplete = async () => {
    setSubmitting(true);
    try {
      await ordersApi.completeOrder(order.id, {
        total_cost: finalCost ? Number(finalCost) : (totalCost ? Number(totalCost) : undefined),
        labor_cost: laborCost ? Number(laborCost) : undefined,
        parts_cost: partsCost ? Number(partsCost) : undefined,
        technician_diagnosis: techDiagnosis,
        repair_method: repairMethod,
        warranty_seal_code: warrantySealCode,
        after_repair_advice: afterRepairAdvice,
        note: completionNote,
        qc_checklist: qcChecklist,
        warranty_period_months: Number(warrantyMonths),
        internal_tech_notes: internalNotes,
      });
      toast.success('Đã xác nhận hoàn thành sửa chữa & kiểm định KCS!');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi khi hoàn thành đơn'));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleQcItem = (key) => {
    setQcChecklist((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectAllQc = () => {
    setQcChecklist({
      touch_screen: true,
      display_quality: true,
      charging: true,
      front_camera: true,
      rear_camera: true,
      speaker_mic: true,
      wifi_bluetooth: true,
      biometrics: true,
    });
    toast.success('Đã xác nhận đạt tất cả 8 hạng mục KCS!');
  };

  const isPcOrLaptop = deviceCtx.deviceType === 'laptop' || deviceCtx.deviceType === 'pc';
  const qcItems = useMemo(
    () => [
      {
        key: 'touch_screen',
        label: isPcOrLaptop
          ? 'Bàn phím, Touchpad / Cổng USB ổn định'
          : 'Cảm ứng nhạy & mượt toàn màn hình',
      },
      { key: 'display_quality', label: 'Màn hình không sọc, không điểm chết' },
      {
        key: 'charging',
        label: isPcOrLaptop
          ? 'Nguồn sạc / Nhiệt độ tản nhiệt ổn định'
          : 'Chân sạc nhận sạc nhanh & ổn định',
      },
      {
        key: 'front_camera',
        label: isPcOrLaptop ? 'Webcam & Mic đàm thoại rõ nét' : 'Camera trước nét, lấy nét chuẩn',
      },
      {
        key: 'rear_camera',
        label: isPcOrLaptop ? 'Quạt tản nhiệt chạy êm, không quá nhiệt' : 'Camera sau & đèn Flash bình thường',
      },
      { key: 'speaker_mic', label: 'Loa ngoài, loa trong & Mic rõ ràng' },
      { key: 'wifi_bluetooth', label: 'Kết nối Wifi, Bluetooth ổn định' },
      {
        key: 'biometrics',
        label: isPcOrLaptop
          ? 'Cảm biến vân tay / Khởi động hệ thống nhanh'
          : 'Face ID / Cảm biến vân tay hoạt động',
      },
    ],
    [isPcOrLaptop]
  );

  const totalItemsCount = useMemo(() => {
    return (order?.orderSpareParts?.length || 0) + (order?.orderServices?.length || 0);
  }, [order?.orderSpareParts, order?.orderServices]);

  const costsSummary = useMemo(() => {
    return recalcCostsFromOrder(order);
  }, [order]);

  const isReadOnlyClosedOrder = [7, 8].includes(Number(order?.status_id));

  // Tập danh mục linh kiện phù hợp với loại thiết bị (ẩn nhóm không liên quan / rỗng khi đang lọc theo thiết bị)
  const typeScopedParts = useMemo(
    () =>
      filterAndSortCatalog(spareParts, deviceCtx, {
        onlyCompatibleType: filterByDevice && Boolean(deviceCtx.deviceType),
        onlyMatchingBrand,
        hideTestItems: true,
      }),
    [spareParts, deviceCtx, filterByDevice, onlyMatchingBrand]
  );

  const partCategoryOptions = useMemo(() => {
    const rawOptions = getPartCategoryOptionsForDevice(
      filterByDevice ? deviceCtx.deviceType : null,
      typeScopedParts
    );
    return rawOptions.filter((opt) => opt.id === 'all' || opt.count > 0);
  }, [filterByDevice, deviceCtx.deviceType, typeScopedParts]);

  // Nếu đổi loại thiết bị / bỏ lọc mà tab nhóm cũ không còn tồn tại thì reset về 'all'
  useEffect(() => {
    if (
      partCategoryFilter !== 'all' &&
      !partCategoryOptions.some((o) => o.id === partCategoryFilter)
    ) {
      setPartCategoryFilter('all');
    }
  }, [partCategoryFilter, partCategoryOptions]);

  const displayedServices = useMemo(
    () =>
      filterAndSortCatalog(services, deviceCtx, {
        onlyCompatibleType: filterByDevice && Boolean(deviceCtx.deviceType),
        onlyMatchingBrand,
        partCategory: partCategoryFilter,
        searchKeyword: catalogSearch,
        hideTestItems: true,
      }),
    [services, deviceCtx, filterByDevice, onlyMatchingBrand, partCategoryFilter, catalogSearch]
  );

  const displayedParts = useMemo(
    () =>
      filterAndSortCatalog(spareParts, deviceCtx, {
        onlyCompatibleType: filterByDevice && Boolean(deviceCtx.deviceType),
        onlyMatchingBrand,
        partCategory: partCategoryFilter,
        searchKeyword: catalogSearch,
        hideTestItems: true,
      }),
    [spareParts, deviceCtx, filterByDevice, onlyMatchingBrand, partCategoryFilter, catalogSearch]
  );

  // Selected Part and Service preview objects
  const currentSelectedPart = useMemo(() => {
    return spareParts.find((p) => String(p.id) === String(selectedPartId));
  }, [spareParts, selectedPartId]);

  const currentSelectedService = useMemo(() => {
    return services.find((s) => String(s.id) === String(selectedServiceId));
  }, [services, selectedServiceId]);

  const modalDeviceLabel = formatDeviceDisplayName(
    deviceCtx.brandName,
    deviceCtx.modelName,
    'Thiết bị'
  );

  const renderCatalogFilterControls = () => (
    <div className="space-y-2">
      {/* Hàng 1: Toggle đúng loại thiết bị + Cùng hãng + Tìm kiếm nhanh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {deviceCtx.deviceType && (
            <button
              type="button"
              onClick={() => {
                setFilterByDevice((v) => !v);
                setPartCategoryFilter('all');
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                filterByDevice
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
              title="Chỉ lấy danh mục linh kiện & dịch vụ tương thích với thiết bị này"
            >
              {filterByDevice
                ? `✓ Đúng loại: ${deviceCtx.deviceTypeLabel} (${displayedParts.length} LK / ${displayedServices.length} DV)`
                : `Toàn kho (${spareParts.length} LK) • Bấm lọc ${deviceCtx.deviceTypeLabel}`}
            </button>
          )}

          {deviceCtx.brandName && (
            <button
              type="button"
              onClick={() => setOnlyMatchingBrand((v) => !v)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                onlyMatchingBrand
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
              }`}
              title={`Ưu tiên riêng linh kiện hãng ${deviceCtx.brandName}`}
            >
              {onlyMatchingBrand ? `✓ Hãng ${deviceCtx.brandName}` : `Cùng hãng ${deviceCtx.brandName}`}
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={catalogSearch}
            onChange={(e) => setCatalogSearch(e.target.value)}
            placeholder="Tìm nhanh linh kiện, mã, dịch vụ..."
            className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
          />
          {catalogSearch && (
            <button
              type="button"
              onClick={() => setCatalogSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 hover:text-slate-700"
              title="Xóa từ khóa tìm kiếm"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Hàng 2: Chip phân nhóm linh kiện theo thiết bị */}
      {partCategoryOptions.length > 1 && (
        <div className="flex items-center gap-1 flex-wrap">
          {partCategoryOptions.map((cat) => {
            const active = partCategoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setPartCategoryFilter(cat.id)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat.label}
                {typeof cat.count === 'number' && (
                  <span className={`ml-1 font-mono text-[10px] ${active ? 'text-indigo-100' : 'text-slate-400'}`}>
                    ({cat.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const shouldShowQuickPickResults =
    !isReadOnlyClosedOrder && (Boolean(catalogSearch.trim()) || partCategoryFilter !== 'all');

  const renderQuickPickMatches = () => {
    if (!shouldShowQuickPickResults) return null;
    const quickParts = displayedParts.slice(0, 6);
    const quickServices = displayedServices.slice(0, 4);
    if (quickParts.length === 0 && quickServices.length === 0) {
      return (
        <div className="p-2.5 rounded-lg bg-white/90 border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
          <span>
            Không thấy linh kiện/dịch vụ phù hợp bộ lọc hiện tại.
          </span>
          <button
            type="button"
            onClick={() => {
              setCatalogSearch('');
              setPartCategoryFilter('all');
              setOnlyMatchingBrand(false);
            }}
            className="text-blue-600 font-bold underline ml-2 shrink-0"
          >
            Xóa lọc
          </button>
        </div>
      );
    }

    return (
      <div className="p-2.5 rounded-lg bg-white border border-blue-200 space-y-2 max-h-44 overflow-y-auto">
        <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
          <span>Chọn nhanh kết quả khớp ({displayedParts.length} linh kiện • {displayedServices.length} dịch vụ)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {quickParts.map((p) => {
            const outOfStock = Number(p.stock_quantity) <= 0;
            return (
              <div
                key={`qp-${p.id}`}
                className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md border border-slate-200 bg-slate-50/70 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">
                    {p._isExactMatch ? '★ ' : ''}
                    {p.part_name}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {formatCurrency(p.selling_price || p.unit_price || p.price || 0)} • {outOfStock ? 'Hết kho' : `Còn ${p.stock_quantity}`}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={outOfStock || itemActionLoading}
                  onClick={() => handleAddPart(p.id, 1)}
                  className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-[11px] font-bold shrink-0"
                >
                  + Xuất
                </button>
              </div>
            );
          })}
          {quickServices.map((s) => (
            <div
              key={`qs-${s.id}`}
              className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md border border-blue-100 bg-blue-50/50 text-xs"
            >
              <div className="min-w-0">
                <div className="font-semibold text-slate-800 truncate">
                  {s._isExactMatch ? '★ ' : ''}
                  {s.service_name}
                </div>
                <div className="text-[10px] text-blue-700 font-mono">
                  Dịch vụ • {formatCurrency(s.base_price || s.price || 0)}
                </div>
              </div>
              <button
                type="button"
                disabled={itemActionLoading}
                onClick={() => handleAddService(s.id)}
                className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-[11px] font-bold shrink-0"
              >
                + Gắn
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-3xl"
      title={`Xử lý kỹ thuật #${order?.order_code || order?.id || propOrderId || ''}`}
      description={`${modalDeviceLabel} (${deviceCtx.deviceTypeLabel}) — Khách: ${order?.customer?.full_name || order?.Customer?.full_name || 'Khách vãng lai'} (${order?.customer?.phone || order?.Customer?.phone || '—'})`}
      footer={
        <div className="flex items-center justify-between w-full">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
            Đóng
          </Button>

          <div className="flex items-center gap-2">
            {isReadOnlyClosedOrder ? null : activeTab !== 'complete' ? (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleUpdateStatus}
                  loading={submitting}
                  icon={Wrench}
                >
                  Lưu cập nhật
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('complete')}
                  icon={CheckCircle}
                  className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                >
                  Sang Nghiệm thu KCS →
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveTab('process')}
                >
                  ← Quay lại Tiến độ
                </Button>
                <Button
                  variant="success"
                  size="sm"
                  onClick={handleComplete}
                  loading={submitting}
                  icon={CheckCircle}
                >
                  Hoàn thành & Xuất xưởng
                </Button>
              </>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-3.5">
        {/* Banner cảnh báo nếu đơn đã bàn giao hoặc đã hủy */}
        {isReadOnlyClosedOrder && (
          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-xs text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Đơn hàng này đã {Number(order?.status_id) === 8 ? 'bị hủy' : 'bàn giao & hoàn tất thanh toán'}, không thể chỉnh sửa linh kiện hoặc trạng thái sửa chữa.
            </span>
          </div>
        )}

        {/* Banner Tiếp Nhận Nhanh nếu đơn đang ở trạng thái 1 (Chờ xác nhận) hoặc 2 (Đã tiếp nhận) */}
        {[1, 2].includes(Number(order?.status_id)) && (
          <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between gap-2">
            <div className="text-xs text-blue-800">
              {Number(order?.status_id) === 1 ? (
                <>
                  <span className="font-bold">Đơn mới chờ xác nhận.</span> Bấm để xác nhận tiếp nhận thiết bị vào xưởng.
                </>
              ) : (
                <>
                  <span className="font-bold">Đã tiếp nhận máy.</span> Bấm để bắt đầu khâu Kiểm tra & Chẩn đoán.
                </>
              )}
            </div>
            <Button size="sm" variant="primary" onClick={handleReceive} loading={submitting}>
              {Number(order?.status_id) === 1 ? 'Tiếp nhận máy' : 'Bắt đầu kiểm tra →'}
            </Button>
          </div>
        )}

        {/* Tab Navigation (Đảm bảo không bao giờ bị mất tab) */}
        <div className="flex border-b border-slate-200 text-xs font-semibold gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('process')}
            className={`pb-2.5 px-3.5 border-b-2 transition-all flex items-center gap-1.5 ${activeTab === 'process'
                ? 'border-blue-600 text-blue-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Tiến độ & Báo giá</span>
            {totalCost && Number(totalCost) > 0 && (
              <span className="text-[11px] font-mono text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                {formatCurrency(totalCost)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('parts')}
            className={`pb-2.5 px-3.5 border-b-2 transition-all flex items-center gap-1.5 ${activeTab === 'parts'
                ? 'border-blue-600 text-blue-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Kho linh kiện & Dịch vụ</span>
            {totalItemsCount > 0 && (
              <span className="bg-blue-100 text-blue-700 rounded-full px-1.5 py-0.5 text-[10px] font-bold">
                {totalItemsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('complete')}
            className={`pb-2.5 px-3.5 border-b-2 transition-all flex items-center gap-1.5 ${activeTab === 'complete'
                ? 'border-emerald-600 text-emerald-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Nghiệm thu KCS & Xuất xưởng</span>
          </button>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            TAB 1: TIẾN ĐỘ & BÁO GIÁ SỬA CHỮA
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'process' && (
          <div className="space-y-4 pt-1">
            {/* KHỐI 1: CHỌN MỤC SỬA & LINH KIỆN TRỰC TIẾP TẠI TAB ĐẦU TIÊN (GIÁ NHẢY NGAY LẬP TỨC) */}
            <div className="p-3 bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/40 border border-blue-200 rounded-xl space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
                  <Calculator className="w-4 h-4 text-blue-600" />
                  Hạng mục sửa chữa & Linh kiện thay thế
                </span>
                {totalItemsCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetToComputedCosts}
                    className="text-[11px] text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold transition-colors"
                    title="Khôi phục giá tính từ linh kiện & dịch vụ"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Đồng bộ lại giá chuẩn
                  </button>
                )}
              </div>

              {renderCatalogFilterControls()}
              {renderQuickPickMatches()}

              {/* Bộ chọn trực tiếp: Gắn dịch vụ sửa chữa */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-8">
                  <Select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    disabled={isReadOnlyClosedOrder}
                    className="text-xs"
                  >
                    <option value="">
                      -- Chọn gói dịch vụ ({displayedServices.length} mục {filterByDevice && deviceCtx.deviceType ? deviceCtx.deviceTypeLabel : 'khả dụng'}) --
                    </option>
                    {displayedServices.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s._isExactMatch ? '★ ' : ''}
                        {s.service_name} — {formatCurrency(s.base_price || s.price || 0)}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="sm:col-span-4 flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={() => handleAddService()}
                    loading={itemActionLoading}
                    disabled={!selectedServiceId || isReadOnlyClosedOrder}
                    className="w-full text-xs"
                    icon={Plus}
                  >
                    Gắn mục sửa
                  </Button>
                </div>
              </div>

              {/* Bộ chọn trực tiếp: Xuất kho linh kiện */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-7">
                  <Select
                    value={selectedPartId}
                    onChange={(e) => setSelectedPartId(e.target.value)}
                    disabled={isReadOnlyClosedOrder}
                    className="text-xs"
                  >
                    <option value="">
                      -- Chọn linh kiện ({displayedParts.length} mục {filterByDevice && deviceCtx.deviceType ? deviceCtx.deviceTypeLabel : 'từ kho'}) --
                    </option>
                    {displayedParts.map((p) => {
                      const isOutOfStock = p.stock_quantity <= 0;
                      return (
                        <option key={p.id} value={p.id} disabled={isOutOfStock}>
                          {p._isExactMatch ? '★ ' : ''}
                          {p.part_name} ({p.part_code || `P-${p.id}`}) — {isOutOfStock ? 'HẾT KHO' : `Còn ${p.stock_quantity}`} — {formatCurrency(p.selling_price || p.unit_price || p.price || 0)}
                        </option>
                      );
                    })}
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Input
                    type="number"
                    min="1"
                    max={currentSelectedPart?.stock_quantity || 99}
                    value={partQty}
                    onChange={(e) => setPartQty(e.target.value)}
                    disabled={isReadOnlyClosedOrder}
                    placeholder="SL"
                    className="text-xs text-center"
                  />
                </div>
                <div className="sm:col-span-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="success"
                    onClick={() => handleAddPart()}
                    loading={itemActionLoading}
                    disabled={!selectedPartId || isReadOnlyClosedOrder}
                    className="w-full text-xs"
                    icon={PackagePlus}
                  >
                    Xuất linh kiện
                  </Button>
                </div>
              </div>

              {/* Danh sách các hạng mục đã gắn vào phiếu kèm nút xóa trực tiếp */}
              {totalItemsCount > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-blue-200/60 max-h-48 overflow-y-auto pr-1">
                  {/* Services */}
                  {(order?.orderServices || []).map((svc, i) => (
                    <div
                      key={`svc-${i}`}
                      className="flex items-center justify-between p-2 bg-white/90 border border-blue-100 rounded-lg text-xs hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="font-semibold text-slate-800 truncate">
                          {svc.service?.service_name || 'Hạng mục sửa chữa'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-blue-700 font-mono">
                          {formatCurrency(svc.price_applied || svc.service?.base_price || 0)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveService(svc.service_id)}
                          disabled={itemActionLoading}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors"
                          title="Xóa hạng mục này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Spare parts */}
                  {(order?.orderSpareParts || []).map((pt, i) => (
                    <div
                      key={`pt-${i}`}
                      className="flex items-center justify-between p-2 bg-white/90 border border-emerald-100 rounded-lg text-xs hover:border-emerald-300 transition-colors"
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <PackagePlus className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-semibold text-slate-800 truncate">
                          {pt.sparePart?.part_name || 'Linh kiện thay thế'}
                        </span>
                        <span className="text-slate-500 font-mono text-[11px] bg-slate-100 px-1 py-0.2 rounded">
                          ×{pt.quantity}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-emerald-700 font-mono">
                          {formatCurrency((pt.price_applied || pt.sparePart?.selling_price || pt.sparePart?.unit_price || 0) * pt.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemovePart(pt.part_id)}
                          disabled={itemActionLoading}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors"
                          title="Xóa linh kiện này và hoàn trả kho"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Bảng mini tóm tắt realtime */}
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="bg-white rounded-lg p-2 border border-blue-100 shadow-2xs">
                  <div className="text-[10px] text-slate-500 mb-0.5">Tiền Công / Dịch vụ</div>
                  <div className="text-xs font-bold text-blue-700 font-mono">
                    {formatCurrency(laborCost || costsSummary.servicesTotal || 0)}
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2 border border-emerald-100 shadow-2xs">
                  <div className="text-[10px] text-slate-500 mb-0.5">Tiền Linh Kiện</div>
                  <div className="text-xs font-bold text-emerald-700 font-mono">
                    {formatCurrency(partsCost || costsSummary.partsTotal || 0)}
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2 border border-orange-200 shadow-2xs">
                  <div className="text-[10px] text-slate-500 mb-0.5">Tổng Báo Giá Nhảy Tự Động</div>
                  <div className="text-sm font-black text-orange-600 font-mono">
                    {formatCurrency(totalCost || costsSummary.grandTotal || 0)}
                  </div>
                </div>
              </div>
            </div>

            {/* KHỐI 2: TRẠNG THÁI & 3 Ô GIÁ TIỀN (TỰ ĐỘNG ĐIỀN CHUẨN XÁC) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Chuyển Trạng Thái Phiếu Sửa"
                value={nextStatusId}
                onChange={(e) => setNextStatusId(e.target.value)}
                disabled={isReadOnlyClosedOrder}
              >
                {Number(order?.status_id) === 1 && (
                  <option value="1">1. Chờ xác nhận</option>
                )}
                <option value="2">2. Đã tiếp nhận (Chờ kiểm tra)</option>
                <option value="3">3. Đang kiểm tra / Chẩn đoán lỗi</option>
                <option value="4">4. Chờ linh kiện điều phối</option>
                <option value="5">5. Đang sửa chữa phần cứng</option>
                <option value="6">6. Hoàn thành (Chờ bàn giao)</option>
              </Select>

              <Input
                label="Báo Giá Tổng (VNĐ) — Tự Động Tính"
                type="number"
                min="0"
                step="1000"
                value={totalCost}
                onChange={(e) => handleTotalCostChange(e.target.value)}
                placeholder="VD: 500000"
                className="font-bold text-orange-600 font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Tiền Công Kỹ Thuật (VNĐ)"
                type="number"
                min="0"
                step="1000"
                value={laborCost}
                onChange={(e) => handleLaborCostChange(e.target.value)}
                placeholder="VD: 200000"
                className="font-mono text-blue-700"
              />

              <Input
                label="Tiền Linh Kiện (VNĐ)"
                type="number"
                min="0"
                step="1000"
                value={partsCost}
                onChange={(e) => handlePartsCostChange(e.target.value)}
                placeholder="VD: 300000"
                className="font-mono text-emerald-700"
              />
            </div>

            {/* KHỐI 3: CHẨN ĐOÁN LỖI & PHƯƠNG ÁN SỬA KÈM CHIP 1-CLICK */}
            <div className="space-y-3">
              {/* Chẩn đoán */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700">
                    Chẩn Đoán Lỗi Của KTV
                  </label>
                  <span className="text-[11px] text-slate-400">Bấm gợi ý bên dưới để điền nhanh:</span>
                </div>

                {/* Chips chẩn đoán nhanh 1-click */}
                <div className="flex flex-wrap gap-1">
                  {quickDiagnosisList.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => applyQuickDiagnosis(item)}
                      className="px-2 py-0.5 bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-700 rounded-md text-[11px] transition-colors border border-slate-200"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <Input
                  value={techDiagnosis}
                  onChange={(e) => setTechDiagnosis(e.target.value)}
                  placeholder="VD: Hỏng IC sạc, màn hình sọc, pin chai..."
                />
              </div>

              {/* Phương án khắc phục */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Phương Án Khắc Phục Đề Xuất
                </label>
                <Input
                  value={repairMethod}
                  onChange={(e) => setRepairMethod(e.target.value)}
                  placeholder="VD: Thay thế linh kiện zin mới 100%, test dòng sạc..."
                />
              </div>
            </div>

            {/* Hẹn giờ hoàn thành */}
            <Input
              label="Hẹn Giờ Dự Kiến Hoàn Thành Cho Khách"
              type="datetime-local"
              value={expectedDate}
              onChange={(e) => setExpectedDate(e.target.value)}
            />

            {/* Ghi chú tiến độ & Chips nhanh */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  Ghi Chú Tiến Độ Kỹ Thuật
                </label>
                <span className="text-[11px] text-slate-400">Gợi ý 1-click:</span>
              </div>

              <div className="flex flex-wrap gap-1">
                {quickProgressNotes.map((note, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyQuickNote(note)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-indigo-100 hover:text-indigo-800 text-slate-600 rounded text-[10px] border border-slate-200 transition-colors"
                  >
                    + {note}
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Ghi chú nội bộ cho bàn giao, tư vấn viên hoặc điều phối..."
                className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB 2: KHO LINH KIỆN & DỊCH VỤ NÂNG CAO (ĐỒNG BỘ 100%)
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'parts' && (
          <div className="space-y-4 pt-1">
            {/* Bộ lọc thông minh theo thiết bị + nhóm linh kiện + tìm nhanh */}
            <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl">
              {renderCatalogFilterControls()}
            </div>

            {renderQuickPickMatches()}

            {/* Box xuất linh kiện */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
              <span className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1.5">
                <PackagePlus className="w-3.5 h-3.5 text-emerald-600" />
                Xuất Kho Linh Kiện Thay Thế
              </span>

              <div className="flex gap-2">
                <div className="flex-1">
                  <Select
                    value={selectedPartId}
                    onChange={(e) => setSelectedPartId(e.target.value)}
                    disabled={isReadOnlyClosedOrder}
                  >
                    <option value="">
                      -- Chọn linh kiện ({displayedParts.length} mục {filterByDevice && deviceCtx.deviceType ? deviceCtx.deviceTypeLabel : 'kho'}) --
                    </option>
                    {displayedParts.map((p) => (
                      <option key={p.id} value={p.id} disabled={p.stock_quantity <= 0}>
                        {p._isExactMatch ? '★ ' : ''}
                        {p.part_name} ({p.part_code || `P-${p.id}`}) — Còn {p.stock_quantity} cái — {formatCurrency(p.selling_price || p.unit_price || p.price || 0)}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="w-20">
                  <Input
                    type="number"
                    min="1"
                    max={currentSelectedPart?.stock_quantity || 99}
                    value={partQty}
                    onChange={(e) => setPartQty(e.target.value)}
                    disabled={isReadOnlyClosedOrder}
                  />
                </div>
                <Button
                  size="sm"
                  variant="success"
                  onClick={() => handleAddPart()}
                  loading={itemActionLoading}
                  disabled={!selectedPartId || isReadOnlyClosedOrder}
                  className="shrink-0"
                >
                  Xuất kho
                </Button>
              </div>

              {/* Preview giá linh kiện */}
              {currentSelectedPart && (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-md p-2 text-xs">
                  <span className="text-emerald-800 font-medium">
                    {currentSelectedPart.part_name} × {partQty} cái
                  </span>
                  <span className="font-bold text-emerald-700 font-mono">
                    = {formatCurrency((currentSelectedPart.selling_price || currentSelectedPart.unit_price || 0) * (parseInt(partQty) || 1))}
                  </span>
                </div>
              )}
            </div>

            {/* Box gắn dịch vụ */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
              <span className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-600" />
                Gắn Gói Dịch Vụ Sửa Chữa
              </span>

              <div className="flex gap-2">
                <div className="flex-1">
                  <Select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    disabled={isReadOnlyClosedOrder}
                  >
                    <option value="">
                      -- Chọn gói dịch vụ ({displayedServices.length} mục {filterByDevice && deviceCtx.deviceType ? deviceCtx.deviceTypeLabel : 'niêm yết'}) --
                    </option>
                    {displayedServices.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s._isExactMatch ? '★ ' : ''}
                        {s.service_name} — {formatCurrency(s.base_price || s.price || 0)}
                      </option>
                    ))}
                  </Select>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleAddService()}
                  loading={itemActionLoading}
                  disabled={!selectedServiceId || isReadOnlyClosedOrder}
                  className="shrink-0"
                >
                  Thêm gói
                </Button>
              </div>

              {/* Preview giá dịch vụ */}
              {currentSelectedService && (
                <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-md p-2 text-xs">
                  <span className="text-blue-800 font-medium">
                    {currentSelectedService.service_name}
                  </span>
                  <span className="font-bold text-blue-700 font-mono">
                    {formatCurrency(currentSelectedService.base_price || currentSelectedService.price || 0)}
                  </span>
                </div>
              )}
            </div>

            {/* Danh sách đã có trong phiếu */}
            <div className="pt-1 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <span>Dịch vụ & Linh kiện hiện có trong phiếu:</span>
                  <span className="text-slate-400 font-normal">({totalItemsCount} mục)</span>
                </span>
                {totalItemsCount > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-orange-600 font-mono">
                      Tổng: {formatCurrency(costsSummary.grandTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={reloadOrderDetail}
                      className="text-slate-400 hover:text-blue-600 transition-colors"
                      title="Làm mới danh sách"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {totalItemsCount === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400 bg-white border border-slate-200 rounded-lg italic">
                  Chưa có dịch vụ hoặc linh kiện nào được gắn vào phiếu này.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {(order?.orderServices || []).map((svc, i) => (
                    <div
                      key={`svc-tab2-${i}`}
                      className="flex items-center justify-between p-2.5 bg-blue-50/60 border border-blue-100 rounded-lg text-xs"
                    >
                      <span className="font-medium text-slate-800 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        {svc.service?.service_name || 'Gói dịch vụ'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-blue-700 font-mono">
                          {formatCurrency(svc.price_applied || svc.service?.base_price || 0)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveService(svc.service_id)}
                          disabled={itemActionLoading}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors"
                          title="Xóa dịch vụ này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {(order?.orderSpareParts || []).map((pt, i) => (
                    <div
                      key={`pt-tab2-${i}`}
                      className="flex items-center justify-between p-2.5 bg-emerald-50/60 border border-emerald-100 rounded-lg text-xs"
                    >
                      <span className="font-medium text-slate-800 flex items-center gap-1.5">
                        <PackagePlus className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {pt.sparePart?.part_name || 'Linh kiện'}
                        <span className="text-slate-400 font-mono text-[11px]">×{pt.quantity}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-700 font-mono">
                          {formatCurrency((pt.price_applied || pt.sparePart?.selling_price || pt.sparePart?.unit_price || 0) * pt.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemovePart(pt.part_id)}
                          disabled={itemActionLoading}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors"
                          title="Xóa linh kiện và hoàn kho"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between p-2.5 bg-orange-50 border border-orange-200 rounded-lg text-xs mt-1">
                    <span className="font-bold text-orange-800 flex items-center gap-1.5">
                      <Calculator className="w-3.5 h-3.5" />
                      Tổng cộng tiền báo giá (đã nhảy tự động vào Tab 1)
                    </span>
                    <span className="font-bold text-orange-700 font-mono text-sm">
                      {formatCurrency(costsSummary.grandTotal)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Nút quay lại Tab 1 */}
            <button
              type="button"
              onClick={() => setActiveTab('process')}
              className="w-full text-xs text-center text-blue-600 hover:text-blue-800 font-semibold py-2 border border-blue-200 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors flex items-center justify-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5" />
              Xem và Lưu thông tin tại tab Tiến độ & Báo giá →
            </button>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB 3: NGHIỆM THU KCS & XUẤT XƯỞNG
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'complete' && (
          <div className="space-y-4 pt-1">
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 leading-relaxed flex items-center justify-between">
              <div>
                <span className="font-bold">Quy trình nghiệm thu kỹ thuật:</span> Kiểm tra toàn diện các chức năng trước khi xuất xưởng giao khách. Thiết bị sẽ được chuyển sang trạng thái <strong>Đã sửa xong (6)</strong>.
              </div>
              <button
                type="button"
                onClick={handleSelectAllQc}
                className="shrink-0 px-2.5 py-1.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-1 text-xs shadow-xs"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Đạt tất cả
              </button>
            </div>

            {/* KCS Checklist Interactive Box */}
            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/60 space-y-2">
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                <span>Checklist Kiểm Định Chất Lượng (KCS Xuất Xưởng)</span>
                <span className="text-[11px] font-medium text-emerald-600 lowercase">
                  Đạt {Object.values(qcChecklist).filter(Boolean).length}/{qcItems.length} mục
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {qcItems.map((item) => (
                  <label
                    key={item.key}
                    className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer select-none transition-colors ${qcChecklist[item.key]
                        ? 'bg-emerald-50/90 border-emerald-300 text-emerald-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(qcChecklist[item.key])}
                      onChange={() => toggleQcItem(item.key)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                    />
                    <span className="truncate">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Chi phí & Thời gian bảo hành & Mã tem */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Tổng Chi Phí Chốt Cuối Cùng (VNĐ) *"
                type="number"
                min="0"
                step="1000"
                value={finalCost}
                onChange={(e) => setFinalCost(e.target.value)}
                placeholder="VD: 600000"
                className="font-bold text-orange-600 font-mono"
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Chính Sách Bảo Hành Sau Sửa
                </label>
                <select
                  value={warrantyMonths}
                  onChange={(e) => setWarrantyMonths(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  <option value="1">1 Tháng (Linh kiện hao mòn)</option>
                  <option value="3">3 Tháng (Màn hình / Pin phổ thông)</option>
                  <option value="6">6 Tháng (Tiêu chuẩn hệ thống)</option>
                  <option value="12">12 Tháng (Linh kiện chính hãng VIP)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Mã Tem Niêm Phong Vỡ</span>
                  <button
                    type="button"
                    onClick={() => setWarrantySealCode(`TEM-${Date.now().toString().slice(-6)}`)}
                    className="text-[10px] text-blue-600 hover:underline"
                  >
                    Mã mới
                  </button>
                </label>
                <Input
                  value={warrantySealCode}
                  onChange={(e) => setWarrantySealCode(e.target.value)}
                  placeholder="VD: TEM-881920"
                  className="font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lời Dặn Dò Kỹ Thuật Khi Bàn Giao Khách Hàng
              </label>
              <textarea
                rows={2}
                value={afterRepairAdvice}
                onChange={(e) => setAfterRepairAdvice(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                placeholder="VD: Sạc bằng củ sạc chính hãng, không ngâm nước, giữ gìn tem bảo hành..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ghi Chú Kỹ Thuật Nội Bộ
              </label>
              <textarea
                rows={2}
                value={completionNote}
                onChange={(e) => setCompletionNote(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                placeholder="VD: Đã dán tem bảo hành thân máy, hoàn tất kiểm tra đầy đủ chức năng..."
              />
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default TaskProcessModal;
