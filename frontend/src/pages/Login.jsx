import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, Mail, Cpu, AlertCircle } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all credentials.');
      setLoading(false);
      return;
    }

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      navigate('/');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-darkBg px-4 overflow-hidden">
      {/* Decorative ambient background glows */}
      <div className="ambient-glow -top-20 -left-20 bg-primaryBlue/20"></div>
      <div className="ambient-glow -bottom-20 -right-20 bg-accentViolet/20"></div>

      {/* Main glass login card */}
      <div className="w-full max-w-md p-8 rounded-3xl glass-panel relative z-10 space-y-8 animate-float">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-xl bg-gradient-to-tr from-primaryBlue to-primaryCyan flex items-center justify-center text-white shadow-glow-cyan">
            <Cpu size={24} />
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Welcome Back</h2>
          <p className="text-xs text-slate-400 font-medium">Access your Industrial Knowledge Hub Dashboard</p>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-950/40 text-red-400 border border-red-900/40 text-xs font-medium animate-pulse">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="email"
                placeholder="operator@plant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 glass-input py-3"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Security Password</label>
            <div className="relative">
              <KeyRound size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 glass-input py-3"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 btn-primary font-bold tracking-wide"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
            ) : (
              'Sign In to Platform'
            )}
          </button>
        </form>

        {/* Footer Navigation */}
        <div className="text-center">
          <p className="text-xs text-slate-400">
            Don't have a security profile?{' '}
            <Link to="/register" className="text-primaryCyan hover:text-primaryBlue font-semibold transition-colors">
              Create account
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
