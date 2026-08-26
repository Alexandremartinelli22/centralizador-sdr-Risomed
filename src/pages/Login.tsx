import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Lock, Mail, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('alexandre@armodonto.com')
  const [password, setPassword] = useState('Skip@Pass')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Forgot password modal state
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetSuccess, setResetSuccess] = useState(false)
  const [resetError, setResetError] = useState<string | null>(null)
  const [isResetting, setIsResetting] = useState(false)

  const { login, requestPasswordReset, isValid } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // If already logged in, redirect
  React.useEffect(() => {
    if (isValid) {
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/'
      navigate(from, { replace: true })
    }
  }, [isValid, navigate, location])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await login(email.trim(), password)
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/'
      navigate(from, { replace: true })
    } catch (err: unknown) {
      const errorObj = err as { message?: string; status?: number }
      if (errorObj?.status === 400 || errorObj?.message?.includes('authenticate')) {
        setError('E-mail ou senha inválidos. Por favor, verifique suas credenciais.')
      } else {
        setError(errorObj?.message || 'Falha ao realizar login. Tente novamente.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resetEmail.trim()) {
      setResetError('Por favor informe o e-mail cadastrado.')
      return
    }
    setResetError(null)
    setIsResetting(true)

    try {
      await requestPasswordReset(resetEmail.trim())
      setResetSuccess(true)
    } catch (err: unknown) {
      const errorObj = err as { message?: string }
      setResetError(errorObj?.message || 'Não foi possível solicitar a redefinição de senha.')
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#0B1220] relative overflow-hidden">
      {/* Indigo Radial Gradient Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(79,70,229,0.35),rgba(11,18,32,0))]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_120%,rgba(99,102,241,0.15),rgba(11,18,32,0))]" />

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-600/40 text-white font-extrabold text-2xl mb-4 ring-4 ring-indigo-500/20">
            S
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Centralizador SDR
          </h1>
          <p className="text-slate-400 text-sm mt-1.5">
            Acesse o pipeline de prospecção e gestão de leads
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#111928]/90 border border-slate-700/60 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-400 text-sm animate-shake">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-slate-200 text-xs font-semibold uppercase tracking-wider">
                E-mail
              </Label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="pl-10 bg-slate-900/80 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 h-11 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-slate-200 text-xs font-semibold uppercase tracking-wider">
                  Senha
                </Label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email)
                    setResetSuccess(false)
                    setResetError(null)
                    setResetModalOpen(true)
                  }}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
                >
                  Esqueci minha senha
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 bg-slate-900/80 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 h-11 rounded-xl"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 mt-6 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Entrar no Sistema</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Centralizador SDR &copy; {new Date().getFullYear()} — Uso exclusivo interno
        </p>
      </div>

      {/* Forgot Password Dialog */}
      <Dialog open={resetModalOpen} onOpenChange={setResetModalOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white">Redefinir senha</DialogTitle>
            <DialogDescription className="text-slate-400 text-sm">
              Digite seu e-mail de acesso para receber as instruções de recuperação do PocketBase.
            </DialogDescription>
          </DialogHeader>

          {resetSuccess ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                E-mail de redefinição enviado com sucesso!
              </p>
              <p className="text-xs text-slate-400">
                Verifique sua caixa de entrada e siga o link enviado.
              </p>
              <Button
                variant="outline"
                onClick={() => setResetModalOpen(false)}
                className="mt-4 border-slate-700 text-slate-200 hover:bg-slate-800"
              >
                Fechar
              </Button>
            </div>
          ) : (
            <form onSubmit={handlePasswordReset} className="space-y-4 pt-2">
              {resetError && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
                  {resetError}
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-slate-300 text-xs">E-mail cadastrado</Label>
                <Input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="alexandre@armodonto.com"
                  className="bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>

              <DialogFooter className="gap-2 sm:gap-0 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setResetModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isResetting}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white"
                >
                  {isResetting ? 'Enviando...' : 'Enviar link de recuperação'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
