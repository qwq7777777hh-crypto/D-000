
import React, { useState, useEffect } from 'react';
import { playMechKey } from '../utils/audio';

interface FooterProps {
  onReset?: () => void;
  onCelebration?: () => void;
}

const Footer: React.FC<FooterProps> = ({ onReset, onCelebration }) => {
  const [integrity, setIntegrity] = useState([80, 75, 90, 85, 95]);

  useEffect(() => {
    const interval = setInterval(() => {
      setIntegrity(prev => prev.map(v => Math.max(30, Math.min(100, v + (Math.random() - 0.5) * 10))));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleResetClick = () => {
    playMechKey();
    if (onReset) onReset();
  };

  const handleEmergenceClick = () => {
    if (onCelebration) onCelebration();
  };

  return (
    <div className="fixed bottom-0 left-0 w-[calc(100%-6rem)] h-12 bg-black/80 backdrop-blur-xl border-t border-purple-900/40 flex items-center justify-between px-8 text-[10px] text-purple-600 z-40">
      <div className="flex items-center space-x-8 overflow-hidden h-full">
        {/* Terminal ID Label with Return Function */}
        <div 
          onClick={handleResetClick}
          className="flex items-center space-x-2 shrink-0 cursor-pointer group hover:bg-purple-900/20 transition-all px-2 -ml-2 rounded"
        >
          <div className="w-1 h-3 bg-purple-500 shadow-[0_0_8px_#a855f7] group-hover:scale-y-125 transition-transform" />
          <div className="flex flex-col">
            <div className="border border-purple-500/30 px-2 py-0.5 font-bold text-purple-400 bg-purple-900/10 tracking-tighter flex items-center">
              TERMINAL_A1
              <span className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity text-[8px] text-purple-300">↩ BACK</span>
            </div>
          </div>
        </div>

        {/* System Broadcast Message */}
        <div className="flex items-center h-full space-x-4">
          <div className="h-4 w-px bg-purple-900/40" />
          <div 
            onClick={handleEmergenceClick}
            className="flex items-center space-x-3 group cursor-pointer"
          >
            <span className="text-[7px] text-purple-700 font-bold tracking-widest border border-purple-900/30 px-1.5 py-0.5 rounded-sm">PHILOSOPHY_CORE</span>
            <div className="flex items-baseline space-x-2">
              <span className="text-purple-400 font-bold tracking-[0.1em] transition-all group-hover:text-white group-hover:text-glow">
                涌现: 算法逻辑的无声觉醒。
              </span>
              <span className="text-[8px] text-purple-900 font-bold opacity-40 group-hover:opacity-100 transition-opacity">/ EMERGENCE: THE SILENT AWAKENING /</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-12 shrink-0">
        <div className="flex items-center space-x-3">
          <span className="text-purple-800 font-bold tracking-widest text-[9px]">UPLINK_STABILITY</span>
          <div className="flex items-end space-x-0.5 h-3">
            {integrity.map((v, i) => (
              <div 
                key={i} 
                className="bg-purple-500/80 w-[2px] transition-all duration-500" 
                style={{ 
                  height: `${v}%`,
                  boxShadow: v > 70 ? '0 0 5px #a855f7' : 'none',
                  opacity: v / 100
                }} 
              />
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-3 font-bold tracking-[0.3em] text-purple-500/60 border-l border-purple-900/30 pl-8">
          <span className="text-[8px] text-purple-900">NODE_ID:</span>
          <span className="text-purple-400">0x24F_NEXUS</span>
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.03]">
        <div className="w-full h-[1px] bg-purple-400 animate-[scan_4s_linear_infinite]" />
      </div>
      
      <style>{`
        @keyframes scan {
          from { transform: translateY(0); }
          to { transform: translateY(48px); }
        }
      `}</style>
    </div>
  );
};

export default Footer;
