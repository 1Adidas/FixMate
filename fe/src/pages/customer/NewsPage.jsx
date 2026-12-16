import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Tag,
  ArrowRight,
  Search,
  ChevronRight,
  Sparkles,
  Wrench,
  ShieldCheck,
  Eye,
  Flame,
  AlertTriangle,
  Gift,
  HelpCircle,
  PhoneCall,
  Calendar,
  X,
  SlidersHorizontal,
  Bookmark,
  BookOpen,
  Zap,
  CheckCircle2,
  Home,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { NEWS_ARTICLES, NEWS_CATEGORIES } from '../../data/newsData';

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const NewsPage = () => {
  const { settings } = useSettings();
  const { isAuthenticated, role } = useAuth();
  const isCustomer = isAuthenticated && role === 'Customer';
  const hotline = settings?.hotline || '1900 6868';

  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [sortBy, setSortBy] = useState('latest'); // 'latest' | 'views' | 'readTime'

  // Lọc và sắp xếp bài viết
  const filteredArticles = useMemo(() => {
    let result = NEWS_ARTICLES.filter((a) => {
      const matchCat = selectedCategoryId === 'all' || a.categoryId === selectedCategoryId;
      const kw = keyword.toLowerCase().trim();
      const matchKey =
        !kw ||
        a.title.toLowerCase().includes(kw) ||
        a.excerpt.toLowerCase().includes(kw) ||
        a.tags.some((t) => t.toLowerCase().includes(kw));

      return matchCat && matchKey;
    });

    if (sortBy === 'views') {
      result.sort((x, y) => parseInt(y.views.replace(/,/g, '')) - parseInt(x.views.replace(/,/g, '')));
    } else if (sortBy === 'readTime') {
      result.sort((x, y) => parseInt(x.readTime) - parseInt(y.readTime));
    } else {
      result.sort((x, y) => new Date(y.date) - new Date(x.date));
    }

    return result;
  }, [selectedCategoryId, keyword, sortBy]);

  // Featured Story & Trending Stories for the top magazine section
  const featuredArticle = useMemo(() => {
    return NEWS_ARTICLES.find((a) => a.featured) || NEWS_ARTICLES[0];
  }, []);

  const trendingArticles = useMemo(() => {
    return NEWS_ARTICLES.filter((a) => a.id !== featuredArticle.id)
      .sort((a, b) => parseInt(b.views.replace(/,/g, '')) - parseInt(a.views.replace(/,/g, '')))
      .slice(0, 4);
  }, [featuredArticle]);

  // Calculate article count per category
  const categoryCounts = useMemo(() => {
    const counts = { all: NEWS_ARTICLES.length };
    NEWS_CATEGORIES.forEach((cat) => {
      if (cat.id !== 'all') {
        counts[cat.id] = NEWS_ARTICLES.filter((a) => a.categoryId === cat.id).length;
      }
    });
    return counts;
  }, []);

  return (
    <div className="bg-gradient-to-b from-slate-50 via-blue-50/15 to-slate-50 bg-subtle-grid min-h-screen pb-16">
      {/* ── Breadcrumb Hero Banner (Sleek Tech Gradient) ────────────────────── */}
      <section
        className="relative py-8 sm:py-12 overflow-hidden text-white bg-slate-950"
        style={{
          backgroundImage: "url('/images/bg-breadcrumb-hero.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Dark overlay — giữ chữ trắng nổi rõ */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-blue-950/90 pointer-events-none" />
        {/* Ambient lighting */}
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-blue-300/80 text-xs mb-2.5 font-normal">
            <Link to="/" className="hover:text-white transition-colors">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-white font-medium">Tin tức & Cẩm nang</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 backdrop-blur-md text-[11px] font-semibold mb-2">
                <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                <span>Kiến Thức Sửa Chữa & Khuyến Mãi</span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight leading-tight">
                Tin Tức & Cẩm Nang Kỹ Thuật
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 mt-1.5 max-w-xl leading-relaxed font-normal">
                Cập nhật ưu đãi mới nhất, hướng dẫn phân biệt linh kiện chính hãng và mẹo xử lý sự cố thiết bị từ chuyên gia kỹ thuật FixMate.
              </p>
            </div>

            {/* Quick Search inside Hero */}
            <div className="relative w-full md:w-80 shrink-0">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-blue-300 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm cẩm nang, mẹo sửa máy..."
                  className="w-full pl-10 pr-9 py-2.5 bg-white/10 backdrop-blur-md text-white placeholder-blue-200/70 text-xs rounded-2xl border border-white/20 hover:border-white/30 focus:border-blue-400/60 focus:bg-white/15 outline-none transition-colors duration-150 shadow-sm"
                />
                {keyword && (
                  <button
                    type="button"
                    onClick={() => setKeyword('')}
                    className="absolute right-3 p-1 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title="Xóa tìm kiếm"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 3 Trust highlight pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t border-white/15">
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-amber-400/15 border border-amber-400/25 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
              </span>
              <span>Chuyên mục mẹo sửa máy & kinh nghiệm thực tế</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-emerald-400/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              </span>
              <span>Hướng dẫn phân biệt linh kiện chuẩn Zin</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-blue-400/15 border border-blue-400/25 flex items-center justify-center shrink-0">
                <Clock className="w-3.5 h-3.5 text-blue-300" />
              </span>
              <span>Cập nhật bảng giá & ưu đãi công nghệ mỗi tuần</span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-6 relative z-20">
        {/* ── Category Quick Selector Pills ────────────────────────── */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-3 shadow-sm border-0 mb-8 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2 min-w-max">
            {NEWS_CATEGORIES.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              const count = categoryCounts[cat.id] || 0;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                      : 'bg-slate-100/70 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-0'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Magazine Top Showcase (Hero + Trending Sidebars) ──────── */}
        {selectedCategoryId === 'all' && !keyword && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            {/* Major Featured Story (7 cols) */}
            <div className="lg:col-span-7">
              <Link
                to={`/news/${featuredArticle.slug}`}
                className="group block h-full bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs hover:border-blue-400 transition-colors flex flex-col justify-between"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={featuredArticle.image}
                    alt={featuredArticle.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 bg-amber-500 text-white text-[11px] font-bold rounded-xl flex items-center gap-1.5 shadow-xs">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Tiêu Điểm Tháng</span>
                    </span>
                    <span className="px-3 py-1 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold rounded-xl">
                      {featuredArticle.category}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h2 className="text-lg sm:text-xl font-black leading-tight drop-shadow-sm group-hover:text-blue-300 transition-colors line-clamp-2">
                      {featuredArticle.title}
                    </h2>
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 space-y-4">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 font-normal">
                    {featuredArticle.excerpt}
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={featuredArticle.author.avatar}
                        alt={featuredArticle.author.name}
                        className="w-7 h-7 rounded-full object-cover shadow-2xs"
                      />
                      <div className="text-left">
                        <span className="text-xs font-bold text-slate-800 block">
                          {featuredArticle.author.name}
                        </span>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <span>{formatDate(featuredArticle.date)}</span>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <Clock className="w-2.5 h-2.5" />
                            {featuredArticle.readTime}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 group-hover:gap-1.5 transition-all">
                      <span>Đọc tiếp</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </div>

            {/* Trending Right Stack (5 cols) — Gọn gàng, tinh tế, không thừa khoảng trắng */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 mb-1 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                    <Flame className="w-4 h-4 fill-rose-500 text-rose-500" />
                  </div>
                  <span className="text-sm font-bold text-slate-900 tracking-tight">Đọc Nhiều Nhất Tuần</span>
                </div>
                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100/60 uppercase tracking-wide">
                  Top Xu Hướng
                </span>
              </div>

              <div className="divide-y divide-slate-100/80 flex-1 flex flex-col justify-between">
                {trendingArticles.map((article, idx) => (
                  <Link
                    key={article.id}
                    to={`/news/${article.slug}`}
                    className="group flex items-center gap-3 py-2.5 hover:bg-slate-50/80 px-2 rounded-2xl transition-colors"
                  >
                    {/* Rank Badge */}
                    <div className="shrink-0 w-6 text-center">
                      <span
                        className={`text-sm font-black italic tracking-tighter ${
                          idx === 0
                            ? 'text-rose-500'
                            : idx === 1
                            ? 'text-amber-500'
                            : idx === 2
                            ? 'text-blue-500'
                            : 'text-slate-400'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>

                    {/* Thumbnail */}
                    <div className="relative w-16 h-14 sm:w-18 sm:h-15 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                      <img
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 px-1 py-0.2 rounded bg-rose-500 text-white text-[8px] font-bold">
                          HOT
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded-md border-0 mb-0.5 ${article.categoryColor}`}>
                        {article.category}
                      </span>
                      <h4 className="text-xs sm:text-[12.5px] font-bold text-slate-800 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {article.title}
                      </h4>
                      <div className="flex items-center gap-2.5 text-[10.5px] text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3 text-slate-400" />
                          {article.views}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {article.readTime}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Sort & Filter Controls Bar ────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200/60">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="font-bold text-slate-900">{filteredArticles.length} bài viết</span>
            {keyword && (
              <span>
                cho từ khóa "<strong>{keyword}</strong>"
              </span>
            )}
            {selectedCategoryId !== 'all' && (
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md font-semibold">
                {NEWS_CATEGORIES.find((c) => c.id === selectedCategoryId)?.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span>Sắp xếp:</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-100/70 border-0 text-xs font-semibold text-slate-800 outline-none"
            >
              <option value="latest">Mới nhất trước</option>
              <option value="views">Lượt xem nhiều nhất</option>
              <option value="readTime">Thời gian đọc nhanh</option>
            </select>
          </div>
        </div>

        {/* ── Main Articles Grid ────────────────────────────────────── */}
        {filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <Link
                key={article.id}
                to={`/news/${article.slug}`}
                className="group block bg-white rounded-3xl overflow-hidden border border-slate-200/80 hover:border-blue-400 shadow-xs transition-colors flex flex-col justify-between"
              >
                {/* Thumbnail */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className={`absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-xl border backdrop-blur-md shadow-xs ${article.categoryColor}`}>
                    {article.category}
                  </span>
                  {article.hot && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-lg bg-rose-500 text-white text-[10px] font-bold shadow-xs">
                      HOT
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                      {article.excerpt}
                    </p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {article.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-medium rounded-md"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Footer Meta */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{article.readTime}</span>
                      <span>•</span>
                      <span>{formatDate(article.date)}</span>
                    </div>

                    <span className="flex items-center gap-1 text-slate-500 font-semibold group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all">
                      <span>Đọc bài</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
            <Search className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-sm font-bold text-slate-800">Không tìm thấy bài viết phù hợp</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Không có bài viết nào khớp với từ khóa "{keyword}". Bạn hãy thử tìm kiếm với cụm từ khác!
            </p>
            <button
              type="button"
              onClick={() => {
                setKeyword('');
                setSelectedCategoryId('all');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
            >
              Xem Tất Cả Bài Viết
            </button>
          </div>
        )}

        {/* ── Cẩm Nang Kỹ Thuật Nhanh (Fast Tips Strip) ─────────────── */}
        <div className="mt-14 bg-gradient-to-r from-blue-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-card">
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-300 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              </div>
              <h4 className="text-sm font-bold text-white">Máy Bị Rơi Nước?</h4>
              <p className="text-xs text-blue-200/90 leading-relaxed">
                Tắt nguồn ngay lập tức, không cắm sạc hay vùi thùng gạo. Mang đến sấy siêu âm trong 2h vàng để tăng 95% tỷ lệ cứu máy.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-300 mb-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <h4 className="text-sm font-bold text-white">Phân Biệt Màn Hình Zin</h4>
              <p className="text-xs text-blue-200/90 leading-relaxed">
                Màn hình OLED chuẩn đạt 2000 nits ngoài trời, viền đáy mỏng đều và giữ trọn True Tone. Luôn yêu cầu bảo hành sọc màn.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-300 mb-2">
                <Gift className="w-4 h-4 text-indigo-400" />
              </div>
              <h4 className="text-sm font-bold text-white">Ưu Đãi Combo Đồng Giá</h4>
              <p className="text-xs text-blue-200/90 leading-relaxed">
                Đặt lịch sửa chữa cùng lúc từ 2 dịch vụ (ví dụ: thay pin + thay màn hình) để nhận ngay mức giảm trực tiếp 10% trên hóa đơn.
              </p>
            </div>
          </div>
        </div>

        {/* ── Hotline Consultation Banner ────────────────────────────── */}
        <div className="mt-8 rounded-3xl bg-white p-6 sm:p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Bạn Cần Tư Vấn Kỹ Thuật Cho Thiết Bị Của Mình?
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Kỹ thuật viên trưởng sẵn sàng giải đáp thắc mắc và kiểm tra pan bệnh miễn phí 100%.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`tel:${hotline.replace(/\s+/g, '')}`}
              className="px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-blue-600" />
              <span>Hotline: {hotline}</span>
            </a>

            <Link
              to={isCustomer ? '/customer/booking' : '/booking'}
              className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition-all"
            >
              Đặt Lịch Kiểm Tra Máy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsPage;
