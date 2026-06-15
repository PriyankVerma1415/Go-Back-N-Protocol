import React from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { BarChart3, Activity, AlertTriangle, RefreshCw } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const stats = useSimulationStore(s => s.stats);

  const StatBox = ({ label, value, icon, colorClass }: { label: string, value: number, icon: React.ReactNode, colorClass: string }) => (
    <div className="bg-dark-bg p-4 rounded-xl border border-white/5 flex items-center justify-between shadow-sm">
      <div className="flex flex-col">
        <span className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">{label}</span>
        <span className={`text-2xl font-mono font-bold ${colorClass}`}>{value}</span>
      </div>
      <div className={`p-3 rounded-full bg-dark-panel ${colorClass} opacity-80`}>
        {icon}
      </div>
    </div>
  );

  return (
    <div className="w-80 border-l border-white/10 bg-dark-panel flex flex-col z-30">
      <div className="p-4 border-b border-white/10 bg-dark-panel/80 sticky top-0 backdrop-blur-md">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Activity className="text-accent-blue" size={20} />
          Live Statistics
        </h2>
      </div>

      <div className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
        <StatBox 
          label="Data Sent" 
          value={stats.sent} 
          icon={<BarChart3 size={24} />} 
          colorClass="text-accent-blue"
        />
        
        <StatBox 
          label="Delivered" 
          value={stats.delivered} 
          icon={<Activity size={24} />} 
          colorClass="text-success-green"
        />

        <StatBox 
          label="Data Lost" 
          value={stats.lost} 
          icon={<AlertTriangle size={24} />} 
          colorClass="text-error-red"
        />

        <StatBox 
          label="ACKs Lost" 
          value={stats.acksLost} 
          icon={<AlertTriangle size={24} />} 
          colorClass="text-error-red"
        />

        <StatBox 
          label="Retransmissions" 
          value={stats.retransmissions} 
          icon={<RefreshCw size={24} />} 
          colorClass="text-retransmit-purple"
        />

        {/* Throughput Calculation */}
        <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-accent-blue/10 to-transparent border border-accent-blue/20">
            <h3 className="text-sm font-semibold text-accent-blue mb-2">Efficiency</h3>
            <div className="flex items-end gap-2">
                <span className="text-3xl font-mono font-bold text-white">
                    {stats.sent > 0 ? Math.round((stats.delivered / stats.sent) * 100) : 0}%
                </span>
                <span className="text-sm text-slate-400 mb-1">Success Rate</span>
            </div>
            
            <div className="w-full bg-dark-bg h-2 mt-3 rounded-full overflow-hidden">
                <div 
                    className="bg-accent-blue h-full transition-all duration-500" 
                    style={{ width: `${stats.sent > 0 ? (stats.delivered / stats.sent) * 100 : 0}%` }}
                />
            </div>
        </div>

      </div>
    </div>
  );
};
