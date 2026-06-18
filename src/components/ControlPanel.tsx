import { useMemo } from 'react'
import { Volume2, Gauge, Music, RotateCcw, ChevronDown, Repeat, Clock, Timer, Globe, Users } from 'lucide-react'
import { useAppStore, type VoiceInfo } from '@/store/useAppStore'

const LANG_OPTIONS = [
  { value: 'all', label: '全部显示 Show All' },
  { value: 'zh-CN', label: '中文 Chinese' },
  { value: 'en-US', label: '英语 English (US)' },
  { value: 'ja-JP', label: '日语 日本語' },
  { value: 'ko-KR', label: '韩语 한국어' },
  { value: 'fr-FR', label: '法语 Français' },
  { value: 'de-DE', label: '德语 Deutsch' },
  { value: 'es-ES', label: '西班牙语 Español' },
  { value: 'ru-RU', label: '俄语 Русский' },
]

const GENDER_OPTIONS: { value: 'all' | 'male' | 'female'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'male', label: '男声' },
  { value: 'female', label: '女声' },
]

export default function ControlPanel() {
  const voices = useAppStore((s) => s.voices)
  const selectedVoice = useAppStore((s) => s.selectedVoice)
  const setSelectedVoice = useAppStore((s) => s.setSelectedVoice)
  const rate = useAppStore((s) => s.rate)
  const setRate = useAppStore((s) => s.setRate)
  const pitch = useAppStore((s) => s.pitch)
  const setPitch = useAppStore((s) => s.setPitch)
  const volume = useAppStore((s) => s.volume)
  const setVolume = useAppStore((s) => s.setVolume)
  const loop = useAppStore((s) => s.loop)
  const setLoop = useAppStore((s) => s.setLoop)
  const sentenceDelay = useAppStore((s) => s.sentenceDelay)
  const setSentenceDelay = useAppStore((s) => s.setSentenceDelay)
  const startDelay = useAppStore((s) => s.startDelay)
  const setStartDelay = useAppStore((s) => s.setStartDelay)
  const selectedLang = useAppStore((s) => s.selectedLang)
  const setSelectedLang = useAppStore((s) => s.setSelectedLang)
  const preferredGender = useAppStore((s) => s.preferredGender)
  const setPreferredGender = useAppStore((s) => s.setPreferredGender)
  const resetParams = useAppStore((s) => s.resetParams)

  const autoSelectVoice = (lang: string, gender: 'all' | 'male' | 'female', pool: VoiceInfo[]): string => {
    if (pool.length === 0) return ''
    let match: VoiceInfo | undefined
    if (gender !== 'all') {
      const target = gender === 'female' ? 'Female' : 'Male'
      const opposite = gender === 'female' ? 'Male' : 'Female'
      match = pool.find(v => v.gender === target) || pool.find(v => v.gender === opposite)
    }
    if (!match) match = pool.find(v => v.lang.toLowerCase().startsWith(lang.toLowerCase())) || pool[0]
    return match.name
  }

  const filteredVoices = useMemo(() => {
    if (selectedLang === 'all') return voices
    return voices.filter(v => v.lang.toLowerCase().startsWith(selectedLang.toLowerCase()))
  }, [voices, selectedLang])

  const groupedVoices = useMemo(() => {
    const groups: Record<string, VoiceInfo[]> = {}
    for (const voice of filteredVoices) {
      const lang = voice.lang || 'unknown'
      if (!groups[lang]) groups[lang] = []
      groups[lang].push(voice)
    }
    return groups
  }, [filteredVoices])

  const handleLangChange = (lang: string) => {
    setSelectedLang(lang)
    const pool = lang === 'all' ? voices : voices.filter(v => v.lang.toLowerCase().startsWith(lang.toLowerCase()))
    setSelectedVoice(autoSelectVoice(lang, preferredGender, pool))
  }

  const handleGenderChange = (gender: 'all' | 'male' | 'female') => {
    setPreferredGender(gender)
    const pool = selectedLang === 'all' ? voices : voices.filter(v => v.lang.toLowerCase().startsWith(selectedLang.toLowerCase()))
    setSelectedVoice(autoSelectVoice(selectedLang, gender, pool))
  }

  const sliders = [
    {
      label: '语速',
      icon: <Gauge size={16} />,
      value: rate,
      min: 0.5,
      max: 2.0,
      step: 0.1,
      onChange: setRate,
      display: `${rate.toFixed(1)}x`,
    },
    {
      label: '音调',
      icon: <Music size={16} />,
      value: pitch,
      min: 0,
      max: 2.0,
      step: 0.1,
      onChange: setPitch,
      display: pitch.toFixed(1),
    },
    {
      label: '音量',
      icon: <Volume2 size={16} />,
      value: volume,
      min: 0,
      max: 1.0,
      step: 0.05,
      onChange: setVolume,
      display: `${Math.round(volume * 100)}%`,
    },
    {
      label: '句间延迟',
      icon: <Clock size={16} />,
      value: sentenceDelay,
      min: 0,
      max: 5000,
      step: 100,
      onChange: setSentenceDelay,
      display: sentenceDelay === 0 ? '无' : `${(sentenceDelay / 1000).toFixed(1)}s`,
    },
    {
      label: '起始延迟',
      icon: <Timer size={16} />,
      value: startDelay,
      min: 0,
      max: 10000,
      step: 500,
      onChange: setStartDelay,
      display: startDelay === 0 ? '无' : `${(startDelay / 1000).toFixed(1)}s`,
    },
  ]

  return (
    <div className="glass-card p-6 flex flex-col gap-5 h-full animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">语音参数</h2>
        <button
          onClick={resetParams}
          className="p-1.5 rounded-lg hover:bg-white/10 text-muted hover:text-white transition-colors"
          title="重置参数"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-sm text-white/70 font-medium flex items-center gap-2">
              <Globe size={14} className="text-accent" />
              语言
            </label>
            <div className="relative">
              <select
                value={selectedLang}
                onChange={(e) => handleLangChange(e.target.value)}
                className="w-full appearance-none bg-black/30 border border-white/10 rounded-xl px-3 py-2.5 pr-8 text-sm text-white/90 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30 transition-all cursor-pointer"
              >
                {LANG_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-white/70 font-medium flex items-center gap-2">
              <Users size={14} className="text-accent" />
              音色
            </label>
            <div className="flex rounded-xl border border-white/10 p-1 bg-black/30">
              {GENDER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleGenderChange(opt.value)}
                  className={`flex-1 py-1.5 text-sm font-medium rounded-lg transition ${
                    preferredGender === opt.value
                      ? 'bg-accent/20 text-accent shadow-sm'
                      : 'text-white/60 hover:text-white/90'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm text-white/70 font-medium">语音类型</label>
          <div className="relative">
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full appearance-none bg-black/30 border border-white/10 rounded-xl px-4 py-3 pr-10 text-white/90 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30 transition-all cursor-pointer"
            >
              {voices.length === 0 && (
                <option value="">正在加载语音列表...</option>
              )}
              {Object.entries(groupedVoices).map(([lang, vs]) => (
                <optgroup key={lang} label={lang}>
                  {vs.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.displayName} {v.gender === 'Female' ? '♀' : v.gender === 'Male' ? '♂' : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            />
          </div>
        </div>
      </div>

      <div className="space-y-5 flex-1">
        {sliders.map((s) => {
          const percent = s.max > s.min ? ((s.value - s.min) / (s.max - s.min)) * 100 : 0
          return (
            <div key={s.label} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-white/70">
                  <span className="text-accent">{s.icon}</span>
                  {s.label}
                </div>
                <span className="text-sm font-mono text-accent font-medium tabular-nums">
                  {s.display}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                onChange={(e) => s.onChange(parseFloat(e.target.value))}
                style={{ '--value-percent': `${percent}%` } as React.CSSProperties}
                className="w-full"
              />
            </div>
          )
        })}
      </div>

      <div className="pt-2 border-t border-white/10">
        <label className="flex items-center gap-3 cursor-pointer group">
          <div className="relative">
            <input
              type="checkbox"
              checked={loop}
              onChange={(e) => setLoop(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-black/30 border border-white/20 rounded-full peer-checked:bg-accent/30 peer-checked:border-accent/50 transition-all" />
            <div className="absolute left-1 top-1 w-4 h-4 bg-white/60 rounded-full transition-all peer-checked:translate-x-5 peer-checked:bg-accent" />
          </div>
          <div className="flex items-center gap-2 text-sm text-white/70 group-hover:text-white/90 transition-colors">
            <Repeat size={16} className="text-accent" />
            循环播放
          </div>
        </label>
      </div>
    </div>
  )
}
