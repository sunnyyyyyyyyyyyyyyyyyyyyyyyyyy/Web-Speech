export interface TTSEvents {
  onStart?: () => void
  onEnd?: () => void
  onError?: (error: string) => void
  onProgress?: (current: number, total: number) => void
}

class TTSService {
  private chunks: string[] = []
  private currentChunkIndex = 0
  private isPlaying = false
  private events: TTSEvents = {}
  private voiceName = ''
  private rate = 1.0
  private pitch = 1.0
  private volume = 1.0
  private loop = false
  private sentenceDelay = 0
  private startDelay = 0
  private loopCount = 0
  private isPaused = false

  configure(voiceName: string, rate: number, pitch: number, volume: number) {
    this.voiceName = voiceName
    this.rate = rate
    this.pitch = pitch
    this.volume = volume
  }

  setOptions(options: { loop?: boolean; sentenceDelay?: number; startDelay?: number }) {
    if (options.loop !== undefined) this.loop = options.loop
    if (options.sentenceDelay !== undefined) this.sentenceDelay = options.sentenceDelay
    if (options.startDelay !== undefined) this.startDelay = options.startDelay
  }

  setEvents(events: TTSEvents) {
    this.events = events
  }

  async play(text: string) {
    if (!text.trim()) {
      this.events.onError?.('文本内容为空')
      return
    }

    if (!window.speechSynthesis) {
      this.events.onError?.('浏览器不支持语音合成')
      return
    }

    this.stop()
    this.chunks = this.chunkText(text)
    this.currentChunkIndex = 0
    this.isPlaying = true
    this.isPaused = false
    this.loopCount = 0
    this.events.onStart?.()

    // 起始延迟
    const doPlay = () => {
      const voices = window.speechSynthesis.getVoices()
      if (voices.length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          this.speakNext()
        }
      } else {
        this.speakNext()
      }
    }

    if (this.startDelay > 0) {
      setTimeout(doPlay, this.startDelay)
    } else {
      doPlay()
    }
  }

  private chunkText(text: string): string[] {
    const chunks: string[] = []
    const maxLength = 300
    const separators = ['。', '！', '？', '.', '!', '?', '，', ',', '；', ';']

    let current = 0
    while (current < text.length) {
      let end = Math.min(current + maxLength, text.length)

      if (end < text.length) {
        let lastSeparator = -1
        for (const sep of separators) {
          const pos = text.lastIndexOf(sep, end)
          if (pos > current && pos > lastSeparator) {
            lastSeparator = pos
          }
        }

        if (lastSeparator > current) {
          end = lastSeparator + 1
        }
      }

      const chunk = text.slice(current, end).trim()
      if (chunk) {
        chunks.push(chunk)
      }
      current = end
    }

    return chunks
  }

  private speakNext() {
    if (!this.isPlaying) return
    if (this.currentChunkIndex >= this.chunks.length) {
      // 检查是否需要循环播放
      if (this.loop) {
        this.loopCount++
        this.currentChunkIndex = 0
        // 循环时添加延迟
        if (this.sentenceDelay > 0) {
          setTimeout(() => this.speakNext(), this.sentenceDelay)
        } else {
          this.speakNext()
        }
        return
      }
      this.isPlaying = false
      this.events.onEnd?.()
      return
    }

    try {
      const utterance = new SpeechSynthesisUtterance(this.chunks[this.currentChunkIndex])
      utterance.rate = Math.min(Math.max(this.rate, 0.1), 2.0)
      utterance.pitch = Math.min(Math.max(this.pitch, 0), 2.0)
      utterance.volume = Math.min(Math.max(this.volume, 0), 1.0)

      const voices = window.speechSynthesis.getVoices()
      let selectedVoice: SpeechSynthesisVoice | undefined

      if (this.voiceName) {
        selectedVoice = voices.find(v => v.name === this.voiceName)
        if (!selectedVoice) {
          selectedVoice = voices.find(v => v.lang.startsWith(this.voiceName.split('-')[0]))
        }
      }

      if (selectedVoice) {
        utterance.voice = selectedVoice
      }

      utterance.onend = () => {
        this.currentChunkIndex++
        this.events.onProgress?.(this.currentChunkIndex, this.chunks.length)
        // 句间延迟
        if (this.sentenceDelay > 0 && this.currentChunkIndex < this.chunks.length) {
          setTimeout(() => this.speakNext(), this.sentenceDelay)
        } else {
          this.speakNext()
        }
      }

      utterance.onerror = (event) => {
        const errorMessages: Record<string, string> = {
          'canceled': '语音合成被取消',
          'interrupted': '语音合成被中断',
          'audio-busy': '音频设备忙',
          'audio-hardware': '音频硬件错误',
          'network': '网络错误',
          'not-allowed': '不允许访问语音合成',
          'synthesis-unavailable': '语音合成不可用',
          'synthesis-failed': '语音合成失败',
        }
        const message = errorMessages[event.error] || event.error || '语音合成错误'
        this.events.onError?.(message)
        this.isPlaying = false
        window.speechSynthesis.cancel()
      }

      window.speechSynthesis.speak(utterance)
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误'
      this.events.onError?.(message)
      this.isPlaying = false
    }
  }

  pause() {
    if (!this.isPlaying || this.isPaused) return false
    if (window.speechSynthesis) {
      window.speechSynthesis.pause()
    }
    this.isPaused = true
    return true
  }

  resume() {
    if (!this.isPlaying || !this.isPaused) return false
    if (window.speechSynthesis) {
      window.speechSynthesis.resume()
    }
    this.isPaused = false
    return true
  }

  stop() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    this.isPlaying = false
    this.isPaused = false
    this.currentChunkIndex = 0
    this.loopCount = 0
  }

  getPaused() {
    return this.isPaused
  }

  private guessGender(name: string): 'Female' | 'Male' | 'neutral' {
    const n = name.toLowerCase()
    const femaleNames = ['female', 'woman', 'girl', 'zira', 'jenny', 'sonia', 'natasha', 'hana', 'xiaoxiao', 'xiaoyi', 'libby', 'aria', 'vicki', 'yuna', 'laura', 'emma', 'susan', 'catherine', 'francesca', 'lisa', 'tatyana']
    const maleNames = ['male', 'man', 'boy', 'david', 'mark', 'james', 'stefan', 'tony', 'yunxi', 'yunjian', 'liam', 'guy', 'diego', 'ricardo', 'pavel']
    if (femaleNames.some(k => n.includes(k))) return 'Female'
    if (maleNames.some(k => n.includes(k))) return 'Male'
    return 'neutral'
  }

  getVoices() {
    const voices = window.speechSynthesis.getVoices()
    return voices.map(v => {
      return {
        name: v.name,
        displayName: `${v.name} (${v.lang})`,
        lang: v.lang,
        gender: this.guessGender(v.name),
      }
    })
  }
}

export const ttsService = new TTSService()
