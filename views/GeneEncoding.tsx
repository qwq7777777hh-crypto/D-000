
import React, { useState } from 'react';
import HUDFrame from '../components/HUDFrame';
import { useGeneData } from '../context/GeneContext';
import { AppView } from '../types';
import { playHighTechButton } from '../utils/audio';

const GeneEncoding: React.FC = () => {
  const [text, setText] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const { addEntry, setView } = useGeneData();

  const handleInitiate = () => {
    if (!text.trim()) return;
    playHighTechButton();
    addEntry(text);
    setIsSuccess(true);
    setTimeout(() => {
      setView(AppView.DATABASE);
    }, 1500);
  };

  return (
    <HUDFrame 
      title="GENE ENCODING [基因编码]" 
      subtitle="GLOBAL_SYNCHRONIZATION_UPLINK_READY"
      compact={true}
      className="md:translate-x-12" // 调整偏移量，使框体整体左移一点
    >
      <div className="flex-1 flex flex-col justify-between py-1 md:py-2 min-h-0 w-full overflow-hidden">
        {/* 输入区域容器：min-h 控制，防止极端挤压 */}
        <div className="relative border border-purple-900/50 p-2 md:p-3 bg-black/40 shadow-inner transition-all focus-within:border-purple-500 w-full overflow-hidden flex-1 flex flex-col min-h-[140px] md:min-h-0">
          <div className="absolute -top-1 -left-1 w-2 h-2 bg-purple-500" />
          <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-purple-500" />
          
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-full bg-transparent border-none text-purple-400 placeholder:text-purple-900 focus:outline-none resize-none font-mono text-xs sm:text-sm md:text-base leading-relaxed overflow-y-auto"
            placeholder="ENTER GENETIC SEQUENCE... [输入基因序列...]"
          />
        </div>

        {/* 按钮区域：固定高度，确保在底部可见 */}
        <div className="mt-2 md:mt-4 w-full shrink-0">
          <button
            onClick={handleInitiate}
            disabled={!text.trim() || isSuccess}
            className={`w-full group relative h-10 md:h-14 overflow-hidden transition-all duration-500 border-2 ${
              isSuccess 
                ? 'bg-green-500/20 border-green-500' 
                : 'bg-purple-900/20 border-purple-500 hover:bg-purple-800/40'
            }`}
          >
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
               <div className="w-full h-full bg-gradient-to-r from-transparent via-purple-400 to-transparent skew-x-12 translate-x-[-100%] group-hover:animate-[btnScan_2s_infinite]" />
            </div>
            
            <span className={`relative z-10 text-[9px] sm:text-xs md:text-sm font-bold tracking-[0.1em] sm:tracking-[0.2em] md:tracking-[0.4em] transition-all duration-300 ${isSuccess ? 'text-green-400' : 'text-purple-300'}`}>
              {isSuccess ? 'DECODE SUCCESSFUL' : '「 INITIATE GENE LOCK 」'}
            </span>
          </button>
        </div>

        {/* 状态面板：移动端紧凑布局 */}
        <div className="mt-2 md:mt-4 grid grid-cols-2 gap-2 md:gap-3 w-full text-[6px] xs:text-[7px] md:text-[8px] shrink-0">
          <div className="border border-purple-900/50 p-1 md:p-2 bg-black/20 flex flex-col justify-center min-w-0">
            <p className="text-purple-700 font-bold mb-0.5 truncate uppercase">NET_STATUS:</p>
            <div className="flex items-center space-x-1 md:space-x-2">
              <div className={`w-1 h-1 rounded-full shrink-0 ${isSuccess ? 'bg-green-500 animate-pulse' : 'bg-purple-500'}`} />
              <p className={`truncate ${isSuccess ? 'text-green-400' : 'text-purple-400'}`}>
                {isSuccess ? 'LINKED' : 'READY'}
              </p>
            </div>
          </div>
          <div className="border border-purple-900/50 p-1 md:p-2 bg-black/20 flex flex-col justify-center min-w-0">
            <p className="text-purple-700 font-bold mb-0.5 truncate uppercase">NODE:</p>
            <div className="flex items-center space-x-1 md:space-x-2">
              <div className="w-1 h-1 bg-purple-900 rounded-full shrink-0" />
              <p className="text-purple-800 italic animate-pulse truncate">0x24F_NEXUS</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes btnScan {
          0% { transform: translateX(-100%) skewX(-12deg); }
          100% { transform: translateX(200%) skewX(-12deg); }
        }
      `}</style>
    </HUDFrame>
  );
};

export default GeneEncoding;
