import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Image as ImageIcon,
  ImageOff,
  FileText,
  UploadCloud,
  Trash2,
  Plus,
  X,
  Camera,
  CheckCircle2,
  Download,
  Receipt,
  FileCheck,
  ZoomIn,
  Sparkles,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  User as UserIcon,
  FolderOpen,
} from 'lucide-react';
import api from '../../api/client';
import { uploadApi } from '../../api/upload.api';
import toast from 'react-hot-toast';

const getApiOrigin = () => {
  const base = api?.defaults?.baseURL || 'http://localhost:5000/api';
  return base.replace(/\/api\/?$/i, '');
};

const getFullAssetUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const origin = getApiOrigin();
  return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
};

const MAX_FILES_PER_BATCH = 8;
const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXT_RE = /\.(jpe?g|png|webp|gif|pdf|docx?|xlsx?|txt)$/i;

const CATEGORY_OPTIONS = [
  {
    value: 'before_repair',
    label: 'Trước sửa chữa',
    sublabel: 'Ngoại quan lúc tiếp nhận',
    shortLabel: 'Trước sửa',
    icon: Camera,
    activeClass: 'border-amber-500 bg-amber-50/70 text-amber-900 ring-1 ring-amber-500',
    iconClass: 'text-amber-600',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    value: 'after_repair',
    label: 'Sau hoàn tất',
    sublabel: 'Máy đã sửa & Tem BH',
    shortLabel: 'Sau sửa',
    icon: CheckCircle2,
    activeClass: 'border-emerald-500 bg-emerald-50/70 text-emerald-900 ring-1 ring-emerald-500',
    iconClass: 'text-emerald-600',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    value: 'document',
    label: 'Biên bản giao nhận',
    sublabel: 'Phiếu ký nhận / bàn giao',
    shortLabel: 'Biên bản',
    icon: FileCheck,
    activeClass: 'border-indigo-500 bg-indigo-50/70 text-indigo-900 ring-1 ring-indigo-500',
    iconClass: 'text-indigo-600',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    value: 'receipt',
    label: 'Hóa đơn / Bảo hành',
    sublabel: 'Hóa đơn thu, phiếu BH hãng',
    shortLabel: 'Hóa đơn / BH',
    icon: Receipt,
    activeClass: 'border-purple-500 bg-purple-50/70 text-purple-900 ring-1 ring-purple-500',
    iconClass: 'text-purple-600',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
  },
];

const CATEGORY_SUGGESTIONS = {
  before_repair: [
    'Màn hình nứt vỡ / trầy xước lúc tiếp nhận',
    'Mặt lưng & khung viền trầy xước / móp',
    'Chân sạc / cổng kết nối bám bụi, oxy hóa',
    'Tem niêm phong & số IMEI / Serial lúc nhận',
    'Máy không lên nguồn / có dấu hiệu vào nước',
  ],
  after_repair: [
    'Ngoại quan hoàn thiện, màn hình & cảm ứng OK',
    'Đã dán tem bảo hành & niêm phong RepairFlow',
    'Thay pin mới dung lượng 100%, test sạc ổn định',
    'Vệ sinh sạch sẽ, đã kiểm tra full chức năng',
  ],
  document: [
    'Biên bản tiếp nhận thiết bị có chữ ký khách',
    'Biên bản nghiệm thu & bàn giao thiết bị',
    'Biên lai xác nhận tạm ứng chi phí sửa chữa',
  ],
  receipt: [
    'Hóa đơn thanh toán dịch vụ sửa chữa',
    'Phiếu / tem bảo hành linh kiện chính hãng',
    'Xác nhận chuyển khoản / thanh toán VietQR',
  ],
};

const TAB_EMPTY_CONFIG = {
  ALL: {
    title: 'Chưa có hình ảnh hoặc tài liệu nào',
    desc: 'Lưu lại ảnh hiện trạng máy lúc tiếp nhận, ảnh hoàn tất & tem bảo hành hoặc biên bản giao nhận để đối chiếu minh bạch.',
    cta: 'Tải ảnh / tệp lên ngay',
  },
  before_repair: {
    title: 'Chưa có ảnh lúc tiếp nhận (Trước sửa)',
    desc: 'Chụp ảnh ngoại quan 4 góc, màn hình, IMEI hoặc vết trầy xước sẵn có lúc nhận máy để tránh tranh chấp.',
    cta: 'Thêm ảnh lúc nhận máy',
  },
  after_repair: {
    title: 'Chưa có ảnh hoàn tất & Tem bảo hành',
    desc: 'Lưu lại ảnh máy sau khi sửa xong, tem niêm phong bảo hành và kết quả test trước khi bàn giao khách.',
    cta: 'Thêm ảnh hoàn tất sửa chữa',
  },
  document: {
    title: 'Chưa có biên bản hoặc hóa đơn đính kèm',
    desc: 'Đính kèm bản chụp/PDF phiếu tiếp nhận, biên bản nghiệm thu bàn giao có chữ ký hoặc chứng từ bảo hành.',
    cta: 'Tải biên bản / chứng từ',
  },
};

const formatSize = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

const isImageAttachment = (item) =>
  Boolean(
    item?.mime_type?.startsWith('image/') ||
      /\.(jpe?g|png|webp|gif)$/i.test(item?.file_url || item?.file_name || '')
  );

const getCategoryMeta = (fileType) =>
  CATEGORY_OPTIONS.find((c) => c.value === fileType) || {
    value: fileType,
    label: 'Tài liệu khác',
    shortLabel: 'Tệp khác',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  };

export const OrderAttachmentsManager = ({
  orderId,
  order = null,
  readOnly = false,
  initialAttachments = null,
  onChange = null,
}) => {
  const [attachments, setAttachments] = useState(
    Array.isArray(initialAttachments) ? initialAttachments : []
  );
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('ALL');
  const [previewId, setPreviewId] = useState(null);
  const [brokenImageIds, setBrokenImageIds] = useState({});
  const [deletingId, setDeletingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  // Inline Upload Studio states (tránh lỗi modal lồng modal bị cắt viền)
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [queuedFiles, setQueuedFiles] = useState([]); // [{ id, file, previewUrl }]
  const [fileType, setFileType] = useState('before_repair');
  const [caption, setCaption] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const fileInputRef = useRef(null);
  const queuedRef = useRef([]);

  useEffect(() => {
    queuedRef.current = queuedFiles;
  }, [queuedFiles]);

  const getDefaultFileType = useCallback(() => {
    if (activeTab === 'before_repair' || activeTab === 'after_repair' || activeTab === 'document') {
      return activeTab;
    }
    return Number(order?.status_id) >= 5 ? 'after_repair' : 'before_repair';
  }, [activeTab, order?.status_id]);

  const clearQueue = useCallback(() => {
    setQueuedFiles((prev) => {
      prev.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      return [];
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  useEffect(() => {
    return () => {
      queuedRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  const fetchAttachments = useCallback(async () => {
    if (!orderId) return [];
    setLoading(true);
    try {
      const res = await uploadApi.getOrderAttachments(orderId);
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setAttachments(list);
      return list;
    } catch (err) {
      console.error(err);
      toast.error(err?.message || 'Không thể tải danh sách tệp đính kèm');
      return [];
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (orderId) {
      setShowUploadPanel(false);
      clearQueue();
      setPreviewId(null);
      setActiveTab('ALL');
      if (Array.isArray(initialAttachments)) {
        setAttachments(initialAttachments);
      } else {
        fetchAttachments();
      }
    }
  }, [orderId, initialAttachments, fetchAttachments, clearQueue]);

  const openUploadPanel = () => {
    clearQueue();
    setCaption('');
    setFileType(getDefaultFileType());
    setShowUploadPanel(true);
  };

  const closeUploadPanel = () => {
    clearQueue();
    setCaption('');
    setShowUploadPanel(false);
  };

  const appendFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    setQueuedFiles((prev) => {
      const next = [...prev];
      const rejectedReasons = [];

      for (const file of incoming) {
        if (next.length >= MAX_FILES_PER_BATCH) {
          rejectedReasons.push(`Tối đa ${MAX_FILES_PER_BATCH} tệp mỗi lượt tải`);
          break;
        }
        const isDuplicate = next.some(
          (q) => q.file.name === file.name && q.file.size === file.size && q.file.lastModified === file.lastModified
        );
        if (isDuplicate) continue;

        if (!ALLOWED_EXT_RE.test(file.name)) {
          rejectedReasons.push(`${file.name}: sai định dạng hỗ trợ`);
          continue;
        }
        if (file.size > MAX_FILE_SIZE_BYTES) {
          rejectedReasons.push(`${file.name}: vượt quá 20MB`);
          continue;
        }

        const isImg = file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif)$/i.test(file.name);
        next.push({
          id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          previewUrl: isImg ? URL.createObjectURL(file) : null,
          customCaption: '',
        });
      }

      if (rejectedReasons.length > 0) {
        toast.error(rejectedReasons[0]);
      }
      return next;
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  useEffect(() => {
    if (!showUploadPanel || readOnly) return;
    const handlePaste = (e) => {
      if (uploading) return;
      const items = e.clipboardData?.items;
      if (!items || items.length === 0) return;

      const pastedFiles = [];
      for (const clipItem of items) {
        if (clipItem.kind === 'file') {
          const rawFile = clipItem.getAsFile();
          if (rawFile) {
            const safeExt = (rawFile.type?.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '') || 'png';
            const stampedName =
              !rawFile.name || rawFile.name === 'image.png'
                ? `anh-chup-${Date.now()}-${pastedFiles.length + 1}.${safeExt}`
                : rawFile.name;
            const namedFile =
              stampedName === rawFile.name
                ? rawFile
                : new File([rawFile], stampedName, { type: rawFile.type || 'image/png' });
            pastedFiles.push(namedFile);
          }
        }
      }

      if (pastedFiles.length > 0) {
        e.preventDefault();
        appendFiles(pastedFiles);
        toast.success(`Đã dán ${pastedFiles.length} tệp từ clipboard`);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [showUploadPanel, readOnly, uploading, appendFiles]);

  const updateQueuedCaption = (queueId, value) => {
    setQueuedFiles((prev) =>
      prev.map((item) => (item.id === queueId ? { ...item, customCaption: value } : item))
    );
  };

  const removeQueuedFile = (queueId) => {
    setQueuedFiles((prev) => {
      const target = prev.find((i) => i.id === queueId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== queueId);
    });
  };

  const handleDownloadAttachment = async (item) => {
    const fullUrl = getFullAssetUrl(item?.file_url);
    if (!fullUrl) return;
    setDownloadingId(item.id);
    try {
      const resp = await fetch(fullUrl);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = item.file_name || 'attachment';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch {
      window.open(fullUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloadingId((prev) => (prev === item.id ? null : prev));
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (queuedFiles.length === 0) {
      toast.error('Vui lòng chọn ít nhất một hình ảnh hoặc tệp tài liệu');
      return;
    }

    setUploading(true);
    setUploadProgress({ current: 0, total: queuedFiles.length });

    let successCount = 0;
    const failedItems = [];
    const baseCaption = caption.trim();

    try {
      for (let idx = 0; idx < queuedFiles.length; idx += 1) {
        const entry = queuedFiles[idx];
        setUploadProgress({ current: idx + 1, total: queuedFiles.length });
        const custom = entry.customCaption?.trim();
        const itemCaption = custom
          ? custom
          : queuedFiles.length > 1 && baseCaption
          ? `${baseCaption} (${idx + 1}/${queuedFiles.length})`
          : baseCaption;

        try {
          await uploadApi.addOrderAttachment(orderId, entry.file, fileType, itemCaption);
          successCount += 1;
        } catch (err) {
          failedItems.push({
            ...entry,
            errorMsg: err?.message || 'Tải lên thất bại',
          });
        }
      }

      if (successCount > 0) {
        toast.success(
          successCount === queuedFiles.length
            ? `Đã lưu ${successCount} tệp đính kèm thành công!`
            : `Đã lưu ${successCount}/${queuedFiles.length} tệp thành công`
        );
        const nextList = await fetchAttachments();
        onChange?.(nextList);
        if (
          activeTab !== 'ALL' &&
          activeTab !== fileType &&
          !(activeTab === 'document' && fileType === 'receipt')
        ) {
          setActiveTab(fileType === 'receipt' ? 'document' : fileType);
        }
      }

      if (failedItems.length === 0) {
        closeUploadPanel();
      } else {
        setQueuedFiles((prev) => {
          const failedIds = new Set(failedItems.map((f) => f.id));
          prev.forEach((p) => {
            if (!failedIds.has(p.id) && p.previewUrl) URL.revokeObjectURL(p.previewUrl);
          });
          return prev.filter((p) => failedIds.has(p.id));
        });
        toast.error(`${failedItems.length} tệp lỗi: ${failedItems[0].errorMsg}`);
      }
    } finally {
      setUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  const handleDelete = async (attachmentId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa tệp đính kèm này khỏi hồ sơ đơn hàng?')) return;

    setDeletingId(attachmentId);
    try {
      await uploadApi.deleteOrderAttachment(orderId, attachmentId);
      toast.success('Đã xóa tệp đính kèm');
      const nextList = attachments.filter((a) => a.id !== attachmentId);
      setAttachments(nextList);
      onChange?.(nextList);
      if (previewId === attachmentId) setPreviewId(null);
    } catch (err) {
      console.error(err);
      toast.error(err?.message || 'Không thể xóa tệp đính kèm');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredAttachments = useMemo(
    () =>
      attachments.filter((item) => {
        if (activeTab === 'ALL') return true;
        if (activeTab === 'document') return item.file_type === 'document' || item.file_type === 'receipt';
        return item.file_type === activeTab;
      }),
    [attachments, activeTab]
  );

  const imageAttachments = useMemo(
    () => filteredAttachments.filter((item) => isImageAttachment(item)),
    [filteredAttachments]
  );

  const previewIndex = useMemo(
    () => (previewId ? imageAttachments.findIndex((item) => item.id === previewId) : -1),
    [imageAttachments, previewId]
  );
  const activePreviewItem = previewIndex >= 0 ? imageAttachments[previewIndex] : null;

  useEffect(() => {
    if (!activePreviewItem) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        setPreviewId(null);
      } else if (e.key === 'ArrowLeft' && previewIndex > 0) {
        e.preventDefault();
        e.stopPropagation();
        setPreviewId(imageAttachments[previewIndex - 1].id);
      } else if (e.key === 'ArrowRight' && previewIndex < imageAttachments.length - 1) {
        e.preventDefault();
        e.stopPropagation();
        setPreviewId(imageAttachments[previewIndex + 1].id);
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [activePreviewItem, previewIndex, imageAttachments]);

  const countBefore = attachments.filter((a) => a.file_type === 'before_repair').length;
  const countAfter = attachments.filter((a) => a.file_type === 'after_repair').length;
  const countDoc = attachments.filter((a) => a.file_type === 'document' || a.file_type === 'receipt').length;
  const emptyMeta = TAB_EMPTY_CONFIG[activeTab] || TAB_EMPTY_CONFIG.ALL;

  return (
    <div className="space-y-4">
      {/* Header Tabs & Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setActiveTab('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'ALL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <span>Tất cả</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'ALL' ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {attachments.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('before_repair')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'before_repair'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Trước sửa</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'before_repair'
                  ? 'bg-white/25 text-white'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {countBefore}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('after_repair')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'after_repair'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Sau hoàn tất & Tem BH</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'after_repair'
                  ? 'bg-white/25 text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {countAfter}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('document')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'document'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Biên bản & Hóa đơn</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                activeTab === 'document' ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {countDoc}
            </span>
          </button>
        </div>

        {!readOnly && (
          <button
            type="button"
            onClick={showUploadPanel ? closeUploadPanel : openUploadPanel}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5 shrink-0 ${
              showUploadPanel
                ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {showUploadPanel ? (
              <>
                <X className="h-4 w-4" />
                <span>Đóng khung tải lên</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Tải ảnh / Tệp lên</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Inline Upload Studio (không tạo modal lồng modal, hiển thị trọn vẹn header/nút bấm) */}
      {showUploadPanel && !readOnly && (
        <form
          onSubmit={handleUploadSubmit}
          className="rounded-xl border border-blue-200 bg-gradient-to-b from-blue-50/50 to-white p-4 space-y-4 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-200/80">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-100 text-blue-700 rounded-lg shrink-0">
                <UploadCloud className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                  Thêm Ảnh & Tài Liệu Đính Kèm {order?.order_code ? `(#${order.order_code})` : ''}
                </h4>
                <p className="text-[11px] text-slate-500">
                  Chọn cùng lúc tối đa {MAX_FILES_PER_BATCH} tệp ảnh hoặc PDF/Office (mỗi tệp tối đa 20MB).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeUploadPanel}
              disabled={uploading}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              title="Đóng khung tải lên"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 1. Phân loại tệp / ảnh */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              1. Phân loại hồ sơ *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {CATEGORY_OPTIONS.map((opt) => {
                const IconComp = opt.icon;
                const isSelected = fileType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={uploading}
                    onClick={() => setFileType(opt.value)}
                    className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all ${
                      isSelected
                        ? opt.activeClass
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <IconComp className={`h-4 w-4 shrink-0 mt-0.5 ${opt.iconClass}`} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-tight">{opt.label}</div>
                      <div className="text-[10px] text-slate-500 leading-tight mt-0.5">{opt.sublabel}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Vùng chọn / kéo thả nhiều tệp */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                2. Chọn ảnh / tệp tài liệu * ({queuedFiles.length}/{MAX_FILES_PER_BATCH})
              </label>
              {queuedFiles.length > 0 && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={clearQueue}
                  className="text-[11px] font-semibold text-rose-600 hover:underline"
                >
                  Xóa hết danh sách chọn
                </button>
              )}
            </div>

            <input
              type="file"
              ref={fileInputRef}
              multiple
              onChange={(e) => appendFiles(e.target.files)}
              accept="image/jpeg,image/png,image/webp,image/gif,.pdf,.doc,.docx,.xls,.xlsx,.txt"
              className="hidden"
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragOver(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                appendFiles(e.dataTransfer.files);
              }}
              onClick={() => !uploading && fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                isDragOver
                  ? 'border-blue-500 bg-blue-50/80'
                  : 'border-slate-200 hover:border-blue-400 bg-slate-50/60 hover:bg-blue-50/20'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <FolderOpen className="h-4 w-4" />
                </div>
                <div className="text-left sm:text-left text-center">
                  <p className="text-xs font-bold text-slate-800">
                    Kéo thả nhiều ảnh / tài liệu, dán ảnh (<kbd className="px-1 py-0.5 bg-white border border-slate-300 rounded text-[10px]">Ctrl+V</kbd>) hoặc <span className="text-blue-600 underline">chọn từ máy</span>
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Hỗ trợ JPG, PNG, WEBP, GIF, PDF, DOC/DOCX, XLS/XLSX, TXT (tối đa 20MB/tệp)
                  </p>
                </div>
              </div>
            </div>

            {queuedFiles.length > 0 && (
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-0.5">
                {queuedFiles.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start gap-2.5 p-2 rounded-lg border border-slate-200 bg-white"
                  >
                    {entry.previewUrl ? (
                      <img
                        src={entry.previewUrl}
                        alt={entry.file.name}
                        className="w-11 h-11 rounded-md object-cover border border-slate-200 shrink-0 bg-slate-100 mt-0.5"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100 mt-0.5">
                        <FileText className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-slate-800 truncate" title={entry.file.name}>
                        {entry.file.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {formatSize(entry.file.size)}
                      </p>
                      <input
                        type="text"
                        disabled={uploading}
                        maxLength={255}
                        value={entry.customCaption || ''}
                        onChange={(e) => updateQueuedCaption(entry.id, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        placeholder="Chú thích riêng (bỏ trống dùng mô tả chung)..."
                        className="mt-1 w-full px-2 py-1 text-[10px] bg-slate-50 border border-slate-200 rounded-md text-slate-700 placeholder-slate-400 focus:bg-white focus:border-blue-400 outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => removeQueuedFile(entry.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors disabled:opacity-40"
                      title="Bỏ tệp này"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Chú thích & gợi ý nhanh theo phân loại */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              3. Mô tả / Chú thích chi tiết (tùy chọn)
            </label>
            <input
              type="text"
              disabled={uploading}
              maxLength={255}
              placeholder="VD: Ảnh mặt trước/sau khi nhận máy, Tem bảo hành 06 tháng..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />

            {CATEGORY_SUGGESTIONS[fileType] && (
              <div className="mt-2">
                <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1 mb-1">
                  <Sparkles className="h-3 w-3 text-amber-500" /> Gợi ý nhanh cho mục &ldquo;{getCategoryMeta(fileType).label}&rdquo;:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_SUGGESTIONS[fileType].map((tag, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={uploading}
                      onClick={() => setCaption(tag)}
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-medium transition-colors ${
                        caption === tag
                          ? 'bg-blue-50 text-blue-700 border-blue-300 font-semibold'
                          : 'bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border-slate-200 text-slate-600'
                      }`}
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-200/80">
            <span className="text-[11px] text-slate-500">
              {uploading
                ? `Đang lưu tệp ${uploadProgress.current}/${uploadProgress.total}...`
                : queuedFiles.length > 0
                ? `Sẵn sàng lưu ${queuedFiles.length} tệp vào mục "${getCategoryMeta(fileType).label}".`
                : 'Chọn ít nhất 1 tệp để lưu vào hồ sơ đơn hàng.'}
            </span>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={closeUploadPanel}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={uploading || queuedFiles.length === 0}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <UploadCloud className="h-4 w-4" />
                <span>
                  {uploading
                    ? `Đang tải (${uploadProgress.current}/${uploadProgress.total})...`
                    : queuedFiles.length > 1
                    ? `Lưu ${queuedFiles.length} tệp đính kèm`
                    : 'Lưu tệp đính kèm'}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Attachments List / Gallery */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">
          <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-blue-600 border-t-transparent mb-2" />
          <p className="font-medium text-slate-600">Đang tải hồ sơ hình ảnh & tài liệu...</p>
        </div>
      ) : filteredAttachments.length === 0 ? (
        !showUploadPanel && (
          <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 px-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <ImageIcon className="h-6 w-6" />
            </div>
            <p className="text-xs font-bold text-slate-700">{emptyMeta.title}</p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
              {emptyMeta.desc}
            </p>
            {!readOnly && (
              <button
                type="button"
                onClick={openUploadPanel}
                className="mt-3.5 px-3.5 py-1.5 bg-white hover:bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5 shadow-2xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{emptyMeta.cta}</span>
              </button>
            )}
          </div>
        )
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {filteredAttachments.map((item) => {
            const isImg = isImageAttachment(item);
            const fullUrl = getFullAssetUrl(item.file_url);
            const catMeta = getCategoryMeta(item.file_type);
            const isBroken = brokenImageIds[item.id];

            return (
              <div
                key={item.id}
                className="group relative bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:shadow-xs hover:border-blue-400 transition-all flex flex-col justify-between"
              >
                {/* Image / Document Viewer */}
                {isImg ? (
                  isBroken ? (
                    <div className="aspect-4/3 bg-slate-100 flex flex-col items-center justify-center p-3 text-center text-slate-400 border-b border-slate-100">
                      <ImageOff className="h-7 w-7 mb-1 text-slate-300" />
                      <span className="text-[10px] font-medium">Không tải được ảnh</span>
                    </div>
                  ) : (
                    <div
                      className="relative aspect-4/3 bg-slate-100 cursor-pointer overflow-hidden"
                      onClick={() => setPreviewId(item.id)}
                    >
                      <img
                        src={fullUrl}
                        alt={item.caption || item.file_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        onError={() =>
                          setBrokenImageIds((prev) => ({ ...prev, [item.id]: true }))
                        }
                      />
                      <div className="pointer-events-none absolute inset-0 bg-slate-950/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="p-2 bg-white/95 rounded-full text-slate-800 shadow-md">
                          <ZoomIn className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  )
                ) : (
                  <a
                    href={fullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aspect-4/3 bg-slate-50 hover:bg-blue-50/40 transition-colors flex flex-col items-center justify-center p-3 text-center border-b border-slate-100"
                  >
                    <FileText className="h-9 w-9 text-indigo-600 mb-1.5" />
                    <span className="text-[11px] font-bold text-slate-700 truncate w-full">
                      {item.file_name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                      {formatSize(item.file_size)}
                    </span>
                  </a>
                )}

                {/* Footer Details & Actions */}
                <div className="p-2.5 bg-white space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${catMeta.badgeClass}`}
                    >
                      {catMeta.shortLabel}
                    </span>

                    {!readOnly && (
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors disabled:opacity-40"
                        title="Xóa tệp đính kèm"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div
                    className="truncate text-[11px] font-semibold text-slate-800"
                    title={item.caption || item.file_name}
                  >
                    {item.caption || item.file_name}
                  </div>

                  {item.uploader?.full_name && (
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 truncate">
                      <UserIcon className="h-3 w-3 shrink-0 text-slate-400" />
                      <span className="truncate">{item.uploader.full_name}</span>
                    </div>
                  )}

                  <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-100">
                    <span className="font-mono">
                      {item.created_at ? new Date(item.created_at).toLocaleDateString('vi-VN') : 'Hôm nay'}
                      {item.file_size ? ` • ${formatSize(item.file_size)}` : ''}
                    </span>
                    <button
                      type="button"
                      disabled={downloadingId === item.id}
                      onClick={() => handleDownloadAttachment(item)}
                      className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-0.5 hover:underline disabled:opacity-50"
                    >
                      <Download className="h-3 w-3" />{' '}
                      {downloadingId === item.id ? 'Đang tải...' : 'Tải về'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox qua Portal ra document.body (không bao giờ bị cắt viền bởi Modal cha) */}
      {activePreviewItem &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex flex-col items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm"
            onClick={() => setPreviewId(null)}
          >
            {/* Top Bar */}
            <div
              className="w-full max-w-5xl flex items-center justify-between gap-3 text-white mb-3 px-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white/15 border border-white/20">
                    {getCategoryMeta(activePreviewItem.file_type).label}
                  </span>
                  <span className="text-xs text-slate-300 font-mono">
                    {previewIndex + 1} / {imageAttachments.length}
                  </span>
                  {activePreviewItem.uploader?.full_name && (
                    <span className="text-xs text-slate-300">
                      • Tải bởi {activePreviewItem.uploader.full_name}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-white truncate mt-1">
                  {activePreviewItem.caption || activePreviewItem.file_name}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={getFullAssetUrl(activePreviewItem.file_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" /> Mở tab mới
                </a>
                <button
                  type="button"
                  disabled={downloadingId === activePreviewItem.id}
                  onClick={() => handleDownloadAttachment(activePreviewItem)}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />{' '}
                  {downloadingId === activePreviewItem.id ? 'Đang tải...' : 'Tải xuống'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewId(null)}
                  className="p-2 bg-white/10 hover:bg-rose-500/80 text-white rounded-lg transition-colors"
                  title="Đóng (Esc)"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Image + Prev/Next */}
            <div
              className="relative flex items-center justify-center max-w-5xl w-full flex-1 min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              {previewIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setPreviewId(imageAttachments[previewIndex - 1].id)}
                  className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-800 text-white border border-white/20 shadow-lg transition-colors"
                  title="Ảnh trước (←)"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <img
                src={getFullAssetUrl(activePreviewItem.file_url)}
                alt={activePreviewItem.caption || activePreviewItem.file_name}
                className="max-h-[78vh] max-w-full rounded-xl shadow-2xl object-contain ring-1 ring-white/15 bg-slate-900/40"
              />

              {previewIndex < imageAttachments.length - 1 && (
                <button
                  type="button"
                  onClick={() => setPreviewId(imageAttachments[previewIndex + 1].id)}
                  className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-800 text-white border border-white/20 shadow-lg transition-colors"
                  title="Ảnh tiếp (→)"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default OrderAttachmentsManager;
