import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage, useAuth } from './AuthContext'

function AuthBrand() {
  return <Link className="auth-brand" to="/" aria-label="Persona home"><span className="brand-mark">✦</span><span>persona</span></Link>
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, loading, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isRegister = mode === 'register'
  const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/'

  if (!loading && user) return <Navigate to={destination} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegister) await register(email, password)
      else await login(email, password)
      navigate(destination, { replace: true })
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-screen">
      <div className="auth-glow auth-glow-violet" /><div className="auth-glow auth-glow-cyan" />
      <AuthBrand />
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-orb"><span>✦</span></div>
        <p className="eyebrow">YOUR PERSONAL AI WORKSPACE</p>
        <h1 id="auth-title">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-subtitle">{isRegister ? 'A thoughtful space for everything you want to make.' : 'Sign in to pick up where your ideas left off.'}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="auth-email">Email address</label>
          <input id="auth-email" name="email" type="email" autoComplete="email" required maxLength={320} placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
          <div className="auth-password-label"><label htmlFor="auth-password">Password</label>{isRegister && <span>At least 12 characters</span>}</div>
          <input id="auth-password" name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 12 : 1} maxLength={128} placeholder={isRegister ? 'Create a strong password' : 'Enter your password'} value={password} onChange={(event) => setPassword(event.target.value)} />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={submitting || loading}>
            {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
            <span aria-hidden="true">↗</span>
          </button>
        </form>
        <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to Persona?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
        <div className="auth-assurance"><span>▣</span> Your password is encrypted and never stored in plain text.</div>
      </section>
      <p className="auth-footer">A calmer way to work with AI.</p>
    </main>
  )
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="auth-loading" aria-busy="true">Loading your workspace…</div>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}
