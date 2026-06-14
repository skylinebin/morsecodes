import { useState, useCallback, useRef, useEffect } from 'react';
import { REVERSE_MORSE_MAP, MORSE_CODE_MAP } from '../utils/morse';
import { morseAudio } from '../utils/audio';
import './TelegraphKey.css';

const DASH_THRESHOLD = 300; // 长按阈值（毫秒）
const CHAR_GAP_THRESHOLD = 1000; // 字符间隔阈值（毫秒）
const WORD_GAP_THRESHOLD = 2000; // 单词间隔阈值（毫秒）

export function TelegraphKey() {
  const [currentMorse, setCurrentMorse] = useState('');
  const [decodedText, setDecodedText] = useState('');
  const [isPressed, setIsPressed] = useState(false);
  const [morseHistory, setMorseHistory] = useState<string[]>([]);
  
  const pressStartTime = useRef<number>(0);
  const lastReleaseTime = useRef<number>(0);
  const charTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 处理按下
  const handlePressStart = useCallback(async () => {
    if (isPressed) return;
    
    setIsPressed(true);
    pressStartTime.current = Date.now();
    
    // 清除之前的定时器
    if (charTimerRef.current) {
      clearTimeout(charTimerRef.current);
      charTimerRef.current = null;
    }
    if (wordTimerRef.current) {
      clearTimeout(wordTimerRef.current);
      wordTimerRef.current = null;
    }
    
    // 开始播放持续音调
    await morseAudio.resume();
    morseAudio.startTone();
  }, [isPressed]);

  // 处理释放
  const handlePressEnd = useCallback(() => {
    if (!isPressed) return;
    
    setIsPressed(false);
    const pressDuration = Date.now() - pressStartTime.current;
    lastReleaseTime.current = Date.now();
    
    // 停止音调
    morseAudio.stopTone();
    
    // 判断是点还是划
    const newSymbol = pressDuration < DASH_THRESHOLD ? '.' : '-';
    
    // 使用函数式更新避免闭包问题
    setCurrentMorse(prev => {
      const newMorse = prev + newSymbol;
      
      // 设置字符间隔定时器
      if (charTimerRef.current) {
        clearTimeout(charTimerRef.current);
      }
      
      charTimerRef.current = setTimeout(() => {
        // 字符间隔结束，解码当前字符
        if (newMorse && REVERSE_MORSE_MAP[newMorse]) {
          const decodedChar = REVERSE_MORSE_MAP[newMorse];
          setDecodedText(text => text + decodedChar);
          setMorseHistory(history => [...history, newMorse]);
        }
        setCurrentMorse('');
      }, CHAR_GAP_THRESHOLD);
      
      // 设置单词间隔定时器
      if (wordTimerRef.current) {
        clearTimeout(wordTimerRef.current);
      }
      
      wordTimerRef.current = setTimeout(() => {
        setDecodedText(text => {
          // 只在最后一个字符不是空格时才添加空格
          if (text.length > 0 && !text.endsWith(' ')) {
            return text + ' ';
          }
          return text;
        });
      }, WORD_GAP_THRESHOLD);
      
      return newMorse;
    });
  }, [isPressed]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (charTimerRef.current) clearTimeout(charTimerRef.current);
      if (wordTimerRef.current) clearTimeout(wordTimerRef.current);
    };
  }, []);

  const handleClear = useCallback(() => {
    setCurrentMorse('');
    setDecodedText('');
    setMorseHistory([]);
    if (charTimerRef.current) clearTimeout(charTimerRef.current);
    if (wordTimerRef.current) clearTimeout(wordTimerRef.current);
  }, []);

  const handleBackspace = useCallback(() => {
    if (currentMorse) {
      // 如果正在输入中，删除当前输入的最后一个符号
      setCurrentMorse(prev => prev.slice(0, -1));
    } else if (morseHistory.length > 0) {
      // 删除最后一个已解码的字符及其摩斯电码
      const lastMorse = morseHistory[morseHistory.length - 1];
      const lastChar = REVERSE_MORSE_MAP[lastMorse] || '';
      
      setMorseHistory(prev => prev.slice(0, -1));
      
      // 从解码结果中删除对应的字符
      setDecodedText(prev => {
        // 如果最后一个字符是空格，先删除空格
        if (prev.endsWith(' ')) {
          return prev.slice(0, -1).slice(0, -lastChar.length);
        }
        // 否则直接删除最后一个字符
        return prev.slice(0, -lastChar.length);
      });
    }
  }, [currentMorse, morseHistory]);

  // 键盘支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        handlePressStart();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        handlePressEnd();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handlePressStart, handlePressEnd]);

  return (
    <div className="telegraph-key">
      <div className="display-section">
        <div className="decoded-text">
          <h3>解码结果</h3>
          <div className="text-display">
            {decodedText || <span className="placeholder">等待输入...</span>}
          </div>
        </div>
        
        <div className="current-morse">
          <h3>当前输入</h3>
          <div className="morse-display-telegraph">
            {morseHistory.map((morse, index) => (
              <span key={index} className="morse-history-item">
                {morse}
                <sub className="decoded-char">{REVERSE_MORSE_MAP[morse]}</sub>
              </span>
            ))}
            {currentMorse && (
              <span className="current-input">{currentMorse}</span>
            )}
            {!currentMorse && morseHistory.length === 0 && (
              <span className="placeholder">点击电键或按空格键输入</span>
            )}
          </div>
        </div>
      </div>

      <div className="key-section">
        <button
          className={`telegraph-button ${isPressed ? 'pressed' : ''}`}
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onMouseLeave={handlePressEnd}
          onTouchStart={(e) => {
            e.preventDefault();
            handlePressStart();
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            handlePressEnd();
          }}
        >
          <div className="button-inner">
            <div className="knob"></div>
          </div>
        </button>
        <p className="key-hint">点击电键或按住空格键</p>
        <p className="key-hint-sub">短按 = 点 (.)，长按 = 划 (-)</p>
      </div>

      <div className="controls-section">
        <button onClick={handleBackspace} className="control-btn backspace-btn">
          退格
        </button>
        <button onClick={handleClear} className="control-btn clear-btn">
          清空
        </button>
      </div>

      <div className="guide-section">
        <details>
          <summary>使用说明</summary>
          <ul className="guide-list">
            <li>短按电键（&lt;300ms）输入点 <strong>.</strong></li>
            <li>长按电键（≥300ms）输入划 <strong>-</strong></li>
            <li>停止输入约1秒后自动解码为字符</li>
            <li>停止输入约2秒后自动添加空格</li>
            <li>也可以使用键盘空格键操作</li>
          </ul>
        </details>
      </div>

      <div className="reference-section">
        <details>
          <summary>查看摩斯电码对照表</summary>
          <div className="reference-grid">
            {Object.entries(MORSE_CODE_MAP).map(([char, morse]) => (
              <div key={char} className="reference-item">
                <span className="ref-char">{char}</span>
                <span className="ref-morse">{morse}</span>
              </div>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}
