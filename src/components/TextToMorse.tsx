import { useState, useCallback, useRef } from 'react';
import { textToMorse, MORSE_CODE_MAP } from '../utils/morse';
import { morseAudio } from '../utils/audio';
import './TextToMorse.css';

export function TextToMorse() {
  const [inputText, setInputText] = useState('');
  const [morseResult, setMorseResult] = useState<string[]>([]);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setInputText(text);
    
    // 转换为摩斯电码
    const morse = textToMorse(text);
    const morseArray = morse.split(' ').filter(Boolean);
    setMorseResult(morseArray);

    // 播放最后一个字符的摩斯电码
    if (morseArray.length > 0) {
      const lastChar = text.slice(-1).toUpperCase();
      if (MORSE_CODE_MAP[lastChar]) {
        await morseAudio.resume();
        await morseAudio.playMorseChar(MORSE_CODE_MAP[lastChar]);
      }
    }
  }, []);

  const handleMorseClick = useCallback(async (morseChar: string, index: number) => {
    setPlayingIndex(index);
    await morseAudio.playMorseChar(morseChar);
    setPlayingIndex(null);
  }, []);

  const handlePlayAll = useCallback(async () => {
    if (morseResult.length === 0) return;
    
    await morseAudio.resume();
    for (let i = 0; i < morseResult.length; i++) {
      setPlayingIndex(i);
      await morseAudio.playMorseChar(morseResult[i]);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    setPlayingIndex(null);
  }, [morseResult]);

  const handleClear = useCallback(() => {
    setInputText('');
    setMorseResult([]);
    setPlayingIndex(null);
    inputRef.current?.focus();
  }, []);

  return (
    <div className="text-to-morse">
      <div className="input-section">
        <label htmlFor="morse-input">输入英文字母或数字：</label>
        <input
          ref={inputRef}
          id="morse-input"
          type="text"
          value={inputText}
          onChange={handleInputChange}
          placeholder="例如: SOS"
          className="morse-input"
        />
        <div className="button-group">
          <button 
            onClick={handlePlayAll}
            disabled={morseResult.length === 0}
            className="play-all-btn"
          >
            播放全部
          </button>
          <button 
            onClick={handleClear}
            className="clear-btn"
          >
            清空
          </button>
        </div>
      </div>

      <div className="result-section">
        <h3>摩斯电码</h3>
        {morseResult.length > 0 ? (
          <div className="morse-display">
            {morseResult.map((morse, index) => (
              <button
                key={`${index}-${morse}`}
                className={`morse-char ${playingIndex === index ? 'playing' : ''}`}
                onClick={() => handleMorseClick(morse, index)}
                title="点击播放"
              >
                <span className="morse-code">{morse}</span>
                <span className="original-char">
                  {inputText[index]?.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="empty-hint">输入内容后将显示摩斯电码</p>
        )}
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
