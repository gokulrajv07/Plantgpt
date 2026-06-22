import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { ShieldCheck, ShieldAlert, Calendar, Server } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const [healthStatus, setHealthStatus] = useState('checking');

  // Map path to human-readable titles
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard Analytics';
      case '/documents': return 'Document Library';
      case '/chat': return 'AI-Powered RAG Chatbot';
      case '/search': return 'Knowledge Search Explorer';
      default: return 'IKIP Hub';
    }
  };

  // Poll server health state on mount
  useEffect(() => {
    const checkServerHealth = async () => {
      try {
        const res = await axios.get('/api/health');
        if (res.data && res.data.status === 'healthy') {
          setHealthStatus('online');
        } else {
          setHealthStatus('degraded');
        }
      } catch (error) {
        console.error('Health check failed:', error);
        setHealthStatus('offline');
      }
    };

    checkServerHealth();
    const interval = setInterval(checkServerHealth, 30000); // check health every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Format today's date
  const getFormattedDate = () => {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date().toLocaleDateString(undefined, options);
  };

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-darkCard/50 border-b border-darkBorder/20 backdrop-blur-sm sticky top-0 z-10">
      {/* Dynamic Title */}
      <div>
        <h2 className="text-lg font-bold text-white tracking-wide">{getPageTitle()}</h2>
      </div>

      {/* Action / Information Bar */}
      <div className="flex items-center gap-6">
        {/* Date Display */}
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 font-medium">
          <Calendar size={14} className="text-primaryCyan" />
          <span>{getFormattedDate()}</span>
        </div>

        {/* System Health Check Indicator */}
        <div className="flex items-center gap-2">
          {healthStatus === 'online' && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 text-xs font-semibold">
              <ShieldCheck size={12} className="animate-pulse" />
              <span>Core Server Online</span>
            </div>
          )}
          {healthStatus === 'degraded' && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/40 text-amber-400 border border-amber-900/40 text-xs font-semibold">
              <ShieldAlert size={12} />
              <span>Degraded Service</span>
            </div>
          )}
          {healthStatus === 'offline' && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/40 text-red-400 border border-red-900/40 text-xs font-semibold">
              <ShieldAlert size={12} />
              <span>Server Offline</span>
            </div>
          )}
          {healthStatus === 'checking' && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-slate-400 border border-slate-800 text-xs font-semibold">
              <Server size={12} className="animate-spin" />
              <span>Checking Core...</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
