import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  List,
  Kanban as KanbanIcon,
  Search,
  Filter,
  Plus,
  Phone,
  Mail,
  Linkedin,
  Building2,
  Trash2,
  Edit,
  Eye,
  DollarSign,
  AlertTriangle,
  ArrowUpDown,
} from 'lucide-react'
import { leadService, stageService, companyService } from '@/services/crm'
import { Lead, PipelineStage, Company, LeadSource } from '@/types/crm'
import { useRealtime } from '@/hooks/use-realtime'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { toast } from '@/hooks/use-toast'

export default function LeadsList() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list')
  const [leads, setLeads] = useState<Lead[]>([])
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [stageFilter, setStageFilter] = useState<string>('all')
  const [sourceFilter, setSourceFilter] = useState<string>('all')

  // Drag and Drop state
  const [draggingLeadId, setDraggingLeadId] = useState<string | null>(null)
  const [dragOverStageId, setDragOverStageId] = useState<string | null>(null)

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = async () => {
    try {
      const [leadsRes, stagesRes, compRes] = await Promise.all([
        leadService.getAll(),
        stageService.getAll(),
        companyService.getAll(),
      ])
      setLeads(leadsRes)
      setStages(stagesRes)
      setCompanies(compRes)
    } catch (err) {
      console.error('Erro ao carregar leads:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useRealtime<Lead>('leads', () => loadData())
  useRealtime<PipelineStage>('pipeline_stages', () => loadData())

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase()
        const matchName = lead.name?.toLowerCase().includes(query)
        const matchEmail = lead.email?.toLowerCase().includes(query)
        const matchCompany = lead.expand?.company?.name?.toLowerCase().includes(query)
        const matchPosition = lead.position?.toLowerCase().includes(query)
        if (!matchName && !matchEmail && !matchCompany && !matchPosition) return false
      }

      // Stage filter
      if (stageFilter !== 'all' && lead.stage !== stageFilter) {
        return false
      }

      // Source filter
      if (sourceFilter !== 'all' && lead.source !== sourceFilter) {
        return false
      }

      return true
    })
  }, [leads, searchTerm, stageFilter, sourceFilter])

  // Stage Map for easy lookup
  const stageMap = useMemo(() => {
    const map = new Map<string, PipelineStage>()
    stages.forEach((s) => map.set(s.id, s))
    return map
  }, [stages])

  // Kanban Columns
  const kanbanColumns = useMemo(() => {
    return stages.map((stg) => ({
      stage: stg,
      leads: filteredLeads.filter((l) => l.stage === stg.id),
    }))
  }, [stages, filteredLeads])

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData('text/plain', leadId)
    setDraggingLeadId(leadId)
  }

  const handleDragOver = (e: React.DragEvent, stageId: string) => {
    e.preventDefault()
    if (dragOverStageId !== stageId) {
      setDragOverStageId(stageId)
    }
  }

  const handleDragLeave = () => {
    setDragOverStageId(null)
  }

  const handleDrop = async (e: React.DragEvent, targetStageId: string) => {
    e.preventDefault()
    setDragOverStageId(null)
    const leadId = e.dataTransfer.getData('text/plain') || draggingLeadId
    setDraggingLeadId(null)

    if (!leadId) return

    const currentLead = leads.find((l) => l.id === leadId)
    if (!currentLead || currentLead.stage === targetStageId) return

    // Optimistic update
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, stage: targetStageId } : l)))

    const targetStage = stageMap.get(targetStageId)

    try {
      await leadService.update(leadId, { stage: targetStageId })
      toast({
        title: 'Etapa atualizada!',
        description: `Lead movido para "${targetStage?.name || 'nova etapa'}".`,
      })
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Erro ao mover lead',
        description: 'Não foi possível atualizar a etapa.',
      })
      loadData()
    }
  }

  // Delete Lead
  const handleDeleteLead = async () => {
    if (!leadToDelete) return
    setIsDeleting(true)

    try {
      await leadService.delete(leadToDelete.id)
      toast({
        title: 'Lead excluído',
        description: `O lead "${leadToDelete.name}" foi removido com sucesso.`,
      })
      setDeleteModalOpen(false)
      setLeadToDelete(null)
      loadData()
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Erro na exclusão',
        description: 'Não foi possível remover o lead.',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const sourcesList: LeadSource[] = [
    'Indicação',
    'LinkedIn',
    'Site',
    'Evento',
    'Cold email',
    'Outro',
  ]

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Leads & Oportunidades
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Gerencie o pipeline comercial, acompanhe negociações e status de contato.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* View Mode Toggle */}
          <div className="bg-slate-200/80 p-1 rounded-lg flex items-center gap-1 border border-slate-300/60">
            <button
              onClick={() => setViewMode('list')}
              title="Visualização em Lista"
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Lista</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              title="Visualização em Kanban"
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'kanban'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <KanbanIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Kanban</span>
            </button>
          </div>

          {/* New Lead Button */}
          <Button
            onClick={() => navigate('/leads/novo')}
            className="btn-primary flex items-center gap-2 h-9 px-3.5 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Lead</span>
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="card-subtle p-4 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Buscar por nome, e-mail, cargo ou empresa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9 text-xs rounded-lg bg-slate-50 border-slate-200"
          />
        </div>

        {/* Stage Filter */}
        <div className="w-full sm:w-[180px]">
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50 border-slate-200">
              <SelectValue placeholder="Todas as etapas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as etapas</SelectItem>
              {stages.map((stg) => (
                <SelectItem key={stg.id} value={stg.id}>
                  {stg.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Source Filter */}
        <div className="w-full sm:w-[160px]">
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50 border-slate-200">
              <SelectValue placeholder="Todas as fontes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as fontes</SelectItem>
              {sourcesList.map((src) => (
                <SelectItem key={src} value={src}>
                  {src}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {(searchTerm || stageFilter !== 'all' || sourceFilter !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchTerm('')
              setStageFilter('all')
              setSourceFilter('all')
            }}
            className="text-xs text-slate-500 hover:text-slate-800 h-9"
          >
            Limpar filtros
          </Button>
        )}
      </div>

      {/* Main Content: LIST or KANBAN */}
      {viewMode === 'list' ? (
        /* LIST VIEW */
        <div className="card-subtle bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4">Nome & Cargo</th>
                  <th className="py-3 px-4">Empresa</th>
                  <th className="py-3 px-4">Etapa</th>
                  <th className="py-3 px-4">Contato</th>
                  <th className="py-3 px-4">Fonte</th>
                  <th className="py-3 px-4 text-right">Valor</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      Nenhum lead encontrado com os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => {
                    const stg = stageMap.get(lead.stage)
                    const color = stg?.color || '#6366F1'

                    return (
                      <tr
                        key={lead.id}
                        className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                        onClick={() => navigate(`/leads/${lead.id}`)}
                      >
                        {/* Name & Position */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors text-[13px]">
                            {lead.name}
                          </div>
                          {lead.position && (
                            <div className="text-[11px] text-slate-400 font-medium">
                              {lead.position}
                            </div>
                          )}
                        </td>

                        {/* Company */}
                        <td className="py-3 px-4 text-slate-700 font-medium">
                          {lead.expand?.company ? (
                            <div className="flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{lead.expand.company.name}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">—</span>
                          )}
                        </td>

                        {/* Stage Badge */}
                        <td className="py-3 px-4">
                          <span
                            className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide"
                            style={{
                              backgroundColor: `${color}1A`,
                              color: color,
                            }}
                          >
                            {stg?.name || 'Etapa'}
                          </span>
                        </td>

                        {/* Contacts icons */}
                        <td className="py-3 px-4 text-slate-600">
                          <div
                            className="flex items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {lead.phone && (
                              <a
                                href={`tel:${lead.phone}`}
                                title={lead.phone}
                                className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600 hover:text-indigo-600"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {lead.email && (
                              <a
                                href={`mailto:${lead.email}`}
                                title={lead.email}
                                className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600 hover:text-indigo-600"
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {lead.linkedin && (
                              <a
                                href={lead.linkedin}
                                target="_blank"
                                rel="noreferrer"
                                title="Abrir LinkedIn"
                                className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600 hover:text-sky-600"
                              >
                                <Linkedin className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {!lead.phone && !lead.email && !lead.linkedin && (
                              <span className="text-slate-400 italic text-[11px]">—</span>
                            )}
                          </div>
                        </td>

                        {/* Source */}
                        <td className="py-3 px-4 text-slate-600 font-medium">
                          {lead.source ? (
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                              {lead.source}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">—</span>
                          )}
                        </td>

                        {/* Value */}
                        <td className="py-3 px-4 text-right font-bold text-slate-900">
                          {lead.value && lead.value > 0 ? (
                            <span>R$ {lead.value.toLocaleString('pt-BR')}</span>
                          ) : (
                            <span className="text-slate-400 font-normal italic">—</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right">
                          <div
                            className="inline-flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/leads/${lead.id}`)}
                              className="h-7 w-7 p-0 text-slate-500 hover:text-indigo-600"
                              title="Visualizar Detalhes"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/leads/${lead.id}/editar`)}
                              className="h-7 w-7 p-0 text-slate-500 hover:text-amber-600"
                              title="Editar Lead"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setLeadToDelete(lead)
                                setDeleteModalOpen(true)
                              }}
                              className="h-7 w-7 p-0 text-slate-500 hover:text-rose-600"
                              title="Excluir Lead"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* KANBAN VIEW */
        <div className="flex gap-4 overflow-x-auto pb-6 pt-1 select-none min-h-[550px]">
          {kanbanColumns.map(({ stage, leads: columnLeads }) => {
            const isOver = dragOverStageId === stage.id
            const totalStageVal = columnLeads.reduce((acc, l) => acc + (l.value || 0), 0)

            return (
              <div
                key={stage.id}
                onDragOver={(e) => handleDragOver(e, stage.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, stage.id)}
                className={`w-[290px] shrink-0 bg-slate-100/90 rounded-2xl flex flex-col p-3 border transition-all duration-200 ${
                  isOver
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/40 shadow-md'
                    : 'border-slate-200/90'
                }`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 px-1 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                      style={{ backgroundColor: stage.color }}
                    />
                    <h3 className="text-xs font-bold text-slate-900 tracking-tight">
                      {stage.name}
                    </h3>
                    <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {columnLeads.length}
                    </span>
                  </div>

                  {totalStageVal > 0 && (
                    <span className="text-[11px] font-bold text-slate-600">
                      R$ {totalStageVal.toLocaleString('pt-BR')}
                    </span>
                  )}
                </div>

                {/* Cards Container */}
                <div className="flex-1 space-y-2.5 overflow-y-auto mt-3 pr-0.5 min-h-[200px]">
                  {columnLeads.length === 0 ? (
                    <div className="h-28 border border-dashed border-slate-300 rounded-xl flex items-center justify-center text-[11px] text-slate-400">
                      Solte o lead aqui
                    </div>
                  ) : (
                    columnLeads.map((lead) => {
                      const isDraggingThis = draggingLeadId === lead.id

                      return (
                        <div
                          key={lead.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, lead.id)}
                          onClick={() => navigate(`/leads/${lead.id}`)}
                          className={`bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs hover:shadow-md transition-all duration-150 cursor-grab active:cursor-grabbing hover:-translate-y-0.5 ${
                            isDraggingThis ? 'opacity-40 scale-[1.02] border-indigo-400' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-bold text-slate-900 line-clamp-1 hover:text-indigo-600">
                              {lead.name}
                            </h4>
                            {lead.value && lead.value > 0 ? (
                              <span className="text-[11px] font-extrabold text-emerald-700 shrink-0 bg-emerald-50 px-1.5 py-0.5 rounded">
                                R$ {lead.value.toLocaleString('pt-BR')}
                              </span>
                            ) : null}
                          </div>

                          {lead.position && (
                            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                              {lead.position}
                            </p>
                          )}

                          {lead.expand?.company && (
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium mt-2">
                              <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{lead.expand.company.name}</span>
                            </div>
                          )}

                          {/* Footer with tags and icons */}
                          <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-100 text-slate-400">
                            {lead.source ? (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                {lead.source}
                              </span>
                            ) : (
                              <span />
                            )}

                            <div
                              className="flex items-center gap-1.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {lead.phone && <Phone className="w-3 h-3 text-slate-500" />}
                              {lead.email && <Mail className="w-3 h-3 text-slate-500" />}
                              {lead.linkedin && <Linkedin className="w-3 h-3 text-sky-600" />}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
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
              Tem certeza que deseja excluir o lead <strong>{leadToDelete?.name}</strong>? Esta ação
              removerá permanentemente o registro e suas atividades vinculadas.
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
