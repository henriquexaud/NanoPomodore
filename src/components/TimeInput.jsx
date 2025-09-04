import React, { useState, useEffect } from 'react'
import { Clock, Plus, Minus } from 'lucide-react'

const TimeInput = ({ label, value, onChange, placeholder = "25:00" }) => {
  const [minutes, setMinutes] = useState(Math.floor(value / 60))
  const [seconds, setSeconds] = useState(value % 60)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    setMinutes(Math.floor(value / 60))
    setSeconds(value % 60)
  }, [value])

  const handleMinutesChange = (newMinutes) => {
    const clampedMinutes = Math.max(0, Math.min(59, newMinutes))
    setMinutes(clampedMinutes)
    onChange(clampedMinutes * 60 + seconds)
  }

  const handleSecondsChange = (newSeconds) => {
    const clampedSeconds = Math.max(0, Math.min(59, newSeconds))
    setSeconds(clampedSeconds)
    onChange(minutes * 60 + clampedSeconds)
  }

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const quickPresets = [
    { label: "1min", value: 60 },
    { label: "5min", value: 300 },
    { label: "15min", value: 900 },
    { label: "25min", value: 1500 },
    { label: "45min", value: 2700 }
  ]

  return (
    <div className="time-input-container">
      <label className="time-input-label">
        <Clock size={16} />
        {label}
      </label>
      
      <div className="time-input-display" onClick={() => setIsEditing(!isEditing)}>
        <span className="time-display-value">{formatTime(value)}</span>
        <span className="time-display-edit-hint">Clique para editar</span>
      </div>

      {isEditing && (
        <div className="time-input-editor">
          <div className="time-controls">
            <div className="time-control-group">
              <label>Minutos</label>
              <div className="time-control-buttons">
                <button 
                  className="time-btn"
                  onClick={() => handleMinutesChange(minutes - 1)}
                  disabled={minutes <= 0}
                >
                  <Minus size={14} />
                </button>
                <span className="time-value">{minutes}</span>
                <button 
                  className="time-btn"
                  onClick={() => handleMinutesChange(minutes + 1)}
                  disabled={minutes >= 59}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="time-control-group">
              <label>Segundos</label>
              <div className="time-control-buttons">
                <button 
                  className="time-btn"
                  onClick={() => handleSecondsChange(seconds - 15)}
                  disabled={seconds < 15}
                >
                  <Minus size={14} />
                </button>
                <span className="time-value">{seconds.toString().padStart(2, '0')}</span>
                <button 
                  className="time-btn"
                  onClick={() => handleSecondsChange(seconds + 15)}
                  disabled={seconds >= 45}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="time-presets">
            <label>Presets Rápidos:</label>
            <div className="preset-buttons">
              {quickPresets.map((preset) => (
                <button
                  key={preset.label}
                  className="preset-btn"
                  onClick={() => onChange(preset.value)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="time-input-actions">
            <button 
              className="btn secondary"
              onClick={() => setIsEditing(false)}
            >
              Concluído
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TimeInput
