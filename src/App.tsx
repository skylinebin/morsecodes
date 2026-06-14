import { useState } from 'react';
import { TextToMorse } from './components/TextToMorse';
import { TelegraphKey } from './components/TelegraphKey';
import './App.css';

type Mode = 'text-to-morse' | 'telegraph-key';

function App() {
  const [currentMode, setCurrentMode] = useState<Mode>('text-to-morse');

  return (
    <div className="app">
      <header className="app-header">
        <h1>摩斯电码练习器</h1>
        <p className="subtitle">学习摩斯电码的交互式工具</p>
      </header>

      <nav className="mode-tabs">
        <button
          className={`tab ${currentMode === 'text-to-morse' ? 'active' : ''}`}
          onClick={() => setCurrentMode('text-to-morse')}
        >
          文本转摩斯电码
        </button>
        <button
          className={`tab ${currentMode === 'telegraph-key' ? 'active' : ''}`}
          onClick={() => setCurrentMode('telegraph-key')}
        >
          电键模式
        </button>
      </nav>

      <main className="app-main">
        <div style={{ display: currentMode === 'text-to-morse' ? 'block' : 'none' }}>
          <TextToMorse />
        </div>
        <div style={{ display: currentMode === 'telegraph-key' ? 'block' : 'none' }}>
          <TelegraphKey />
        </div>
      </main>

      <footer className="app-footer">
        <p>点击任意位置以启用音频</p>
      </footer>
    </div>
  );
}

export default App;
