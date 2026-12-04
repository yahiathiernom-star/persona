import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { getErrorMessage, useAuth } from '../auth/AuthContext'
import { Icon } from './Icons'

const navigation = [
  { to: '/', label: 'Dashboard', icon: 'home' as const, end: true },
  { to: '/personalities', label: 'My Personalities', icon: 'sparkles' as const },
  { to: '/explore', label: 'Explore', icon: 'compass' as const },
  { to: '/conversations', label: 'Conversations', icon: 'messages' as const },
]

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')
  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(getErrorMessage(error))
    }
  }
  const initials = user?.email.slice(0, 2).toUpperCase() ?? 'P'
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Persona home"><span className="brand-mark"><Icon name="sparkles" /></span><span>persona</span></a>
        <div className="workspace-switch"><span className="workspace-avatar">{initials.slice(0, 1)}</span><span className="workspace-copy"><strong>{user?.email}</strong><small>Personal workspace</small></span><Icon name="chevron" className="nav-icon" /></div>
        <p className="nav-label">WORKSPACE</p>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><Icon name={item.icon} className="nav-icon" /><span>{item.label}</span>{item.label === 'My Personalities' && <span className="nav-count">4</span>}</NavLink>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><span className="upgrade-icon"><Icon name="zap" /></span><strong>Make it yours</strong><p>Build an assistant that works the way you do.</p><button className="upgrade-button" type="button">Create a personality <Icon name="arrow" /></button></div>
          <NavLink to="/settings" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><Icon name="settings" className="nav-icon" /><span>Settings</span></NavLink>
          {logoutError && <p className="logout-error" role="alert">{logoutError}</p>}
          <div className="profile-row"><span className="profile-avatar">{initials}</span><span className="workspace-copy"><strong>{user?.email}</strong><small>Personal workspace</small></span><button className="logout-button" type="button" onClick={handleLogout}>Sign out</button></div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar"><div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>Overview</strong></div><div className="topbar-actions"><label className="search-box"><Icon name="search" /><input aria-label="Search" placeholder="Search anything..." /><kbd>⌘ K</kbd></label><button className="icon-button" type="button" aria-label="Notifications"><Icon name="bell" /></button><span className="top-avatar">{initials}</span></div></header>
        <main className="page-content"><div className="demo-notice"><span className="demo-dot" /> Preview mode <span>— sample data for the Sprint 1 interface foundation</span></div><Outlet /></main>
      </div>
    </div>
  )
}
