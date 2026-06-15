import { useRef, useCallback } from 'react'
import { Upload, X, FileText } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

export default function TextInput() {
  const text = useAppStore((s) => s.text)
  const setText = useAppStore((s) => s.setText)
  const showToast = useAppStore((s) => s.showToast)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = useCallback(
    (file: File) => {
      if (!file.name.endsWith('.txt')) {
        showToast('error', '仅支持 .txt 文本文件')
        return
      }
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        if (content) {
          setText(content)
          showToast('success', `已加载文件: ${file.name}`)
        }
      }
      reader.onerror = () => {
        showToast('error', '文件读取失败')
      }
      reader.readAsText(file)
    },
    [setText, showToast]
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file) handleFileUpload(file)
    },
    [handleFileUpload]
  )

  const onDragOver = (e: React.DragEvent) => e.preventDefault()

  return (
    <div className="glass-card p-6 flex flex-col gap-4 h-full animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <FileText size={20} className="text-accent" />
          文本输入
        </h2>
        {text.length > 0 && (
          <button
            onClick={() => setText('')}
            className="p-1.5 rounded-lg hover:bg-white/10 text-muted hover:text-white transition-colors"
            title="清空文本"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="relative flex-1 min-h-[300px]">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="在此输入要转换为语音的文本，或拖拽上传 .txt 文件..."
          className="w-full h-full min-h-[300px] bg-black/30 border border-white/10 rounded-xl p-4 text-white/90 placeholder:text-white/30 resize-none focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30 transition-all leading-relaxed"
          spellCheck={false}
        />
        <div className="absolute bottom-3 right-3 text-xs text-muted bg-black/50 px-2 py-1 rounded-md">
          {text.length.toLocaleString()} / 50,000
        </div>
      </div>

      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-accent/50 hover:bg-accent/5 transition-all group"
      >
        <Upload size={24} className="text-muted group-hover:text-accent transition-colors group-hover:scale-110" />
        <span className="text-sm text-muted group-hover:text-white/80 transition-colors">
          点击或拖拽上传 .txt 文件
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFileUpload(file)
            e.target.value = ''
          }}
        />
      </div>
    </div>
  )
}
