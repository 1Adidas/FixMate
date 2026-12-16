import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Wrench,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Cpu,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);


  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!email || !password) {
      toast.error('Vui lòng nhập đầy đủ Email và Mật khẩu');
      return;
    }

    setLoading(true);
    try {
      const { role } = await login(email, password);
      toast.success(`Đăng nhập thành công (${role})`);

      if (role === 'Admin') {
        navigate('/admin', { replace: true });
      } else if (role === 'Technician') {
        navigate('/tech/tasks', { replace: true });
      } else if (role === 'Customer') {
        navigate('/customer', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (err) {
      toast.error(err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex bg-slate-900 text-slate-800 font-sans">
      {/* Left Column: Rich Brand Showcase (Visible on lg+) */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden bg-slate-950 text-white select-none">
        {/* Real Vietnamese Workshop Backdrop */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/vn-techs-bench.jpg"
            alt="Phòng kỹ thuật FixMate"
            className="w-full h-full object-cover object-center opacity-25 brightness-90 filter contrast-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-slate-900/90" />
        </div>

        {/* Ambient Glows */}
        <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Top: Brand Logo */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
              <Wrench className="w-4 h-4" />
            </div>
            <span className="text-sm font-black tracking-wider uppercase text-white">
              Fix<span className="text-indigo-400">Mate</span> ERP
            </span>
          </div>
        </div>

        {/* Center: Main Value Proposition */}
        <div className="relative z-10 max-w-lg space-y-6 my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            Hệ Thống Quản Lý Sửa Chữa & Tiếp Nhận Số 1
          </div>

          <h2 className="text-3xl xl:text-4xl font-black leading-tight tracking-tight text-white">
            Chuẩn Hóa Mọi Quy Trình Sửa Chữa Điện Tử
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Nền tảng vận hành tập trung toàn diện kết nối chặt chẽ giữa <strong>Ban Quản Trị</strong>, <strong>Kỹ Thuật Viên tay nghề cao</strong> và <strong>Khách Hàng</strong> với trải nghiệm minh bạch, trực quan và hiện đại.
          </p>

          {/* Highlights */}
          <div className="space-y-3 pt-2">
            {[
              { icon: Zap, title: 'Theo dõi tiến trình trực tiếp', desc: 'Cập nhật từng bước từ chẩn đoán đến hoàn tất.' },
              { icon: ShieldCheck, title: 'Sổ bảo hành điện tử chính hãng', desc: 'KCS kiểm định, tem niêm phong và bảo hành 1 đổi 1.' },
              { icon: Cpu, title: 'Trợ lý AI & Báo giá minh bạch', desc: 'Tra cứu giá linh kiện chuẩn xác, không chi phí ẩn.' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{item.title}</h4>
                    <p className="text-[11px] text-slate-400">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="relative z-10 pt-6 border-t border-white/10 grid grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block">Đơn đã bàn giao</span>
            <span className="text-lg font-black text-white">1,500+</span>
          </div>
          <div>
            <span className="text-slate-400 block">Hài lòng đánh giá</span>
            <span className="text-lg font-black text-emerald-400">99.8%</span>
          </div>
          <div>
            <span className="text-slate-400 block">Cam kết linh kiện</span>
            <span className="text-lg font-black text-indigo-400">100% Zin</span>
          </div>
        </div>
      </div>

      {/* Right Column: Modern Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-slate-50">
        <div className="w-full max-w-md space-y-6">
          {/* Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-8 sm:p-10">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="inline-flex lg:hidden h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md mb-3">
                <Wrench className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">
                Đăng Nhập Hệ Thống
              </h1>
              <p className="text-xs text-slate-500 mt-1.5">
                Vui lòng nhập thông tin tài khoản để truy cập vào hệ thống FixMate
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tài khoản Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@fixmate.vn hoặc customer@gmail.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mật khẩu đăng nhập
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-10 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-200 flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50"
              >
                {loading ? 'Đang xác thực...' : 'Đăng Nhập Vào Hệ Thống'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-slate-100 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Hệ thống phân quyền chuẩn RBAC • Bảo mật mã hóa JWT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
