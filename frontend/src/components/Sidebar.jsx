import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  MessageSquare, 
  Search, 
  LogOut, 
  Cpu, 
  ShieldAlert,
  HardDrive
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Documents', path: '/documents', icon: FileText },
    { name: 'AI Chatbot', path: '/chat', icon: MessageSquare },
    { name: 'Knowledge Search', path: '/search', icon: Search }
  ];

  return (
    <aside className="w-64 h-screen sticky top-0 flex flex-col bg-darkCard/80 border-r border-darkBorder/40 backdrop-blur-md z-10">
      {/* Brand Logo Header */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-darkBorder/30">
        <div className="p-2 rounded-lg bg-gradient-to-tr from-primaryBlue to-primaryCyan shadow-glow-cyan text-white">
          <Cpu size={20} className="animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight text-white flex items-center gap-1.5">
            IKIP <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-primaryCyan/20 text-primaryCyan border border-primaryCyan/30">RAG</span>
          </h1>
          <p className="text-[10px] text-slate-400 tracking-wider uppercase font-medium">Industrial Intelligence</p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-2.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 group
                ${isActive 
                  ? 'bg-gradient-to-r from-primaryBlue/20 to-primaryCyan/10 text-primaryCyan border-l-4 border-primaryCyan' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-l-4 border-transparent'
                }
              `}
            >
              <Icon size={18} className="transition-transform group-hover:scale-105" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Profile Details & Logout */}
      <div className="p-4 border-t border-darkBorder/30 space-y-4">
        {user && (
          <div className="flex items-center gap-3 p-2 rounded-xl bg-darkBg/60 border border-darkBorder/30">
            <div className="h-10 w-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-primaryCyan text-lg uppercase shadow-inner">
              {user.username.slice(0, 2)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-100 truncate">{user.username}</p>
              <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-950/20 font-medium text-sm transition-all duration-200 group border-l-4 border-transparent"
        >
          <LogOut size={18} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
