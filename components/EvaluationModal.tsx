
import React from 'react';
import { FocusStatus } from '../types';
import { Crown, Star, Coffee, AlertTriangle } from 'lucide-react';

interface EvaluationModalProps {
  onComplete: (status: FocusStatus) => void;
}

const EvaluationModal: React.FC<EvaluationModalProps> = ({ onComplete }) => {
  const options = [
    { 
      id: FocusStatus.GRADE_A, 
      label: '100 pts', 
      desc: 'Deep Flow', 
      sub: 'Zero distractions, full immersion.', 
      color: 'bg-green-50 text-green-500',
      icon: <Crown className="w-7 h-7" />
    },
    { 
      id: FocusStatus.GRADE_B, 
      label: '80 pts', 
      desc: 'Steady Focus', 
      sub: 'Strong momentum, minor drifts.', 
      color: 'bg-blue-50 text-blue-500',
      icon: <Star className="w-7 h-7" />
    },
    { 
      id: FocusStatus.GRADE_C, 
      label: '60 pts', 
      desc: 'Resilient', 
      sub: 'Battled distractions to finish.', 
      color: 'bg-yellow-50 text-yellow-500',
      icon: <Coffee className="w-7 h-7" />
    },
    { 
      id: FocusStatus.GRADE_D, 
      label: '40 pts', 
      desc: 'Fragmented', 
      sub: 'Heavy distractions, low output.', 
      color: 'bg-red-50 text-red-500',
      icon: <AlertTriangle className="w-7 h-7" />
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-white/40 backdrop-blur-3xl animate-in fade-in duration-500">
      <div className="w-full max-w-xl glass bg-white/80 p-10 rounded-[48px] shadow-2xl shadow-black/10 border border-white/50 text-center animate-scale-up">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight mb-2">Session Complete</h2>
          <p className="text-gray-500">Quantify your focus for this session.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onComplete(opt.id)}
              className="flex flex-col items-center gap-3 p-6 rounded-[32px] bg-white border border-gray-100 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all group"
            >
              <div className={`w-14 h-14 rounded-2xl ${opt.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                {opt.icon}
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">{opt.label}</h3>
                <p className="text-xs font-medium text-gray-400 mt-1">{opt.desc}</p>
                <p className="text-[10px] text-gray-300 mt-1 italic leading-tight hidden md:block">{opt.sub}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EvaluationModal;
