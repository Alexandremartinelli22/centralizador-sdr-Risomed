import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import {
  LayoutDashboard,
  Users,
  Building2,
  Activity as ActivityIcon,
  Clock,
  Kanban,
  LogOut,
  Bell,
  Menu,
  X,
  Plus,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { followupService } from '@/services/crm'
import { Followup } from '@/types/crm'
import { useRealtime } from '@/hooks/use-realtime'
import { Button } from '@/components/ui/button'

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [overdueCount, setOverdueCount] = useState(0)

  // Calculate overdue follow-ups
  const loadOverdueFollowups = async () => {
    try {
      const allFollowups = await followupService.getAll('status = "Pendente"')
      const now = new Date()
      const overdue = allFollowups.filter((f) => {
        if (!f.reminder_datetime && !f.due_date) return false
        const targetDate = new Date(f.reminder_datetime || f.due_date)
        return targetDate < now
      })
      setOverdueCount(overdue.length)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadOverdueFollowups()
  }, [location.pathname])

  // Realtime updates for followups
  useRealtime<Followup>('followups', () => {
    loadOverdueFollowups()
  })

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Leads', path: '/leads', icon: Users },
    { label: 'Empresas', path: '/empresas', icon: Building2 },
    { label: 'Atividades', path: '/atividades', icon: ActivityIcon },
    {
      label: 'Follow-ups',
      path: '/followups',
      icon: Clock,
      badge: overdueCount > 0 ? overdueCount : null,
    },
    { label: 'Etapas do Pipeline', path: '/pipeline', icon: Kanban },
  ]

  const getPageTitle = () => {
    const p = location.pathname
    if (p === '/') return 'Dashboard Comercial'
    if (p === '/leads') return 'Gestão de Leads'
    if (p === '/leads/novo') return 'Novo Lead'
    if (p.startsWith('/leads/') && p.endsWith('/editar')) return 'Editar Lead'
    if (p.startsWith('/leads/')) return 'Detalhes do Lead'
    if (p === '/empresas') return 'Empresas Cadastradas'
    if (p === '/empresas/nova') return 'Nova Empresa'
    if (p.startsWith('/empresas/')) return 'Detalhes da Empresa'
    if (p === '/atividades') return 'Timeline de Atividades'
    if (p === '/followups') return 'Lembretes & Follow-ups'
    if (p === '/pipeline') return 'Configuração do Pipeline'
    return 'Centralizador SDR'
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] font-sans text-slate-900 antialiased">
      {/* Desktop Sidebar (264px fixed) */}
      <aside className="hidden lg:flex flex-col w-[264px] bg-[#0B1220] text-slate-200 fixed inset-y-0 left-0 z-30 border-r border-slate-800">
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800/80 gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-600/30">
            S
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-white tracking-tight">Centralizador SDR</h1>
            <p className="text-[11px] text-slate-400 font-medium">Gestão & Prospecção</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path)

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive: active }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-all duration-150 ${
                    active || isActive
                      ? 'bg-indigo-600/15 text-indigo-400 font-semibold border-l-2 border-indigo-500 rounded-l-none pl-3'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span className="bg-amber-500 text-slate-950 text-[11px] font-bold px-1.5 py-0.5 rounded-full pulse-amber min-w-[20px] text-center">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-[#080d17]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold text-sm shadow-inner shrink-0">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : 'AL'}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-white truncate leading-snug">
                  {user?.name || 'Alexandre'}
                </p>
                <p className="text-[11px] text-slate-400 truncate leading-none">
                  {user?.email || 'alexandre@armodonto.com'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sair do sistema"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-[270px] bg-[#0B1220] text-slate-200 transform transition-transform duration-300 ease-in-out flex flex-col ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
              S
            </div>
            <span className="font-bold text-white text-[15px]">Centralizador SDR</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path)

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-400 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span className="bg-amber-500 text-slate-950 text-[11px] font-bold px-1.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-[#080d17]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                AL
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-white truncate">Alexandre</p>
                <p className="text-[11px] text-slate-400 truncate">alexandre@armodonto.com</p>
              </div>
            </div>
            <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-rose-400">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-[264px] min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200/80 sticky top-0 z-20 flex items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Abrir menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-[18px] sm:text-[20px] font-bold text-slate-900 tracking-tight">
              {getPageTitle()}
            </h2>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            {/* Quick Add Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/leads/novo')}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100/70"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Novo Lead</span>
            </Button>

            {/* Overdue Follow-ups Bell */}
            <button
              onClick={() => navigate('/followups')}
              title={
                overdueCount > 0
                  ? `${overdueCount} follow-up(s) pendente(s)/vencido(s)`
                  : 'Sem follow-ups vencidos'
              }
              className={`relative p-2.5 rounded-lg border transition-all ${
                overdueCount > 0
                  ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100/80 shadow-sm'
                  : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              <Bell className="w-4 h-4" />
              {overdueCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full bg-amber-500 text-[10px] font-extrabold text-slate-950 shadow-sm pulse-amber">
                  {overdueCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
