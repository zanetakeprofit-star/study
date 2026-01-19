
import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, Legend 
} from 'recharts';
import { Download, Calendar, TrendingUp, History, Clock, Tag } from 'lucide-react';
import { getSessions, exportToCSV } from '../services/storage';
import { FocusStatus, TimeOfDay, FocusSession } from '../types';
import { COLORS } from '../constants';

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
      [FocusStatus.DEEP_FLOW]: 0,
      [FocusStatus.STEADY]: 0,
      [FocusStatus.DISTRACTED]: 0,
    };
    filteredSessions.forEach(s => {
      statuses[s.status] += 1;
    });
    return Object.entries(statuses).map(([name, value]) => ({ name, value }));
  }, [filteredSessions]);

  const totalTime = filteredSessions.reduce((acc, curr) => acc + curr.duration, 0);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + 
           d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-full space-y-10 animate-scale-up pb-20">
      {/* Top Section: Range & Export */}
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-8 rounded-[32px] border border-white/40 shadow-sm">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mb-3">Total Time</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-bold tracking-tight">{totalTime}</h3>
            <span className="text-gray-400 font-light">minutes</span>
          </div>
        </div>
        <div className="glass p-8 rounded-[32px] border border-white/40 shadow-sm">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mb-3">Completed</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-bold tracking-tight">{filteredSessions.length}</h3>
            <span className="text-gray-400 font-light">sessions</span>
          </div>
        </div>
        <div className="glass p-8 rounded-[32px] border border-white/40 shadow-sm">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mb-3">Focus Score</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-bold tracking-tight text-blue-500">
              {filteredSessions.length > 0 
                ? Math.round((filteredSessions.filter(s => s.status !== FocusStatus.DISTRACTED).length / filteredSessions.length) * 100)
                : 0}%
            </h3>
            <span className="text-gray-400 font-light">quality</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass p-8 rounded-[32px] border border-white/40 shadow-sm">
          <div className="flex items-center gap-2 mb-8">
            <Calendar className="w-5 h-5 text-gray-400" />
            <h4 className="font-semibold text-lg tracking-tight">Focus by Period</h4>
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
            <h4 className="font-semibold text-lg tracking-tight">Quality Mix</h4>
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
              No sessions found for this period.
            </div>
          ) : (
            filteredSessions.slice(0, 10).map((session) => (
              <div 
                key={session.id} 
                className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-gray-100/50 hover:bg-white transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div 
                    className="w-1.5 h-10 rounded-full" 
                    style={{ backgroundColor: COLORS[session.status] }}
                  />
                  <div>
                    <h5 className="text-sm font-semibold">{session.status}</h5>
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
