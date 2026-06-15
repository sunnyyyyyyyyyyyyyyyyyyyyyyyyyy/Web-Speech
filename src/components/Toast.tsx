import { useEffect } from 'react'
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

export default function Toast() {
  const toast = useAppStore((s) => s.toast)
  const hideToast = useAppStore((s) => s.hideToast)

  useEffect(() => {
    if (!toast.show) return
    const timer = setTimeout(() => {
      hideToast()
    }, 4000)
    return () => clearTimeout(timer)
  }, [toast.show, toast.message, hideToast])

  if (!toast.show) return null

  const icons = {
    success: <CheckCircle size={20} className="text-success" />,
    error: <XCircle size={20} className="text-error" />,
    warning: <AlertTriangle size={20} className="text-warning" />,
    info: <Info size={20} className="text-accent" />,
  }

  const borderColors = {
    success: 'border-success/30',
    error: 'border-error/30',
    warning: 'border-warning/30',
    info: 'border-accent/30',
  }

  return (
    <div className="fixed top-6 right-6 z-[100] animate-slide-up">
      <div
        className={`glass-card px-5 py-4 flex items-start gap-3 min-w-[320px] max-w-[480px] ${borderColors[toast.type]}`}
      >
        <div className="mt-0.5 shrink-0">{icons[toast.type]}</div>
        <div className="flex-1">
          <p className="text-white/90 text-sm leading-relaxed">{toast.message}</p>
        </div>
        <button
          onClick={hideToast}
          className="shrink-0 p-1 rounded-md hover:bg-white/10 text-muted hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
