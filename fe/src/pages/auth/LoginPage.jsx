import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/auth.api';
import {
  Wrench,
  Lock,
  Mail,
  User,
  Phone,
  MapPin,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Cpu,
  Zap,
  UserPlus,
  LogIn,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const LoginPage = ({ initialMode = 'login' }) => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotPhone, setForgotPhone] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      toast.error('Vui lòng nhập Email tài khoản cần khôi phục');
      return;
    }
    setForgotLoading(true);
    try {
      const res = await authApi.forgotPassword({
        email: forgotEmail.trim(),
        phone: forgotPhone.trim() || undefined,
      });
      toast.success(res?.message || 'Đã gửi yêu cầu khôi phục mật khẩu tới Quản trị viên!');
      setShowForgotModal(false);
      setForgotEmail('');
      setForgotPhone('');
    } catch (err) {
      toast.error(err.message || 'Không thể gửi yêu cầu khôi phục mật khẩu');
    } finally {
      setForgotLoading(false);
    }
  };

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Vui lòng nhập đầy đủ Email và Mật khẩu');
      return;
    }

    setLoading(true);
    try {
      const { role } = await login(email.trim(), password);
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

  const handleRegister = async (e) => {
    e?.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();

    if (trimmedName.length < 2) {
      toast.error('Họ và tên phải có ít nhất 2 ký tự');
      return;
    }
    if (!trimmedEmail) {
      toast.error('Vui lòng nhập địa chỉ Email');
      return;
    }
    if (trimmedPhone && !/^(0|\+84)[0-9]{9}$/.test(trimmedPhone)) {
      toast.error('Số điện thoại không đúng định dạng (VD: 0912345678)');
      return;
    }
    if (password.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      await authApi.register({
        full_name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone || undefined,
        password,
        address: trimmedAddress || undefined,
      });
      toast.success('Đăng ký tài khoản thành công! Đang đăng nhập...');
      await login(trimmedEmail, password);
      navigate('/customer', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Đăng ký thất bại. Vui lòng kiểm tra lại thông tin');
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

      {/* Right Column: Modern Login / Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-slate-50 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          {/* Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-8 sm:p-10">
            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 mb-6 rounded-2xl bg-slate-100 border border-slate-200/70">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  mode === 'login'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                Đăng Nhập
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  mode === 'register'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Đăng Ký
              </button>
            </div>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="inline-flex lg:hidden h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md mb-3">
                <Wrench className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">
                {mode === 'login' ? 'Đăng Nhập Hệ Thống' : 'Tạo Tài Khoản Khách Hàng'}
              </h1>
              <p className="text-xs text-slate-500 mt-1.5">
                {mode === 'login'
                  ? 'Vui lòng nhập thông tin tài khoản để truy cập vào hệ thống FixMate'
                  : 'Đăng ký miễn phí để đặt lịch, theo dõi tiến độ và quản lý sổ bảo hành điện tử'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Họ và tên <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <User className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Số điện thoại
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Phone className="h-4 w-4" />
                      </div>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0912345678"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tài khoản Email {mode === 'register' && <span className="text-rose-500">*</span>}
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
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Mật khẩu {mode === 'login' ? 'đăng nhập' : <span className="text-rose-500">*</span>}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(email);
                        setShowForgotModal(true);
                      }}
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                    >
                      Quên mật khẩu?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'login' ? '••••••••' : 'Tối thiểu 6 ký tự'}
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

              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Xác nhận mật khẩu <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Nhập lại mật khẩu"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Địa chỉ (tùy chọn)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Số nhà, đường, quận/huyện..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-200 flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50"
              >
                {loading
                  ? mode === 'login'
                    ? 'Đang xác thực...'
                    : 'Đang tạo tài khoản...'
                  : mode === 'login'
                    ? 'Đăng Nhập Vào Hệ Thống'
                    : 'Đăng Ký Tài Khoản'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {/* Quick back link */}
            <div className="mt-4 text-center">
              <Link
                to="/"
                className="text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
              >
                ← Quay lại trang chủ FixMate
              </Link>
            </div>

            {/* Footer */}
            <div className="mt-5 pt-4 border-t border-slate-100 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Hệ thống phân quyền chuẩn RBAC • Bảo mật mã hóa JWT</span>
            </div>
          </div>
        </div>
      </div>
      {/* Modal Quên mật khẩu (PB04) */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4">
            <div>
              <h3 className="text-lg font-black text-slate-900">Khôi phục mật khẩu</h3>
              <p className="text-xs text-slate-500 mt-1">
                Nhập Email đăng ký (và SĐT xác minh nếu có). Hệ thống sẽ gửi yêu cầu trực tiếp tới Quản trị viên FixMate để cấp lại mật khẩu cho bạn.
              </p>
            </div>
            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email tài khoản <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="customer@gmail.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số điện thoại xác minh (tùy chọn)
                </label>
                <input
                  type="tel"
                  value={forgotPhone}
                  onChange={(e) => setForgotPhone(e.target.value)}
                  placeholder="0912345678"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50"
                >
                  {forgotLoading ? 'Đang gửi...' : 'Gửi yêu cầu khôi phục'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
