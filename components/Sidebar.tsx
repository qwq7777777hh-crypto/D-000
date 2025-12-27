
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AppView } from '../types';
import { useGeneData } from '../context/GeneContext';
import { playPianoNote } from '../utils/audio';

const Sidebar: React.FC = () => {
  const { currentView, setView } = useGeneData();
  const [rotationTrigger, setRotationTrigger] = useState<{ [key: string]: number }>({});

  const navItems = [
    { view: AppView.ENCODING, label: 'INPUT.sys', sub: '基因编码', icon: '◈', freq: 329.63 },
    { view: AppView.DATABASE, label: 'DATA.db', sub: '数据库', icon: '▦', freq: 392.00 },
    { view: AppView.SPECTRAL, label: 'SCAN.spec', sub: '涌现之弦', icon: '≋', freq: 493.88 },
  ];

  const handleNavClick = (view: AppView, freq: number) => {
    setRotationTrigger(prev => ({
      ...prev,
      [view]: (prev[view] || 0) + 360
    }));
    if (view !== currentView) playPianoNote(freq);
    setView(view);
  };

  return (
    /* 修改：响应式定位。md 以上在右侧居中，md 以下在底部铺满 */
    <div className="fixed bottom-0 md:bottom-auto md:right-6 left-0 md:left-auto md:top-1/2 md:-translate-y-1/2 w-full md:w-auto h-24 md:h-auto flex flex-row md:flex-col items-center justify-around md:justify-center md:space-y-16 z-50 bg-black/60 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-t md:border-t-0 border-purple-900/40 px-4 md:px-0">
      <div className="absolute h-full w-[1px] bg-gradient-to-b from-transparent via-purple-900/50 to-transparent -z-10 hidden md:block" />
      
      {navItems.map((item) => {
        const isActive = currentView === item.view;
        const baseRotation = isActive ? 0 : 45;
        const currentRotation = (rotationTrigger[item.view] || 0) + baseRotation;
        
        return (
          <button
            key={item.view}
            onClick={() => handleNavClick(item.view, item.freq)}
            className={`relative group flex flex-col items-center transition-all duration-500 outline-none ${
              isActive ? 'scale-110' : 'scale-100'
            }`}
          >
            {isActive && (
              <div className="absolute inset-0 bg-purple-500/30 blur-[20px] rounded-full animate-pulse md:blur-[30px]" />
            )}
            
            <div className={`relative w-10 h-10 md:w-14 md:h-14 flex items-center justify-center transition-all duration-500 ${
              isActive ? 'text-white' : 'text-purple-700 hover:text-purple-400'
            }`}>
              <motion.div 
                animate={{ rotate: currentRotation }}
                transition={{ type: "spring", stiffness: 1800, damping: 35, mass: 0.5 }}
                className={`w-full h-full border flex items-center justify-center transition-all duration-500 ${
                isActive 
                  ? 'bg-purple-600/20 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.6)]' 
                  : 'bg-black/40 border-purple-900'
              }`}>
                <motion.span 
                  animate={{ rotate: isActive ? 0 : -45 }}
                  transition={{ type: "spring", stiffness: 1800, damping: 35 }}
                  className={`text-lg md:text-2xl transition-transform duration-500 ${isActive ? 'scale-110' : ''}`}
                >
                  {item.icon}
                </motion.span>
              </motion.div>
            </div>
            
            <div className={`mt-2 md:mt-5 flex flex-col items-center pointer-events-none transition-all duration-300 ${
              isActive ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-1'
            }`}>
              <span className={`text-[8px] md:text-[10px] font-bold tracking-widest uppercase ${
                isActive ? 'text-purple-300 text-glow' : 'text-purple-900'
              }`}>
                {item.label}
              </span>
              <span className={`text-[6px] md:text-[8px] mt-0.5 tracking-tighter opacity-60 hidden md:block ${
                isActive ? 'text-purple-400' : 'text-purple-900'
              }`}>
                [{item.sub}]
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default Sidebar;
