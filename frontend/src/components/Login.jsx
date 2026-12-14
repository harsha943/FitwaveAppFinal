import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LogIn,
  UserPlus,
  Dumbbell,
  Mail,
  Lock,
  User,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Zap,
  ShieldCheck
} from 'lucide-react';

export default function Login({ onLoginSuccess, onBackToHome, onNavigateForgot, initialIsLogin = true }) {
  const [isLogin, setIsLogin] = useState(initialIsLogin);
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');

  // Multi-step registration state: 'form' | 'otp'
  const [registerStep, setRegisterStep] = useState('form');
  const [resendTimer, setResendTimer] = useState(0);

  // Status & Feedback
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Resend Countdown Timer
  useEffect(() => {
    let timer = null;
    if (resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [resendTimer]);

  // Step 1: Request OTP via Brevo SMTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!name.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/auth/send-otp', {
        email: email.trim().toLowerCase(),
        name: name.trim()
      });

      if (response.data.success) {
        setRegisterStep('otp');
        setResendTimer(60); // 60 seconds cooldown
        if (response.data.emailFailed && response.data.devOtp) {
          // Email delivery failed (e.g. IP not whitelisted) — show code on screen
          setOtp(response.data.devOtp);
          setInfoMessage(`⚠️ Email delivery failed. Your code is: ${response.data.devOtp} (auto-filled)`);
        } else {
          setInfoMessage(`Security code sent to ${email}. Check your inbox or spam folder.`);
        }
      } else {
        setError(response.data.message || 'Failed to send verification code');
      }
    } catch (err) {
      console.error('Error sending OTP:', err);
      setError(err.response?.data?.message || 'Error connecting to Brevo SMTP service. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP & Complete Registration
  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!otp.trim() || otp.trim().length !== 4) {
      setError('Please enter the full 4-digit verification code');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/auth/verify-register', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        otp: otp.trim()
      });

      if (response.data.success) {
        onLoginSuccess(response.data.token, response.data.user);
      } else {
        setError(response.data.message || 'Verification failed');
      }
    } catch (err) {
      console.error('Registration verification error:', err);
      setError(err.response?.data?.message || 'Invalid or expired verification code');
    } finally {
      setLoading(false);
    }
  };

  // Standard Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', {
        email: email.trim().toLowerCase(),
        password
      });

      if (response.data.success) {
        onLoginSuccess(response.data.token, response.data.user);
      } else {
        setError(response.data.message || 'Authentication failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP code
  const handleResendCode = async () => {
    if (resendTimer > 0 || loading) return;
    setError('');
    setInfoMessage('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/send-otp', {
        email: email.trim().toLowerCase(),
        name: name.trim()
      });

      if (response.data.success) {
        setResendTimer(60);
        setInfoMessage('New verification code sent to your email.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '24px',
      background: 'radial-gradient(circle at 50% 30%, rgba(0, 229, 255, 0.08) 0%, transparent 60%), #050811'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '440px',
        background: 'rgba(10, 16, 30, 0.95)',
        border: '1px solid rgba(0, 229, 255, 0.25)',
        borderRadius: '24px',
        padding: '36px 30px',
        textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 229, 255, 0.2)'
      }}>
        {/* Back to Home / Back to Step 1 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          {registerStep === 'otp' && !isLogin ? (
            <button
              onClick={() => {
                setRegisterStep('form');
                setError('');
                setInfoMessage('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <ArrowLeft size={14} /> Back to details
            </button>
          ) : (
            <button
              onClick={onBackToHome}
              style={{
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <ArrowLeft size={14} /> Home
            </button>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
            <span style={{ fontSize: '11px', color: '#10b981', fontWeight: '600' }}>Brevo SMTP Active</span>
          </div>
        </div>

        {/* FitWave Logo */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '56px',
          height: '56px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #00e5ff 0%, #0077ff 100%)',
          color: '#030712',
          marginBottom: '16px',
          boxShadow: '0 0 25px rgba(0, 229, 255, 0.45)'
        }}>
          <Zap size={28} strokeWidth={2.8} fill="#030712" />
        </div>

        <h1 style={{ fontSize: '26px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
          Fit<span style={{ color: '#00e5ff' }}>Wave</span>
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '13.5px', marginTop: '4px', marginBottom: '24px' }}>
          {isLogin
            ? 'Sign in to access your biometric OS'
            : registerStep === 'otp'
            ? 'Verify your email code'
            : 'Create your personalized athlete profile'}
        </p>

        {/* Error Alert */}
        {error && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.35)',
            borderRadius: '12px',
            color: '#f43f5e',
            padding: '12px',
            fontSize: '13px',
            marginBottom: '18px',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        {/* Info Alert */}
        {infoMessage && (
          <div style={{
            background: 'rgba(0, 229, 255, 0.12)',
            border: '1px solid rgba(0, 229, 255, 0.35)',
            borderRadius: '12px',
            color: '#00e5ff',
            padding: '12px',
            fontSize: '13px',
            marginBottom: '18px',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}>
            <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{infoMessage}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {isLogin ? (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#64748b" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-control"
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Lock size={16} color="#64748b" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-control"
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-4px' }}>
              <button 
                type="button" 
                onClick={onNavigateForgot}
                style={{ background: 'none', border: 'none', color: '#00e5ff', fontSize: '12px', cursor: 'pointer' }}>
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-cyan"
              style={{ width: '100%', padding: '13px', marginTop: '6px' }}
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />}
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            </button>
          </form>
        ) : registerStep === 'form' ? (
          /* REGISTRATION STEP 1: Details & Send OTP */
          <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ position: 'relative' }}>
              <User size={16} color="#64748b" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-control"
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#64748b" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-control"
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Lock size={16} color="#64748b" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="password"
                placeholder="Create Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-control"
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-cyan"
              style={{ width: '100%', padding: '13px', marginTop: '6px' }}
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
              <span>{loading ? 'Sending Code via Brevo SMTP...' : 'Send Verification Code'}</span>
            </button>
          </form>
        ) : (
          /* REGISTRATION STEP 2: Enter OTP Code */
          <form onSubmit={handleVerifyAndRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              background: 'rgba(0, 229, 255, 0.05)',
              border: '1px solid rgba(0, 229, 255, 0.2)',
              borderRadius: '14px',
              padding: '14px'
            }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                Recipient Email
              </div>
              <div style={{ fontSize: '14px', color: '#00e5ff', fontWeight: '700', marginTop: '2px' }}>
                {email}
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <KeyRound size={16} color="#00e5ff" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="text"
                maxLength={4}
                placeholder="Enter 4-digit OTP code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="input-control"
                style={{
                  paddingLeft: '40px',
                  letterSpacing: '10px',
                  fontSize: '22px',
                  fontWeight: '800',
                  textAlign: 'center',
                  fontFamily: 'monospace',
                  borderColor: 'rgba(0, 229, 255, 0.4)'
                }}
                required
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 4}
              className="btn-cyan"
              style={{ width: '100%', padding: '13px' }}
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              <span>{loading ? 'Verifying & Registering...' : 'Verify & Complete Account'}</span>
            </button>

            {/* Resend Code Button */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
              <span style={{ fontSize: '12.5px', color: '#94a3b8' }}>Didn't get the code?</span>
              {resendTimer > 0 ? (
                <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600' }}>
                  Resend in {resendTimer}s
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendCode}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#00e5ff',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Resend OTP
                </button>
              )}
            </div>
          </form>
        )}

        {/* Mode Switcher */}
        <div style={{ marginTop: '24px', paddingTop: '18px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <p style={{ fontSize: '13px', color: '#94a3b8' }}>
            {isLogin ? "Don't have an account yet?" : 'Already have an account?'}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setRegisterStep('form');
                setError('');
                setInfoMessage('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#00e5ff',
                fontWeight: '700',
                marginLeft: '6px',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              {isLogin ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
