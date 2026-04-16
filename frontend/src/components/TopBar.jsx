import { useNavigate, useLocation } from 'react-router-dom'
import { ChevronLeft, LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function TopBar({ title, showBack = false, rightAction }) {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-3 min-w-0">
        {showBack ? (
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-xl text-gray-600 active:bg-gray-100"
            style={{ minHeight: 44, minWidth: 44 }}
          >
            <ChevronLeft size={24} />
          </button>
        ) : (
          <span className="text-2xl">🌱</span>
        )}
        <h1 className="text-lg font-semibold text-gray-900 truncate">
          {title || 'AgroGestión'}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        {rightAction}
        {isHome && (
          <button
            onClick={logout}
            className="p-2 rounded-xl text-gray-500 active:bg-gray-100"
            style={{ minHeight: 44, minWidth: 44 }}
          >
            <LogOut size={20} />
          </button>
        )}
      </div>
    </header>
  )
}
