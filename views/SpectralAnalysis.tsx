
import React, { useState, useEffect, useRef, useMemo } from 'react';
import HUDFrame from '../components/HUDFrame';
import { useGeneData } from '../context/GeneContext';

const SpectralAnalysis: React.FC = () => {
  const { entries, setIsGlobalPlaying } = useGeneData();
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0); 
  const [currentBitChunk, setCurrentBitChunk] = useState('00000000');
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  const currentIdxRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);
  
  const jumperRef = useRef({ x: 0, y: 0, targetY: 0, vy: 0 });

  // 将二进制流转换为字节数组供频谱显示
  const masterData = useMemo(() => {
    const fullBinary = [...entries].reverse().map(e => e.binaryStream).join('');
    if (!fullBinary) return [];
    const result: number[] = [];
    for (let i = 0; i < fullBinary.length; i += 8) {
      const byteStr = fullBinary.substring(i, i + 8);
      if (byteStr.length === 8) result.push(parseInt(byteStr, 2));
    }
    return result;
  }, [entries]);

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      setIsPlaying(false);
      setIsGlobalPlaying(false);
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, [setIsGlobalPlaying]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    if (width === 0 || height === 0) return;

    const barWidth = width < 768 ? 10 : 14;
    const barGap = width < 768 ? 4 : 6;
    const totalStep = barWidth + barGap;
    const centerX = width / 2;

    // 1. 清除画布并绘制深色背景
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);

    // 2. 绘制科幻背景网格 (找回消失的视觉基础)
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 50) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
    
    const targetOffset = currentIdxRef.current;
    setScrollOffset(targetOffset);

    // 3. 计算“跳动粒子”位置
    if (isPlaying) {
      const activeValue = masterData[Math.floor(targetOffset)] || 0;
      const targetHeight = (activeValue / 255) * (height * 0.7);
      jumperRef.current.targetY = height - targetHeight - 30;
      jumperRef.current.x = centerX;
      jumperRef.current.y += (jumperRef.current.targetY - jumperRef.current.y) * 0.3;
    } else {
      jumperRef.current.y = height;
    }

    // 4. 遍历并绘制频谱柱状图
    masterData.forEach((val, i) => {
      const x = centerX + (i - targetOffset) * totalStep - (barWidth / 2);
      if (x + barWidth < 0 || x > width) return;

      const barHeight = (val / 255) * (height * 0.7);
      const isActive = Math.abs(x + barWidth/2 - centerX) < totalStep / 2;

      if (isActive) {
        const bitStr = val.toString(2).padStart(8, '0');
        if (bitStr !== currentBitChunk) setCurrentBitChunk(bitStr);
      }

      // 柱体分段渲染
      const segments = 12;
      const segH = barHeight / segments;
      for (let s = 0; s < segments; s++) {
        const segY = height - (s + 1) * segH;
        if (isActive) {
          const hue = 280 + (s / segments) * 40;
          ctx.fillStyle = `hsla(${hue}, 100%, 70%, ${0.6 + (s / segments) * 0.4})`;
          ctx.shadowBlur = width < 768 ? 8 : 15;
          ctx.shadowColor = `hsla(${hue}, 100%, 70%, 0.8)`;
        } else {
          ctx.fillStyle = `rgba(168, 85, 247, ${0.1 + (s / segments) * 0.2})`;
          ctx.shadowBlur = 0;
        }
        ctx.fillRect(x + 1, segY + 1, barWidth - 2, segH - 2);
      }
      ctx.shadowBlur = 0;
    });

    // 5. 绘制核心播放光效
    if (isPlaying) {
      ctx.globalCompositeOperation = 'lighter';
      const jumpRadius = width < 768 ? 30 : 50;
      const grd = ctx.createRadialGradient(jumperRef.current.x, jumperRef.current.y, 0, jumperRef.current.x, jumperRef.current.y, jumpRadius);
      grd.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grd.addColorStop(0.3, 'rgba(168, 85, 247, 0.4)');
      grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(jumperRef.current.x, jumperRef.current.y, jumpRadius, 0, Math.PI * 2); ctx.fill();
      
      // 核心亮点
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(jumperRef.current.x, jumperRef.current.y, 3, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }

    // 6. 绘制中心准星线
    ctx.strokeStyle = isPlaying ? 'rgba(255, 255, 255, 0.5)' : 'rgba(168, 85, 247, 0.2)';
    ctx.setLineDash([15, 10]);
    ctx.beginPath(); ctx.moveTo(centerX, 0); ctx.lineTo(centerX, height); ctx.stroke();
    ctx.setLineDash([]);

    animationFrameRef.current = requestAnimationFrame(draw);
  };

  // 监听尺寸变化并初始化绘制循环
  useEffect(() => {
    const updateSize = () => {
      if (canvasRef.current && containerRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
      }
    };
    window.addEventListener('resize', updateSize);
    updateSize();
    animationFrameRef.current = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', updateSize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [masterData, isPlaying]);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      setIsPlaying(false);
      setIsGlobalPlaying(false);
      isPlayingRef.current = false;
      return;
    }
    if (masterData.length === 0) return;
    setIsPlaying(true);
    setIsGlobalPlaying(true);
    isPlayingRef.current = true;
    if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') await ctx.resume();
    const sequence = async () => {
      while (isPlayingRef.current && currentIdxRef.current < masterData.length) {
        const i = Math.floor(currentIdxRef.current);
        const value = masterData[i];
        const freq = 130 + (value / 255) * 550;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.3);
        currentIdxRef.current += 1;
        await new Promise(r => setTimeout(r, 125));
      }
      if (currentIdxRef.current >= masterData.length) {
        setIsPlaying(false); setIsGlobalPlaying(false); isPlayingRef.current = false; currentIdxRef.current = 0;
      }
    };
    sequence();
  };

  return (
    <HUDFrame title="EMERGENCE: STRING [涌现之弦]" subtitle="SPECTRAL_VISUALIZER" className="md:translate-x-6">
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* 控制栏 */}
        <div className="flex justify-between items-center mb-3 md:mb-5 shrink-0 px-1">
          <div className="flex space-x-4 md:space-x-12">
            <div className="text-[8px] md:text-[11px] text-purple-600 font-mono uppercase tracking-tight">
              <p className="text-purple-300 font-bold opacity-95">SYNCED_BUFFER</p>
              <p className="opacity-50">{Math.floor(scrollOffset)}/{masterData.length}</p>
            </div>
            <div className="text-[8px] md:text-[11px] text-purple-600 font-mono border-l border-purple-900/40 pl-4 md:pl-8 uppercase tracking-tight hidden xs:block">
              <p className="text-purple-300 font-bold opacity-95">BIT: {currentBitChunk}</p>
              <p className="opacity-50">0x{parseInt(currentBitChunk, 2).toString(16).toUpperCase()}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 md:space-x-4">
             <button onClick={handleTogglePlay} className={`flex items-center space-x-2 md:space-x-6 border-2 px-5 md:px-12 py-2 md:py-3 font-bold transition-all bg-transparent shadow-lg ${isPlaying ? 'border-white text-white bg-purple-900/40 shadow-white/10' : 'border-purple-600/30 text-purple-500'}`}>
              {isPlaying ? <div className="flex space-x-1"><div className="w-1.5 h-3 bg-white" /><div className="w-1.5 h-3 bg-white" /></div> : <span className="text-white text-[10px] md:text-sm">▶</span>}
              <span className="tracking-[0.2em] md:tracking-[0.6em] uppercase text-[9px] md:text-[11px]">{isPlaying ? 'SUSPEND' : 'LISTEN'}</span>
            </button>
            <button onClick={() => { currentIdxRef.current = 0; setIsPlaying(false); setIsGlobalPlaying(false); isPlayingRef.current = false; }} className="px-3 md:px-8 py-2 md:py-3 border border-purple-900/50 text-[9px] md:text-[11px] text-purple-800 hover:text-white uppercase font-bold tracking-widest transition-all">RST</button>
          </div>
        </div>

        {/* 核心 Canvas 容器：增加 min-h 确保不被挤压消失 */}
        <div ref={containerRef} className="flex-1 relative border border-purple-900/30 bg-black rounded-sm overflow-hidden min-h-[260px] md:min-h-0 shadow-inner">
          <canvas ref={canvasRef} className="w-full h-full block" />
          
          <div className="absolute top-3 left-3 text-[7px] md:text-[9px] text-purple-900 font-bold space-y-1 pointer-events-none uppercase tracking-widest bg-black/50 p-1.5 rounded-sm">
            <div className="flex items-center space-x-1.5"><div className="w-2.5 h-0.5 bg-white shadow-[0_0_5px_white]" /> <span className="text-white/70">READ_NODE</span></div>
            <div className="flex items-center space-x-1.5"><div className="w-2.5 h-2.5 bg-purple-900/50 border border-purple-700/50" /> <span className="text-purple-800">DATA_FIELD</span></div>
          </div>
        </div>

        {/* 底部进度条 */}
        <div className="mt-4 md:mt-8 flex flex-col space-y-1.5 md:space-y-3 shrink-0 pb-2 px-1">
          <input 
            type="range" 
            min="0" 
            max={Math.max(0, masterData.length - 1)} 
            value={Math.floor(scrollOffset)} 
            onChange={(e) => currentIdxRef.current = parseInt(e.target.value)} 
            className="w-full h-[5px] bg-purple-950/50 rounded-full appearance-none cursor-pointer accent-white hover:accent-purple-200 transition-all" 
          />
          <div className="flex justify-between text-[7px] md:text-[9px] text-purple-900 font-bold uppercase tracking-[0.2em] md:tracking-[0.8em] px-1 opacity-60">
            <span className="text-purple-400/50">[ ALPHA_STREAM ]</span>
            <span className="hidden xs:inline">TEMPORAL_DOMAIN_SCAN</span>
            <span className="text-purple-400/50">[ OMEGA_STREAM ]</span>
          </div>
        </div>
      </div>
      <style>{`
        input[type='range']::-webkit-scrollbar { display: none; }
        .shadow-inner { box-shadow: inset 0 0 40px rgba(168, 85, 247, 0.1); }
      `}</style>
    </HUDFrame>
  );
};

export default SpectralAnalysis;
