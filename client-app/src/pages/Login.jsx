import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Heart, Phone, Eye, EyeOff, ExternalLink, Clock, Loader2 } from 'lucide-react';
import { api } from '../utils/api';

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgot, setIsForgot] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpChannel, setOtpChannel] = useState('email'); // 'email' | 'sms'
  
  // Form Inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // States & Feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [etherealUrl, setEtherealUrl] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [accountNotFound, setAccountNotFound] = useState(false);

  const navigate = useNavigate();

  // Handle Resend Cooldown Timer
  React.useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  // Handle URL Query Params from Ethereal Email Link (Auto-fill email & OTP)
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramEmail = params.get('email');
    const paramOtp = params.get('otp');

    if (paramEmail && paramOtp) {
      setEmail(paramEmail);
      setOtpCode(paramOtp);
      setIsForgot(true);
      setOtpSent(true);
      setMessage(`OTP Code [ ${paramOtp} ] loaded from email link. Enter new password below to reset.`);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setAccountNotFound(false);
    setLoading(true);

    try {
      if (isSignUp) {
        // Password strength validation
        const strengthScore = [
          password.length >= 8,
          /[A-Z]/.test(password),
          /[0-9]/.test(password),
          /[@$!%*?&]/.test(password)
        ].filter(Boolean).length;

        if (strengthScore < 3) {
          setError('Password is too weak. Must include 8+ chars, numbers & uppercase letters.');
          setLoading(false);
          return;
        }

        const res = await api.signup(name, email, password, mobileNumber);
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        navigate('/');
      } else {
        const res = await api.login(email, password);
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));

        if (res.user.role === 'admin') {
          localStorage.setItem('adminToken', res.token);
          window.location.href = 'http://localhost:5174';
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      const errMsg = err.message || 'Authentication failed. Please check details.';
      if (errMsg.toLowerCase().includes('no account found') || errMsg.toLowerCase().includes('not found')) {
        setAccountNotFound(true);
        setError(`No account registered with "${email}".`);
      } else {
        setError(errMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (cooldown > 0 || loading) return;
    setError('');
    setMessage('');
    setAccountNotFound(false);
    setEtherealUrl('');
    setLoading(true);

    try {
      const targetIdentifier = otpChannel === 'email' ? email : mobileNumber;
      if (!targetIdentifier || !targetIdentifier.trim()) {
        setError(otpChannel === 'email' ? 'Please enter registered email address' : 'Please enter registered mobile number');
        setLoading(false);
        return;
      }

      const res = await api.forgotPassword(email, mobileNumber, otpChannel);
      setMessage(res.message);
      if (res.previewUrl) {
        setEtherealUrl(res.previewUrl);
      } else {
        setEtherealUrl('https://ethereal.email/messages');
      }
      setOtpSent(true);
      setCooldown(res.cooldownSeconds || 60);
    } catch (err) {
      const errMsg = err.message || 'Error sending OTP';
      if (errMsg.toLowerCase().includes('no account found') || errMsg.toLowerCase().includes('not found') || err.notFound) {
        setAccountNotFound(true);
        setError(`No user profile found for "${email || mobileNumber}".`);
      } else {
        setError(errMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const strengthScore = [
      newPassword.length >= 8,
      /[A-Z]/.test(newPassword),
      /[0-9]/.test(newPassword),
      /[@$!%*?&]/.test(newPassword)
    ].filter(Boolean).length;

    if (strengthScore < 3) {
      setError('Password is too weak. Please include 8+ chars, numbers & uppercase letters.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.verifyOtp(email, otpCode, newPassword);
      setMessage(res.message);
      setTimeout(() => {
        setIsForgot(false);
        setOtpSent(false);
        setConfirmPassword('');
        setOtpCode('');
        setNewPassword('');
        setMessage('Password reset successful. Please sign in with your new password.');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-12 bg-slate-50/50">
      
      {/* ── LIGHT MODE CLEAN CONTAINER matching Screenshot ── */}
      <div className="max-w-md w-full bg-white border border-slate-200/80 rounded-3xl p-8 shadow-xl relative overflow-hidden text-slate-900">
        
        {/* Top Icon Header */}
        <div className="text-center space-y-2 mb-8">
          <div className="bg-[#0284c7] w-12 h-12 rounded-2xl flex items-center justify-center text-white mx-auto shadow-md shadow-sky-500/20">
            <Heart className="h-6 w-6 fill-current text-red-500 animate-pulse-subtle" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {isForgot ? 'Reset Password' : isSignUp ? 'Create Patient Account' : 'Clinical Health Portal'}
          </h1>
          <p className="text-xs text-slate-500 font-semibold">
            Smart Health Predictor & Biometric Diagnostics
          </p>
        </div>

        {message && (
          <div className="mb-6 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold text-center">
            {message}
          </div>
        )}

        {/* Standard Error Display (outside forget password new user flow) */}
        {error && (!isForgot || !accountNotFound) && (
          <div className="mb-6 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-bold text-center">
            {error}
          </div>
        )}

        {/* FORGOT PASSWORD FORM */}
        {isForgot ? (
          !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              
              {/* Account Not Found Banner - ONLY shown in Forget Password for new users */}
              {accountNotFound && error && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold text-center space-y-2 mb-3">
                  <p className="text-red-600 font-bold">{error}</p>
                  <div className="pt-2.5 border-t border-amber-200/70 space-y-2">
                    <p className="text-slate-700 text-xs font-medium">
                      This email is not registered yet. Would you like to create a new account?
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgot(false);
                        setIsSignUp(true);
                        setError('');
                        setAccountNotFound(false);
                      }}
                      className="w-full bg-[#0284c7] hover:bg-[#0369a1] text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <span>Sign up for new account</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
              <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs mb-3">
                <button
                  type="button"
                  onClick={() => setOtpChannel('email')}
                  className={`flex-1 py-2 rounded-xl font-bold transition-all ${
                    otpChannel === 'email' ? 'bg-[#0284c7] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Email OTP
                </button>
                <button
                  type="button"
                  onClick={() => setOtpChannel('sms')}
                  className={`flex-1 py-2 rounded-xl font-bold transition-all ${
                    otpChannel === 'sms' ? 'bg-[#0284c7] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mobile SMS OTP
                </button>
              </div>

              {otpChannel === 'email' ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">Registered Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (accountNotFound) {
                          setAccountNotFound(false);
                          setError('');
                        }
                      }}
                      placeholder="user@health.com"
                      className="w-full bg-[#f1f5f9] border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 placeholder:text-slate-400"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">Registered Mobile Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value);
                        if (accountNotFound) {
                          setAccountNotFound(false);
                          setError('');
                        }
                      }}
                      placeholder="9876543210"
                      className="w-full bg-[#f1f5f9] border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 placeholder:text-slate-400"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || cooldown > 0}
                className="w-full bg-[#0284c7] hover:bg-[#0369a1] disabled:opacity-60 text-white py-3.5 rounded-2xl text-xs font-bold shadow-lg shadow-sky-500/20 transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Dispatching OTP...</span>
                  </>
                ) : cooldown > 0 ? (
                  <>
                    <Clock className="h-4 w-4 animate-pulse text-amber-300" />
                    <span>Wait {cooldown}s before resend</span>
                  </>
                ) : (
                  <span>Send Verification OTP</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsForgot(false)}
                className="w-full text-xs text-slate-600 hover:text-slate-900 font-bold pt-2 block text-center cursor-pointer"
              >
                Back to Sign In
              </button>
            </form>
          ) : (
            /* RESET PASSWORD FORM (Matching exact Light UI from Screenshot) */
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              
              {/* Ethereal Mail Inbox Link */}
              <a
                href={etherealUrl || 'https://ethereal.email/messages'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-3 rounded-2xl text-xs font-bold shadow-md shadow-emerald-500/20 transition-all w-full cursor-pointer mb-2 active:scale-95"
              >
                <Mail className="h-4 w-4" />
                <span>📬 Open Ethereal Email Inbox (View Sent Email)</span>
                <ExternalLink className="h-3.5 w-3.5 ml-1" />
              </a>

              {/* 6-Digit OTP Code Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">6-Digit OTP Code</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter OTP..."
                  className="w-full bg-[#edf4ff] border border-sky-100 rounded-2xl py-3 px-4 text-center font-mono text-sm font-extrabold tracking-widest text-slate-900 outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 placeholder:text-slate-400 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal"
                />
              </div>

              {/* New Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password..."
                    className="w-full bg-[#edf4ff] border border-sky-100 rounded-2xl pl-10 pr-10 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {/* Password Strength Meter */}
                {newPassword.length > 0 && (() => {
                  const strengthScore = [
                    newPassword.length >= 8,
                    /[A-Z]/.test(newPassword),
                    /[0-9]/.test(newPassword),
                    /[@$!%*?&]/.test(newPassword)
                  ].filter(Boolean).length;

                  const getStrengthLabel = (score) => {
                    if (score <= 1) return { label: 'WEAK', color: 'bg-red-500', text: 'text-red-500' };
                    if (score === 2) return { label: 'FAIR', color: 'bg-amber-500', text: 'text-amber-500' };
                    if (score === 3) return { label: 'GOOD', color: 'bg-[#0284c7]', text: 'text-[#0284c7]' };
                    return { label: 'STRONG', color: 'bg-emerald-500', text: 'text-emerald-600' };
                  };
                  const labelInfo = getStrengthLabel(strengthScore);

                  return (
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-500">Password Strength:</span>
                        <span className={`${labelInfo.text} font-black tracking-wider`}>{labelInfo.label}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${labelInfo.color}`}
                          style={{ width: `${(strengthScore / 4) * 100}%` }}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] font-semibold">
                        <div className="flex items-center space-x-1">
                          <span className={newPassword.length >= 8 ? "text-emerald-500 font-black" : "text-slate-400"}>✓</span>
                          <span className={newPassword.length >= 8 ? "text-slate-700" : "text-slate-400"}>Min 8 characters</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className={/[A-Z]/.test(newPassword) ? "text-emerald-500 font-black" : "text-slate-400"}>✓</span>
                          <span className={/[A-Z]/.test(newPassword) ? "text-slate-700" : "text-slate-400"}>One uppercase</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className={/[0-9]/.test(newPassword) ? "text-emerald-500 font-black" : "text-slate-400"}>✓</span>
                          <span className={/[0-9]/.test(newPassword) ? "text-slate-700" : "text-slate-400"}>One number</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className={/[@$!%*?&]/.test(newPassword) ? "text-emerald-500 font-black" : "text-slate-400"}>✓</span>
                          <span className={/[@$!%*?&]/.test(newPassword) ? "text-slate-700" : "text-slate-400"}>One special char</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Confirm New Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Confirm New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password..."
                    className="w-full bg-white border border-slate-200 rounded-2xl pl-10 pr-10 py-3 text-xs text-slate-900 font-semibold outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0284c7] hover:bg-[#0369a1] text-white py-3.5 rounded-2xl text-xs font-bold shadow-lg shadow-sky-500/20 transition-all cursor-pointer"
              >
                Verify & Reset Password
              </button>
            </form>
          )
        ) : (
          /* LOGIN & SIGNUP FORM */
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-[#f1f5f9] border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 placeholder:text-slate-400"
                />
              </div>
            )}

            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Mobile Number (SMS Notifications)</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="9876543210"
                    className="w-full bg-[#f1f5f9] border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 placeholder:text-slate-400"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@health.com"
                  className="w-full bg-[#f1f5f9] border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700 block">Password</label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => setIsForgot(true)}
                    className="text-[11px] text-[#0284c7] hover:underline font-bold cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#f1f5f9] border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs text-slate-900 font-semibold outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 placeholder:text-slate-400"
                />
              </div>
              {isSignUp && password.length > 0 && (() => {
                const strengthScore = [
                  password.length >= 8,
                  /[A-Z]/.test(password),
                  /[0-9]/.test(password),
                  /[@$!%*?&]/.test(password)
                ].filter(Boolean).length;

                const getStrengthLabel = (score) => {
                  if (score <= 1) return { label: 'Weak', color: 'bg-red-500', text: 'text-red-500' };
                  if (score === 2) return { label: 'Fair', color: 'bg-amber-500', text: 'text-amber-500' };
                  if (score === 3) return { label: 'Good', color: 'bg-[#0284c7]', text: 'text-[#0284c7]' };
                  return { label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-600' };
                };
                const labelInfo = getStrengthLabel(strengthScore);

                return (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">Password Strength:</span>
                      <span className={`${labelInfo.text} font-black uppercase`}>{labelInfo.label}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${labelInfo.color}`}
                        style={{ width: `${(strengthScore / 4) * 100}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] font-semibold text-slate-500">
                      <div className="flex items-center space-x-1">
                        <span className={password.length >= 8 ? "text-emerald-500 font-bold" : "text-slate-400"}>✓</span>
                        <span>Min 8 characters</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className={/[A-Z]/.test(password) ? "text-emerald-500 font-bold" : "text-slate-400"}>✓</span>
                        <span>One uppercase</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className={/[0-9]/.test(password) ? "text-emerald-500 font-bold" : "text-slate-400"}>✓</span>
                        <span>One number</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className={/[@$!%*?&]/.test(password) ? "text-emerald-500 font-bold" : "text-slate-400"}>✓</span>
                        <span>One special char</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0284c7] hover:bg-[#0369a1] text-white py-3.5 rounded-2xl text-xs font-bold shadow-lg shadow-sky-500/20 transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* Bottom Switch */}
        <div className="mt-6 border-t border-slate-200/80 pt-5 text-center">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setIsForgot(false);
            }}
            className="text-xs text-slate-700 hover:text-slate-900 font-bold cursor-pointer transition-colors"
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
}
