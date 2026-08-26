/* Main App Component - Handles routing (using react-router-dom), query client and other providers - use this file to add all routes */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'

import Layout from './components/Layout'
import Index from './pages/Index'
import Login from './pages/Login'
import LeadsList from './pages/LeadsList'
import LeadForm from './pages/LeadForm'
import LeadDetail from './pages/LeadDetail'
import CompaniesList from './pages/CompaniesList'
import CompanyForm from './pages/CompanyForm'
import CompanyDetail from './pages/CompanyDetail'
import ActivitiesPage from './pages/ActivitiesPage'
import FollowupsPage from './pages/FollowupsPage'
import PipelineStagesPage from './pages/PipelineStagesPage'
import NotFound from './pages/NotFound'

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Routes>
          {/* Public Login Route */}
          <Route path="/login" element={<Login />} />

          {/* Protected CRM Routes */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Index />} />

            {/* Leads */}
            <Route path="/leads" element={<LeadsList />} />
            <Route path="/leads/novo" element={<LeadForm />} />
            <Route path="/leads/:id" element={<LeadDetail />} />
            <Route path="/leads/:id/editar" element={<LeadForm />} />

            {/* Companies */}
            <Route path="/empresas" element={<CompaniesList />} />
            <Route path="/empresas/nova" element={<CompanyForm />} />
            <Route path="/empresas/:id" element={<CompanyDetail />} />

            {/* Activities & Follow-ups & Pipeline */}
            <Route path="/atividades" element={<ActivitiesPage />} />
            <Route path="/followups" element={<FollowupsPage />} />
            <Route path="/pipeline" element={<PipelineStagesPage />} />
          </Route>

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App
