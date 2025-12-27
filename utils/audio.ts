
let audioCtx: AudioContext | null = null;

export const getCtx = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

/**
 * 专门为「涌现」特效设计的配音引擎
 * 核心逻辑：分层合成器 + 动态共鸣滤波器
 */
export class SacredEmergenceScore {
  private oscillators: OscillatorNode[] = [];
  private mainGain: GainNode | null = null;
  private climaxGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private reverb: ConvolverNode | null = null; // 预留混响空间感

  async start() {
    const ctx = getCtx();
    if (ctx.state === 'suspended') await ctx.resume();
    const now = ctx.currentTime;

    // 1. 节点链构建
    this.mainGain = ctx.createGain();
    this.climaxGain = ctx.createGain();
    this.filter = ctx.createBiquadFilter();

    this.mainGain.gain.setValueAtTime(0, now);
    this.mainGain.gain.linearRampToValueAtTime(0.25, now + 2); // 2秒淡入基础环境

    this.climaxGain.gain.setValueAtTime(0, now);
    
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(350, now); // 初始低沉且闷
    this.filter.Q.setValueAtTime(1.5, now);

    // 路由：[OSCs] -> mainGain -> filter -> Destination
    // 高频层路由：[High OSCs] -> climaxGain -> filter -> Destination
    this.mainGain.connect(this.filter);
    this.filter.connect(ctx.destination);
    this.climaxGain.connect(this.filter);

    // 2. 谐波分层 (纯五度和弦 C2 - G4)
    const freqs = [65.41, 130.81, 196.00, 261.63, 392.00, 523.25]; 
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      
      // 低频使用正弦波保证厚度，高频使用三角波增加谐波丰富度
      osc.type = i < 3 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      // 微小的失调营造宏大的空间感
      osc.detune.setValueAtTime((Math.random() - 0.5) * 12, now);

      g.gain.setValueAtTime(0.04, now);
      
      osc.connect(g);
      if (i >= 4) {
        g.connect(this.climaxGain!); // 最高音层受高潮控制
      } else {
        g.connect(this.mainGain!);
      }

      osc.start(now);
      this.oscillators.push(osc);
    });
  }

  /**
   * 音乐高潮：模拟神经元全面点亮的瞬间
   */
  triggerClimax() {
    if (!this.mainGain || !this.filter || !this.climaxGain) return;
    const ctx = getCtx();
    const now = ctx.currentTime;

    // 1. 打开滤波器：让声音变得通透亮丽
    this.filter.frequency.exponentialRampToValueAtTime(3500, now + 1.8);
    // 2. 注入高频层能量
    this.climaxGain.gain.linearRampToValueAtTime(0.18, now + 1.5);
    // 3. 提升整体响度
    this.mainGain.gain.linearRampToValueAtTime(0.4, now + 1.8);
  }

  /**
   * 音乐平静：粒子坍缩为文字的宁静
   */
  goCalm() {
    if (!this.mainGain || !this.filter || !this.climaxGain) return;
    const ctx = getCtx();
    const now = ctx.currentTime;

    // 1. 关闭高频，留下深沉的基调
    this.climaxGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
    // 2. 滤波器回撤：产生“远去”的听感
    this.filter.frequency.exponentialRampToValueAtTime(500, now + 3);
    // 3. 响度回归
    this.mainGain.gain.linearRampToValueAtTime(0.12, now + 3);
  }

  stop() {
    const ctx = getCtx();
    const now = ctx.currentTime;
    
    if (this.mainGain) {
      this.mainGain.gain.cancelScheduledValues(now);
      this.mainGain.gain.setValueAtTime(this.mainGain.gain.value, now);
      this.mainGain.gain.exponentialRampToValueAtTime(0.001, now + 2); // 2秒淡出
    }

    // 延迟销毁以保证淡出完成
    setTimeout(() => {
      this.oscillators.forEach(osc => {
        try { osc.stop(); } catch(e) {}
      });
      this.oscillators = [];
    }, 2100);
  }
}

export const playPianoNote = (freq: number, startTimeOffset: number = 0) => {
  const ctx = getCtx();
  const now = ctx.currentTime + startTimeOffset;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gainNode = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);
  const osc2Gain = ctx.createGain();
  osc2Gain.gain.setValueAtTime(0.2, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2000, now);
  filter.frequency.exponentialRampToValueAtTime(500, now + 1.0);

  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.3, now + 0.005);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.8);
  osc2.stop(now + 0.8);
};

export const playMechKey = () => {
  const ctx = getCtx();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(440, now + 0.05);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(now + 0.05);
};

export const playHighTechButton = () => {
  const ctx = getCtx();
  const now = ctx.currentTime;
  [440, 880, 1320].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(f, now + i * 0.02);
    g.gain.setValueAtTime(0.1, now + i * 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + i * 0.02);
    osc.stop(now + 0.1);
  });
};

export const playCatMeow = () => {
  const ctx = getCtx();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(700, now);
  osc.frequency.exponentialRampToValueAtTime(1000, now + 0.1);
  osc.frequency.exponentialRampToValueAtTime(800, now + 0.3);
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.1, now + 0.05);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start();
  osc.stop(now + 0.3);
};

export const playPianoSequence = () => {
  const notes = [261.63, 329.63, 392.00, 523.25, 659.25];
  notes.forEach((freq, i) => {
    playPianoNote(freq, i * 0.1);
  });
};

export const playSacredInitiation = () => {
  const ctx = getCtx();
  const now = ctx.currentTime;
  const frequencies = [261.63, 329.63, 392, 523.25, 783.99]; 
  frequencies.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.05, now + 0.5 + i * 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.5);
  });
};

export class SacredMelody {
  private oscillators: OscillatorNode[] = [];
  private gainNode: GainNode | null = null;
  private timer: number | null = null;

  start() {
    const ctx = getCtx();
    this.gainNode = ctx.createGain();
    this.gainNode.gain.setValueAtTime(0, ctx.currentTime);
    this.gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 2);
    this.gainNode.connect(ctx.destination);
    const scale = [261.63, 293.66, 329.63, 392.00, 440.00];
    const playNext = () => {
      const now = ctx.currentTime;
      const freq = scale[Math.floor(Math.random() * scale.length)];
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * (Math.random() > 0.5 ? 2 : 1), now);
      noteGain.gain.setValueAtTime(0, now);
      noteGain.gain.linearRampToValueAtTime(0.05, now + 1.5);
      noteGain.gain.linearRampToValueAtTime(0, now + 4);
      osc.connect(noteGain);
      if (this.gainNode) noteGain.connect(this.gainNode);
      osc.start(now);
      osc.stop(now + 4);
      this.timer = window.setTimeout(playNext, 1500 + Math.random() * 2000);
    };
    playNext();
  }

  stop() {
    if (this.timer) clearTimeout(this.timer);
    if (this.gainNode) {
      const ctx = getCtx();
      this.gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
    }
  }
}
