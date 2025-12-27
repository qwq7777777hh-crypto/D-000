
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { GeneProvider, useGeneData } from './context/GeneContext';
import { AppView } from './types';
import MatrixBackground from './components/MatrixBackground';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import GeneEncoding from './views/GeneEncoding';
import DnaDatabase from './views/DnaDatabase';
import SpectralAnalysis from './views/SpectralAnalysis';
import WelcomeScreen from './components/WelcomeScreen';
import EmergenceIntro from './components/EmergenceIntro';
import CyberCat from './components/CyberCat';
import EmergenceVisualizer from './components/EmergenceVisualizer';
import { playHighTechButton } from './utils/audio';

enum IntroStage {
  WELCOME = 'WELCOME',
  EMERGENCE = 'EMERGENCE',
  COMPLETE = 'COMPLETE'
}

// 增强版科幻光标与状态指示器
const SciFiCursor: React.FC = () => {
  return (
    <div className="inline-flex items-center ml-2 md:ml-4 space-x-2 opacity-80">
      <motion.div 
        animate={{ 
          opacity: [0.2, 1, 0.2],
          height: [16, 24, 16],
          backgroundColor: ['#a855f7', '#fff', '#a855f7']
        }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        className="w-[2px] h-6 shadow-[0_0_10px_#a855f7]"
      />
      <div className="flex flex-col -space-y-0.5 font-mono">
        <span className="text-[7px] text-white/40 tracking-tighter">DATA_STREAM</span>
        <motion.span 
          animate={{ color: ['#a855f7', '#fff', '#a855f7'] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-[8px] font-bold"
        >
          L_NODE_01
        </motion.span>
      </div>
    </div>
  );
};

const AnimatedTitle: React.FC = () => {
  const title = "CELLULAR AUTOMATA";
  const letters = title.split("");

  const container: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.04, delayChildren: 0.1 * i },
    }),
  };

  const child: Variants = {
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        type: "spring",
        damping: 15,
        stiffness: 150,
      },
    },
    hidden: {
      opacity: 0,
      y: 0,
      filter: "blur(4px)",
    },
  };

  return (
    <div className="relative flex flex-col items-center md:items-start lg:items-center px-4">
      {/* 标题上部的动态边框 */}
      <div className="absolute -top-4 left-0 right-0 flex justify-between px-2 opacity-30 pointer-events-none">
        <div className="w-8 h-[1px] bg-purple-500" />
        <div className="w-2 h-[1px] bg-white animate-pulse" />
        <div className="w-8 h-[1px] bg-purple-500" />
      </div>

      <div className="flex items-center relative">
        {/* 左括号装饰 */}
        <motion.span 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 0.4 }}
          className="text-2xl md:text-5xl font-light text-purple-400 mr-2 md:mr-4 hidden sm:block"
        >
          「
        </motion.span>

        <motion.h1 
          variants={container}
          initial="hidden"
          animate="visible"
          className="relative z-10 flex overflow-hidden py-1 md:py-3"
        >
          {letters.map((letter, index) => (
            <motion.span
              key={index}
              variants={child}
              className={`text-xl xs:text-2xl sm:text-3xl md:text-6xl font-black tracking-[0.1em] sm:tracking-[0.15em] md:tracking-[0.25em] inline-block
                ${letter === " " ? "mx-1 md:mx-4" : ""}
                bg-clip-text text-transparent bg-gradient-to-b from-white via-purple-100 to-purple-700
                hover:text-glow transition-all duration-300 cursor-default
              `}
              style={{ 
                textShadow: '0 0 15px rgba(168, 85, 247, 0.5), 0 0 30px rgba(59, 130, 246, 0.3)',
                WebkitTextStroke: '0.5px rgba(255,255,255,0.05)'
              }}
            >
              {letter}
            </motion.span>
          ))}
        </motion.h1>

        {/* 右括号装饰 */}
        <motion.span 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 0.4 }}
          className="text-2xl md:text-5xl font-light text-purple-400 ml-2 md:mr-4 hidden sm:block"
        >
          」
        </motion.span>

        <SciFiCursor />
      </div>

      {/* 底部详情信息 */}
      <div className="flex items-center space-x-4 mt-[-4px] md:mt-[-8px] opacity-60">
        <div className="h-[1px] w-8 md:w-24 bg-gradient-to-r from-transparent to-purple-500/50" />
        <span className="text-[6px] md:text-[9px] text-purple-400 font-mono tracking-[0.5em] uppercase">
          Neural_Computation_Core
        </span>
        <div className="h-[1px] w-8 md:w-24 bg-gradient-to-l from-transparent to-purple-500/50" />
      </div>

      {/* 扫描激光线特效 - 增强版 */}
      <motion.div 
        animate={{ 
          top: ['-20%', '120%'],
          opacity: [0, 0.9, 0],
          scaleY: [1, 1.2, 1]
        }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent z-20 pointer-events-none shadow-[0_0_20px_#a855f7] mix-blend-screen"
      />
    </div>
  );
};

const ViewContainer: React.FC<{ onReset: () => void }> = ({ onReset }) => {
  const { currentView } = useGeneData();
  const [showInfo, setShowInfo] = useState(false);
  const [infoIndex, setInfoIndex] = useState(0);
  const [showEmergenceImmersion, setShowEmergenceImmersion] = useState(false);

  const infoTexts = [
    "元胞自动机（CA）是一种时间和空间都离散的动力系统。散布在规则网格中的每一个元胞，仅依据简单的局部规则进行同步演化，却能展现出极度复杂的全局行为。",
    "简单规则孕育复杂现象。正如康威生命游戏所展示的，即使是最基础的逻辑，在无限迭代下也能涌现出类似生命的宏大秩序与自我复制能力。",
    "冯·诺依曼最初构想的自复制机器。它是可计算性理论与复杂系统科学的交汇点，揭示了复杂性如何从最微小的有序扰动中自发生成。",
    "它不只是数学模型，更是一种哲学。数字物理学派认为，宇宙本身或许就是一个巨大的元胞自动机，在时空的网格中运行着终极的普朗克级算法。"
  ];

  const handleTitleClick = () => {
    playHighTechButton();
    if (!showInfo) {
      setInfoIndex(Math.floor(Math.random() * infoTexts.length));
    }
    setShowInfo(!showInfo);
  };

  const triggerCelebration = () => {
    setShowEmergenceImmersion(true);
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.ENCODING: return <GeneEncoding />;
      case AppView.DATABASE: return <DnaDatabase />;
      case AppView.SPECTRAL: return <SpectralAnalysis />;
      default: return <GeneEncoding />;
    }
  };

  return (
    <main className="relative z-10 w-full h-full flex flex-col md:pr-24 overflow-hidden bg-transparent">
      {/* Header */}
      <header className="fixed top-0 left-0 w-full h-24 md:h-32 px-4 md:px-12 flex justify-between items-center z-[110] pointer-events-none border-b border-purple-900/10">
        <div className="space-y-1 hidden lg:block">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]" />
            <span className="text-[8px] md:text-[10px] text-green-500 font-bold uppercase tracking-widest">SYNC: 100%</span>
          </div>
          <p className="text-[8px] md:text-[10px] text-purple-700 font-bold">NODE: CA_CENTRAL</p>
        </div>
        
        {/* 标题容器更新：增加 md:pt-20 (原 pt-10) 使标题整体下移 */}
        <div className="flex-1 md:flex-none flex flex-col items-center md:items-start lg:items-center pointer-events-auto group relative md:translate-x-[-2%] lg:translate-x-[-6%] md:pt-20 transition-all duration-500">
          <AnimatedTitle />

          <div onClick={handleTitleClick} className="mt-2 md:mt-3 flex items-center space-x-3 cursor-pointer group/sub">
             <div className="w-1 md:w-2 h-[1px] bg-purple-500 group-hover/sub:w-4 transition-all" />
             <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-[10px] md:text-[13px] font-bold tracking-[0.8em] text-purple-300 group-hover/sub:text-white transition-all drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]"
            >
              元胞自动机
            </motion.span>
            <div className="w-1 md:w-2 h-[1px] bg-purple-500 group-hover/sub:w-4 transition-all" />
          </div>

          <AnimatePresence>
            {showInfo && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                // 修改为半透明背景 bg-black/60
                className="absolute top-full mt-4 left-1/2 -translate-x-1/2 w-64 md:w-96 p-4 md:p-6 bg-black/60 backdrop-blur-2xl border border-purple-500/30 shadow-[0_0_50px_rgba(0,0,0,0.8)] z-[200]"
                style={{ clipPath: 'polygon(0 10%, 5% 0, 95% 0, 100% 10%, 100% 90%, 95% 100%, 5% 100%, 0 90%)' }}
              >
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50" />
                <p className="text-[10px] md:text-[13px] text-purple-100 leading-relaxed font-serif italic text-left">
                  {infoTexts[infoIndex]}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="text-right space-y-1 hidden sm:block">
          <div className="text-[10px] text-purple-500 font-bold font-mono">{new Date().toLocaleTimeString([], { hour12: false })}</div>
          <div className="flex space-x-1 justify-end opacity-40">
            {[1, 2, 3, 4].map(i => <div key={i} className="w-0.5 bg-purple-400" style={{ height: `${i * 2 + 6}px` }} />)}
          </div>
        </div>
      </header>
      
      {/* 视图内容容器同步优化：pt 增加到 44 确保标题下移后不与内容重叠 */}
      <div className="flex-1 flex items-center justify-center px-4 pt-36 pb-24 md:pt-48 md:pb-32 mt-0 min-h-0 overflow-hidden">
        {/* 降低了高度限制：md:max-h-[60vh] lg:max-h-[580px]，增加了宽度限制：max-w-7xl (原 6xl) */}
        <div className="w-full h-full max-w-7xl md:max-h-[60vh] lg:max-h-[580px] flex items-center justify-center transition-all duration-700">
          {renderView()}
        </div>
      </div>

      <AnimatePresence>
        {showEmergenceImmersion && (
          <EmergenceVisualizer onComplete={() => setShowEmergenceImmersion(false)} />
        )}
      </AnimatePresence>

      <CyberCat />
      <Sidebar />
      <Footer onReset={onReset} onCelebration={triggerCelebration} />
    </main>
  );
};

const App: React.FC = () => {
  const [stage, setStage] = useState<IntroStage>(IntroStage.WELCOME);
  useEffect(() => {
    if (sessionStorage.getItem('has_seen_intro_v2')) setStage(IntroStage.COMPLETE);
  }, []);
  const handleWelcomeComplete = () => setStage(IntroStage.EMERGENCE);
  const handleEmergenceComplete = () => {
    setStage(IntroStage.COMPLETE);
    sessionStorage.setItem('has_seen_intro_v2', 'true');
  };
  const handleReset = () => {
    sessionStorage.removeItem('has_seen_intro_v2');
    setStage(IntroStage.WELCOME);
  };
  return (
    <GeneProvider>
      <div className="h-screen w-screen relative overflow-hidden bg-[#050505]">
        {stage === IntroStage.WELCOME && <WelcomeScreen onComplete={handleWelcomeComplete} />}
        {stage === IntroStage.EMERGENCE && <EmergenceIntro onComplete={handleEmergenceComplete} />}
        {stage === IntroStage.COMPLETE && (
          <>
            <MatrixBackground />
            <ViewContainer onReset={handleReset} />
          </>
        )}
      </div>
    </GeneProvider>
  );
};

export default App;
