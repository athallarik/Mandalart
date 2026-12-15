import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { queryClient } from '@/shared/lib/queryClient'
import { SessionProvider } from '@/shared/lib/session'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { AppShell } from '@/app/AppShell'
import { Toaster } from '@/shared/ui/Toaster'
import LoginPage from '@/features/auth/LoginPage'
import { MascotProvider } from '@/features/mascot/MascotProvider'

const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'))
const HomePage = lazy(() => import('@/features/grid/HomePage'))
const DailyLogPage = lazy(() => import('@/features/log/DailyLogPage'))
const ActionDetailPage = lazy(() => import('@/features/action/ActionDetailPage'))
const ArchiveListPage = lazy(() => import('@/features/archive/ArchiveListPage'))
const ArchiveViewPage = lazy(() => import('@/features/archive/ArchiveViewPage'))
const CreateMandalartWizard = lazy(() => import('@/features/wizard/CreateMandalartWizard'))

/** All routes, shared by the app and the dev harness. */
export function AppRoutes() {
  return (
    <Suspense fallback={null}>
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/catat" replace />} />
          <Route path="/grid" element={<HomePage />} />
          <Route path="/catat" element={<DailyLogPage />} />
          <Route path="/aksi/:id" element={<ActionDetailPage />} />
          <Route path="/arsip" element={<ArchiveListPage />} />
          <Route path="/arsip/:id" element={<ArchiveViewPage />} />
          <Route path="/pengaturan" element={<SettingsPage />} />
        </Route>
        <Route path="/buat" element={<CreateMandalartWizard />} />
      </Route>
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <MotionConfig reducedMotion="user">
          <MascotProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
            <Toaster />
          </MascotProvider>
        </MotionConfig>
      </SessionProvider>
    </QueryClientProvider>
  )
}
