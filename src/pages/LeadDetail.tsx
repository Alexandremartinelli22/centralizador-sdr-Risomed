import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  leadService,
  stageService,
  activityService,
  followupService,
  companyService,
} from '@/services/crm'
import {
  Lead,
  PipelineStage,
  Activity,
  Followup,
  ActivityType,
  ActivityOutcome,
  FollowupStatus,
} from '@/types/crm'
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
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  Edit,
  Trash2,
  Building2,
  Phone,
  Mail,
  Linkedin,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  PhoneCall,
  FileText,
  Send,
  AlertCircle,
} from 'lucide-react'
import { toast } from '@/hooks/use-toast'

export default function LeadDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [lead, setLead] = useState<Lead | null>(null)
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [followups, setFollowups] = useState<Followup[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Active Tab
  const [activeTab, setActiveTab] = useState('overview')

  // New Activity Form State
  const [actType, setActType] = useState<ActivityType>('Chamada')
  const [actSummary, setActSummary] = useState('')
  const [actDate, setActDate] = useState(() => {
    const d = new Date()
    return d.toISOString().slice(0, 16)
  })
  const [actOutcome, setActOutcome] = useState<ActivityOutcome>('Interessado')
  const [isSavingActivity, setIsSavingActivity] = useState(false)

  // New Followup Form State
  const [follTitle, setFollTitle] = useState('')
  const [follDueDate, setFollDueDate] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000)
    return d.toISOString().slice(0, 10)
  })
  const [follReminder, setFollReminder] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000)
    d.setHours(10, 0, 0, 0)
    return d.toISOString().slice(0, 16)
  })
  const [follNotes, setFollNotes] = useState('')
  const [isSavingFollowup, setIsSavingFollowup] = useState(false)

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = async () => {
    if (!id) return
    try {
      const [leadRes, stagesRes, actRes, follRes] = await Promise.all([
        leadService.getById(id),
        stageService.getAll(),
        activityService.getByLeadId(id),
        followupService.getByLeadId(id),
      ])
      setLead(leadRes)
      setStages(stagesRes)
      setActivities(actRes)
      setFollowups(follRes)
    } catch (err) {
      console.error('Erro ao carregar lead:', err)
      toast({
        variant: 'destructive',
        title: 'Lead não encontrado',
        description: 'O lead solicitado pode ter sido removido.',
      })
      navigate('/leads')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  useRealtime<Lead>('leads', () => loadData())
  useRealtime<Activity>('activities', () => loadData())
  useRealtime<Followup>('followups', () => loadData())

  // Quick Stage change
  const handleStageChange = async (newStageId: string) => {
    if (!lead || lead.stage === newStageId) return
    try {
      await leadService.update(lead.id, { stage: newStageId })
      toast({
        title: 'Etapa atualizada!',
        description: 'Lead movido para o novo estágio.',
      })
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível alterar a etapa do lead.',
      })
    }
  }

  // Add Activity
  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead || !actSummary.trim()) return

    setIsSavingActivity(true)
    try {
      await activityService.create({
        lead: lead.id,
        type: actType,
        summary: actSummary.trim(),
        date: new Date(actDate).toISOString(),
        outcome: actOutcome,
      })

      toast({
        title: 'Atividade registrada!',
        description: 'Nova interação vinculada à timeline do lead.',
      })

      setActSummary('')
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível salvar a atividade.',
      })
    } finally {
      setIsSavingActivity(false)
    }
  }

  // Add Follow-up
  const handleAddFollowup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead || !follTitle.trim() || !follDueDate) return

    setIsSavingFollowup(true)
    try {
      await followupService.create({
        lead: lead.id,
        title: follTitle.trim(),
        due_date: new Date(follDueDate).toISOString(),
        reminder_datetime: follReminder ? new Date(follReminder).toISOString() : undefined,
        notes: follNotes.trim() || undefined,
        status: 'Pendente',
      })

      toast({
        title: 'Follow-up agendado!',
        description: 'Lembrete criado com sucesso.',
      })

      setFollTitle('')
      setFollNotes('')
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível salvar o follow-up.',
      })
    } finally {
      setIsSavingFollowup(false)
    }
  }

  // Complete Followup
  const handleCompleteFollowup = async (follId: string) => {
    try {
      await followupService.complete(follId)
      toast({
        title: 'Follow-up concluído!',
      })
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível concluir o follow-up.',
      })
    }
  }

  // Delete Lead
  const handleDeleteLead = async () => {
    if (!lead) return
    setIsDeleting(true)

    try {
      await leadService.delete(lead.id)
      toast({
        title: 'Lead excluído com sucesso',
      })
      navigate('/leads')
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível excluir o lead.',
      })
    } finally {
      setIsDeleting(false)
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

  if (isLoading || !lead) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Carregando detalhes do lead...</p>
        </div>
      </div>
    )
  }

  const currentStage = stages.find((s) => s.id === lead.stage)
  const stageColor = currentStage?.color || '#6366F1'

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-in pb-12">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/leads')}
            className="p-2 h-9 w-9 text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{lead.name}</h1>
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: `${stageColor}1A`,
                  color: stageColor,
                }}
              >
                {currentStage?.name || 'Etapa'}
              </span>
            </div>
            {lead.position && (
              <p className="text-xs text-slate-500 mt-0.5 font-medium">{lead.position}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/leads/${lead.id}/editar`)}
            className="h-9 text-xs font-semibold flex items-center gap-1.5 text-slate-700"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Editar</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteModalOpen(true)}
            className="h-9 text-xs font-semibold flex items-center gap-1.5 text-rose-600 border-rose-200 hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Excluir</span>
          </Button>
        </div>
      </div>

      {/* Main Grid: Info Sidebar + Tabbed Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Lead Quick Card) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Contact & Status Card */}
          <div className="card-subtle bg-white p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Informações de Contato
            </h3>

            {/* Quick Stage Selector */}
            <div className="space-y-1.5">
              <Label className="text-xs text-slate-600 font-semibold">Mudar Etapa</Label>
              <Select value={lead.stage} onValueChange={handleStageChange}>
                <SelectTrigger className="h-9 text-xs font-medium">
                  <SelectValue placeholder="Etapa" />
                </SelectTrigger>
                <SelectContent>
                  {stages.map((stg) => (
                    <SelectItem key={stg.id} value={stg.id}>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: stg.color }}
                        />
                        <span>{stg.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 pt-2 text-xs text-slate-700">
              {/* Company */}
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">Empresa</span>
                  {lead.expand?.company ? (
                    <Link
                      to={`/empresas/${lead.expand.company.id}`}
                      className="font-semibold text-indigo-600 hover:underline"
                    >
                      {lead.expand.company.name}
                    </Link>
                  ) : (
                    <span className="italic text-slate-400">Não vinculada</span>
                  )}
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">Telefone</span>
                  {lead.phone ? (
                    <a
                      href={`tel:${lead.phone}`}
                      className="font-semibold text-slate-800 hover:text-indigo-600"
                    >
                      {lead.phone}
                    </a>
                  ) : (
                    <span className="italic text-slate-400">Não informado</span>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">E-mail</span>
                  {lead.email ? (
                    <a
                      href={`mailto:${lead.email}`}
                      className="font-semibold text-slate-800 hover:text-indigo-600 truncate block max-w-[200px]"
                    >
                      {lead.email}
                    </a>
                  ) : (
                    <span className="italic text-slate-400">Não informado</span>
                  )}
                </div>
              </div>

              {/* LinkedIn */}
              <div className="flex items-start gap-2.5">
                <Linkedin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[11px]">LinkedIn</span>
                  {lead.linkedin ? (
                    <a
                      href={lead.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-sky-600 hover:underline truncate block max-w-[200px]"
                    >
                      Ver perfil &rarr;
                    </a>
                  ) : (
                    <span className="italic text-slate-400">Não informado</span>
                  )}
                </div>
              </div>

              {/* Source & Value */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 block text-[11px]">Fonte</span>
                  <span className="font-semibold text-slate-800">
                    {lead.source || 'Não especificada'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[11px]">Valor Estimado</span>
                  <span className="font-bold text-emerald-700 text-sm">
                    {lead.value ? `R$ ${lead.value.toLocaleString('pt-BR')}` : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Tabs: Visão Geral, Atividades, Follow-ups) */}
        <div className="lg:col-span-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-slate-200/80 p-1 rounded-xl mb-4">
              <TabsTrigger
                value="overview"
                className="text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900"
              >
                Visão Geral
              </TabsTrigger>
              <TabsTrigger
                value="activities"
                className="text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900"
              >
                Atividades ({activities.length})
              </TabsTrigger>
              <TabsTrigger
                value="followups"
                className="text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900"
              >
                Follow-ups ({followups.length})
              </TabsTrigger>
            </TabsList>

            {/* TAB: VISÃO GERAL */}
            <TabsContent value="overview" className="space-y-4">
              <div className="card-subtle bg-white p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Notas e Histórico do Lead</h3>
                {lead.notes ? (
                  <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {lead.notes}
                  </p>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    Nenhuma observação cadastrada para este lead.
                  </p>
                )}
              </div>

              {/* Quick Actions Inline in Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onClick={() => setActiveTab('activities')}
                  className="card-subtle p-4 bg-white hover:border-indigo-300 cursor-pointer transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <PhoneCall className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Registrar Atividade</h4>
                      <p className="text-[11px] text-slate-500">
                        Adicione chamada, e-mail ou reunião
                      </p>
                    </div>
                  </div>
                  <Plus className="w-4 h-4 text-slate-400" />
                </div>

                <div
                  onClick={() => setActiveTab('followups')}
                  className="card-subtle p-4 bg-white hover:border-indigo-300 cursor-pointer transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Agendar Follow-up</h4>
                      <p className="text-[11px] text-slate-500">Defina uma data e lembrete</p>
                    </div>
                  </div>
                  <Plus className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            </TabsContent>

            {/* TAB: ATIVIDADES / TIMELINE */}
            <TabsContent value="activities" className="space-y-6">
              {/* Form Nova Atividade */}
              <form
                onSubmit={handleAddActivity}
                className="card-subtle bg-white p-5 border-l-4 border-l-indigo-600 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-indigo-600" />
                    Nova Atividade
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Type */}
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-600">Tipo</Label>
                    <Select value={actType} onValueChange={(v) => setActType(v as ActivityType)}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Chamada">Chamada</SelectItem>
                        <SelectItem value="E-mail">E-mail</SelectItem>
                        <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                        <SelectItem value="Reunião">Reunião</SelectItem>
                        <SelectItem value="Nota">Nota</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Outcome */}
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-600">Resultado</Label>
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

                  {/* Date */}
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-600">Data e Hora</Label>
                    <Input
                      type="datetime-local"
                      value={actDate}
                      onChange={(e) => setActDate(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                {/* Summary */}
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">
                    Resumo do Contato <span className="text-rose-500">*</span>
                  </Label>
                  <Textarea
                    required
                    rows={2}
                    value={actSummary}
                    onChange={(e) => setActSummary(e.target.value)}
                    placeholder="Descreva o que foi falado ou acordado nesta interação..."
                    className="text-xs"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={isSavingActivity}
                    className="btn-primary text-xs h-8 px-4"
                  >
                    {isSavingActivity ? 'Salvando...' : 'Registrar Atividade'}
                  </Button>
                </div>
              </form>

              {/* Timeline List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Linha do Tempo
                </h3>

                {activities.length === 0 ? (
                  <div className="card-subtle bg-white p-8 text-center text-slate-400">
                    <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs">Nenhuma atividade registrada ainda para este lead.</p>
                  </div>
                ) : (
                  <div className="relative border-l-2 border-slate-200 ml-4 pl-6 space-y-6">
                    {activities.map((act) => {
                      const actDateFormatted = new Date(act.date).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })

                      return (
                        <div key={act.id} className="relative group">
                          {/* Dot Icon on line */}
                          <div className="absolute -left-[35px] top-0 w-6 h-6 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center shadow-xs">
                            {getActivityIcon(act.type)}
                          </div>

                          {/* Card */}
                          <div className="card-subtle bg-white p-4 rounded-xl space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-900">{act.type}</span>
                                {act.outcome && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                                    {act.outcome}
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-400 font-medium">
                                {actDateFormatted}
                              </span>
                            </div>

                            <p className="text-xs text-slate-700 leading-relaxed">{act.summary}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* TAB: FOLLOW-UPS */}
            <TabsContent value="followups" className="space-y-6">
              {/* Form Novo Follow-up */}
              <form
                onSubmit={handleAddFollowup}
                className="card-subtle bg-white p-5 border-l-4 border-l-amber-500 space-y-4"
              >
                <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-amber-600" />
                  Agendar Novo Follow-up
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1 sm:col-span-2">
                    <Label className="text-[11px] font-semibold text-slate-600">
                      Título do Lembrete <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      required
                      value={follTitle}
                      onChange={(e) => setFollTitle(e.target.value)}
                      placeholder="Ex: Cobrar retorno da proposta enviada"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-600">
                      Data de Vencimento <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      type="date"
                      required
                      value={follDueDate}
                      onChange={(e) => setFollDueDate(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-600">
                      Data & Hora do Lembrete
                    </Label>
                    <Input
                      type="datetime-local"
                      value={follReminder}
                      onChange={(e) => setFollReminder(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <Label className="text-[11px] font-semibold text-slate-600">
                      Notas do Lembrete
                    </Label>
                    <Input
                      value={follNotes}
                      onChange={(e) => setFollNotes(e.target.value)}
                      placeholder="Ex: Ligar no celular ou mandar mensagem no WhatsApp"
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={isSavingFollowup}
                    className="btn-primary text-xs h-8 px-4"
                  >
                    {isSavingFollowup ? 'Agendando...' : 'Agendar Follow-up'}
                  </Button>
                </div>
              </form>

              {/* Followups List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Lembretes Agendados
                </h3>

                {followups.length === 0 ? (
                  <div className="card-subtle bg-white p-8 text-center text-slate-400">
                    <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs">Nenhum follow-up agendado para este lead.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {followups.map((foll) => {
                      const isDone = foll.status === 'Concluído'
                      const targetDate = new Date(foll.reminder_datetime || foll.due_date)
                      const isOverdue = !isDone && targetDate < new Date()

                      return (
                        <div
                          key={foll.id}
                          className={`card-subtle p-4 bg-white flex items-center justify-between gap-3 ${
                            isDone ? 'opacity-60 bg-slate-50/70' : ''
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              {isDone ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  Concluído
                                </span>
                              ) : isOverdue ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                                  Atrasado
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                  Pendente
                                </span>
                              )}
                              <h4
                                className={`text-xs font-bold text-slate-900 ${
                                  isDone ? 'line-through text-slate-500' : ''
                                }`}
                              >
                                {foll.title}
                              </h4>
                            </div>

                            <p className="text-[11px] text-slate-500">
                              Vencimento: {new Date(foll.due_date).toLocaleDateString('pt-BR')}
                              {foll.reminder_datetime && (
                                <span>
                                  {' '}
                                  às{' '}
                                  {new Date(foll.reminder_datetime).toLocaleTimeString('pt-BR', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              )}
                            </p>

                            {foll.notes && (
                              <p className="text-[11px] text-slate-500 italic">"{foll.notes}"</p>
                            )}
                          </div>

                          {!isDone && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCompleteFollowup(foll.id)}
                              className="shrink-0 text-xs h-7 px-2.5 font-semibold text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                              Concluir
                            </Button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Delete Lead Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-2">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <DialogTitle className="text-base font-bold text-slate-900">
              Confirmar exclusão de lead
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Tem certeza que deseja excluir <strong>{lead.name}</strong>? Todo o histórico de
              atividades e follow-ups associados será removido.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 pt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteModalOpen(false)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteLead}
              disabled={isDeleting}
              className="bg-rose-600 hover:bg-rose-700 text-white font-semibold"
            >
              {isDeleting ? 'Excluindo...' : 'Excluir definitivamente'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
