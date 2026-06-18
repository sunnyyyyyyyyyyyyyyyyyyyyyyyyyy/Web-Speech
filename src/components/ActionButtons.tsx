import { useRef, useState } from 'react'
import { Play, Square, Download, Loader2, Radio, Pause } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { ttsService } from '@/services/tts'
import { recorderService } from '@/services/recorder'
import { convertToMp3, downloadBlob } from '@/utils/download'

export default function ActionButtons() {
  const text = useAppStore((s) => s.text)
  const selectedVoice = useAppStore((s) => s.selectedVoice)
  const rate = useAppStore((s) => s.rate)
  const pitch = useAppStore((s) => s.pitch)
  const volume = useAppStore((s) => s.volume)
  const loop = useAppStore((s) => s.loop)
  const sentenceDelay = useAppStore((s) => s.sentenceDelay)
  const startDelay = useAppStore((s) => s.startDelay)
  const isPlaying = useAppStore((s) => s.isPlaying)
  const isPaused = useAppStore((s) => s.isPaused)
  const isSynthesizing = useAppStore((s) => s.isSynthesizing)
  const setIsPlaying = useAppStore((s) => s.setIsPlaying)
  const setIsPaused = useAppStore((s) => s.setIsPaused)
  const setIsSynthesizing = useAppStore((s) => s.setIsSynthesizing)
  const setProgress = useAppStore((s) => s.setProgress)
  const showToast = useAppStore((s) => s.showToast)

  const [isRecording, setIsRecording] = useState(false)
  const recordingRef = useRef(false)

  const hasText = text.trim().length > 0

  const handlePlay = async () => {
    if (!hasText) {
      showToast('warning', '请先输入文本内容')
      return
    }

    ttsService.configure(selectedVoice, rate, pitch, volume)
    ttsService.setOptions({ loop, sentenceDelay, startDelay })
    ttsService.setEvents({
      onStart: () => {
        setIsPlaying(true)
        setIsPaused(false)
        setProgress(0)
      },
      onEnd: () => {
        if (!loop) {
          setIsPlaying(false)
          setIsPaused(false)
          setProgress(100)
          setTimeout(() => setProgress(0), 500)
        }
      },
      onError: (err) => {
        showToast('error', err)
        setIsPlaying(false)
      },
      onProgress: (current, total) => {
        setProgress((current / total) * 100)
      },
    })

    await ttsService.play(text)
  }

  const handleStop = () => {
    ttsService.stop()
    setIsPlaying(false)
    setIsPaused(false)
    setProgress(0)

    if (recordingRef.current) {
      recordingRef.current = false
      setIsRecording(false)
      const blob = recorderService.stop()
      if (blob) {
        showToast('info', '录制已停止，未生成完整音频')
      }
    }
  }

  const handlePauseResume = () => {
    if (!isPlaying) return
    if (isPaused) {
      if (ttsService.resume()) {
        setIsPaused(false)
      }
    } else {
      if (ttsService.pause()) {
        setIsPaused(true)
      }
    }
  }

  const handleGenerateMP3 = async () => {
    if (!hasText) {
      showToast('warning', '请先输入文本内容')
      return
    }

    setIsSynthesizing(true)

    try {
      const result = await recorderService.start()
      if (!result.success) {
        showToast('error', result.error || '录制启动失败')
        setIsSynthesizing(false)
        return
      }

      recordingRef.current = true
      setIsRecording(true)
      showToast('info', '请在弹出的窗口中选择"此标签页"并勾选"分享标签页音频"')

      ttsService.configure(selectedVoice, rate, pitch, volume)
      ttsService.setOptions({ loop, sentenceDelay, startDelay })
      ttsService.setEvents({
        onStart: () => {
          setIsPlaying(true)
          setProgress(0)
        },
        onEnd: () => {
          setIsPlaying(false)
          setProgress(100)
          setTimeout(() => setProgress(0), 500)

          if (recordingRef.current) {
            recordingRef.current = false
            setIsRecording(false)
            const blob = recorderService.stop()
            if (blob) {
              handleRecordedBlob(blob)
            }
          }
          setIsSynthesizing(false)
        },
        onError: (err) => {
          showToast('error', err)
          setIsPlaying(false)

          if (recordingRef.current) {
            recordingRef.current = false
            setIsRecording(false)
            recorderService.stop()
          }
          setIsSynthesizing(false)
        },
        onProgress: (current, total) => {
          setProgress((current / total) * 100)
        },
      })

      await ttsService.play(text)
    } catch (error) {
      const message = error instanceof Error ? error.message : '生成失败'
      showToast('error', message)
      setIsSynthesizing(false)

      if (recordingRef.current) {
        recordingRef.current = false
        setIsRecording(false)
        recorderService.stop()
      }
    }
  }

  const handleRecordedBlob = async (blob: Blob) => {
    try {
      showToast('info', '正在转换音频格式...')
      const mp3Blob = await convertToMp3(blob)
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      const filename = `voiceforge-${timestamp}.mp3`
      downloadBlob(mp3Blob, filename)
      showToast('success', 'MP3 文件已下载')
    } catch (error) {
      console.error('Audio conversion failed:', error)
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      downloadBlob(blob, `voiceforge-${timestamp}.webm`)
      showToast('warning', 'MP3 转换失败，已下载 WebM 格式')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 animate-slide-up">
      <button
        onClick={handlePlay}
        disabled={!hasText || isSynthesizing}
        className="btn-primary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isPlaying ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            播放中...
          </>
        ) : (
          <>
            <Play size={18} />
            预览播放
          </>
        )}
      </button>

      <button
        onClick={handleStop}
        disabled={!isPlaying && !isRecording}
        className="btn-secondary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Square size={18} />
        停止
      </button>

      <button
        onClick={handlePauseResume}
        disabled={!isPlaying || isSynthesizing}
        className="btn-secondary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isPaused ? (
          <>
            <Play size={18} />
            继续
          </>
        ) : (
          <>
            <Pause size={18} />
            暂停
          </>
        )}
      </button>

      <button
        onClick={handleGenerateMP3}
        disabled={!hasText || isPlaying || isSynthesizing}
        className="btn-primary flex items-center gap-2 bg-secondary/10 border-secondary/30 text-secondary hover:bg-secondary/20 hover:border-secondary/50 hover:shadow-[0_0_20px_rgba(167,139,250,0.2)] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isSynthesizing ? (
          <>
            <Radio size={18} className="animate-pulse text-red-400" />
            录制中...
          </>
        ) : (
          <>
            <Download size={18} />
            生成 MP3
          </>
        )}
      </button>
    </div>
  )
}
