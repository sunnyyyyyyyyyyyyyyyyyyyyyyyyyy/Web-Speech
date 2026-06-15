import { useMemo } from 'react'
import { Volume2, Gauge, Music, RotateCcw, ChevronDown, Repeat, Clock, Timer } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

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
  const resetParams = useAppStore((s) => s.resetParams)

  const groupedVoices = useMemo(() => {
    const groups: Record<string, typeof voices> = {}
    for (const voice of voices) {
      const lang = voice.lang || 'unknown'
      if (!groups[lang]) groups[lang] = []
      groups[lang].push(voice)
    }
    return groups
  }, [voices])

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
