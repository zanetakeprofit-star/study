
import React from 'react';
import { FocusStatus } from '../types';
import { Sparkles, Activity, AlertCircle } from 'lucide-react';

interface EvaluationModalProps {
  onComplete: (status: FocusStatus) => void;
}

const EvaluationModal: React.FC<EvaluationModalProps> = ({ onComplete }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-white/40 backdrop-blur-3xl animate-in fade-in duration-500">
      <div className="w-full max-w-lg glass bg-white/80 p-10 rounded-[40px] shadow-2xl shadow-black/10 border border-white/50 text-center animate-scale-up">
        <div className="mb-10">
          <h2 className="text-3xl font-semibold tracking-tight mb-3">Great work.</h2>
          <p className="text-gray-500">How would you describe your focus during this session?</p>
        </div>

        <div className="grid gap-4">
          <button
            onClick={() => onComplete(FocusStatus.DEEP_FLOW)}
            className="flex items-center gap-4 p-6 rounded-[24px] bg-white border border-gray-100 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all group"
          >
            <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
              <Sparkles className="w-7 h-7" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-lg">{FocusStatus.DEEP_FLOW}</h3>
              <p className="text-sm text-gray-400">Pure focus, zero distractions.</p>
            </div>
          </button>

          <button
            onClick={() => onComplete(FocusStatus.STEADY)}
            className="flex items-center gap-4 p-6 rounded-[24px] bg-white border border-gray-100 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all group"
          >
            <div className="w-14 h-14 rounded-2xl bg-yellow-50 flex items-center justify-center text-yellow-500 group-hover:scale-110 transition-transform">
              <Activity className="w-7 h-7" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-lg">{FocusStatus.STEADY}</h3>
              <p className="text-sm text-gray-400">Consistent effort, some lapses.</p>
            </div>
          </button>

          <button
            onClick={() => onComplete(FocusStatus.DISTRACTED)}
            className="flex items-center gap-4 p-6 rounded-[24px] bg-white border border-gray-100 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all group"
          >
            <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-lg">{FocusStatus.DISTRACTED}</h3>
              <p className="text-sm text-gray-400">Struggled to stay on task.</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EvaluationModal;
