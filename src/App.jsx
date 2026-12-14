import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { queryClient } from '@/lib/queryClient'
import { SessionProvider } from '@/lib/session'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { AppShell } from '@/components/AppShell'
import { Toaster } from '@/components/ui/Toaster'
import LoginPage from '@/features/auth/LoginPage'

const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'))
const HomePage = lazy(() => import('@/features/grid/HomePage'))
const DailyLogPage = lazy(() => import('@/features/log/DailyLogPage'))
const ActionDetailPage = lazy(() => import('@/features/action/ActionDetailPage'))
const ArchiveListPage = lazy(() => import('@/features/archive/ArchiveListPage'))
const ArchiveViewPage = lazy(() => import('@/features/archive/ArchiveViewPage'))
const CreateMandalartWizard = lazy(() => import('@/features/wizard/CreateMandalartWizard'))

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <Suspense fallback={null}>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<RequireAuth />}>
                  <Route element={<AppShell />}>
                    <Route path="/" element={<HomePage />} />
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
          </BrowserRouter>
          <Toaster />
        </MotionConfig>
      </SessionProvider>
    </QueryClientProvider>
  )
}
