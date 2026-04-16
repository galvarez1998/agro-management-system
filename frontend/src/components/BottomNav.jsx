import { useNavigate, useLocation } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'Inicio', emoji: '🏠', path: '/' },
  { label: 'Porcinos', emoji: '🐖', path: '/porcinos' },
  { label: 'Aves', emoji: '🐔', path: '/aves' },
  { label: 'Pesca', emoji: '🐟', path: '/piscicultura' },
  { label: 'Ganado', emoji: '🐄', path: '/ganado' },
  { label: 'Abejas', emoji: '🐝', path: '/apicultura' },
  { label: 'Finanzas', emoji: '💰', path: '/financiero' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex overflow-x-auto scrollbar-hide">
        {NAV_ITEMS.map(({ label, emoji, path }) => {
          const active = pathname === path || (path !== '/' && pathname.startsWith(path))
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center justify-center min-w-[4rem] py-2 px-1 flex-1 transition-colors ${
                active ? 'text-primary-600' : 'text-gray-400'
              }`}
              style={{ minHeight: 56 }}
            >
              <span className="text-xl leading-none mb-0.5">{emoji}</span>
              <span
                className={`text-[10px] font-medium leading-none ${
                  active ? 'text-primary-600' : 'text-gray-400'
                }`}
              >
                {label}
              </span>
              {active && (
                <span className="absolute bottom-0 w-8 h-0.5 bg-primary-600 rounded-full" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
