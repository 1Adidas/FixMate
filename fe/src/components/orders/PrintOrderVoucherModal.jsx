import React, { useRef, useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { formatCurrency, formatDateTime, formatDeviceDisplayName } from '../../utils/formatters';
import { ordersApi } from '../../api/orders.api';
import { useAuth } from '../../context/AuthContext';
import {
  resolveHandoverParties,
  parseHandoverNotes,
  extractReceiverPhoneFromNotes,
  getPaymentStatusMeta,
  getPaymentMethodLabel,
} from '../../utils/handoverHelpers';
import {
  Printer,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Phone,
  MapPin,
  Barcode,
  Clock,
  Calendar,
  KeyRound,
  FileCheck,
  Zap,
  Building,
  CheckSquare,
  Loader2,
} from 'lucide-react';

export const PrintOrderVoucherModal = ({ isOpen, onClose, order: initialOrder }) => {
  const { user } = useAuth();
  const [order, setOrder] = useState(initialOrder);
  const printRef = useRef(null);
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    if (initialOrder?.id) {
      setOrder(initialOrder);
      // Nếu chưa có đầy đủ dịch vụ, linh kiện hoặc nhật ký bàn giao, tự động tải chi tiết
      if (!initialOrder.orderServices || !initialOrder.statusHistory) {
        ordersApi
          .getOrderById(initialOrder.id)
          .then((res) => {
            const data = res.data?.data || res.data;
            if (data) setOrder(data);
          })
          .catch(() => {});
      }
    }
  }, [initialOrder]);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    const printableArea = printRef.current;
    if (!printableArea) {
      window.print();
      return;
    }

    setIsPrinting(true);

    // Sử dụng hidden iframe độc lập để in chuẩn xác, không dính giao diện web
    let printIframe = document.getElementById('receipt-print-iframe');
    if (!printIframe) {
      printIframe = document.createElement('iframe');
      printIframe.id = 'receipt-print-iframe';
      printIframe.style.position = 'fixed';
      printIframe.style.right = '0';
      printIframe.style.bottom = '0';
      printIframe.style.width = '0';
      printIframe.style.height = '0';
      printIframe.style.border = '0';
      printIframe.style.visibility = 'hidden';
      document.body.appendChild(printIframe);
    }

    const iframeDoc = printIframe.contentDocument || printIframe.contentWindow.document;
    iframeDoc.open();

    // Sao chép toàn bộ các thẻ stylesheet đang hoạt động
    const styleTags = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map((tag) => tag.outerHTML)
      .join('\n');

    iframeDoc.write(`
      <!DOCTYPE html>
      <html lang="vi">
        <head>
          <meta charset="UTF-8">
          <title>Phiếu Sửa Chữa #${order?.order_code || order?.id || ''}</title>
          ${styleTags}
          <style>
            @page {
              size: A4 portrait;
              margin: 6mm 10mm;
            }
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              box-sizing: border-box !important;
            }
            body {
              background: #ffffff !important;
              color: #0f172a !important;
              margin: 0 !important;
              padding: 0 !important;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
            }
            #printable-voucher {
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 auto !important;
              border: none !important;
              box-shadow: none !important;
              padding: 0 !important;
            }
            .no-print {
              display: none !important;
            }
          </style>
        </head>
        <body>
          <div id="printable-voucher">
            ${printableArea.innerHTML}
          </div>
        </body>
      </html>
    `);
    iframeDoc.close();

    setTimeout(() => {
      setIsPrinting(false);
      try {
        printIframe.contentWindow.focus();
        printIframe.contentWindow.print();
      } catch (err) {
        console.error('Lỗi khi gọi iframe print, chuyển sang window.print:', err);
        window.print();
      }
    }, 300);
  };

  // Parse checklists
  let initialChecklist = {};
  try {
    if (typeof order?.initial_condition_checklist === 'string') {
      initialChecklist = JSON.parse(order.initial_condition_checklist);
    } else if (order?.initial_condition_checklist) {
      initialChecklist = order.initial_condition_checklist;
    }
  } catch {
    initialChecklist = {};
  }

  const isCompleted = [6, 7].includes(order.status_id);
  const remainingCost = Math.max(0, (order.total_cost || 0) - (order.deposit_amount || 0));

  const powerStatusLabels = {
    good: 'Còn nguồn hoạt động',
    bootloop: 'Treo Logo / Khởi động lại liên tục',
    no_power: 'Mất nguồn hoàn toàn',
    intermittent: 'Nguồn chập chờn',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-3xl"
      title={`In Phiếu Dịch Vụ #${order.order_code || order.id}`}
      description="Xem trước bản in phiếu tiếp nhận hoặc phiếu bảo hành bàn giao thiết bị"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Đóng
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handlePrint}
            disabled={isPrinting}
            icon={isPrinting ? Loader2 : Printer}
          >
            {isPrinting ? 'Đang chuẩn bị bản in...' : 'In Phiếu Ngay'}
          </Button>
        </div>
      }
    >
      {/* Printable Paper Container */}
      <div
        id="printable-voucher"
        className="bg-white rounded-xl border border-slate-300 p-6 sm:p-8 shadow-sm text-slate-800 font-sans leading-normal print:p-0 print:border-0 print:shadow-none"
        ref={printRef}
      >
        {/* Header Shop Info */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between border-b-2 border-slate-900 pb-4 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight uppercase">
                FIXMATE
              </span>
              <span className="text-xs bg-slate-900 text-white font-bold px-2 py-0.5 rounded">
                SERVICE CENTER
              </span>
              {order.is_urgent && (
                <span className="text-xs bg-rose-600 text-white font-black px-2 py-0.5 rounded uppercase tracking-wider">
                  HỎA TỐC
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 font-medium mt-1">
              Hệ Thống Trung Tâm Sửa Chữa & Bảo Hành Thiết Bị Công Nghệ Tiêu Chuẩn
            </p>
            <div className="text-[11px] text-slate-500 mt-2 space-y-0.5">
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-slate-400" />
                123 Đường Điện Biên Phủ, Phường Đa Kao, Quận 1, TP. Hồ Chí Minh
              </p>
              <p className="flex items-center gap-1.5">
                <Phone className="w-3 h-3 text-slate-400" />
                Tổng đài hỗ trợ: <span className="font-bold text-slate-800">1800.6868</span> (08:00 - 21:30 hàng ngày)
              </p>
            </div>
          </div>

          {/* Barcode & Order Code */}
          <div className="text-left sm:text-right flex flex-col sm:items-end">
            <span className="text-xs text-slate-500 font-semibold block">MÃ PHIẾU TIẾP NHẬN</span>
            <span className="text-lg font-black text-slate-900 font-mono tracking-wider">
              #{order.order_code || order.id}
            </span>
            {/* SVG Barcode Mockup */}
            <div className="mt-1 h-8 w-36 bg-slate-100 flex items-center justify-center border border-slate-300 rounded px-1">
              <div className="flex items-center gap-0.5 h-6">
                {[2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1].map((w, i) => (
                  <span key={i} className="bg-slate-900 h-full" style={{ width: `${w}px` }} />
                ))}
              </div>
            </div>
            <span className="text-[10px] text-slate-400 mt-1 font-mono">
              Ngày tiếp nhận: {formatDateTime(order.created_at)}
            </span>
          </div>
        </div>

        {/* Voucher Title */}
        <div className="text-center py-3">
          <h2 className="text-base sm:text-lg font-black text-slate-900 uppercase tracking-wide">
            {isCompleted ? 'PHIẾU BẢO HÀNH & BÀN GIAO THIẾT BỊ' : 'PHIẾU TIẾP NHẬN SỬA CHỮA THIẾT BỊ'}
          </h2>
          <p className="text-xs text-slate-500">
            {isCompleted
              ? 'Khách hàng đã kiểm tra kỹ các chức năng, nhận máy và đồng ý nghiệm thu'
              : 'Khách hàng vui lòng giữ phiếu này để đối chiếu khi nhận lại thiết bị'}
          </p>
        </div>

        {/* Customer & Detailed Hardware Specs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border border-slate-200 rounded-lg p-3.5 bg-slate-50/50 mb-3">
          <div className="space-y-1.5">
            <span className="font-bold text-slate-900 uppercase tracking-wider block border-b border-slate-200 pb-1 text-[11px]">
              THÔNG TIN KHÁCH HÀNG
            </span>
            <div className="flex justify-between">
              <span className="text-slate-500">Họ và tên:</span>
              <span className="font-bold text-slate-900">
                {order.Customer?.full_name || order.customer?.full_name || 'Khách vãng lai'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Số điện thoại:</span>
              <span className="font-mono font-bold text-slate-900">
                {order.Customer?.phone || order.customer?.phone || '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Địa chỉ:</span>
              <span className="text-slate-700 text-right truncate max-w-[180px]">
                {order.Customer?.address || order.customer?.address || 'Tại quầy trung tâm'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cam kết dữ liệu:</span>
              <span className="font-semibold text-slate-800">
                {order.customer_backup_consent ? 'Đã xác nhận tự sao lưu' : 'Chưa cam kết'}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="font-bold text-slate-900 uppercase tracking-wider block border-b border-slate-200 pb-1 text-[11px]">
              THÔNG TIN THIẾT BỊ & PHẦN CỨNG
            </span>
            <div className="flex justify-between">
              <span className="text-slate-500">Dòng máy:</span>
              <span className="font-bold text-slate-900">
                {formatDeviceDisplayName(
                  order.device?.brand?.brand_name || order.CustomerDevice?.brand,
                  order.device?.model_name || order.CustomerDevice?.device_name
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Số Serial / IMEI:</span>
              <span className="font-mono font-bold text-blue-900">
                {order.imei || order.device?.serial_number || order.CustomerDevice?.serial_number || '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Màu sắc / Dung lượng:</span>
              <span className="font-medium text-slate-800">
                {order.device_color || order.CustomerDevice?.color || 'Tiêu chuẩn'} • {order.device_capacity || order.CustomerDevice?.storage_capacity || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Tình trạng nguồn:</span>
              <span className="font-semibold text-slate-800">
                {powerStatusLabels[order.power_status] || order.power_status || 'Còn nguồn hoạt động'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Độ chai pin / Phụ kiện:</span>
              <span className="text-slate-700">
                {order.battery_health ? `Pin ${order.battery_health}%` : 'Chưa đo'} • {order.included_accessories || 'Không kèm sạc'}
              </span>
            </div>
          </div>
        </div>

        {/* Condition, Diagnosis & Passcode Info */}
        <div className="border border-slate-200 rounded-lg p-3 bg-white text-xs space-y-1.5 mb-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-1">
            <span className="font-bold text-slate-800">Triệu chứng lỗi ban đầu:</span>
            <span className="text-slate-700 font-medium">{order.issue_description || 'Theo mô tả của khách'}</span>
          </div>

          {(order.technician_diagnosis || order.repair_method) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2 rounded">
              <div>
                <span className="text-slate-400 block font-semibold">Chẩn đoán kỹ thuật:</span>
                <span className="text-slate-800 font-medium">{order.technician_diagnosis || 'Đang kiểm tra chi tiết'}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">Phương án xử lý:</span>
                <span className="text-slate-800 font-medium">{order.repair_method || 'Theo tiêu chuẩn trung tâm'}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] text-slate-600">
            <div>
              <span className="text-slate-400 block">Ngoại quan vỏ/kính:</span>
              <span className="font-semibold">{initialChecklist.screen || 'Bình thường'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Mật khẩu mở máy:</span>
              <span className="font-mono font-bold">{order.passcode || 'Không có'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Giữ SIM / Thẻ nhớ:</span>
              <span className="font-semibold">
                {order.customer_sim_card ? 'Có SIM' : 'Không SIM'} / {order.customer_memory_card ? 'Có thẻ' : 'Không thẻ'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Hạn bảo hành dịch vụ:</span>
              <span className="font-bold text-blue-700">{order.warranty_period_months || 6} Tháng</span>
            </div>
          </div>
        </div>

        {/* Table of Services & Parts */}
        <div className="mb-3">
          <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase text-[10px]">
              <tr>
                <th className="p-2">STT</th>
                <th className="p-2">Nội Dung Sửa Chữa / Linh Kiện Thay Thế</th>
                <th className="p-2 text-center">SL</th>
                <th className="p-2 text-right">Đơn Giá</th>
                <th className="p-2 text-right">Thành Tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Services */}
              {(order.orderServices || []).map((svc, idx) => (
                <tr key={`svc-${idx}`} className="hover:bg-slate-50/50">
                  <td className="p-2 text-slate-400 font-mono">{idx + 1}</td>
                  <td className="p-2 font-medium text-slate-800">
                    {svc.service?.service_name || 'Tiền công kỹ thuật'}
                  </td>
                  <td className="p-2 text-center font-mono">1</td>
                  <td className="p-2 text-right font-mono">
                    {formatCurrency(svc.price_applied || svc.price_at_time || 0)}
                  </td>
                  <td className="p-2 text-right font-mono font-semibold text-slate-900">
                    {formatCurrency(svc.price_applied || svc.price_at_time || 0)}
                  </td>
                </tr>
              ))}

              {/* Spare Parts */}
              {(order.orderSpareParts || []).map((pt, idx) => (
                <tr key={`pt-${idx}`} className="hover:bg-slate-50/50">
                  <td className="p-2 text-slate-400 font-mono">{(order.orderServices?.length || 0) + idx + 1}</td>
                  <td className="p-2 font-medium text-slate-800">
                    {pt.sparePart?.part_name || 'Linh kiện thay thế'}
                  </td>
                  <td className="p-2 text-center font-mono">{pt.quantity}</td>
                  <td className="p-2 text-right font-mono">
                    {formatCurrency(pt.price_applied || pt.price_at_time || 0)}
                  </td>
                  <td className="p-2 text-right font-mono font-semibold text-slate-900">
                    {formatCurrency((pt.price_applied || pt.price_at_time || 0) * pt.quantity)}
                  </td>
                </tr>
              ))}

              {(!order.orderServices?.length && !order.orderSpareParts?.length) && (
                <tr>
                  <td colSpan={5} className="p-3 text-center text-slate-400 italic">
                    Gói dịch vụ sửa chữa và thay thế linh kiện theo thỏa thuận tiếp nhận
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* VAT Info (if requested) */}
        {(order.vat_company_name || order.vat_tax_code) && (
          <div className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-[11px] mb-3">
            <span className="font-bold text-slate-800 uppercase block mb-1">
              THÔNG TIN XUẤT HÓA ĐƠN GTGT (VAT {order.vat_tax_percent || 10}%):
            </span>
            <div className="flex flex-wrap gap-x-6 gap-y-0.5 text-slate-600">
              <p>Công ty: <span className="font-bold text-slate-900">{order.vat_company_name}</span></p>
              <p>MST: <span className="font-mono font-bold text-slate-900">{order.vat_tax_code}</span></p>
              <p>Địa chỉ: <span>{order.vat_company_address}</span></p>
            </div>
          </div>
        )}

        {/* Cost Summary Box & Warranty Advice */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4 border-t border-slate-200 pt-2.5">
          <div className="text-[11px] text-slate-500 max-w-sm space-y-1">
            <span className="font-bold text-slate-800 block text-xs">CHÍNH SÁCH BẢO HÀNH & LƯU Ý:</span>
            <p>1. Bảo hành các linh kiện thay thế và lỗi kỹ thuật trong suốt {order.warranty_period_months || 6} tháng.</p>
            <p>2. Không bảo hành trường hợp rơi vỡ, nứt kính, ngấm nước hoặc tem niêm phong ({order.warranty_seal_code || 'TEM-RF'}) bị rách vỡ.</p>
            {order.after_repair_advice && (
              <p className="text-blue-700 italic font-medium">Lưu ý: {order.after_repair_advice}</p>
            )}
          </div>

          <div className="w-full sm:w-64 space-y-1 text-xs font-medium">
            {order.labor_cost > 0 && (
              <div className="flex justify-between py-0.5 text-slate-600">
                <span>Tiền công dịch vụ:</span>
                <span className="font-mono">{formatCurrency(order.labor_cost)}</span>
              </div>
            )}
            {order.parts_cost > 0 && (
              <div className="flex justify-between py-0.5 text-slate-600">
                <span>Tiền linh kiện:</span>
                <span className="font-mono">{formatCurrency(order.parts_cost)}</span>
              </div>
            )}
            {order.discount_amount > 0 && (
              <div className="flex justify-between py-0.5 text-emerald-600">
                <span>Giảm giá / Ưu đãi:</span>
                <span className="font-mono">-{formatCurrency(order.discount_amount)}</span>
              </div>
            )}
            {order.vat_tax_percent > 0 && (
              <div className="flex justify-between py-0.5 text-slate-600">
                <span>Thuế GTGT ({order.vat_tax_percent}%):</span>
                <span className="font-mono">
                  +{formatCurrency(((order.labor_cost || 0) + (order.parts_cost || 0) - (order.discount_amount || 0)) * (order.vat_tax_percent / 100))}
                </span>
              </div>
            )}
            <div className="flex justify-between py-0.5 border-t border-slate-100">
              <span className="text-slate-600 font-bold">Tổng chi phí dịch vụ:</span>
              <span className="font-mono font-bold text-slate-900">{formatCurrency(order.total_cost)}</span>
            </div>
            <div className="flex justify-between py-0.5">
              <span className="text-slate-500">Đã đặt cọc trước:</span>
              <span className="font-mono font-semibold text-blue-700">{formatCurrency(order.deposit_amount || 0)}</span>
            </div>
            <div className="flex justify-between py-1 border-t border-slate-200 text-sm">
              <span className="font-bold text-slate-900">Còn lại thanh toán:</span>
              <span className="font-mono font-black text-rose-600">{formatCurrency(remainingCost)}</span>
            </div>
          </div>
        </div>

        {/* Signatures Area */}
        {(() => {
          const parties = resolveHandoverParties(order, user);
          const payMeta = getPaymentStatusMeta(order.payment_status);
          const parsedHandover = parseHandoverNotes(order.handover_notes);
          const receiverPhone = extractReceiverPhoneFromNotes(parsedHandover);
          return (
            <div className="pt-3 border-t-2 border-dashed border-slate-200 space-y-3 text-xs">
              {(order.status_id === 7 || order.handover_receiver_name || order.handover_notes) && (
                <div className="p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-200 text-[11px] space-y-1">
                  <div className="font-bold text-emerald-900 uppercase">
                    BIÊN BẢN NGHIỆM THU & BÀN GIAO THIẾT BỊ:
                  </div>
                  {parsedHandover.isStructured ? (
                    <div className="space-y-0.5 text-slate-700">
                      {parsedHandover.fields.sender && (
                        <p><strong>• Bên giao:</strong> {parsedHandover.fields.sender}</p>
                      )}
                      {parsedHandover.fields.receiver && (
                        <p><strong>• Bên nhận:</strong> {parsedHandover.fields.receiver}</p>
                      )}
                      {parsedHandover.fields.checklist && (
                        <p className="text-emerald-800"><strong>• Xác nhận:</strong> {parsedHandover.fields.checklist}</p>
                      )}
                      {parsedHandover.fields.notes && (
                        <p><strong>• Ghi chú:</strong> {parsedHandover.fields.notes}</p>
                      )}
                    </div>
                  ) : (
                    order.handover_notes && (
                      <p className="text-slate-700 whitespace-pre-line">{order.handover_notes}</p>
                    )
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                <div>
                  <span className="text-slate-500">Trạng thái quyết toán: </span>
                  <strong className="text-slate-900">{payMeta.label}</strong>
                  {' • '}
                  <span className="text-slate-600">{getPaymentMethodLabel(order.payment_method)}</span>
                </div>
                {order.handover_datetime && (
                  <div className="font-mono text-slate-600">
                    Bàn giao lúc: <strong className="text-slate-900">{formatDateTime(order.handover_datetime)}</strong>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-8 text-center pt-1">
                <div className="space-y-12">
                  <div>
                    <span className="font-bold text-slate-900 uppercase block">BÊN NHẬN / KHÁCH HÀNG</span>
                    <span className="text-[11px] text-slate-400 italic">(Ký và ghi rõ họ tên)</span>
                  </div>
                  <div>
                    <span className="block font-semibold text-slate-800">
                      {order.handover_receiver_name || parties.customerName}
                    </span>
                    {receiverPhone && receiverPhone !== parties.customerPhone && (
                      <span className="block text-[11px] font-mono text-slate-600">
                        SĐT người nhận: {receiverPhone}
                      </span>
                    )}
                    {parties.customerPhone && (
                      <span className="block text-[11px] font-mono text-slate-500">
                        SĐT chủ đơn: {parties.customerPhone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-12">
                  <div>
                    <span className="font-bold text-slate-900 uppercase block">BÊN GIAO / ĐẠI DIỆN TRUNG TÂM</span>
                    <span className="text-[11px] text-slate-400 italic">(Ký, ghi rõ họ tên & xác nhận)</span>
                  </div>
                  <div>
                    <span className="block font-semibold text-slate-800">
                      {parties.deliverStaffName}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {parties.deliverRoleLabel}
                      {parties.techName && parties.techName !== parties.deliverStaffName
                        ? ` • KTV: ${parties.techName}`
                        : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </Modal>
  );
};

export default PrintOrderVoucherModal;
