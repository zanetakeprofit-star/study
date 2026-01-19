
import React, { useState, useEffect } from 'react';
import { Timer, BarChart3, Settings, Apple } from 'lucide-react';
import TimerView from './components/TimerView';
import AnalyticsView from './components/AnalyticsView';
import { View } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('timer');

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-5xl flex justify-between items-center mb-12">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-[#1D1D1F] rounded-xl flex items-center justify-center shadow-lg shadow-black/10">
             <Apple className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">FocusApple</h1>
        </div>
        
        <nav className="glass rounded-full p-1.5 flex gap-1 shadow-sm border border-gray-100/50">
          <button 
            onClick={() => setCurrentView('timer')}
            className={`px-6 py-2 rounded-full transition-all duration-300 flex items-center gap-2 ${
              currentView === 'timer' 
              ? 'bg-white shadow-md text-black' 
              : 'text-gray-500 hover:text-black'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span className="text-sm font-medium">Timer</span>
          </button>
          <button 
            onClick={() => setCurrentView('analytics')}
            className={`px-6 py-2 rounded-full transition-all duration-300 flex items-center gap-2 ${
              currentView === 'analytics' 
              ? 'bg-white shadow-md text-black' 
              : 'text-gray-500 hover:text-black'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span className="text-sm font-medium">Insights</span>
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <button className="w-10 h-10 glass rounded-full flex items-center justify-center hover:scale-110 transition-transform">
            <Settings className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-5xl flex-1 flex flex-col items-center">
        {currentView === 'timer' ? <TimerView /> : <AnalyticsView />}
      </main>

      {/* Footer / Info */}
      <footer className="mt-auto py-8 text-gray-400 text-sm font-light">
        Designed with care for deep work.
      </footer>
    </div>
  );
};

export default App;
