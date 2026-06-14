// 音频配置
const AUDIO_CONFIG = {
  frequency: 800, // 音频频率 (Hz) - 使用更清晰的频率
  dotDuration: 100, // 点持续时间 (ms)
  dashDuration: 300, // 划持续时间 (ms)
  gapDuration: 100, // 点划间隔 (ms)
  charGapDuration: 300, // 字符间隔 (ms)
};

class MorseAudioPlayer {
  private audioContext: AudioContext | null = null;
  private currentOscillator: OscillatorNode | null = null;
  private currentGainNode: GainNode | null = null;

  constructor() {
    this.initAudioContext();
  }

  private initAudioContext() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  /**
   * 确保音频上下文已启动（用户交互后调用）
   */
  public async resume(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  /**
   * 开始播放持续音调（用于电键按下）
   */
  public startTone(): void {
    if (!this.audioContext) {
      this.initAudioContext();
    }
    if (!this.audioContext) return;

    // 停止之前的音调
    this.stopTone();

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = AUDIO_CONFIG.frequency;
    oscillator.type = 'sine';

    // 使用更平滑的包络，减少刺耳感
    const now = this.audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    // 更长的淡入时间，减少爆音
    gainNode.gain.linearRampToValueAtTime(0.2, now + 0.02);

    oscillator.start(now);

    this.currentOscillator = oscillator;
    this.currentGainNode = gainNode;
  }

  /**
   * 停止播放音调（用于电键释放）
   */
  public stopTone(): void {
    if (!this.audioContext || !this.currentOscillator || !this.currentGainNode) return;

    const now = this.audioContext.currentTime;
    // 平滑淡出，减少刺耳的截止感
    this.currentGainNode.gain.cancelScheduledValues(now);
    this.currentGainNode.gain.setValueAtTime(this.currentGainNode.gain.value, now);
    this.currentGainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    this.currentOscillator.stop(now + 0.05);

    this.currentOscillator = null;
    this.currentGainNode = null;
  }

  /**
   * 播放单个音调（固定时长）
   * @param duration 持续时间（毫秒）
   */
  public playTone(duration: number): void {
    if (!this.audioContext) {
      this.initAudioContext();
    }
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = AUDIO_CONFIG.frequency;
    oscillator.type = 'sine';

    // 更平滑的包络，减少刺耳感
    const now = this.audioContext.currentTime;
    const durationSec = duration / 1000;
    gainNode.gain.setValueAtTime(0, now);
    // 淡入
    gainNode.gain.linearRampToValueAtTime(0.2, now + 0.02);
    // 保持
    gainNode.gain.setValueAtTime(0.2, now + durationSec - 0.05);
    // 淡出
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    oscillator.start(now);
    oscillator.stop(now + durationSec);
  }

  /**
   * 播放点（短音）
   */
  public playDot(): void {
    this.playTone(AUDIO_CONFIG.dotDuration);
  }

  /**
   * 播放划（长音）
   */
  public playDash(): void {
    this.playTone(AUDIO_CONFIG.dashDuration);
  }

  /**
   * 播放摩斯电码序列
   * @param morseCode 摩斯电码字符串（如 "... --- ..."）
   */
  public async playMorseCode(morseCode: string): Promise<void> {
    if (!this.audioContext) {
      this.initAudioContext();
    }
    await this.resume();

    const codes = morseCode.split('');
    
    for (let i = 0; i < codes.length; i++) {
      const code = codes[i];
      
      if (code === '.') {
        this.playDot();
        await this.sleep(AUDIO_CONFIG.dotDuration + AUDIO_CONFIG.gapDuration);
      } else if (code === '-') {
        this.playDash();
        await this.sleep(AUDIO_CONFIG.dashDuration + AUDIO_CONFIG.gapDuration);
      } else if (code === ' ') {
        await this.sleep(AUDIO_CONFIG.charGapDuration - AUDIO_CONFIG.gapDuration);
      }
    }
  }

  /**
   * 播放单个摩斯电码字符（如 ".-"）
   * @param morseChar 单个字符的摩斯电码
   */
  public async playMorseChar(morseChar: string): Promise<void> {
    await this.resume();
    
    for (const code of morseChar) {
      if (code === '.') {
        this.playDot();
        await this.sleep(AUDIO_CONFIG.dotDuration + AUDIO_CONFIG.gapDuration);
      } else if (code === '-') {
        this.playDash();
        await this.sleep(AUDIO_CONFIG.dashDuration + AUDIO_CONFIG.gapDuration);
      }
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const morseAudio = new MorseAudioPlayer();
export { AUDIO_CONFIG };
