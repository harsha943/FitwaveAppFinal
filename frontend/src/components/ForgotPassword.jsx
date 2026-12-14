import React, { useState } from 'react';
import axios from 'axios';
import { Mail, KeyRound, CheckCircle2, ArrowLeft, Loader } from 'lucide-react';

export default function ForgotPassword({ onBackToLogin }) {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/auth/forgot-password', { email });
      if (res.data.success) {
        setSuccess('If an account exists, a reset code was sent.');
        setStep(2);
        // For dev purposes, if the backend sends it back
        if (res.data.devOtp) {
          console.log("DEV OTP:", res.data.devOtp);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error requesting reset code');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/auth/reset-password', { email, otp, newPassword });
      if (res.data.success) {
        setSuccess('Password reset successfully!');
        setStep(3);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error resetting password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div className="auth-logo">
            <div className="logo-icon"><KeyRound size={28} color="#00e5ff" /></div>
            <h2>FitWave</h2>
          </div>
          <h3 style={{ fontSize: '24px', color: '#f8fafc', marginBottom: '8px' }}>
            {step === 1 ? 'Forgot Password' : step === 2 ? 'Reset Password' : 'All Done!'}
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            {step === 1 ? 'Enter your email to receive a reset code.' : step === 2 ? 'Enter the code and your new password.' : 'You can now log in with your new password.'}
          </p>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success" style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '8px', marginBottom: '20px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>{success}</div>}

        {step === 1 && (
          <form onSubmit={handleRequestOtp}>
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <button type="submit" className="btn-cyan w-100 mt-2" disabled={loading}>
              {loading ? <Loader className="spin" size={18} /> : 'Send Reset Code'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label>Reset Code (OTP)</label>
              <div className="input-with-icon">
                <KeyRound size={18} className="input-icon" />
                <input
                  type="text"
                  placeholder="Enter 4-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>New Password</label>
              <div className="input-with-icon">
                <KeyRound size={18} className="input-icon" />
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <button type="submit" className="btn-cyan w-100 mt-2" disabled={loading}>
              {loading ? <Loader className="spin" size={18} /> : 'Confirm New Password'}
            </button>
          </form>
        )}

        {step === 3 && (
          <button onClick={onBackToLogin} className="btn-cyan w-100 mt-2">
            Return to Login
          </button>
        )}

        <div className="auth-footer" style={{ marginTop: '24px', textAlign: 'center' }}>
          <button onClick={onBackToLogin} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ArrowLeft size={14} /> Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
