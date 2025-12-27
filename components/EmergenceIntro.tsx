
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SacredMelody, playSacredInitiation, playMechKey } from '../utils/audio';
import { useGeneData } from '../context/GeneContext';
import { AppView } from '../types';

interface EmergenceIntroProps {
  onComplete: () => void;
}

const EmergenceIntro: React.FC<EmergenceIntroProps> = ({ onComplete }) => {
  const [stage, setStage] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const melodyRef = useRef<SacredMelody | null>(null);
  const { setView } = useGeneData();

  const sections = [
    {
      title: "什么是「涌现」？",
      subtitle: "WHAT IS EMERGENCE?",
      content: "从简单的规则中，诞生出不可预测的宏大秩序。一个字节也许微小，但当它们在算法中发生相变，便成为了「秩序」本身。"
    },
    {
      title: "从混沌到秩序",
      subtitle: "FROM CHAOS TO ORDER",
      content: "在这里，你的每一个按键都在模拟元胞的繁衍与寂灭。这是逻辑的生物学，是代码的进化论。"
    }
  ];

  useEffect(() => {
    melodyRef.current = new SacredMelody();
    melodyRef.current.start();
    const timer = setInterval(() => {
      setStage(prev => {
        if (prev >= sections.length - 1) {
          clearInterval(timer);
          setTimeout(() => setIsFinished(true), 3500);
          return prev;
        }
        return prev + 1;
      });
    }, 4500);
    return () => {
      clearInterval(timer);
      if (melodyRef.current) melodyRef.current.stop();
    };
  }, []);

  const handleFinalAction = () => {
    playSacredInitiation();
    if (melodyRef.current) melodyRef.current.stop();
    // Explicitly set view to ENCODING
    setView(AppView.ENCODING);
    onComplete();
  };

  const handleSkip = () => {
    playMechKey();
    if (melodyRef.current) melodyRef.current.stop();
    setView(AppView.ENCODING);
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#050505] flex flex-col items-center justify-center p-8 overflow-hidden font-mono select-none">
      
      {/* Prominent Skip Button with Effects */}
      <motion.button 
        onClick={handleSkip}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="absolute top-10 right-10 z-[300] group flex items-center space-x-2 px-3 py-1.5 bg-purple-950/20 border border-purple-500/30 hover:border-purple-400 transition-all hover:bg-purple-900/40 overflow-hidden"
      >
        <motion.div 
          animate={{ x: ['-100%', '200%'] }} 
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-400/25 to-transparent skew-x-12" 
        />
        <span className="relative z-10 text-[10px] text-purple-400 group-hover:text-white transition-colors tracking-widest font-bold">SKIP_INTRO</span>
        <motion.span 
          animate={{ x: [0, 3, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="relative z-10 text-sm group-hover:text-white group-hover:text-glow"
        >
          ⏭
        </motion.span>
      </motion.button>

      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-purple-500/10 rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-purple-500/10 rounded-full" />
        <motion.div animate={{ y: [-100, 100], opacity: [0, 0.4, 0] }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} className="absolute left-[10%] text-[10px] text-purple-900 leading-loose">Φ = 1.618033988...<br/>e = 2.718281828...<br/>π = 3.141592653...<br/>Δ = 4.669201609...</motion.div>
      </div>
      <div className="relative mb-24 w-64 h-64 flex items-center justify-center">
        <motion.div animate={{ rotate: 360, scale: isFinished ? 1.4 : [1, 1.05, 1] }} transition={{ rotate: { duration: 30, repeat: Infinity, ease: "linear" }, scale: { duration: 3, repeat: Infinity } }} className="absolute inset-0 border-2 border-purple-500/20 rounded-full border-t-purple-500/40" />
        <motion.div animate={{ rotate: -360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} className="absolute inset-4 border border-purple-800/10 rounded-full border-b-purple-400/30" />
        <motion.div animate={isFinished ? { scale: [1, 1.2, 1], filter: 'brightness(1.5)' } : {}} transition={{ duration: 4, repeat: Infinity }} className="w-4 h-4 bg-white rounded-full shadow-[0_0_20px_#fff,0_0_40px_#a855f7] z-10" />
        {[0, 1, 2, 3].map(i => (
          <motion.div key={i} animate={{ rotate: 360 }} transition={{ duration: 6 + i * 2, repeat: Infinity, ease: "linear" }} className="absolute inset-[-40px]"><div className="w-1 h-1 bg-purple-400 rounded-full shadow-[0_0_5px_#a855f7] absolute top-0 left-1/2" /></motion.div>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div key={stage} initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(10px)' }} transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }} className="max-w-3xl text-center space-y-6">
            <div className="space-y-1"><h2 className="text-4xl md:text-5xl font-bold tracking-[0.2em] text-white text-glow">{sections[stage].title}</h2><p className="text-[10px] text-purple-500 tracking-[0.6em] font-bold uppercase opacity-60">{sections[stage].subtitle}</p></div>
            <div className="w-12 h-[1px] bg-purple-500/30 mx-auto" /><p className="text-lg md:text-xl text-purple-200/80 leading-relaxed tracking-wide font-light max-w-2xl mx-auto px-4">{sections[stage].content}</p>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9, filter: 'blur(20px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 2, ease: "easeOut" }} className="flex flex-col items-center">
            <button onClick={handleFinalAction} className="group relative px-12 py-6 overflow-hidden transition-all active:scale-95">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-purple-500/40 group-hover:border-purple-500 transition-all" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-purple-500/40 group-hover:border-purple-500 transition-all" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-purple-500/40 group-hover:border-purple-500 transition-all" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-purple-500/40 group-hover:border-purple-500 transition-all" />
              <div className="relative px-8 py-4 bg-purple-500/5 border border-purple-500/20 backdrop-blur-sm group-hover:bg-purple-500/10 group-hover:border-purple-400 transition-all shadow-[0_0_20px_rgba(168,85,247,0.05)] group-hover:shadow-[0_0_40px_rgba(168,85,247,0.2)]">
                <div className="flex flex-col items-center space-y-2"><span className="text-2xl font-bold tracking-[0.5em] text-white text-glow">进入创世</span><span className="text-[10px] font-bold tracking-[0.8em] text-purple-400 uppercase">INITIATE CREATION</span></div>
              </div>
              <motion.div animate={{ x: ['-100%', '200%'] }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }} className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 pointer-events-none" />
            </button>
            <motion.p animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 4, repeat: Infinity }} className="mt-8 text-[9px] text-purple-700 tracking-[0.4em] font-bold uppercase">Neural Link Optimized... Ready for creation phase</motion.p>
          </motion.div>
        )}
      </AnimatePresence>
      {!isFinished && (
        <div className="absolute bottom-24 flex flex-col items-center space-y-4">
          <div className="w-64 h-[1px] bg-purple-900/20 relative"><motion.div initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 11, ease: "linear" }} className="h-full bg-gradient-to-r from-purple-800 via-purple-400 to-purple-200 shadow-[0_0_5px_rgba(168,85,247,0.5)]" /></div>
          <div className="text-[8px] text-purple-800 font-bold uppercase tracking-[0.4em]">Processing Emergence Stage... {stage + 1}/2</div>
        </div>
      )}
    </div>
  );
};

export default EmergenceIntro;
