import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  PhoneCall,
  Mail,
  Linkedin,
  Calendar,
  FileText,
  Plus,
  Filter,
  Search,
  Building2,
  Trash2,
  CheckCircle2,
  Clock,
} from 'lucide-react'
import { activityService, leadService } from '@/services/crm'
import { Activity, Lead, ActivityType, ActivityOutcome } from '@/types/crm'
import { useRealtime } from '@/hooks/use-realtime'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { toast } from '@/hooks/use-toast'

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Filters
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [leadFilter, setLeadFilter] = useState<string>('all')
  const [periodFilter, setPeriodFilter] = useState<'all' | 'today' | '7days' | '30days'>('all')

  // New Activity Modal
  const [modalOpen, setModalOpen] = useState(false)
  const [actLead, setActLead] = useState('')
  const [actType, setActType] = useState<ActivityType>('Chamada')
  const [actSummary, setActSummary] = useState('')
  const [actDate, setActDate] = useState(() => {
    const d = new Date()
    return d.toISOString().slice(0, 16)
  })
  const [actOutcome, setActOutcome] = useState<ActivityOutcome>('Interessado')
  const [isSaving, setIsSaving] = useState(false)

  const loadData = async () => {
    try {
      const [actRes, leadsRes] = await Promise.all([activityService.getAll(), leadService.getAll()])
      setActivities(actRes)
      setLeads(leadsRes)
      if (leadsRes.length > 0 && !actLead) {
        setActLead(leadsRes[0].id)
      }
    } catch (err) {
      console.error('Erro ao carregar atividades:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useRealtime<Activity>('activities', () => loadData())

  // Filtered list
  const filteredActivities = useMemo(() => {
    const now = new Date()
    const todayStr = now.toISOString().slice(0, 10)

    return activities.filter((act) => {
      // Type
      if (typeFilter !== 'all' && act.type !== typeFilter) return false

      // Lead
      if (leadFilter !== 'all' && act.lead !== leadFilter) return false

      // Period
      if (periodFilter === 'today') {
        const actDateStr = (act.date || act.created || '').slice(0, 10)
        if (actDateStr !== todayStr) return false
      } else if (periodFilter === '7days') {
        const d = new Date(act.date || act.created || '')
        const limit = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        if (d < limit) return false
      } else if (periodFilter === '30days') {
        const d = new Date(act.date || act.created || '')
        const limit = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        if (d < limit) return false
      }

      return true
    })
  }, [activities, typeFilter, leadFilter, periodFilter])

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!actLead || !actSummary.trim()) {
      toast({
        variant: 'destructive',
        title: 'Preencha os campos obrigatórios',
      })
      return
    }

    setIsSaving(true)
    try {
      await activityService.create({
        lead: actLead,
        type: actType,
        summary: actSummary.trim(),
        date: new Date(actDate).toISOString(),
        outcome: actOutcome,
      })

      toast({
        title: 'Atividade registrada!',
        description: 'Interação adicionada à timeline com sucesso.',
      })

      setModalOpen(false)
      setActSummary('')
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar atividade',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'Chamada':
        return <PhoneCall className="w-4 h-4 text-blue-500" />
      case 'E-mail':
        return <Mail className="w-4 h-4 text-amber-500" />
      case 'LinkedIn':
        return <Linkedin className="w-4 h-4 text-sky-600" />
      case 'Reunião':
        return <Calendar className="w-4 h-4 text-purple-500" />
      default:
        return <FileText className="w-4 h-4 text-slate-500" />
    }
  }

  const typesList: ActivityType[] = ['Chamada', 'E-mail', 'LinkedIn', 'Reunião', 'Nota']

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Carregando timeline de atividades...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Linha do Tempo de Atividades
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Histórico completo de chamadas, e-mails enviados, mensagens no LinkedIn e reuniões.
          </p>
        </div>

        <Button
          onClick={() => setModalOpen(true)}
          className="btn-primary flex items-center gap-2 h-9 px-4 text-xs font-semibold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Atividade</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="card-subtle p-4 bg-white flex flex-wrap items-center justify-between gap-3">
        {/* Type Filter */}
        <div className="w-full sm:w-[160px]">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50 border-slate-200">
              <SelectValue placeholder="Todos os tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {typesList.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Lead Filter */}
        <div className="w-full sm:w-[220px]">
          <Select value={leadFilter} onValueChange={setLeadFilter}>
            <SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50 border-slate-200">
              <SelectValue placeholder="Todos os leads" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os leads</SelectItem>
              {leads.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Period Filter */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium">
          <button
            onClick={() => setPeriodFilter('all')}
            className={`px-3 py-1 rounded-md transition-colors ${
              periodFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todas
          </button>
          <button
            onClick={() => setPeriodFilter('today')}
            className={`px-3 py-1 rounded-md transition-colors ${
              periodFilter === 'today'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hoje
          </button>
          <button
            onClick={() => setPeriodFilter('7days')}
            className={`px-3 py-1 rounded-md transition-colors ${
              periodFilter === '7days'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            7 dias
          </button>
          <button
            onClick={() => setPeriodFilter('30days')}
            className={`px-3 py-1 rounded-md transition-colors ${
              periodFilter === '30days'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            30 dias
          </button>
        </div>

        {(typeFilter !== 'all' || leadFilter !== 'all' || periodFilter !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setTypeFilter('all')
              setLeadFilter('all')
              setPeriodFilter('all')
            }}
            className="text-xs text-slate-500 h-9"
          >
            Limpar filtros
          </Button>
        )}
      </div>

      {/* Central Timeline */}
      <div className="card-subtle bg-white p-6 sm:p-8">
        {filteredActivities.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-3">
            <Clock className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">Nenhuma atividade encontrada</h3>
            <p className="text-xs text-slate-400">
              Ajuste os filtros ou registre uma nova atividade para começar.
            </p>
            <Button
              size="sm"
              onClick={() => setModalOpen(true)}
              className="btn-primary text-xs mt-2"
            >
              Registrar Atividade
            </Button>
          </div>
        ) : (
          <div className="relative border-l-2 border-slate-200 ml-4 sm:ml-6 pl-6 sm:pl-8 space-y-6">
            {filteredActivities.map((act) => {
              const actDateFormatted = new Date(act.date).toLocaleDateString('pt-BR', {
                weekday: 'short',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })

              const leadObj = act.expand?.lead

              return (
                <div key={act.id} className="relative group">
                  {/* Dot Icon */}
                  <div className="absolute -left-[37px] sm:-left-[45px] top-0 w-7 h-7 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center shadow-xs">
                    {getActivityIcon(act.type)}
                  </div>

                  {/* Activity Card */}
                  <div className="card-subtle bg-white p-4 sm:p-5 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded">
                          {act.type}
                        </span>
                        {act.outcome && (
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-700">
                            {act.outcome}
                          </span>
                        )}
                        {leadObj && (
                          <div className="flex items-center gap-1.5 text-xs">
                            <span className="text-slate-400">• Lead:</span>
                            <Link
                              to={`/leads/${leadObj.id}`}
                              className="font-bold text-indigo-600 hover:underline"
                            >
                              {leadObj.name}
                            </Link>
                            {leadObj.expand?.company && (
                              <span className="text-slate-400">
                                ({leadObj.expand.company.name})
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <span className="text-[11px] text-slate-400 font-medium">
                        {actDateFormatted}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed pt-1 whitespace-pre-line">
                      {act.summary}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* New Activity Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Registrar Nova Atividade
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateActivity} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">
                Lead Vinculado <span className="text-rose-500">*</span>
              </Label>
              <Select value={actLead} onValueChange={setActLead}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Selecione o lead" />
                </SelectTrigger>
                <SelectContent>
                  {leads.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name} {l.expand?.company ? `(${l.expand.company.name})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Tipo de Contato</Label>
                <Select value={actType} onValueChange={(v) => setActType(v as ActivityType)}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {typesList.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Resultado</Label>
                <Select
                  value={actOutcome}
                  onValueChange={(v) => setActOutcome(v as ActivityOutcome)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sem resposta">Sem resposta</SelectItem>
                    <SelectItem value="Agendado">Agendado</SelectItem>
                    <SelectItem value="Interessado">Interessado</SelectItem>
                    <SelectItem value="Não interessado">Não interessado</SelectItem>
                    <SelectItem value="Concluído">Concluído</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">Data e Hora</Label>
              <Input
                type="datetime-local"
                value={actDate}
                onChange={(e) => setActDate(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">
                Resumo da Atividade <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                required
                rows={3}
                value={actSummary}
                onChange={(e) => setActSummary(e.target.value)}
                placeholder="Detalhes da conversa, pontos alinhados..."
                className="text-xs"
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setModalOpen(false)}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={isSaving} className="btn-primary">
                {isSaving ? 'Salvando...' : 'Registrar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
