
import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, Legend 
} from 'recharts';
import { Download, Calendar, TrendingUp, History, Clock, Tag, Zap } from 'lucide-react';
import { getSessions, exportToCSV } from '../services/storage';
import { FocusStatus, TimeOfDay, FocusSession } from '../types';
import { COLORS, calculateEfficiency } from '../constants';

type TimeRange = 'Day' | 'Week' | 'Month';

const AnalyticsView: React.FC = () => {
  const [range, setRange] = useState<TimeRange>('Week');
  const sessions = useMemo(() => getSessions(), []);

  const filteredSessions = useMemo(() => {
    const now = new Date();
    return sessions.filter(s => {
      const date = new Date(s.timestamp);
      if (range === 'Day') return date.toDateString() === now.toDateString();
      if (range === 'Week') {
        const diff = now.getTime() - date.getTime();
        return diff < 7 * 24 * 60 * 60 * 1000;
      }
      if (range === 'Month') {
        const diff = now.getTime() - date.getTime();
        return diff < 30 * 24 * 60 * 60 * 1000;
      }
      return true;
    });
  }, [sessions, range]);

  const totalTime = filteredSessions.reduce((acc, curr) => acc + curr.duration, 0);
  const efficiencyScore = useMemo(() => calculateEfficiency(filteredSessions), [filteredSessions]);

  const timeOfDayData = useMemo(() => {
    const periods = {
      [TimeOfDay.MORNING]: 0,
      [TimeOfDay.AFTERNOON]: 0,
      [TimeOfDay.EVENING]: 0,
    };
    filteredSessions.forEach(s => {
      periods[s.period] += s.duration;
    });
    return Object.entries(periods).map(([name, value]) => ({ name, value }));
  }, [filteredSessions]);

  const statusData = useMemo(() => {
    const statuses = {
      [FocusStatus.GRADE_A]: 0,
      [FocusStatus.GRADE_B]: 0,
      [FocusStatus.GRADE_C]: 0,
      [FocusStatus.GRADE_D]: 0,
    };
    filteredSessions.forEach(s => {
      statuses[s.status] += 1;
    });
    return Object.entries(statuses).map(([name, value]) => ({ name, value }));
  }, [filteredSessions]);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + 
           d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-full space-y-10 animate-scale-up pb-20">
      {/* Top Section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="glass p-1 rounded-2xl flex gap-1 shadow-sm border border-gray-100">
          {(['Day', 'Week', 'Month'] as TimeRange[]).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-6 py-2 rounded-xl text-sm font-medium transition-all ${
                range === r ? 'bg-white shadow text-black' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        
        <button 
          onClick={() => exportToCSV(sessions)}
          className="flex items-center gap-2 px-6 py-3 bg-[#1D1D1F] text-white rounded-2xl hover:bg-black transition-colors shadow-lg shadow-black/10 active:scale-95"
        >
          <Download className="w-4 h-4" />
          <span className="text-sm font-medium">Export CSV</span>
        </button>
      </div>

      {/* Main Efficiency Index (Quantification) */}
      <div className="glass p-10 rounded-[48px] border border-white/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Zap className="w-48 h-48" />
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-[0.2em] mb-3">Efficiency Index</p>
          <h2 className="text-6xl font-black tracking-tight mb-2">
            {efficiencyScore}<span className="text-2xl text-gray-300 ml-1">pts</span>
          </h2>
          <p className="text-gray-500 max-w-sm">
            {efficiencyScore >= 90 ? "Peak focus maintained. Exceptional performance." :
             efficiencyScore >= 75 ? "Strong output. You're in a great rhythm." :
             efficiencyScore >= 55 ? "Moderate focus. Room for deeper concentration." :
             totalTime > 0 ? "Fragmented session. Focus on removing distractions." : "Begin your first session to track efficiency."}
          </p>
        </div>

        <div className="flex gap-8 items-center border-t md:border-t-0 md:border-l border-gray-100 pt-8 md:pt-0 md:pl-12">
          <div className="text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Time</p>
            <p className="text-2xl font-bold">{totalTime}<span className="text-xs text-gray-400 ml-0.5">m</span></p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Sessions</p>
            <p className="text-2xl font-bold">{filteredSessions.length}</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass p-8 rounded-[32px] border border-white/40 shadow-sm">
          <div className="flex items-center gap-2 mb-8">
            <Calendar className="w-5 h-5 text-gray-400" />
            <h4 className="font-semibold text-lg tracking-tight">Time Distribution</h4>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeOfDayData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 11}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 11}} />
                <Tooltip 
                  cursor={{fill: '#f9fafb'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)'}}
                />
                <Bar dataKey="value" fill={COLORS.PRIMARY} radius={[6, 6, 6, 6]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-8 rounded-[32px] border border-white/40 shadow-sm">
          <div className="flex items-center gap-2 mb-8">
            <TrendingUp className="w-5 h-5 text-gray-400" />
            <h4 className="font-semibold text-lg tracking-tight">Focus Grade Mix</h4>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.name as FocusStatus]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)'}} />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* History Section */}
      <div className="glass p-8 rounded-[32px] border border-white/40 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-gray-400" />
            <h4 className="font-semibold text-lg tracking-tight">Recent Sessions</h4>
          </div>
          <span className="text-xs text-gray-400 font-medium">Showing latest {Math.min(filteredSessions.length, 10)}</span>
        </div>

        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredSessions.length === 0 ? (
            <div className="text-center py-10 text-gray-400 italic font-light">
              No data for this period.
            </div>
          ) : (
            filteredSessions.slice(0, 10).map((session) => (
              <div 
                key={session.id} 
                className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-gray-100/50 hover:bg-white transition-all"
              >
                <div className="flex items-center gap-4">
                  <div 
                    className="w-1.5 h-10 rounded-full" 
                    style={{ backgroundColor: COLORS[session.status] }}
                  />
                  <div>
                    <h5 className="text-sm font-bold">{session.status}</h5>
                    <div className="flex items-center gap-3 mt-0.5">
                      <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                        <Clock className="w-3 h-3" />
                        {formatDate(session.timestamp)}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                        <Tag className="w-3 h-3" />
                        {session.mode}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold tabular-nums">{session.duration}</span>
                  <span className="text-[10px] text-gray-400 ml-1 font-bold uppercase">min</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
      `}</style>
    </div>
  );
};

export default AnalyticsView;
