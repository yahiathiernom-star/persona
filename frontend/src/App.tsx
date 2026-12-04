import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthPage, RequireAuth } from './auth/AuthPages'
import { AppLayout } from './components/AppLayout'
import { ConversationsPage, DashboardPage, ExplorePage, PersonalitiesPage, SettingsPage } from './pages'

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<AuthPage mode="login" />} />
      <Route path="register" element={<AuthPage mode="register" />} />
      <Route path="*" element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route index element={<DashboardPage />} />
        <Route path="personalities" element={<PersonalitiesPage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="conversations" element={<ConversationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
