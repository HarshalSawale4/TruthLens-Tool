
import React from 'react';
import { ThinkingStep } from '../types';
import { Brain, Search, Database, CheckCircle, Loader2, Zap, Microscope, FileSearch, Eye } from 'lucide-react';

interface ThinkingPanelProps {
  steps: ThinkingStep[];
  isActive: boolean;
}

const ThinkingPanel: React.FC<ThinkingPanelProps> = ({ steps, isActive }) => {
  const getIcon = (type: ThinkingStep['type']) => {
    switch (type) {
      case 'extraction': return <Database className="w-5 h-5 text-blue-400" />;
      case 'searching': return <Search className="w-5 h-5 text-purple-400" />;
      case 'gap-analysis': return <Microscope className="w-5 h-5 text-yellow-400" />;
      case 'deep-dive': return <Zap className="w-5 h-5 text-orange-400" />;
      case 'analyzing': return <FileSearch className="w-5 h-5 text-pink-400" />;
      case 'visual-analysis': return <Eye className="w-5 h-5 text-cyan-400" />;
      case 'completing': return <CheckCircle className="w-5 h-5 text-green-400" />;
      default: return <Loader2 className="w-5 h-5 animate-spin" />;
    }
  };

  return (
    <div className="flex flex-col h-full glass-card rounded-2xl overflow-hidden border-l border-white/10">
      <div className="p-4 border-b border-white/10 bg-white/5 flex items-center gap-2">
        <Brain className="w-5 h-5 text-indigo-400" />
        <h2 className="font-semibold text-lg tracking-tight">Recursive Thought Signatures</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {steps.length === 0 && (
          <div className="text-gray-500 text-center py-10 italic text-sm">
            {isActive ? "Initializing recursive agent..." : "Awaiting input analysis..."}
          </div>
        )}
        
        {steps.map((step, idx) => (
          <div key={step.id} className="relative pl-8 animate-in fade-in slide-in-from-left-4 duration-500">
            {idx !== steps.length - 1 && (
              <div className="absolute left-[10px] top-6 bottom-[-24px] w-px bg-white/10" />
            )}
            <div className="absolute left-0 top-0">
              {getIcon(step.type)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-200">{step.message}</p>
              <p className="text-[10px] text-gray-500 mt-1">
                {new Date(step.timestamp).toLocaleTimeString([], { second: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        
        {isActive && steps.length > 0 && steps[steps.length - 1].type !== 'completing' && (
          <div className="flex items-center gap-3 pl-8">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            <span className="text-xs text-indigo-400 animate-pulse">Deep Research Loop Active...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ThinkingPanel;
