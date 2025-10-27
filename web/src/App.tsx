import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Toaster } from './components/ui/Toaster'
import { Sidebar } from './components/layout/Sidebar'
import { useThemeStore } from './store/themeStore'
import { useSidebarStore } from './store/sidebarStore'

export default function App() {
  const theme = useThemeStore((state) => state.theme)
  const closeSidebar = useSidebarStore((state) => state.close)
  const location = useLocation()
  
  // Check if current route is the public vote page
  const isVotePage = location.pathname === '/vote'

  useEffect(() => {
    // Apply theme to html element
    const root = document.documentElement
    
    if (theme === 'light') {
      root.classList.remove('dark')
      root.classList.add('light')
    } else {
      root.classList.remove('light')
      root.classList.add('dark')
    }
  }, [theme])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Subtle pattern overlay */}
      <div className="fixed inset-0 opacity-[0.015] dark:opacity-[0.02] pointer-events-none" 
           style={{backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(0 0 0) 1px, transparent 0)', backgroundSize: '40px 40px'}}
      />
      
      <div className="flex relative">
        {/* Only show sidebar if NOT on vote page */}
        {!isVotePage && <Sidebar />}
        <main 
          className="flex-1 min-h-screen w-full relative"
          onClick={closeSidebar}
        >
          <Outlet />
        </main>
      </div>
      <Toaster />
    </div>
  )
}
