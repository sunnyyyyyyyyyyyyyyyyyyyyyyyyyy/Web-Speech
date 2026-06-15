export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function webmToWav(webmBlob: Blob): Promise<Blob> {
  const audioContext = new AudioContext()
  const arrayBuffer = await webmBlob.arrayBuffer()
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)

  const numberOfChannels = audioBuffer.numberOfChannels
  const sampleRate = audioBuffer.sampleRate
  const bitDepth = 16

  const bytesPerSample = bitDepth / 8
  const blockAlign = numberOfChannels * bytesPerSample

  const dataLength = audioBuffer.length * blockAlign
  const buffer = new ArrayBuffer(44 + dataLength)
  const view = new DataView(buffer)

  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i))
    }
  }

  writeString(0, 'RIFF')
  view.setUint32(4, 36 + dataLength, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, numberOfChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * blockAlign, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, bitDepth, true)
  writeString(36, 'data')
  view.setUint32(40, dataLength, true)

  const offset = 44
  const channels: Float32Array[] = []
  for (let i = 0; i < numberOfChannels; i++) {
    channels.push(audioBuffer.getChannelData(i))
  }

  for (let i = 0; i < audioBuffer.length; i++) {
    for (let channel = 0; channel < numberOfChannels; channel++) {
      const sample = Math.max(-1, Math.min(1, channels[channel][i]))
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff
      view.setInt16(offset + (i * blockAlign) + (channel * bytesPerSample), intSample, true)
    }
  }

  return new Blob([buffer], { type: 'audio/wav' })
}

export async function convertToMp3(webmBlob: Blob): Promise<Blob> {
  try {
    const wavBlob = await webmToWav(webmBlob)
    const arrayBuffer = await wavBlob.arrayBuffer()

    const wavView = new DataView(arrayBuffer)
    const numChannels = wavView.getUint16(22, true)
    const sampleRate = wavView.getUint32(24, true)
    const dataOffset = 44
    const dataLength = wavView.getUint32(40, true)

    const samplesPerChannel = dataLength / (2 * numChannels)
    const leftChannel = new Int16Array(samplesPerChannel)
    const rightChannel = numChannels > 1 ? new Int16Array(samplesPerChannel) : null

    for (let i = 0; i < samplesPerChannel; i++) {
      leftChannel[i] = wavView.getInt16(dataOffset + i * numChannels * 2, true)
      if (numChannels > 1 && rightChannel) {
        rightChannel[i] = wavView.getInt16(dataOffset + i * numChannels * 2 + 2, true)
      }
    }

    const { Mp3Encoder } = await import('lamejs')
    const encoder = new Mp3Encoder(numChannels, sampleRate, 128)
    const mp3Data: Int8Array[] = []

    const sampleBlockSize = 1152
    for (let i = 0; i < samplesPerChannel; i += sampleBlockSize) {
      const leftBlock = leftChannel.subarray(i, i + sampleBlockSize)
      let mp3Block: Int8Array

      if (numChannels > 1 && rightChannel) {
        const rightBlock = rightChannel.subarray(i, i + sampleBlockSize)
        mp3Block = encoder.encodeBuffer(leftBlock, rightBlock)
      } else {
        mp3Block = encoder.encodeBuffer(leftBlock)
      }

      if (mp3Block.length > 0) {
        mp3Data.push(mp3Block)
      }
    }

    const finalBlock = encoder.flush()
    if (finalBlock.length > 0) {
      mp3Data.push(finalBlock)
    }

    const totalLength = mp3Data.reduce((sum, arr) => sum + arr.length, 0)
    const mp3Buffer = new Uint8Array(totalLength)
    let offset = 0
    for (const block of mp3Data) {
      mp3Buffer.set(block, offset)
      offset += block.length
    }

    return new Blob([mp3Buffer], { type: 'audio/mp3' })
  } catch (error) {
    console.error('MP3 conversion failed:', error)
    return webmBlob
  }
}
