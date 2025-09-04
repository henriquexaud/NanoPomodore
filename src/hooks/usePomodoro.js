import { useState, useEffect, useRef, useCallback } from 'react'

const POMODORO_STATES = {
  WORK: 'work',
  SHORT_BREAK: 'shortBreak',
  LONG_BREAK: 'longBreak'
}

const DEFAULT_SETTINGS = {
  workTime: 25 * 60, // em segundos
  shortBreakTime: 5 * 60, // em segundos
  longBreakTime: 15 * 60, // em segundos
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  soundEnabled: true,
  notificationsEnabled: true
}

export const usePomodoro = () => {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('pomodoro-settings')
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS
  })
  
  const [currentState, setCurrentState] = useState(POMODORO_STATES.WORK)
  const [timeLeft, setTimeLeft] = useState(settings.workTime)
  const [isRunning, setIsRunning] = useState(false)
  const [currentCycle, setCurrentCycle] = useState(1)
  const [completedPomodoros, setCompletedPomodoros] = useState(0)
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('pomodoro-history')
      return saved ? JSON.parse(saved) : []
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      return []
    }
  })
  
  const intervalRef = useRef(null)
  const audioRef = useRef(null)
  const isTransitioningRef = useRef(false)

  // Salvar configurações no localStorage
  useEffect(() => {
    localStorage.setItem('pomodoro-settings', JSON.stringify(settings))
  }, [settings])

  // Salvar histórico no localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pomodoro-history', JSON.stringify(history))
    } catch (error) {
      console.error('Erro ao salvar histórico:', error)
    }
  }, [history])

  // Inicializar áudio (usando Web Audio API para som simples)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.AudioContext) {
      audioRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
  }, [])

  // Atualizar tempo quando as configurações mudam
  useEffect(() => {
    if (!isRunning) {
      const timeInSeconds = getTimeForState(currentState)
      setTimeLeft(timeInSeconds)
    }
  }, [settings, currentState, isRunning])

  const getTimeForState = useCallback((state) => {
    switch (state) {
      case POMODORO_STATES.WORK:
        return settings.workTime
      case POMODORO_STATES.SHORT_BREAK:
        return settings.shortBreakTime
      case POMODORO_STATES.LONG_BREAK:
        return settings.longBreakTime
      default:
        return settings.workTime
    }
  }, [settings])

  const playNotification = useCallback(() => {
    if (settings.soundEnabled && audioRef.current) {
      try {
        const oscillator = audioRef.current.createOscillator()
        const gainNode = audioRef.current.createGain()
        
        oscillator.connect(gainNode)
        gainNode.connect(audioRef.current.destination)
        
        oscillator.frequency.setValueAtTime(800, audioRef.current.currentTime)
        gainNode.gain.setValueAtTime(0.3, audioRef.current.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioRef.current.currentTime + 0.5)
        
        oscillator.start(audioRef.current.currentTime)
        oscillator.stop(audioRef.current.currentTime + 0.5)
      } catch (error) {
        console.error('Erro ao reproduzir som:', error)
      }
    }
  }, [settings.soundEnabled])

  const sendNotification = useCallback((title, body) => {
    if (settings.notificationsEnabled && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/pwa-192x192.png' })
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification(title, { body, icon: '/pwa-192x192.png' })
          }
        })
      }
    }
  }, [settings.notificationsEnabled])

  const switchToNextState = useCallback(() => {
    // Evitar múltiplas execuções
    if (isTransitioningRef.current) return
    isTransitioningRef.current = true
    
    playNotification()
    
    // Adicionar ao histórico quando completar qualquer ciclo
    const historyEntry = {
      state: currentState,
      timestamp: new Date().toISOString(),
      duration: getTimeForState(currentState) - timeLeft
    }
    setHistory(prev => [...prev.slice(-19), historyEntry]) // Manter apenas os últimos 20
    
    // Incrementar ciclo a cada transição
    setCurrentCycle(prev => prev + 1)
    
    if (currentState === POMODORO_STATES.WORK) {
      const newCompletedPomodoros = completedPomodoros + 1
      setCompletedPomodoros(newCompletedPomodoros)
      
      // Verificar se é hora do longo descanso
      if (newCompletedPomodoros % settings.longBreakInterval === 0) {
        setCurrentState(POMODORO_STATES.LONG_BREAK)
        sendNotification('Pomodoro Concluído!', 'Hora do descanso longo!')
      } else {
        setCurrentState(POMODORO_STATES.SHORT_BREAK)
        sendNotification('Pomodoro Concluído!', 'Hora do descanso curto!')
      }
    } else {
      setCurrentState(POMODORO_STATES.WORK)
      sendNotification('Descanso Finalizado!', 'Hora de focar novamente!')
    }
    
    const newTime = getTimeForState(currentState === POMODORO_STATES.WORK ? 
      (completedPomodoros % settings.longBreakInterval === 0 ? POMODORO_STATES.LONG_BREAK : POMODORO_STATES.SHORT_BREAK) : 
      POMODORO_STATES.WORK)
    
    setTimeLeft(newTime)
    
    // Auto-start se configurado
    if ((currentState === POMODORO_STATES.WORK && settings.autoStartBreaks) ||
        (currentState !== POMODORO_STATES.WORK && settings.autoStartPomodoros)) {
      setIsRunning(true)
    } else {
      setIsRunning(false)
    }
    
    // Resetar flag após um pequeno delay
    setTimeout(() => {
      isTransitioningRef.current = false
    }, 100)
  }, [currentState, completedPomodoros, settings, getTimeForState, playNotification, sendNotification, timeLeft])

  const startTimer = useCallback(() => {
    setIsRunning(true)
  }, [])

  const pauseTimer = useCallback(() => {
    setIsRunning(false)
  }, [])

  const resetTimer = useCallback(() => {
    setIsRunning(false)
    setTimeLeft(getTimeForState(currentState))
  }, [currentState, getTimeForState])

  const skipTimer = useCallback(() => {
    switchToNextState()
  }, [switchToNextState])

  const updateSettings = useCallback((newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }, [])

  const resetStats = useCallback(() => {
    setCompletedPomodoros(0)
    setCurrentCycle(1)
    setCurrentState(POMODORO_STATES.WORK)
    setTimeLeft(settings.workTime)
    setIsRunning(false)
    setHistory([])
  }, [settings.workTime])

  // Timer principal
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            switchToNextState()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }

    return () => clearInterval(intervalRef.current)
  }, [isRunning, timeLeft, switchToNextState])

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const getProgress = () => {
    const totalTime = getTimeForState(currentState)
    return ((totalTime - timeLeft) / totalTime) * 100
  }

  const getStateLabel = () => {
    switch (currentState) {
      case POMODORO_STATES.WORK:
        return 'Foco'
      case POMODORO_STATES.SHORT_BREAK:
        return 'Descanso Curto'
      case POMODORO_STATES.LONG_BREAK:
        return 'Descanso Longo'
      default:
        return 'Foco'
    }
  }

  return {
    // Estado
    timeLeft,
    isRunning,
    currentState,
    currentCycle,
    completedPomodoros,
    settings,
    history,
    
    // Ações
    startTimer,
    pauseTimer,
    resetTimer,
    skipTimer,
    updateSettings,
    resetStats,
    
    // Utilitários
    formatTime,
    getProgress,
    getStateLabel,
    POMODORO_STATES
  }
}
