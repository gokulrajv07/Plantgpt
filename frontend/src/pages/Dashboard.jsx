import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import StatCard from '../components/StatCard';
import { 
  FileText, 
  Settings, 
  ShieldAlert, 
  Wrench,
  Search,
  ArrowRight,
  TrendingUp,
  Inbox
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [equipmentSearch, setEquipmentSearch] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('/api/dashboard');
        setStats(res.data);
      } catch (error) {
        console.error('Failed to retrieve dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-8 space-y-8 animate-pulse">
        {/* Stats Row Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-darkCard/50 border border-darkBorder/40 rounded-2xl"></div>
          ))}
        </div>
        {/* Body Row Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-96 bg-darkCard/50 border border-darkBorder/40 rounded-2xl lg:col-span-1"></div>
          <div className="h-96 bg-darkCard/50 border border-darkBorder/40 rounded-2xl lg:col-span-2"></div>
        </div>
      </div>
    );
  }

  // Handle empty state
  const hasDocs = stats && stats.totalDocuments > 0;

  // Chart styling colors
  const CHART_COLORS = ['#3b82f6', '#06b6d4', '#f59e0b', '#ef4444', '#64748b'];

  const filteredEquipment = stats?.equipmentMentions?.filter(item => 
    item.toLowerCase().includes(equipmentSearch.toLowerCase())
  ) || [];

  return (
    <div className="p-8 space-y-8">
      {/* 1. Header welcome */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Overview</h1>
          <p className="text-xs text-slate-400 font-medium">Real-time index status, maintenance alerts, and plant procedures</p>
        </div>
        <Link to="/documents" className="btn-primary py-2.5">
          <span>Manage Library</span>
          <ArrowRight size={16} />
        </Link>
      </div>

      {!hasDocs ? (
        /* Empty Dashboard State */
        <div className="glass-panel rounded-3xl p-16 flex flex-col items-center justify-center text-center max-w-4xl mx-auto space-y-6">
          <div className="h-16 w-16 rounded-2xl bg-slate-800/60 border border-slate-700 flex items-center justify-center text-slate-400">
            <Inbox size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">No Document Data Found</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Your analytics dashboard is empty because no industrial documents have been indexed yet. Upload manual PDFs, guides, or records to populate metrics.
            </p>
          </div>
          <Link to="/documents" className="btn-primary px-6 py-3 font-semibold">
            <span>Upload First Manual</span>
          </Link>
        </div>
      ) : (
        /* Populated Dashboard State */
        <>
          {/* 2. Key Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="Total Documents" 
              value={stats.totalDocuments} 
              icon={FileText} 
              description="Uploaded manuals & files" 
              gradientClass="bg-gradient-to-tr from-blue-600 to-indigo-600"
            />
            <StatCard 
              title="Equipment Mentions" 
              value={stats.equipmentMentions.length} 
              icon={Settings} 
              description="Identified tagged machinery" 
              gradientClass="bg-gradient-to-tr from-cyan-600 to-teal-600"
            />
            <StatCard 
              title="Maintenance Actions" 
              value={stats.maintenanceRecords.length} 
              icon={Wrench} 
              description="Extracted guidelines" 
              gradientClass="bg-gradient-to-tr from-amber-600 to-orange-600"
            />
            <StatCard 
              title="Safety Procedures" 
              value={stats.safetyProcedures.length} 
              icon={ShieldAlert} 
              description="LOTO, PPE & regulations" 
              gradientClass="bg-gradient-to-tr from-rose-600 to-red-600"
            />
          </div>

          {/* 3. Analytics Charts & Equipment */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pie Chart: Document Categories */}
            <div className="glass-panel rounded-2xl p-6 flex flex-col h-96">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400 mb-4">Category Distribution</h3>
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.categoryDistribution}
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {stats.categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#121829', borderColor: '#1e293b', borderRadius: '8px', color: '#fff' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Equipment mentions explorer */}
            <div className="glass-panel rounded-2xl p-6 flex flex-col h-96 lg:col-span-2">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400">Identified Equipment Grid</h3>
                <div className="relative w-full sm:w-60">
                  <Search size={14} className="absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search equipment tags..."
                    value={equipmentSearch}
                    onChange={(e) => setEquipmentSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-xs glass-input"
                  />
                </div>
              </div>
              
              {/* Equipment Grid Chips */}
              <div className="flex-1 overflow-y-auto pr-1">
                {filteredEquipment.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs">
                    No matching equipment tags.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {filteredEquipment.map((eq, index) => (
                      <div 
                        key={index} 
                        className="px-4 py-3 rounded-xl bg-slate-900/40 border border-darkBorder/40 flex items-center justify-between group hover:border-primaryCyan/40 hover:bg-slate-900/80 transition-all duration-200"
                      >
                        <div className="overflow-hidden">
                          <p className="text-xs font-semibold text-slate-100 truncate group-hover:text-primaryCyan transition-colors">{eq}</p>
                          <p className="text-[10px] text-slate-500 tracking-wider">TAG-{index + 100}</p>
                        </div>
                        <Settings size={14} className="text-slate-600 group-hover:rotate-45 group-hover:text-primaryCyan transition-all duration-300" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. Recent Activity and Maintenance Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Recent Uploads Table */}
            <div className="glass-panel rounded-2xl p-6 lg:col-span-2 overflow-hidden flex flex-col">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400 mb-4">Recent Uploads Activity</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-darkBorder/50 text-slate-500 font-semibold uppercase">
                      <th className="py-3 px-4">Title</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Size</th>
                      <th className="py-3 px-4">Uploaded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentActivity.map((activity) => (
                      <tr 
                        key={activity._id} 
                        className="border-b border-darkBorder/30 hover:bg-slate-900/20 text-slate-300 transition-colors"
                      >
                        <td className="py-3 px-4 font-semibold text-slate-200 flex items-center gap-2">
                          <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                            activity.fileType === 'pdf' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                            activity.fileType === 'docx' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                            activity.fileType === 'xlsx' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                          }`}>
                            {activity.fileType}
                          </span>
                          <span className="truncate max-w-[200px]" title={activity.title}>{activity.title}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            activity.category === 'Safety' ? 'bg-rose-950/20 text-rose-400 border-rose-900/30' :
                            activity.category === 'Maintenance' ? 'bg-amber-950/20 text-amber-400 border-amber-900/30' :
                            activity.category === 'Operations' ? 'bg-cyan-950/20 text-cyan-400 border-cyan-900/30' :
                            activity.category === 'Technical' ? 'bg-indigo-950/20 text-indigo-400 border-indigo-900/30' :
                            'bg-slate-900 text-slate-400 border-slate-800'
                          }`}>
                            {activity.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {(activity.fileSize / 1024).toFixed(1)} KB
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Safety Alerts Panel */}
            <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                  <ShieldAlert size={16} className="text-rose-500" />
                  <span>Procedural Controls</span>
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  These safety rules and maintenance workflows have been successfully identified within the indexed manual databases.
                </p>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {stats.safetyProcedures.slice(0, 4).map((rule, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-rose-950/10 border border-rose-900/20 flex gap-2.5">
                      <div className="h-2 w-2 rounded-full bg-rose-500 shrink-0 mt-1.5 animate-pulse"></div>
                      <span className="text-[11px] font-semibold text-slate-300 line-clamp-2">{rule}</span>
                    </div>
                  ))}
                  {stats.safetyProcedures.length === 0 && (
                    <div className="text-center text-xs text-slate-500 py-6">
                      No safety guidelines extracted yet.
                    </div>
                  )}
                </div>
              </div>

              <Link to="/chat" className="btn-secondary text-xs w-full py-2.5">
                <span>Query safety chatbot</span>
                <ArrowRight size={14} />
              </Link>
            </div>

          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
