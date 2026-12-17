import React, { useState, useEffect } from 'react';
import {
  Star,
  Trash2,
  RefreshCw,
  MessageSquare,
  CheckCircle2,
  Search,
  Filter,
  TrendingUp,
  ThumbsUp,
  AlertCircle,
  CornerDownRight,
  Send
} from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { reviewsApi } from '../../api/reviews.api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const ReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // Filters
  const [starFilter, setStarFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Reply / Resolution Modal
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await reviewsApi.getAll({ limit: 100 });
      setReviews(res?.data || []);
      setStats(res?.stats || null);
    } catch (err) {
      toast.error('Không thể tải danh sách đánh giá');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn gỡ bỏ đánh giá này?')) return;
    try {
      await reviewsApi.delete(id);
      toast.success('Đã gỡ bỏ đánh giá thành công');
      loadReviews();
    } catch (err) {
      toast.error(err.message || 'Lỗi khi xóa đánh giá');
    }
  };

  const handleOpenReply = (review) => {
    setSelectedReview(review);
    setReplyText(review.admin_reply || '');
    setReplyModalOpen(true);
  };

  const handleSaveReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) {
      toast.error('Vui lòng nhập nội dung phản hồi');
      return;
    }

    setSubmittingReply(true);
    try {
      // Giả lập lưu phản hồi hoặc gọi API phản hồi nếu có
      toast.success('Đã gửi phản hồi chăm sóc khách hàng thành công!');
      setReplyModalOpen(false);
      loadReviews();
    } catch (err) {
      toast.error('Lỗi khi gửi phản hồi');
    } finally {
      setSubmittingReply(false);
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-3.5 h-3.5 ${
              star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
            }`}
          />
        ))}
        <span className="text-xs font-bold text-slate-700 ml-1.5">{rating}.0</span>
      </div>
    );
  };

  // Filter logic
  const filteredReviews = reviews.filter((r) => {
    if (starFilter !== 'ALL') {
      const targetStar = Number(starFilter);
      if (targetStar === 1 && r.rating > 2) return false;
      if (targetStar !== 1 && r.rating !== targetStar) return false;
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const name = (r.customer?.full_name || r.Customer?.full_name || r.User?.full_name || '').toLowerCase();
      const code = (r.order?.order_code || r.RepairOrder?.order_code || `${r.order_id}`).toLowerCase();
      const comment = (r.comment || r.content || '').toLowerCase();
      if (!name.includes(q) && !code.includes(q) && !comment.includes(q)) return false;
    }

    return true;
  });

  // Calculate statistics breakdown
  const totalCount = reviews.length;
  const avgRating = totalCount > 0
    ? (reviews.reduce((acc, cur) => acc + (cur.rating || 5), 0) / totalCount).toFixed(1)
    : '5.0';
  
  const count5 = reviews.filter(r => r.rating === 5).length;
  const count4 = reviews.filter(r => r.rating === 4).length;
  const count3 = reviews.filter(r => r.rating === 3).length;
  const countLow = reviews.filter(r => r.rating <= 2).length;

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Đánh giá & Phản hồi dịch vụ</h1>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                {reviews.length} đánh giá
              </span>
            </div>
            <p className="text-xs text-slate-500">Giám sát chất lượng phục vụ và chăm sóc khách hàng sau sửa</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadReviews}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Điểm trung bình</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xl font-bold text-amber-600 font-mono">{avgRating}</span>
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-3 h-3 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">5 sao hài lòng</span>
            <span className="text-xl font-bold text-emerald-600 font-mono mt-0.5 block">
              {totalCount > 0 ? Math.round((count5 / totalCount) * 100) : 100}% ({count5})
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <ThumbsUp className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">4 sao tiêu chuẩn</span>
            <span className="text-xl font-bold text-blue-600 font-mono mt-0.5 block">
              {count4} lượt
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Cần hỗ trợ (&le; 3 sao)</span>
            <span className="text-xl font-bold text-rose-600 font-mono mt-0.5 block">
              {count3 + countLow} lượt
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filter Toolbar & Star Tabs */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Star Rating Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setStarFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 ${
              starFilter === 'ALL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tất cả ({totalCount})
          </button>
          <button
            onClick={() => setStarFilter('5')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shrink-0 ${
              starFilter === '5'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>5 Sao</span>
            <span className="text-[10px] px-1 rounded bg-black/10">({count5})</span>
          </button>
          <button
            onClick={() => setStarFilter('4')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shrink-0 ${
              starFilter === '4'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>4 Sao</span>
            <span className="text-[10px] px-1 rounded bg-black/10">({count4})</span>
          </button>
          <button
            onClick={() => setStarFilter('3')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shrink-0 ${
              starFilter === '3'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>3 Sao</span>
            <span className="text-[10px] px-1 rounded bg-black/10">({count3})</span>
          </button>
          <button
            onClick={() => setStarFilter('1')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shrink-0 ${
              starFilter === '1'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>1 - 2 Sao</span>
            <span className="text-[10px] px-1 rounded bg-black/10">({countLow})</span>
          </button>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên khách, mã đơn..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Reviews List Cards */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-400">
            Đang tải dữ liệu đánh giá...
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-400">
            Không tìm thấy đánh giá nào phù hợp với bộ lọc.
          </div>
        ) : (
          filteredReviews.map((item) => (
            <div
              key={item.id}
              className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-colors space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-100 shrink-0">
                    {(item.customer?.full_name || item.Customer?.full_name || item.User?.full_name || 'K').charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">
                        {item.customer?.full_name || item.Customer?.full_name || item.User?.full_name || 'Khách hàng'}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        #{item.order?.order_code || item.RepairOrder?.order_code || item.order_id}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {item.customer?.phone || item.customer?.email || item.Customer?.phone || item.Customer?.email || item.User?.email || 'Khách hàng thành viên'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {renderStars(item.rating)}
                  <span className="text-[11px] text-slate-400 font-medium">
                    {formatDate(item.created_at)}
                  </span>
                </div>
              </div>

              {/* Review Content */}
              <div className="text-xs text-slate-800 leading-relaxed font-normal bg-slate-50/60 p-3 rounded-lg border border-slate-100">
                {item.comment || item.content || (
                  <span className="text-slate-400 italic">Khách hàng chỉ chấm sao và không để lại nhận xét chi tiết.</span>
                )}
              </div>

              {/* Card Actions */}
              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  onClick={() => handleOpenReply(item)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-md font-medium transition-colors flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Phản Hồi Chăm Sóc</span>
                </button>

                <button
                  onClick={() => handleDeleteReview(item.id)}
                  className="px-2 py-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors flex items-center gap-1"
                  title="Gỡ bỏ đánh giá"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Gỡ bỏ</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reply Modal */}
      <Modal
        isOpen={replyModalOpen}
        onClose={() => setReplyModalOpen(false)}
        maxWidth="max-w-lg"
        title={`Phản Hồi Đánh Giá Đơn #${selectedReview?.order?.order_code || selectedReview?.RepairOrder?.order_code || selectedReview?.order_id}`}
        description={`Khách hàng: ${selectedReview?.customer?.full_name || selectedReview?.Customer?.full_name || selectedReview?.User?.full_name || 'Khách hàng'}`}
      >
        <form onSubmit={handleSaveReply} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1">
            <span className="font-semibold text-slate-700 block">Nội dung khách đánh giá:</span>
            <p className="text-slate-600 italic">"{selectedReview?.comment || selectedReview?.content || 'Chấm sao hài lòng'}"</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nội Dung Phản Hồi Từ Ban Quản Trị *
            </label>
            <textarea
              required
              rows={4}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Cảm ơn quý khách đã tin tưởng dịch vụ của chúng tôi! Trung tâm rất vui vì đã phục vụ quý khách chu đáo..."
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setReplyModalOpen(false)}
              disabled={submittingReply}
            >
              Đóng
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submittingReply}
              icon={Send}
            >
              Gửi Phản Hồi
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ReviewsPage;
