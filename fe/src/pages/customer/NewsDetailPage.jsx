import React, { useState, useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import {
  Clock,
  ArrowLeft,
  Calendar,
  Tag,
  Share2,
  PhoneCall,
  ChevronRight,
  ShieldCheck,
  MessageCircle,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Printer,
  Bookmark,
  Check,
  List,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Wrench,
  HelpCircle,
  BookOpen,
  Zap,
  CheckCircle2,
  Home,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { NEWS_ARTICLES } from '../../data/newsData';
import toast from 'react-hot-toast';

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: 'long', year: 'numeric' });
};

// Slugify helper to create unique anchor IDs for headings
const slugifyHeading = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
};

// Rich Markdown renderer with heading anchor IDs, alerts, tables, lists
const renderArticleContent = (md) => {
  if (!md) return null;
  const lines = md.trim().split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Heading 2 (## Title)
    if (line.startsWith('## ')) {
      const title = line.slice(3).trim();
      const headingId = slugifyHeading(title);
      elements.push(
        <h2
          id={headingId}
          key={`h2-${i}`}
          className="text-lg sm:text-xl font-black text-slate-900 mt-8 mb-4 pt-4 border-t border-slate-100 flex items-center gap-2 scroll-mt-24"
        >
          <span className="w-1.5 h-5 rounded-full bg-blue-600 shrink-0" />
          <span>{title}</span>
        </h2>
      );
      i++;
      continue;
    }

    // Heading 3 (### Subtitle)
    if (line.startsWith('### ')) {
      const title = line.slice(4).trim();
      const headingId = slugifyHeading(title);
      elements.push(
        <h3
          id={headingId}
          key={`h3-${i}`}
          className="text-sm sm:text-base font-bold text-slate-800 mt-6 mb-3 flex items-center gap-2 scroll-mt-24"
        >
          <span className="w-1 h-3.5 rounded-full bg-indigo-500 shrink-0" />
          <span>{title}</span>
        </h3>
      );
      i++;
      continue;
    }

    // Callout Quote / Alert (> Notice)
    if (line.startsWith('> ')) {
      const quoteText = line.slice(2);
      elements.push(
        <div
          key={`quote-${i}`}
          className="my-5 p-4 rounded-2xl bg-blue-50/80 border border-blue-200/80 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div
            className="text-xs sm:text-sm text-blue-950 font-medium leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: quoteText
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>'),
            }}
          />
        </div>
      );
      i++;
      continue;
    }

    // Unordered List (- Item)
    if (line.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        items.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="space-y-2 my-4 pl-1">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
              <span
                dangerouslySetInnerHTML={{
                  __html: item
                    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900">$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em>$1</em>'),
                }}
              />
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered List (1. Item)
    if (/^\d+\. /.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\. /, ''));
        i++;
      }
      elements.push(
        <div key={`ol-${i}`} className="space-y-2.5 my-4 pl-1">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <span className="w-6 h-6 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0 border border-blue-200 mt-0.5">
                {idx + 1}
              </span>
              <div
                className="flex-1"
                dangerouslySetInnerHTML={{
                  __html: item
                    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900">$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em>$1</em>'),
                }}
              />
            </div>
          ))}
        </div>
      );
      continue;
    }

    // Markdown Table (| col | col |)
    if (line.startsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        if (!lines[i].includes('---')) {
          tableLines.push(lines[i]);
        }
        i++;
      }

      if (tableLines.length > 0) {
        const [headerRow, ...bodyRows] = tableLines;
        const headers = headerRow.split('|').filter(Boolean).map((h) => h.trim());

        elements.push(
          <div key={`table-${i}`} className="my-6 overflow-x-auto rounded-2xl border border-slate-200 shadow-xs">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead className="bg-slate-100/90 text-slate-800 font-bold text-xs">
                <tr>
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="px-4 py-3 border-b border-slate-200">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {bodyRows.map((row, rIdx) => {
                  const cells = row.split('|').filter(Boolean).map((c) => c.trim());
                  return (
                    <tr key={rIdx} className="hover:bg-blue-50/40 transition-colors">
                      {cells.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-4 py-3 text-slate-700 text-xs"
                          dangerouslySetInnerHTML={{
                            __html: cell.replace(/\*\*(.*?)\*\*/g, '<strong class="text-blue-700 font-bold">$1</strong>'),
                          }}
                        />
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // Empty line or horizontal rule
    if (line.trim() === '' || line.trim() === '---') {
      i++;
      continue;
    }

    // Normal paragraph
    elements.push(
      <p
        key={`p-${i}`}
        className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-4"
        dangerouslySetInnerHTML={{
          __html: line
            .replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900 font-bold">$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>'),
        }}
      />
    );
    i++;
  }

  return elements;
};

export const NewsDetailPage = () => {
  const { slug } = useParams();
  const { settings } = useSettings();
  const { isAuthenticated, role } = useAuth();
  const isCustomer = isAuthenticated && role === 'Customer';
  const hotline = settings?.store_hotline || settings?.hotline || '1900 6868';

  const [copiedLink, setCopiedLink] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(null); // 'helpful' | 'unhelpful'

  const article = useMemo(() => {
    return NEWS_ARTICLES.find((a) => a.slug === slug);
  }, [slug]);

  if (!article) {
    return <Navigate to="/news" replace />;
  }

  // Extract headings for Table of Contents
  const tableOfContents = useMemo(() => {
    if (!article.content) return [];
    const lines = article.content.split('\n');
    const toc = [];

    lines.forEach((l) => {
      if (l.startsWith('## ')) {
        const title = l.slice(3).trim();
        toc.push({ level: 2, title, id: slugifyHeading(title) });
      } else if (l.startsWith('### ')) {
        const title = l.slice(4).trim();
        toc.push({ level: 3, title, id: slugifyHeading(title) });
      }
    });

    return toc;
  }, [article.content]);

  // Related articles (same category or others)
  const relatedArticles = useMemo(() => {
    const sameCat = NEWS_ARTICLES.filter((a) => a.slug !== slug && a.categoryId === article.categoryId);
    const others = NEWS_ARTICLES.filter((a) => a.slug !== slug && a.categoryId !== article.categoryId);
    return [...sameCat, ...others].slice(0, 4);
  }, [slug, article.categoryId]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    toast.success('Đã sao chép liên kết bài viết!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleFeedback = (type) => {
    setFeedbackGiven(type);
    toast.success('Cảm ơn bạn đã đóng góp phản hồi!');
  };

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
            <Link to="/news" className="hover:text-white transition-colors">Tin tức & Cẩm nang</Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-white font-medium truncate max-w-[220px]">{article.category}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 backdrop-blur-md text-[11px] font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                <span>Cẩm nang kỹ thuật & Hướng dẫn sửa chữa chuyên sâu</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white line-clamp-2 max-w-3xl">
                {article.title}
              </h1>
              <p className="text-xs text-blue-100/80 mt-1.5 max-w-2xl leading-relaxed font-normal">
                {article.summary || 'Tổng hợp kiến thức chuẩn kỹ thuật từ đội ngũ kỹ sư FixMate giúp bạn bảo vệ thiết bị tối ưu.'}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15 shrink-0">
              <PhoneCall className="w-4 h-4 text-emerald-400" />
              <div>
                <p className="text-[10px] text-blue-200">Hotline tư vấn kỹ thuật:</p>
                <p className="text-xs font-bold text-white tracking-wide">
                  {hotline}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Trust highlight pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t border-white/15">
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-amber-400/15 border border-amber-400/25 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
              </span>
              <span>Nội dung kiểm duyệt bởi Kỹ sư trưởng</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-emerald-400/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              </span>
              <span>Khuyến cáo an toàn tiêu chuẩn phần cứng</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-blue-400/15 border border-blue-400/25 flex items-center justify-center shrink-0">
                <Clock className="w-3.5 h-3.5 text-blue-300" />
              </span>
              <span>Cập nhật ngày {formatDate(article.date)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Container (Full Container Width: max-w-7xl) ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── Left Column: Article Content (lg:col-span-8) ── */}
          <main className="lg:col-span-8 space-y-6">
            <article className="bg-white rounded-3xl p-5 sm:p-8 shadow-sm border border-slate-100">
              {/* Header Metadata */}
              <div className="space-y-3 pb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border-0 ${article.categoryColor}`}>
                    {article.category}
                  </span>
                  {article.hot && (
                    <span className="px-2 py-0.5 bg-rose-500 text-white text-[9px] font-bold rounded-lg shadow-xs">
                      HOT
                    </span>
                  )}
                </div>

                <h1 className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug">
                  {article.title}
                </h1>

                {/* Author & Stats Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={article.author.avatar}
                      alt={article.author.name}
                      className="w-8 h-8 rounded-full object-cover shadow-2xs"
                    />
                    <div>
                      <span className="text-xs font-semibold text-slate-900 block">
                        {article.author.name}
                      </span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        {article.author.role}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(article.date)}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {article.readTime} đọc
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {article.views} lượt xem
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Bar (Copy Link, Print, Share) */}
              <div className="flex items-center justify-between py-2.5 border-b border-slate-100 text-xs text-slate-500">
                <span className="font-medium text-slate-600">Chia sẻ cẩm nang:</span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-3 py-1.5 rounded-xl bg-slate-100/80 hover:bg-slate-200 text-slate-700 font-medium border-0 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Đã sao chép' : 'Sao chép link'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="p-2 rounded-xl bg-slate-100/80 hover:bg-slate-200 text-slate-600 border-0 transition-colors cursor-pointer"
                    title="In bài viết"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Hero Image */}
              <div className="my-5 rounded-2xl overflow-hidden aspect-[16/9] bg-slate-100 shadow-xs">
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Quick Inline Table of Contents for Mobile */}
              {tableOfContents.length > 0 && (
                <div className="lg:hidden my-5 p-4 rounded-2xl bg-slate-50/90 border border-slate-150 space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    <List className="w-3.5 h-3.5 text-blue-600" />
                    <span>Mục Lục Nội Dung Nhanh:</span>
                  </div>
                  <nav className="space-y-1.5 pt-0.5">
                    {tableOfContents.map((h, idx) => (
                      <a
                        key={idx}
                        href={`#${h.id}`}
                        className={`block hover:text-blue-600 hover:underline transition-colors ${
                          h.level === 3 ? 'pl-4 text-[11px] text-slate-500' : 'text-xs font-medium text-slate-700'
                        }`}
                      >
                        {h.level === 2 ? `• ${h.title}` : `– ${h.title}`}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {/* Rendered Article Body */}
              <div className="prose-content text-[13px] leading-relaxed text-slate-700">
                {renderArticleContent(article.content)}
              </div>

              {/* Article Tags */}
              <div className="pt-6 mt-8 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1 mr-1">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Từ khóa:</span>
                </span>
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Feedback / Rating Widget */}
              <div className="mt-8 p-5 rounded-2xl bg-blue-50/60 border border-blue-150 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    Bài viết này có hữu ích với bạn không?
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Phản hồi giúp đội ngũ kỹ thuật FixMate nâng cao chất lượng cẩm nang
                  </p>
                </div>

                {feedbackGiven ? (
                  <div className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Cảm ơn bạn đã phản hồi!</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleFeedback('helpful')}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold border border-slate-200 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <ThumbsUp className="w-3.5 h-3.5 text-blue-600" />
                      <span>Hữu ích</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFeedback('unhelpful')}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <ThumbsDown className="w-3.5 h-3.5 text-slate-400" />
                      <span>Cần bổ sung</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Author Signature Credentials Box */}
              <div className="mt-5 p-4 rounded-2xl bg-slate-50/80 flex items-start gap-3.5">
                <img
                  src={article.author.avatar}
                  alt={article.author.name}
                  className="w-10 h-10 rounded-xl object-cover shadow-sm shrink-0"
                />
                <div className="text-xs space-y-0.5">
                  <div className="flex items-center gap-2">
                    <strong className="text-slate-900 font-semibold">{article.author.name}</strong>
                    <span className="text-[10px] bg-blue-100 text-blue-700 font-medium px-2 py-0.5 rounded-full">
                      Chuyên gia kiểm duyệt
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    Nội dung kỹ thuật được thực hiện và kiểm chứng thực tế tại xưởng kỹ thuật FixMate. Mọi khuyến cáo đều tuân thủ tiêu chuẩn an toàn bo mạch của nhà sản xuất.
                  </p>
                </div>
              </div>

              {/* Navigation Back */}
              <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to="/news"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại trang tin tức</span>
                </Link>

                <Link
                  to={isCustomer ? '/customer/booking' : '/booking'}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <span>Đặt lịch kiểm tra thiết bị</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          </main>

          {/* ── Right Column: Compact Sticky Sidebar (lg:col-span-4) ── */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-5">
            {/* Widget 1: Table of Contents (Desktop - only shown if article has headings) */}
            {tableOfContents.length > 0 && (
              <div className="hidden lg:block bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wide">
                    <List className="w-4 h-4 text-blue-600" />
                    <span>Mục Lục Bài Viết</span>
                  </div>
                  <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    {tableOfContents.length} mục
                  </span>
                </div>
                <nav className="space-y-1 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
                  {tableOfContents.map((h, idx) => (
                    <a
                      key={idx}
                      href={`#${h.id}`}
                      className={`block text-slate-600 hover:text-blue-600 hover:bg-slate-50 px-2.5 py-1.5 rounded-xl transition-colors leading-snug ${
                        h.level === 3 ? 'pl-5 text-[11px] text-slate-500' : 'text-xs font-medium text-slate-800'
                      }`}
                    >
                      {h.level === 2 ? `• ${h.title}` : `– ${h.title}`}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            {/* Widget 2: Beautified Booking CTA Card (High-Tech Sapphire Circuit Theme) */}
            <div className="relative rounded-3xl p-6 sm:p-7 text-white shadow-xl shadow-blue-950/25 border border-blue-500/30 overflow-hidden bg-slate-950 transition-all hover:border-blue-400/50">
              {/* Tech Circuit Board Background Artwork */}
              <div
                className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none filter brightness-110"
                style={{ backgroundImage: "url('/images/bg-circuit-tech.jpg')" }}
              />

              {/* Sophisticated Dark Sapphire & Deep Navy Gradients */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-950/95 via-blue-950/90 to-indigo-950/95 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40 pointer-events-none" />

              {/* Luminous Ambient Lighting Orbs */}
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-500/25 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-cyan-500/20 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent pointer-events-none" />

              <div className="relative z-10 space-y-4">
                {/* Header Badge & Icon */}
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30 ring-2 ring-white/15">
                    <Wrench className="w-5 h-5 text-white" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    KTV Sẵn Sàng
                  </span>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-white leading-snug tracking-tight">
                    Thiết Bị Của Bạn Đang Gặp Sự Cố?
                  </h3>
                  <p className="text-xs text-blue-100/85 leading-relaxed mt-1.5">
                    Mang máy đến ngay hoặc đặt lịch trước để KTV chuẩn bị linh kiện, kiểm tra miễn phí 100% trong 15 phút.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2.5 pt-1">
                  <Link
                    to={isCustomer ? '/customer/booking' : '/booking'}
                    className="group flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs text-center shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 hover:scale-[1.01] active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    <span>Đặt Lịch Sửa Chữa Ngay</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <a
                    href={`tel:${hotline.replace(/\s+/g, '')}`}
                    className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 hover:border-emerald-400/40 text-white font-bold text-xs backdrop-blur-md transition-all group"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
                    <span>Hotline: <strong className="text-white font-black">{hotline}</strong></span>
                  </a>
                </div>

                {/* Reassurance Micro-pills */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[10.5px] text-blue-200/80">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    Kiểm tra 0đ
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    Lấy ngay 30p
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                    BH 6 - 12T
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* ── BOTTOM RELATED STORIES CARDS ───────────────────────────── */}
        <div className="mt-14 pt-8 border-t border-slate-200/80">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                Có Thể Bạn Cũng Quan Tâm
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Các cẩm nang kỹ thuật và mẹo hay bảo quản thiết bị được đọc nhiều
              </p>
            </div>

            <Link
              to="/news"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Xem tất cả tin tức</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                to={`/news/${rel.slug}`}
                className="group block bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs hover:border-blue-400 transition-colors flex flex-col justify-between"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={rel.image}
                    alt={rel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className={`absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-xl border backdrop-blur-md ${rel.categoryColor}`}>
                    {rel.category}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-2">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {rel.title}
                  </h4>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                    <span>{formatDate(rel.date)}</span>
                    <span className="text-blue-600 font-semibold group-hover:translate-x-0.5 transition-transform">
                      Đọc bài →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsDetailPage;
