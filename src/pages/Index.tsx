import { useEffect, useState, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Users,
  CheckCircle2,
  Clock,
  TrendingUp,
  ArrowUpRight,
  PhoneCall,
  Mail,
  Linkedin,
  Calendar,
  FileText,
  Building2,
  ChevronRight,
  AlertCircle,
  Plus,
} from 'lucide-react'
import { leadService, stageService, activityService, followupService } from '@/services/crm'
import { Lead, PipelineStage, Activity, Followup } from '@/types/crm'
import { useRealtime } from '@/hooks/use-realtime'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'

export default function Dashboard() {
  const navigate = useNavigate()
  const [leads, setLeads] = useState<Lead[]>([])
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [followups, setFollowups] = useState<Followup[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async () => {
    try {
      const [leadsRes, stagesRes, actRes, follRes] = await Promise.all([
        leadService.getAll(),
        stageService.getAll(),
        activityService.getAll(),
        followupService.getAll('status = "Pendente"'),
      ])
      setLeads(leadsRes)
      setStages(stagesRes)
      setActivities(actRes)
      setFollowups(follRes)
    } catch (err) {
      console.error('Erro ao carregar dados do dashboard:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Realtime subscribers
  useRealtime<Lead>('leads', () => loadData())
  useRealtime<PipelineStage>('pipeline_stages', () => loadData())
  useRealtime<Activity>('activities', () => loadData())
  useRealtime<Followup>('followups', () => loadData())

  // KPIs
  const totalLeads = leads.length

  // Leads Qualificados: stages order >= 2 (ex: Qualificação, Proposta, Negociação, Ganho)
  const qualifiedLeads = useMemo(() => {
    const qualStages = stages.filter((s) => s.order >= 2 && s.name !== 'Perdido')
    const qualStageIds = new Set(qualStages.map((s) => s.id))
    return leads.filter((l) => qualStageIds.has(l.stage)).length
  }, [leads, stages])

  // Follow-ups para Hoje ou Atrasados
  const now = new Date()
  const todayDateStr = now.toISOString().slice(0, 10)

  const todayAndOverdueFollowups = useMemo(() => {
    return followups.filter((f) => {
      const dateStr = (f.reminder_datetime || f.due_date || '').slice(0, 10)
      const fullDate = new Date(f.reminder_datetime || f.due_date)
      return dateStr === todayDateStr || fullDate < now
    })
  }, [followups, todayDateStr, now])

  // Taxa de Conversão: Ganho / Total
  const conversionRate = useMemo(() => {
    if (totalLeads === 0) return 0
    const wonStage = stages.find((s) => s.name === 'Ganho')
    if (!wonStage) return 0
    const wonLeads = leads.filter((l) => l.stage === wonStage.id).length
    return Math.round((wonLeads / totalLeads) * 100)
  }, [leads, stages, totalLeads])

  // Complete followup action
  const handleCompleteFollowup = async (id: string, title: string) => {
    try {
      await followupService.complete(id)
      toast({
        title: 'Follow-up concluído!',
        description: `"${title}" marcado como concluído.`,
      })
      loadData()
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível concluir o follow-up.',
      })
    }
  }

  // Leads por Etapa Data
  const stageStats = useMemo(() => {
    return stages.map((stg) => {
      const count = leads.filter((l) => l.stage === stg.id).length
      const totalValue = leads
        .filter((l) => l.stage === stg.id)
        .reduce((sum, l) => sum + (l.value || 0), 0)
      const percentage = totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0
      return {
        stage: stg,
        count,
        totalValue,
        percentage,
      }
    })
  }, [stages, leads, totalLeads])

  // Atividades da semana por tipo
  const weeklyActivitiesStats = useMemo(() => {
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const recentActs = activities.filter((a) => {
      const actDate = new Date(a.date || a.created || '')
      return actDate >= sevenDaysAgo
    })

    const counts: Record<string, number> = {
      Chamada: 0,
      'E-mail': 0,
      LinkedIn: 0,
      Reunião: 0,
      Nota: 0,
    }

    recentActs.forEach((a) => {
      if (counts[a.type] !== undefined) {
        counts[a.type]++
      } else {
        counts[a.type] = 1
      }
    })

    const maxCount = Math.max(...Object.values(counts), 1)

    return {
      counts,
      total: recentActs.length,
      maxCount,
    }
  }, [activities, now])

  // Recent 5 leads
  const recentLeads = useMemo(() => {
    return [...leads].slice(0, 5)
  }, [leads])

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'Chamada':
        return <PhoneCall className="w-3.5 h-3.5 text-blue-500" />
      case 'E-mail':
        return <Mail className="w-3.5 h-3.5 text-amber-500" />
      case 'LinkedIn':
        return <Linkedin className="w-3.5 h-3.5 text-sky-600" />
      case 'Reunião':
        return <Calendar className="w-3.5 h-3.5 text-purple-500" />
      default:
        return <FileText className="w-3.5 h-3.5 text-slate-500" />
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'Chamada':
        return 'bg-blue-500'
      case 'E-mail':
        return 'bg-amber-500'
      case 'LinkedIn':
        return 'bg-sky-500'
      case 'Reunião':
        return 'bg-purple-500'
      default:
        return 'bg-slate-400'
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Carregando métricas do SDR...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
            Painel do SDR
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Visão geral da operação comercial, pipeline e tarefas prioritárias do dia.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            onClick={() => navigate('/leads/novo')}
            className="btn-primary flex items-center gap-2 h-10 px-4 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Lead</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards Row (4 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* KPI 1 */}
        <div className="card-subtle p-5 bg-white flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total de Leads
            </span>
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-[30px] font-bold text-slate-900 tracking-tight leading-none">
              {totalLeads}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-emerald-600">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Base ativa de prospecção</span>
            </div>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="card-subtle p-5 bg-white flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Leads Qualificados
            </span>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-[30px] font-bold text-slate-900 tracking-tight leading-none">
              {qualifiedLeads}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-blue-600">
              <span>
                {totalLeads > 0 ? Math.round((qualifiedLeads / totalLeads) * 100) : 0}% do pipeline
              </span>
            </div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="card-subtle p-5 bg-white flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Follow-ups Hoje / Atrasados
            </span>
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                todayAndOverdueFollowups.length > 0
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-slate-50 text-slate-500'
              }`}
            >
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-[30px] font-bold text-slate-900 tracking-tight leading-none">
              {todayAndOverdueFollowups.length}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-amber-600">
              <span>{followups.length} pendentes no total</span>
            </div>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="card-subtle p-5 bg-white flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Taxa de Conversão
            </span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-[30px] font-bold text-slate-900 tracking-tight leading-none">
              {conversionRate}%
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-emerald-600">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Ganhos sobre total de leads</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Grid (2 columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gráfico "Leads por Etapa" (Barra Horizontal) */}
        <div className="lg:col-span-7 card-subtle p-6 bg-white flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">Leads por Etapa do Pipeline</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribuição do volume e valores por estágio
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/leads')}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold p-0 h-auto"
            >
              Ver Kanban &rarr;
            </Button>
          </div>

          <div className="space-y-4 flex-1 flex flex-col justify-center">
            {stageStats.map((item) => {
              const maxLeads = Math.max(...stageStats.map((s) => s.count), 1)
              const barWidth = Math.max((item.count / maxLeads) * 100, 4)

              return (
                <div key={item.stage.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: item.stage.color }}
                      />
                      <span className="font-semibold text-slate-900">{item.stage.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {item.totalValue > 0 && (
                        <span className="text-slate-400 font-normal">
                          R$ {item.totalValue.toLocaleString('pt-BR')}
                        </span>
                      )}
                      <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                        {item.count} {item.count === 1 ? 'lead' : 'leads'}
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Bar */}
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${item.count === 0 ? 0 : barWidth}%`,
                        backgroundColor: item.stage.color,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Gráfico "Atividades da Semana" */}
        <div className="lg:col-span-5 card-subtle p-6 bg-white flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">
                Atividades dos Últimos 7 Dias
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Total: <strong className="text-slate-800">{weeklyActivitiesStats.total}</strong>{' '}
                interações realizadas
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/atividades')}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold p-0 h-auto"
            >
              Ver Todas &rarr;
            </Button>
          </div>

          {/* Activity Vertical/Horizontal Bar Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 my-auto">
            {Object.entries(weeklyActivitiesStats.counts).map(([type, count]) => {
              const max = weeklyActivitiesStats.maxCount
              const fillPct = Math.round((count / max) * 100)

              return (
                <div
                  key={type}
                  className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex flex-col items-center text-center justify-between"
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white shadow-xs border border-slate-200/60 mb-2">
                    {getActivityIcon(type)}
                  </div>
                  <span className="text-xl font-bold text-slate-900 leading-tight">{count}</span>
                  <span className="text-[11px] font-semibold text-slate-500 mt-0.5">{type}</span>

                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div
                      className={`h-full ${getActivityColor(type)} transition-all duration-500`}
                      style={{ width: `${count === 0 ? 0 : fillPct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Ritmo de contato semanal</span>
            <span className="text-indigo-600 font-semibold">
              {Math.round(weeklyActivitiesStats.total / 7)} / dia (média)
            </span>
          </div>
        </div>
      </div>

      {/* Widgets Row (Follow-ups prioritários + Leads Recentes) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Widget Follow-ups Vencidos/Hoje */}
        <div className="lg:col-span-6 card-subtle p-6 bg-white flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500 pulse-amber" />
              <h2 className="text-[15px] font-bold text-slate-900">Follow-ups Prioritários</h2>
            </div>
            <Link
              to="/followups"
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
            >
              <span>Ver todos</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-[380px]">
            {todayAndOverdueFollowups.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                <p className="text-sm font-medium text-slate-700">Tudo em dia!</p>
                <p className="text-xs text-slate-400">Nenhum follow-up vencido ou para hoje.</p>
              </div>
            ) : (
              todayAndOverdueFollowups.map((f) => {
                const targetDate = new Date(f.reminder_datetime || f.due_date)
                const isOverdue =
                  targetDate < now &&
                  (f.reminder_datetime || f.due_date).slice(0, 10) !== todayDateStr

                return (
                  <div key={f.id} className="py-3.5 flex items-start justify-between gap-3 group">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isOverdue ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                            <AlertCircle className="w-3 h-3" />
                            Atrasado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                            <Clock className="w-3 h-3" />
                            Hoje
                          </span>
                        )}
                        <h4 className="text-xs font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {f.title}
                        </h4>
                      </div>

                      {f.expand?.lead && (
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <span>Lead:</span>
                          <Link
                            to={`/leads/${f.expand.lead.id}`}
                            className="font-medium text-slate-700 hover:text-indigo-600 underline"
                          >
                            {f.expand.lead.name}
                          </Link>
                          {f.expand.lead.expand?.company && (
                            <span className="text-slate-400">
                              ({f.expand.lead.expand.company.name})
                            </span>
                          )}
                        </p>
                      )}

                      {f.notes && (
                        <p className="text-[11px] text-slate-500 line-clamp-1 italic">
                          "{f.notes}"
                        </p>
                      )}
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCompleteFollowup(f.id, f.title)}
                      className="shrink-0 text-xs h-7 px-2.5 font-semibold border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      Concluir
                    </Button>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Widget Leads Recentes */}
        <div className="lg:col-span-6 card-subtle p-6 bg-white flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="text-[15px] font-bold text-slate-900">Leads Recentes Cadastrados</h2>
            <Link
              to="/leads"
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
            >
              <span>Ver todos</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-[380px]">
            {recentLeads.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-600">Nenhum lead cadastrado ainda</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate('/leads/novo')}
                  className="mt-3 text-xs"
                >
                  Cadastrar primeiro lead
                </Button>
              </div>
            ) : (
              recentLeads.map((l) => {
                const stageObj = stages.find((s) => s.id === l.stage)
                const stageColor = stageObj?.color || '#6366F1'

                return (
                  <div
                    key={l.id}
                    onClick={() => navigate(`/leads/${l.id}`)}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 rounded-lg cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {l.name}
                        </span>
                        {l.position && (
                          <span className="text-[11px] text-slate-400 hidden sm:inline truncate">
                            • {l.position}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                        {l.expand?.company ? (
                          <span className="flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            {l.expand.company.name}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Sem empresa</span>
                        )}
                        {l.value && l.value > 0 ? (
                          <span className="text-slate-700 font-medium">
                            • R$ {l.value.toLocaleString('pt-BR')}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <span
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
                        style={{
                          backgroundColor: `${stageColor}1A`, // 10-12% opacity
                          color: stageColor,
                        }}
                      >
                        {stageObj?.name || 'Etapa'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-300" />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
