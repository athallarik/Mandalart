import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'

const state = { session: null, loading: false }
vi.mock('@/shared/lib/session', () => ({ useSession: () => state }))
const { RequireAuth } = await import('./RequireAuth')

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>halaman masuk</p>} />
        <Route element={<RequireAuth />}>
          <Route path="/" element={<p>beranda</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => { state.session = null; state.loading = false })

test('without a session it redirects to /login', () => {
  renderAt('/')
  expect(screen.getByText('halaman masuk')).toBeInTheDocument()
})

test('with a session it renders the protected page', () => {
  state.session = { user: { id: 'u1' } }
  renderAt('/')
  expect(screen.getByText('beranda')).toBeInTheDocument()
})

test('while the session is loading it shows neither', () => {
  state.loading = true
  renderAt('/')
  expect(screen.queryByText('halaman masuk')).toBeNull()
  expect(screen.queryByText('beranda')).toBeNull()
})
