import React, { useState } from 'react'
import { usePomodoro } from './hooks/usePomodoro'
import { Play, Pause, RotateCcw, SkipForward, Settings, X } from 'lucide-react'
import TimeInput from './components/TimeInput'

function App() {
  const {
    timeLeft,
    isRunning,
    currentState,
    currentCycle,
    completedPomodoros,
    settings,
    history,
    startTimer,
    pauseTimer,
    resetTimer,
    skipTimer,
    updateSettings,
    resetStats,
    formatTime,
    getProgress,
    getStateLabel,
    POMODORO_STATES
  } = usePomodoro()

  const [showSettings, setShowSettings] = useState(false)

  const handleStartPause = () => {
    if (isRunning) {
      pauseTimer()
    } else {
      startTimer()
    }
  }

  const handleReset = () => {
    resetTimer()
  }

  const handleSkip = () => {
    skipTimer()
  }

  const handleSettingsChange = (key, value) => {
    updateSettings({ [key]: value })
  }



  const getHistoryColor = (state) => {
    switch (state) {
      case POMODORO_STATES.WORK:
        return '#8b5cf6' // Roxo para foco
      case POMODORO_STATES.SHORT_BREAK:
        return '#10b981' // Verde para descanso curto
      case POMODORO_STATES.LONG_BREAK:
        return '#3b82f6' // Azul para descanso longo
      default:
        return '#6b7280'
    }
  }

  const getStateColor = () => {
    switch (currentState) {
      case POMODORO_STATES.WORK:
        return '#8b5cf6' // Roxo para foco
      case POMODORO_STATES.SHORT_BREAK:
        return '#10b981' // Verde para descanso curto
      case POMODORO_STATES.LONG_BREAK:
        return '#3b82f6' // Azul para descanso longo
      default:
        return '#6366f1'
    }
  }

  return (
    <div className="container">
      <h1 style={{ color: getStateColor(), marginBottom: '1rem' }}>
        NanoClock
      </h1>
      
      <div className="status" style={{ color: getStateColor() }}>
        {getStateLabel()}
      </div>
      
      <div className="timer-display" style={{ color: getStateColor() }}>
        {formatTime(timeLeft)}
      </div>
      
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ 
            width: `${getProgress()}%`,
            backgroundColor: getStateColor()
          }}
        />
      </div>
      
      <div className="cycle-info">
        <div>
          <strong>Ciclo:</strong> {currentCycle}
        </div>
        <div>
          <strong>Pomodoros:</strong> {completedPomodoros}
        </div>
      </div>
      
      <div className="history-section">
        <h4 style={{ marginBottom: '0.5rem', color: '#374151' }}>Histórico Recente</h4>
        {history.length > 0 ? (
          <div className="history-grid">
            {history.slice(-20).map((entry, index) => (
              <div
                key={index}
                className="history-item"
                style={{ backgroundColor: getHistoryColor(entry.state) }}
                title={`${entry.state === POMODORO_STATES.WORK ? 'Foco' : 
                        entry.state === POMODORO_STATES.SHORT_BREAK ? 'Descanso Curto' : 
                        'Descanso Longo'} - ${new Date(entry.timestamp).toLocaleTimeString()}`}
              />
            ))}
          </div>
        ) : (
          <div style={{ 
            textAlign: 'center', 
            color: '#6b7280', 
            fontSize: '0.875rem',
            padding: '1rem',
            background: 'rgba(0,0,0,0.05)',
            borderRadius: '8px'
          }}>
            Nenhuma sessão concluída ainda
          </div>
        )}
      </div>
      
      <div className="timer-controls">
        <button 
          className="btn" 
          onClick={handleStartPause}
          style={{ backgroundColor: getStateColor() }}
        >
          {isRunning ? <Pause size={20} /> : <Play size={20} />}
          {isRunning ? 'Pausar' : 'Iniciar'}
        </button>
        
        <button className="btn secondary" onClick={handleReset}>
          <RotateCcw size={20} />
          Reset
        </button>
        
        <button className="btn secondary" onClick={handleSkip}>
          <SkipForward size={20} />
          Pular
        </button>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
        <button 
          className="toggle-settings"
          onClick={() => setShowSettings(!showSettings)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <Settings size={16} />
          Configurações
        </button>
      </div>
      
      {showSettings && (
        <div className="settings-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Configurações</h3>
            <button 
              className="btn secondary"
              onClick={() => setShowSettings(false)}
              style={{ padding: '0.5rem', minWidth: 'auto' }}
            >
              <X size={16} />
            </button>
          </div>
          
          <TimeInput
            label="Tempo de Foco"
            value={settings.workTime}
            onChange={(value) => handleSettingsChange('workTime', value)}
            placeholder="25:00"
          />
          
          <TimeInput
            label="Descanso Curto"
            value={settings.shortBreakTime}
            onChange={(value) => handleSettingsChange('shortBreakTime', value)}
            placeholder="5:00"
          />
          
          <TimeInput
            label="Descanso Longo"
            value={settings.longBreakTime}
            onChange={(value) => handleSettingsChange('longBreakTime', value)}
            placeholder="15:00"
          />
          
          <div className="settings-row">
            <label>Intervalo para Descanso Longo:</label>
            <input
              type="number"
              min="2"
              max="10"
              value={settings.longBreakInterval}
              onChange={(e) => handleSettingsChange('longBreakInterval', parseInt(e.target.value) || 4)}
            />
          </div>
          
          <div className="settings-row">
            <label>
              <input
                type="checkbox"
                checked={settings.autoStartBreaks}
                onChange={(e) => handleSettingsChange('autoStartBreaks', e.target.checked)}
                style={{ marginRight: '0.5rem' }}
              />
              Auto-iniciar descansos
            </label>
          </div>
          
          <div className="settings-row">
            <label>
              <input
                type="checkbox"
                checked={settings.autoStartPomodoros}
                onChange={(e) => handleSettingsChange('autoStartPomodoros', e.target.checked)}
                style={{ marginRight: '0.5rem' }}
              />
              Auto-iniciar pomodoros
            </label>
          </div>
          
          <div className="settings-row">
            <label>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => handleSettingsChange('soundEnabled', e.target.checked)}
                style={{ marginRight: '0.5rem' }}
              />
              Som habilitado
            </label>
          </div>
          
          <div className="settings-row">
            <label>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => handleSettingsChange('notificationsEnabled', e.target.checked)}
                style={{ marginRight: '0.5rem' }}
              />
              Notificações habilitadas
            </label>
          </div>
          
          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <button 
              className="btn danger"
              onClick={resetStats}
            >
              Resetar Estatísticas
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
