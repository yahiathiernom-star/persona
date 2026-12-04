import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { AuthProvider } from './auth/AuthContext'

function renderApp(path = '/') {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider><App /></AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

function response(body: unknown, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body }
}

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe('Persona foundation', () => {
  it('renders the dashboard with a visible sample-data notice', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ id: 1, email: 'alex@example.com', created_at: '2026-12-04T10:00:00Z' })))
    renderApp()

    expect(await screen.findByRole('heading', { name: 'Good morning, alex' })).toBeInTheDocument()
    expect(screen.getByText(/sample data for the Sprint 1 interface foundation/)).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
  })

  it('redirects private routes to sign in when there is no session', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ detail: 'Authentication required' }, 401)))
    renderApp('/settings')

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
  })

  it('shows a useful error when sign in fails', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(response({ detail: 'Authentication required' }, 401))
      .mockResolvedValueOnce(response({ detail: 'Invalid email or password' }, 401)))
    renderApp('/login')
    fireEvent.change(await screen.findByLabelText('Email address'), { target: { value: 'alex@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'incorrect password' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('signs in and redirects to the private dashboard', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(response({ detail: 'Authentication required' }, 401))
      .mockResolvedValueOnce(response({ id: 1, email: 'alex@example.com', created_at: '2026-12-04T10:00:00Z' })))
    renderApp('/login')
    fireEvent.change(await screen.findByLabelText('Email address'), { target: { value: 'alex@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct horse battery' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Good morning, alex' })).toBeInTheDocument())
  })
})
