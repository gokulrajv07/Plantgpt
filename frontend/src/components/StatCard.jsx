import React from 'react';

const StatCard = ({ title, value, icon: Icon, description, gradientClass }) => {
  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden transition-all duration-300 hover:-translate-y-[2px] hover:border-slate-700/60 group">
      {/* Background Glow Ring */}
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full opacity-[0.03] group-hover:scale-125 transition-transform duration-500 ${gradientClass}`}></div>
      
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <p className="text-slate-400 text-xs font-semibold tracking-wider uppercase">{title}</p>
          <h3 className="text-3xl font-extrabold text-white tracking-tight">{value}</h3>
          {description && (
            <p className="text-[11px] text-slate-400 font-medium">{description}</p>
          )}
        </div>
        
        <div className={`p-3.5 rounded-xl text-white ${gradientClass} shadow-lg shadow-black/10`}>
          <Icon size={20} className="group-hover:rotate-6 transition-transform" />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
