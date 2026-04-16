import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import TopBar from './TopBar'
import { useLocation } from 'react-router-dom'

const PAGE_TITLES = {
  '/': 'AgroGestión',
  '/porcinos': 'Porcinos',
  '/aves': 'Aves',
  '/piscicultura': 'Piscicultura',
  '/ganado': 'Ganado',
  '/apicultura': 'Apicultura',
  '/financiero': 'Financiero',
}

export default function Layout() {
  const { pathname } = useLocation()

  const title = Object.entries(PAGE_TITLES)
    .filter(([path]) => pathname.startsWith(path))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[1] || 'AgroGestión'

  const isRoot = pathname === '/'
  const showBack = !isRoot && !Object.keys(PAGE_TITLES).includes(pathname)

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <TopBar title={title} showBack={showBack} />
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
