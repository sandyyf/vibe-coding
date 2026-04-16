import { useState, useEffect, useCallback } from 'react';
import { Droplet, GlassWater, Settings, BellRing } from 'lucide-react';
import './App.css';

const GOAL = 8;
const INTERVALS = [15, 30, 45, 60];

function App() {
  const [now, setNow] = useState(new Date());
  const [intervalMin, setIntervalMin] = useState(45);
  const [nextDrinkTime, setNextDrinkTime] = useState(() => new Date(Date.now() + 45 * 60000));
  const [drinkCount, setDrinkCount] = useState(0);
  const [showReminder, setShowReminder] = useState(false);
  const [isDrinking, setIsDrinking] = useState(false);

  // Request Notification Permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const playDropSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.warn("Audio playback issue:", e);
    }
  }, []);

  const showNotification = useCallback(() => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('该喝水啦 💧', {
        body: '补充水分，保持活力！',
        icon: '/vite.svg', // simple placeholder
      });
    }
  }, []);

  // Timer loop
  useEffect(() => {
    const timer = setInterval(() => {
      const currentTime = new Date();
      setNow(currentTime);
      
      if (currentTime >= nextDrinkTime && !showReminder) {
        setShowReminder(true);
        playDropSound();
        showNotification();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [nextDrinkTime, showReminder, playDropSound, showNotification]);

  const handleDrink = () => {
    setIsDrinking(true);
    playDropSound();
    
    // Animation timeout
    setTimeout(() => {
      setIsDrinking(false);
      setDrinkCount((prev) => prev + 1);
      setNextDrinkTime(new Date(Date.now() + intervalMin * 60000));
      setShowReminder(false);
    }, 600);
  };

  const handleIntervalChange = (val) => {
    setIntervalMin(val);
    setNextDrinkTime(new Date(Date.now() + val * 60000));
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getCountdown = () => {
    const diff = nextDrinkTime.getTime() - now.getTime();
    if (diff <= 0) return '00:00';
    
    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.min((drinkCount / GOAL) * 100, 100);

  return (
    <div className="app-wrapper">
      <div className="card">
        {/* Header - Current Time */}
        <div className="header">
          <div className="time-display">{formatTime(now)}</div>
          <div className="subtitle">保持水分，保持健康</div>
        </div>

        {/* Dynamic Cup */}
        <div className={`cup-container ${isDrinking ? 'drinking-animation' : ''}`} onClick={handleDrink}>
          <GlassWater className="cup-icon" strokeWidth={1.5} />
          <div className="water-wave" style={{ height: `${Math.max(20, progressPercent)}%` }}></div>
        </div>

        {/* Next Drink Info */}
        <div className="next-drink">
          <BellRing size={24} color="var(--primary)" />
          <div className="countdown-wrapper">
            <div className="countdown-label">
              下一次喝水 <span className="next-time-exact">({formatTime(nextDrinkTime)})</span>
            </div>
            <div className={`countdown-value ${now >= nextDrinkTime ? 'time-remaining' : ''}`}>
              {getCountdown()}
            </div>
          </div>
        </div>

        {/* Main Action */}
        <button className="btn-drink" onClick={handleDrink}>
          我已喝水 💧
        </button>

        {/* Progress */}
        <div className="progress-section">
          <div className="progress-header">
            <span>今日目标</span>
            <span>{drinkCount} / {GOAL} 杯</span>
          </div>
          <div className="progress-track">
            <div className="progress-bar" style={{ width: `${progressPercent}%` }}></div>
          </div>
        </div>

        {/* Settings */}
        <div className="settings">
          <div className="settings-title">
            <Settings size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
            提醒间隔（分钟）
          </div>
          <div className="intervals">
            {INTERVALS.map((val) => (
              <button
                key={val}
                className={`interval-btn ${intervalMin === val ? 'active' : ''}`}
                onClick={() => handleIntervalChange(val)}
              >
                {val}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reminder Notification Modal */}
      <div className={`modal-overlay ${showReminder ? 'show' : ''}`}>
        <div className="modal-content">
          <Droplet className="modal-icon" />
          <h2 className="modal-title">该喝水啦 💧</h2>
          <p className="modal-desc">工作再忙，也要记得补充水分哦！</p>
          <button className="btn-drink" style={{ marginBottom: 0 }} onClick={handleDrink}>
            这就去喝
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
