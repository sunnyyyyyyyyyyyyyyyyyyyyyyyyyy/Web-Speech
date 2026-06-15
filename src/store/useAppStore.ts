import { create } from 'zustand'

const STORAGE_KEY = 'voiceforge_settings'

interface PersistedSettings {
  selectedVoice: string
  rate: number
  pitch: number
  volume: number
  loop: boolean
  sentenceDelay: number
  startDelay: number
}

function loadSettings(): Partial<PersistedSettings> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return {}
}

function saveSettings(settings: PersistedSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch { /* ignore */ }
}

const saved = loadSettings()

export interface VoiceInfo {
  name: string
  displayName: string
  lang: string
  gender: 'Female' | 'Male' | 'neutral'
}

export interface ToastState {
  show: boolean
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
}

export interface AppState {
  text: string
  voices: VoiceInfo[]
  selectedVoice: string
  rate: number
  pitch: number
  volume: number
  loop: boolean
  sentenceDelay: number
  startDelay: number
  isPlaying: boolean
  isPaused: boolean
  isSynthesizing: boolean
  progress: number
  toast: ToastState

  setText: (text: string) => void
  setVoices: (voices: VoiceInfo[]) => void
  setSelectedVoice: (voice: string) => void
  setRate: (rate: number) => void
  setPitch: (pitch: number) => void
  setVolume: (volume: number) => void
  setLoop: (loop: boolean) => void
  setSentenceDelay: (delay: number) => void
  setStartDelay: (delay: number) => void
  setIsPlaying: (isPlaying: boolean) => void
  setIsPaused: (isPaused: boolean) => void
  setIsSynthesizing: (isSynthesizing: boolean) => void
  setProgress: (progress: number) => void
  showToast: (type: ToastState['type'], message: string) => void
  hideToast: () => void
  resetParams: () => void
}

export const useAppStore = create<AppState>((set, get) => ({
  text: '',
  voices: [],
  selectedVoice: saved.selectedVoice ?? '',
  rate: saved.rate ?? 1.0,
  pitch: saved.pitch ?? 1.0,
  volume: saved.volume ?? 1.0,
  loop: saved.loop ?? false,
  sentenceDelay: saved.sentenceDelay ?? 0,
  startDelay: saved.startDelay ?? 0,
  isPlaying: false,
  isPaused: false,
  isSynthesizing: false,
  progress: 0,
  toast: { show: false, type: 'info', message: '' },

  setText: (text) => set({ text }),
  setVoices: (voices) => set({ voices }),
  setSelectedVoice: (selectedVoice) => {
    set({ selectedVoice })
    const { rate, pitch, volume, loop, sentenceDelay, startDelay } = get()
    saveSettings({ selectedVoice, rate, pitch, volume, loop, sentenceDelay, startDelay })
  },
  setRate: (rate) => {
    set({ rate })
    const { selectedVoice, pitch, volume, loop, sentenceDelay, startDelay } = get()
    saveSettings({ selectedVoice, rate, pitch, volume, loop, sentenceDelay, startDelay })
  },
  setPitch: (pitch) => {
    set({ pitch })
    const { selectedVoice, rate, volume, loop, sentenceDelay, startDelay } = get()
    saveSettings({ selectedVoice, rate, pitch, volume, loop, sentenceDelay, startDelay })
  },
  setVolume: (volume) => {
    set({ volume })
    const { selectedVoice, rate, pitch, loop, sentenceDelay, startDelay } = get()
    saveSettings({ selectedVoice, rate, pitch, volume, loop, sentenceDelay, startDelay })
  },
  setLoop: (loop) => {
    set({ loop })
    const { selectedVoice, rate, pitch, volume, sentenceDelay, startDelay } = get()
    saveSettings({ selectedVoice, rate, pitch, volume, loop, sentenceDelay, startDelay })
  },
  setSentenceDelay: (sentenceDelay) => {
    set({ sentenceDelay })
    const { selectedVoice, rate, pitch, volume, loop, startDelay } = get()
    saveSettings({ selectedVoice, rate, pitch, volume, loop, sentenceDelay, startDelay })
  },
  setStartDelay: (startDelay) => {
    set({ startDelay })
    const { selectedVoice, rate, pitch, volume, loop, sentenceDelay } = get()
    saveSettings({ selectedVoice, rate, pitch, volume, loop, sentenceDelay, startDelay })
  },
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setIsPaused: (isPaused) => set({ isPaused }),
  setIsSynthesizing: (isSynthesizing) => set({ isSynthesizing }),
  setProgress: (progress) => set({ progress }),
  showToast: (type, message) => set({ toast: { show: true, type, message } }),
  hideToast: () => set({ toast: { show: false, type: 'info', message: '' } }),
  resetParams: () => {
    set({ rate: 1.0, pitch: 1.0, volume: 1.0, loop: false, sentenceDelay: 0, startDelay: 0 })
    const { selectedVoice } = get()
    saveSettings({ selectedVoice, rate: 1.0, pitch: 1.0, volume: 1.0, loop: false, sentenceDelay: 0, startDelay: 0 })
  },
}))
