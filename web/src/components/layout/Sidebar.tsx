import { NavLink } from 'react-router-dom'
import { ShieldCheck, Users, Vote, Menu, X, Moon, Sun, ChevronLeft, ChevronRight, Settings } from 'lucide-react'
import { cn } from '../../utils/cn'
import { WalletStatus } from '../shared/WalletStatus'
import { useSidebarStore } from '../../store/sidebarStore'
import { useThemeStore } from '../../store/themeStore'
import { useState } from 'react'

const links = [
  { to: '/', label: 'Dashboard', icon: ShieldCheck },
  { to: '/voters', label: 'Voter Registry', icon: Users },
  { to: '/candidates', label: 'Candidates', icon: Users },
  { to: '/vote', label: 'Vote', icon: Vote },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const { isOpen, toggle, close } = useSidebarStore()
  const { theme, toggleTheme } = useThemeStore()
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggle}
        className="fixed top-4 left-4 z-50 rounded-lg bg-white dark:bg-slate-900 p-2 shadow-lg lg:hidden border border-slate-200 dark:border-slate-800"
        aria-label="Toggle menu"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={close}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-40 h-screen border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/80 backdrop-blur-md transition-all duration-300 ease-in-out overflow-y-auto',
          isCollapsed ? 'w-20' : 'w-72',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          isCollapsed ? 'px-2 py-6' : 'px-5 py-6'
        )}
      >
        <div className="flex flex-col gap-8 h-full">
          {/* Header */}
          <div className="flex items-start justify-between">
            {!isCollapsed && (
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  OnChain Vote
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Admin Dashboard
                </p>
              </div>
            )}

            {/* Desktop Collapse + Theme Toggle */}
            <div className={cn("flex gap-1", isCollapsed && "flex-col mx-auto")}>
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle theme"
                title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              >
                {theme === 'light' ? (
                  <Moon className="h-5 w-5 text-slate-600" />
                ) : (
                  <Sun className="h-5 w-5 text-slate-400" />
                )}
              </button>

              {/* Desktop Collapse Toggle (hidden on mobile) */}
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="hidden lg:flex rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {isCollapsed ? (
                  <ChevronRight className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                ) : (
                  <ChevronLeft className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                )}
              </button>
            </div>
          </div>

          {!isCollapsed && <WalletStatus />}

          {/* Navigation */}
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={close}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all',
                    'hover:bg-slate-100 dark:hover:bg-slate-800/40',
                    isActive
                      ? 'bg-blue-50 dark:bg-slate-800/60 text-blue-600 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400',
                    isCollapsed && 'justify-center'
                  )
                }
                title={isCollapsed ? link.label : undefined}
              >
                <link.icon className="h-4 w-4" />
                {!isCollapsed && link.label}
              </NavLink>
            ))}
          </nav>

          {/* Footer Info */}
          {!isCollapsed && (
            <div className="mt-auto rounded-lg border border-blue-200 dark:border-slate-800 bg-gradient-to-br from-blue-50 to-slate-50 dark:from-slate-900/60 dark:to-slate-900/40 p-4 shadow-md">
              <div className="flex items-center gap-2 mb-1">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                  Blockchain Voting
                </p>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Secure • Transparent • Decentralized
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
