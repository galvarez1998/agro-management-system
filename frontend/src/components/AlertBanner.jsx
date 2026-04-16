import { AlertTriangle, Info, CheckCircle, XCircle, X } from 'lucide-react'
import { useState } from 'react'

const variants = {
  warning: {
    bg: 'bg-amber-50 border-amber-300',
    icon: <AlertTriangle className="text-amber-500 shrink-0" size={20} />,
    text: 'text-amber-800',
  },
  error: {
    bg: 'bg-red-50 border-red-300',
    icon: <XCircle className="text-red-500 shrink-0" size={20} />,
    text: 'text-red-800',
  },
  success: {
    bg: 'bg-green-50 border-green-300',
    icon: <CheckCircle className="text-green-500 shrink-0" size={20} />,
    text: 'text-green-800',
  },
  info: {
    bg: 'bg-blue-50 border-blue-300',
    icon: <Info className="text-blue-500 shrink-0" size={20} />,
    text: 'text-blue-800',
  },
}

export default function AlertBanner({ message, type = 'warning', dismissible = true }) {
  const [visible, setVisible] = useState(true)
  if (!visible) return null
  const v = variants[type] || variants.info
  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border ${v.bg} mb-3`}>
      {v.icon}
      <p className={`text-sm flex-1 ${v.text}`}>{message}</p>
      {dismissible && (
        <button onClick={() => setVisible(false)} className="text-gray-400 hover:text-gray-600">
          <X size={16} />
        </button>
      )}
    </div>
  )
}
