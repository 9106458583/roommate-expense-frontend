import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader } from '@/components/ui/loader';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import './LoginForm.css';

export function LoginForm() {
  const { signIn, signUp, loading } = useAuth();
  const { toast } = useToast();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [resetUsername, setResetUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [errors, setErrors] = useState({ username: '', password: '', resetUsername: '', newPassword: '', confirmPassword: '' });

  const validateField = (field: string, value: string) => {
    switch (field) {
      case 'username': case 'resetUsername':
        if (!value.trim()) return 'Username is required';
        if (value.length < 3) return 'Username must be at least 3 characters';
        if (!/^[a-zA-Z]+$/.test(value)) return 'Username can only contain letters';
        return '';
      case 'password': case 'newPassword':
        return !value ? 'Password is required' : isSignUp && value.length < 8 ? 'Password must be at least 8 characters' : '';
      case 'confirmPassword':
        return !value ? 'Please confirm password' : value !== newPassword ? 'Passwords do not match' : '';
      default: return '';
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    setErrors(prev => ({ ...prev, [field]: validateField(field, value) }));
    switch (field) {
      case 'username': setUsername(value); break;
      case 'password': setPassword(value); break;
      case 'resetUsername': setResetUsername(value); break;
      case 'newPassword': setNewPassword(value); break;
      case 'confirmPassword': setConfirmPassword(value); break;
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const ue = validateField('resetUsername', resetUsername);
    const pe = validateField('newPassword', newPassword);
    const ce = validateField('confirmPassword', confirmPassword);
    setErrors(prev => ({ ...prev, resetUsername: ue, newPassword: pe, confirmPassword: ce }));
    if (ue || pe || ce) return;
    setIsResetting(true);
    try {
      const res = await fetch('http://localhost:4000/api/auth/reset-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: resetUsername, newPassword })
      });
      if (res.ok) {
        toast({ title: 'Success', description: 'Password reset successfully!' });
        setShowForgotPassword(false); setResetUsername(''); setNewPassword(''); setConfirmPassword('');
      } else {
        const d = await res.json();
        if (d.message.includes('Username')) setErrors(p => ({ ...p, resetUsername: d.message }));
        else if (d.message.includes('Password')) setErrors(p => ({ ...p, newPassword: d.message }));
        else setErrors(p => ({ ...p, resetUsername: d.message }));
      }
    } catch { setErrors(p => ({ ...p, resetUsername: 'Network error occurred' })); }
    finally { setIsResetting(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ue = validateField('username', username);
    const pe = validateField('password', password);
    setErrors(prev => ({ ...prev, username: ue, password: pe }));
    if (ue || pe) return;
    setIsSubmitting(true);
    try {
      const { error } = isSignUp ? await signUp(username, password) : await signIn(username, password);
      if (error) {
        if (error.message.includes('Username')) setErrors(p => ({ ...p, username: error.message }));
        else if (error.message.includes('Password')) setErrors(p => ({ ...p, password: error.message }));
        else setErrors(p => ({ ...p, username: error.message }));
      } else {
        toast({ title: 'Success', description: isSignUp ? 'Account created successfully!' : 'Signed in successfully!' });
      }
    } catch (err) { setErrors(p => ({ ...p, username: err instanceof Error ? err.message : 'An error occurred' })); }
    finally { setIsSubmitting(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0fdf4' }}>
      <Loader size="lg" />
    </div>
  );

  return (
    <div className="lf-root">

      {/* ── Background Layers ── */}
      <div className="lf-bg-wash" />

      {/* Glowing orbs */}
      <div className="lf-orb lf-orb-1" />
      <div className="lf-orb lf-orb-2" />
      <div className="lf-orb lf-orb-3" />
      <div className="lf-orb lf-orb-4" />

      {/* Pulsing rings from center */}
      <div className="lf-ring lf-ring-1" />
      <div className="lf-ring lf-ring-2" />
      <div className="lf-ring lf-ring-3" />

      {/* Animated grid */}
      <div className="lf-grid" />

      {/* Moving dots */}
      <div className="lf-dots" />

      {/* Diagonal shimmer */}
      <div className="lf-shimmer" />

      {/* Floating geometric outlines */}
      <div className="lf-shapes">
        <div className="lf-shape lf-shape-1" />
        <div className="lf-shape lf-shape-2 sq" />
        <div className="lf-shape lf-shape-3" />
        <div className="lf-shape lf-shape-4 sq" />
        <div className="lf-shape lf-shape-5" />
        <div className="lf-shape lf-shape-6 sq" />
        <div className="lf-shape lf-shape-7" />
        <div className="lf-shape lf-shape-8 sq" />
        <div className="lf-shape lf-shape-9" />
        <div className="lf-shape lf-shape-10" />
      </div>

      {/* ── Form Panel ── */}
      <div className="lf-panel">

        {/* Brand */}
        <div className="lf-brand">
          <div className="lf-brand-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="lf-brand-name">Split</span>
        </div>

        <div className="lf-card">
          <div className="lf-card-rule" />
          <div className="lf-card-body">

            {showForgotPassword ? (
              <>
                <h2 className="lf-card-title">Reset Password</h2>
                <p className="lf-card-sub">Enter your credentials to set a new password</p>
                <form onSubmit={handleForgotPassword}>
                  <div className="lf-field">
                    <label className="lf-label">Username</label>
                    <input type="text" value={resetUsername} onChange={e => handleFieldChange('resetUsername', e.target.value)}
                      disabled={isResetting} placeholder="Enter your username"
                      className={`lf-input${errors.resetUsername ? ' lf-input-err' : ''}`} />
                    {errors.resetUsername && <p className="lf-err">⚠ {errors.resetUsername}</p>}
                  </div>

                  <div className="lf-field">
                    <label className="lf-label">New Password</label>
                    <input type="password" value={newPassword} onChange={e => handleFieldChange('newPassword', e.target.value)}
                      disabled={isResetting} placeholder="Enter new password"
                      className={`lf-input${errors.newPassword ? ' lf-input-err' : ''}`} />
                    {errors.newPassword && <p className="lf-err">⚠ {errors.newPassword}</p>}
                  </div>
                  <div className="lf-field">
                    <label className="lf-label">Confirm Password</label>
                    <input type="password" value={confirmPassword} onChange={e => handleFieldChange('confirmPassword', e.target.value)}
                      disabled={isResetting} placeholder="Confirm new password"
                      className={`lf-input${errors.confirmPassword ? ' lf-input-err' : ''}`} />
                    {errors.confirmPassword && <p className="lf-err">⚠ {errors.confirmPassword}</p>}
                  </div>
                  <button type="submit" className="lf-btn-primary" disabled={isResetting}>
                    {isResetting ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</> : 'Reset Password'}
                  </button>
                  <button type="button" className="lf-btn-ghost" onClick={() => setShowForgotPassword(false)} disabled={isResetting}>← Return to sign in</button>
                </form>
              </>
            ) : (
              <>
                <h2 className="lf-card-title">{isSignUp ? 'Create an Account' : 'Welcome Back'}</h2>
                <p className="lf-card-sub">{isSignUp ? 'Complete the form below to register' : 'Enter your credentials to continue'}</p>
                <form onSubmit={handleSubmit}>
                  <div className="lf-field">
                    <label className="lf-label">Username</label>
                    <input type="text" value={username} onChange={e => handleFieldChange('username', e.target.value)}
                      disabled={isSubmitting} placeholder="e.g. johnsmith"
                      className={`lf-input${errors.username ? ' lf-input-err' : ''}`} />
                    {errors.username && <p className="lf-err">⚠ {errors.username}</p>}
                  </div>
                  <div className="lf-field">
                    <div className="lf-field-hdr">
                      <label className="lf-label">Password</label>
                      {!isSignUp && <button type="button" className="lf-forgot" onClick={() => setShowForgotPassword(true)} disabled={isSubmitting}>Forgot password?</button>}
                    </div>
                    <input type="password" value={password} onChange={e => handleFieldChange('password', e.target.value)}
                      disabled={isSubmitting} placeholder="••••••••••"
                      className={`lf-input${errors.password ? ' lf-input-err' : ''}`} />
                    {errors.password && <p className="lf-err">⚠ {errors.password}</p>}
                  </div>
                  <button type="submit" className="lf-btn-primary" disabled={isSubmitting}>
                    {isSubmitting
                      ? <><Loader2 className="w-4 h-4 animate-spin" /> {isSignUp ? 'Creating Account…' : 'Signing In…'}</>
                      : isSignUp ? 'Create Account' : 'Sign In'}
                  </button>
                </form>
                <div className="lf-divider"><div className="lf-divider-line" /><span className="lf-divider-text">or</span><div className="lf-divider-line" /></div>
                <button type="button" className="lf-btn-outline" onClick={() => setIsSignUp(!isSignUp)} disabled={isSubmitting}>
                  {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Register"}
                </button>

              </>
            )}
          </div>
          <div className="lf-card-foot"><p>© 2026 SPLIT · Expense Management Platform</p></div>
        </div>
      </div>
    </div>
  );
}