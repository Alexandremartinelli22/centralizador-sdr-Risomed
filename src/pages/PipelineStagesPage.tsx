import React, { useEffect, useState, useMemo } from 'react'
import {
  Kanban,
  Plus,
  ArrowUp,
  ArrowDown,
  Edit,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react'
import { stageService, leadService } from '@/services/crm'
import { PipelineStage, Lead } from '@/types/crm'
import { useRealtime } from '@/hooks/use-realtime'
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
import { toast } from '@/hooks/use-toast'

// 8 Curated Colors for pipeline stages
const STAGE_COLORS = [
  { hex: '#6366F1', name: 'Índigo' },
  { hex: '#3B82F6', name: 'Azul' },
  { hex: '#0EA5E9', name: 'Ciano' },
  { hex: '#10B981', name: 'Esmeralda' },
  { hex: '#F59E0B', name: 'Âmbar' },
  { hex: '#F97316', name: 'Laranja' },
  { hex: '#8B5CF6', name: 'Violeta' },
  { hex: '#F43F5E', name: 'Rosa/Rose' },
]

export default function PipelineStagesPage() {
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Modal Create/Edit Stage
  const [modalOpen, setModalOpen] = useState(false)
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null)
  const [stageName, setStageName] = useState('')
  const [stageColor, setStageColor] = useState(STAGE_COLORS[0].hex)
  const [isSaving, setIsSaving] = useState(false)

  // Delete Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [stageToDelete, setStageToDelete] = useState<PipelineStage | null>(null)
  const [leadsInStageToDelete, setLeadsInStageToDelete] = useState<number>(0)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = async () => {
    try {
      const [stagesRes, leadsRes] = await Promise.all([stageService.getAll(), leadService.getAll()])
      setStages(stagesRes)
      setLeads(leadsRes)
    } catch (err) {
      console.error('Erro ao carregar etapas:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useRealtime<PipelineStage>('pipeline_stages', () => loadData())
  useRealtime<Lead>('leads', () => loadData())

  // Count leads per stage
  const stageLeadCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    leads.forEach((l) => {
      counts[l.stage] = (counts[l.stage] || 0) + 1
    })
    return counts
  }, [leads])

  // Order stages
  const sortedStages = useMemo(() => {
    return [...stages].sort((a, b) => a.order - b.order)
  }, [stages])

  const handleOpenAdd = () => {
    setEditingStage(null)
    setStageName('')
    setStageColor(STAGE_COLORS[0].hex)
    setModalOpen(true)
  }

  const handleOpenEdit = (stage: PipelineStage) => {
    setEditingStage(stage)
    setStageName(stage.name)
    setStageColor(stage.color || STAGE_COLORS[0].hex)
    setModalOpen(true)
  }

  const handleOpenDelete = (stage: PipelineStage) => {
    const count = stageLeadCounts[stage.id] || 0
    setStageToDelete(stage)
    setLeadsInStageToDelete(count)
    setDeleteModalOpen(true)
  }

  const handleSaveStage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stageName.trim()) return

    setIsSaving(true)
    try {
      if (editingStage) {
        await stageService.update(editingStage.id, {
          name: stageName.trim(),
          color: stageColor,
        })
        toast({ title: 'Etapa atualizada com sucesso!' })
      } else {
        const nextOrder = stages.length > 0 ? Math.max(...stages.map((s) => s.order)) + 1 : 1
        await stageService.create({
          name: stageName.trim(),
          color: stageColor,
          order: nextOrder,
        })
        toast({ title: 'Nova etapa criada!' })
      }

      setModalOpen(false)
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar etapa',
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Reordering (Up / Down)
  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= sortedStages.length) return

    const currentStage = sortedStages[index]
    const targetStage = sortedStages[targetIndex]

    const currentOrder = currentStage.order
    const targetOrder = targetStage.order

    try {
      await Promise.all([
        stageService.update(currentStage.id, { order: targetOrder }),
        stageService.update(targetStage.id, { order: currentOrder }),
      ])
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao reordenar etapas',
      })
    }
  }

  const handleDeleteStage = async () => {
    if (!stageToDelete) return

    if (leadsInStageToDelete > 0) {
      toast({
        variant: 'destructive',
        title: 'Ação bloqueada',
        description: 'Existem leads nesta etapa. Mova-os para outra etapa antes de excluir.',
      })
      return
    }

    setIsDeleting(true)
    try {
      await stageService.delete(stageToDelete.id)
      toast({ title: 'Etapa excluída com sucesso.' })
      setDeleteModalOpen(false)
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao excluir etapa',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Carregando etapas do pipeline...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Etapas do Funil & Pipeline
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure as colunas do seu Kanban, ordene o fluxo comercial e personalize as cores.
          </p>
        </div>

        <Button
          onClick={handleOpenAdd}
          className="btn-primary flex items-center gap-2 h-9 px-4 text-xs font-semibold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Etapa</span>
        </Button>
      </div>

      {/* Notice box */}
      <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 flex items-start gap-3 text-xs text-indigo-900">
        <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <p>
          As alterações feitas aqui refletem em tempo real no Kanban de Leads e nos gráficos do
          Dashboard. Use as setas para reordenar a sequência de prospecção.
        </p>
      </div>

      {/* Stages List Table / Cards */}
      <div className="card-subtle bg-white overflow-hidden divide-y divide-slate-100">
        {sortedStages.map((stage, index) => {
          const leadCount = stageLeadCounts[stage.id] || 0
          const isFirst = index === 0
          const isLast = index === sortedStages.length - 1

          return (
            <div
              key={stage.id}
              className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              {/* Order buttons + Color Badge + Name */}
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isFirst}
                    onClick={() => handleMove(index, 'up')}
                    className="h-7 w-7 p-0 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                    title="Mover para cima"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isLast}
                    onClick={() => handleMove(index, 'down')}
                    className="h-7 w-7 p-0 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                    title="Mover para baixo"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-4 h-4 rounded-full shrink-0 shadow-xs ring-2 ring-white"
                    style={{ backgroundColor: stage.color }}
                  />
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">{stage.name}</h3>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Ordem: #{stage.order}
                    </span>
                  </div>
                </div>
              </div>

              {/* Leads count + Actions */}
              <div className="flex items-center gap-4 shrink-0">
                <span
                  className="px-2.5 py-1 rounded-full text-xs font-semibold"
                  style={{
                    backgroundColor: `${stage.color}1A`,
                    color: stage.color,
                  }}
                >
                  {leadCount} {leadCount === 1 ? 'lead' : 'leads'}
                </span>

                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleOpenEdit(stage)}
                    className="h-8 w-8 p-0 text-slate-500 hover:text-slate-900"
                    title="Editar etapa"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleOpenDelete(stage)}
                    className="h-8 w-8 p-0 text-slate-500 hover:text-rose-600"
                    title="Excluir etapa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              {editingStage ? 'Editar Etapa do Pipeline' : 'Nova Etapa do Pipeline'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveStage} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">
                Nome da Etapa <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                placeholder="Ex: Demonstração Realizada"
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-700">Cor da Etapa</Label>
              <div className="grid grid-cols-4 gap-2">
                {STAGE_COLORS.map((c) => {
                  const isSelected = stageColor === c.hex

                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setStageColor(c.hex)}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs font-medium transition-all ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 shadow-xs"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="truncate">{c.name}</span>
                    </button>
                  )
                })}
              </div>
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
                {isSaving ? 'Salvando...' : 'Salvar Etapa'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Stage Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                leadsInStageToDelete > 0
                  ? 'bg-amber-100 text-amber-600'
                  : 'bg-rose-100 text-rose-600'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <DialogTitle className="text-base font-bold text-slate-900">
              {leadsInStageToDelete > 0
                ? 'Impossível excluir esta etapa'
                : 'Confirmar exclusão da etapa'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {leadsInStageToDelete > 0 ? (
                <>
                  A etapa <strong>{stageToDelete?.name}</strong> possui{' '}
                  <strong>{leadsInStageToDelete} lead(s)</strong> vinculados no momento. Para poder
                  excluir esta etapa, primeiro mova todos os seus leads para outro estágio do
                  pipeline.
                </>
              ) : (
                <>
                  Tem certeza que deseja excluir a etapa <strong>{stageToDelete?.name}</strong>?
                  Esta ação não poderá ser desfeita.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 pt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteModalOpen(false)}
              disabled={isDeleting}
            >
              {leadsInStageToDelete > 0 ? 'Entendido' : 'Cancelar'}
            </Button>
            {leadsInStageToDelete === 0 && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteStage}
                disabled={isDeleting}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold"
              >
                {isDeleting ? 'Excluindo...' : 'Excluir definitivamente'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
