export class RecorderService {
  private mediaRecorder: MediaRecorder | null = null
  private recordedChunks: Blob[] = []
  private stream: MediaStream | null = null

  async start(): Promise<{ success: boolean; error?: string }> {
    try {
      if (!('getDisplayMedia' in navigator.mediaDevices)) {
        return {
          success: false,
          error: '当前浏览器不支持屏幕共享，请使用 Chrome 或 Edge 浏览器',
        }
      }

      // 尝试获取屏幕共享流（包含音频）
      let displayStream: MediaStream | null = null
      try {
        displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: 1 }, // 最低帧率，减少资源占用
          audio: true,
        })
      } catch (err) {
        console.error('getDisplayMedia failed:', err)
        return {
          success: false,
          error: '屏幕共享被取消或失败，请重试',
        }
      }

      // 等待一小段时间让音频轨道准备就绪
      await new Promise(resolve => setTimeout(resolve, 100))

      // 停止视频轨道，只保留音频
      displayStream.getVideoTracks().forEach((track) => {
        track.stop()
        displayStream!.removeTrack(track)
      })

      // 检查是否有音频轨道
      const audioTracks = displayStream.getAudioTracks()
      if (audioTracks.length === 0) {
        displayStream.getTracks().forEach((track) => track.stop())
        return {
          success: false,
          error: '未检测到音频，请在分享屏幕时务必勾选"分享标签页音频"',
        }
      }

      // 创建仅包含音频轨道的新流
      const audioStream = new MediaStream()
      audioTracks.forEach(track => audioStream.addTrack(track))
      this.stream = audioStream
      this.recordedChunks = []

      // 尝试不同的 MIME 类型
      const mimeTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/mp4',
      ]
      
      let selectedMimeType = ''
      for (const type of mimeTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          selectedMimeType = type
          break
        }
      }

      console.log('Selected MIME type:', selectedMimeType || 'default')

      const options: MediaRecorderOptions = selectedMimeType
        ? { mimeType: selectedMimeType }
        : {}

      this.mediaRecorder = new MediaRecorder(audioStream, options)

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.recordedChunks.push(event.data)
        }
      }

      this.mediaRecorder.onstop = () => {
        audioStream.getTracks().forEach((track) => track.stop())
      }

      this.mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event)
      }

      // 延迟启动，确保流已准备好
      await new Promise(resolve => setTimeout(resolve, 50))
      this.mediaRecorder.start(100)

      return { success: true }
    } catch (error) {
      console.error('Recorder start error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : '录制启动失败，请确保已勾选"分享标签页音频"',
      }
    }
  }

  stop(): Blob | null {
    if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
      return null
    }

    this.mediaRecorder.stop()

    const mimeType = this.mediaRecorder.mimeType || 'audio/webm'
    const blob = new Blob(this.recordedChunks, { type: mimeType })
    this.recordedChunks = []

    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop())
      this.stream = null
    }

    return blob
  }

  getState(): 'inactive' | 'recording' | 'paused' {
    return this.mediaRecorder?.state ?? 'inactive'
  }
}

export const recorderService = new RecorderService()
