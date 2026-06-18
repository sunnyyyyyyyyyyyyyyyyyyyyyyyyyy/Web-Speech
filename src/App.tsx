import { useEffect } from 'react'
import { Mic } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { ttsService } from '@/services/tts'
import TextInput from '@/components/TextInput'
import ControlPanel from '@/components/ControlPanel'
import ActionButtons from '@/components/ActionButtons'
import Toast from '@/components/Toast'

export default function App() {
  const setVoices = useAppStore((s) => s.setVoices)
  const setSelectedVoice = useAppStore((s) => s.setSelectedVoice)

  useEffect(() => {
    let hasInitialized = false

    const loadVoices = () => {
      const voices = ttsService.getVoices()
      if (voices.length === 0) return

      setVoices(voices)

      // 首次加载时，优先使用上次保存的语音
      if (!hasInitialized) {
        hasInitialized = true
        const { selectedVoice, selectedLang, preferredGender } = useAppStore.getState()
        const voiceExists = voices.some(v => v.name === selectedVoice)

        if (voiceExists) {
          // 保存的语音仍然可用，保持不变
          return
        }

        // 保存的语音不可用，根据语言和性别偏好选择默认语音
        const pool = selectedLang === 'all'
          ? voices
          : voices.filter(v => v.lang.toLowerCase().startsWith(selectedLang.toLowerCase()))

        let defaultVoice: typeof voices[0] | undefined
        if (preferredGender !== 'all') {
          const target = preferredGender === 'female' ? 'Female' : 'Male'
          const opposite = preferredGender === 'female' ? 'Male' : 'Female'
          defaultVoice = pool.find(v => v.gender === target) || pool.find(v => v.gender === opposite)
        }
        if (!defaultVoice) {
          defaultVoice = pool.find(v => v.lang.toLowerCase().startsWith('zh')) || pool[0]
        }
        if (defaultVoice) {
          setSelectedVoice(defaultVoice.name)
        }
      }
    }

    loadVoices()

    window.speechSynthesis.onvoiceschanged = loadVoices

    return () => {
      window.speechSynthesis.onvoiceschanged = null
    }
  }, [setVoices, setSelectedVoice])

  return (
    <div className="min-h-screen bg-background relative">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <header className="text-center space-y-3 animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
              <Mic size={22} className="text-accent" />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white font-display tracking-tight">
              语音工坊
            </h1>
          </div>
          <p className="text-white/50 text-lg font-light">
            浏览器原生文本转语音工具 · 基于 Web Speech API
          </p>
          <div className="h-1 w-24 bg-gradient-to-r from-accent to-secondary rounded-full mx-auto" />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 flex flex-col gap-6">
            <TextInput />
            <div className="glass-card p-5 flex items-center justify-between gap-4 flex-wrap">
              <ActionButtons />
            </div>
          </div>
          <div className="lg:col-span-2 flex flex-col gap-6">
            <ControlPanel />
          </div>
        </div>

        <footer className="text-center text-xs text-white/30 py-4">
          语音工坊 VoiceForge · 基于 Web Speech API · Browser App
        </footer>
      </div>

      <Toast />
    </div>
  )
}
