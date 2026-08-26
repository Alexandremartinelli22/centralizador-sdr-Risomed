import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Calendar,
  Edit,
  Trash2,
  Building2,
  Save,
} from 'lucide-react'
import { followupService, leadService } from '@/services/crm'
import { Followup, Lead, FollowupStatus } from '@/types/crm'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/hooks/use-toast'

export default function FollowupsPage() {
  const [followups, setFollowups] = useState<Followup[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending')

  // Modal Create/Edit Follow-up
  const [modalOpen, setModalOpen] = useState(false)
  const [editingFollowupId, setEditingFollowupId] = useState<string | null>(null)
  const [leadId, setLeadId] = useState('')
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [reminderDatetime, setReminderDatetime] = useState('')
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState<FollowupStatus>('Pendente')
  const [isSaving, setIsSaving] = useState(false)

  const loadData = async () => {
    try {
      const [follRes, leadsRes] = await Promise.all([
        followupService.getAll(),
        leadService.getAll(),
      ])
      setFollowups(follRes)
      setLeads(leadsRes)
      if (leadsRes.length > 0 && !leadId) {
        setLeadId(leadsRes[0].id)
      }
    } catch (err) {
      console.error('Erro ao carregar follow-ups:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useRealtime<Followup>('followups', () => loadData())

  const now = new Date()
  const todayStr = now.toISOString().slice(0, 10)

  // Categorize Pending Followups
  const pendingFollowups = useMemo(() => {
    return followups.filter((f) => f.status === 'Pendente')
  }, [followups])

  const completedFollowups = useMemo(() => {
    return followups.filter((f) => f.status === 'Concluído')
  }, [followups])

  // Priority classification helper
  const getFollowupCategory = (f: Followup) => {
    const targetDate = new Date(f.reminder_datetime || f.due_date)
    const dateStr = (f.reminder_datetime || f.due_date).slice(0, 10)

    if (dateStr === todayStr) {
      return { label: 'Hoje', variant: 'amber', isOverdue: false }
    }
    if (targetDate < now) {
      return { label: 'Atrasado', variant: 'rose', isOverdue: true }
    }
    return { label: 'Próximos', variant: 'sky', isOverdue: false }
  }

  const handleOpenCreateModal = () => {
    setEditingFollowupId(null)
    setTitle('')
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
    setDueDate(tomorrow.toISOString().slice(0, 10))
    tomorrow.setHours(10, 0, 0, 0)
    setReminderDatetime(tomorrow.toISOString().slice(0, 16))
    setNotes('')
    setStatus('Pendente')
    if (leads.length > 0) setLeadId(leads[0].id)
    setModalOpen(true)
  }

  const handleOpenEditModal = (f: Followup) => {
    setEditingFollowupId(f.id)
    setLeadId(f.lead)
    setTitle(f.title)
    setDueDate(f.due_date.slice(0, 10))
    setReminderDatetime(f.reminder_datetime ? f.reminder_datetime.slice(0, 16) : '')
    setNotes(f.notes || '')
    setStatus(f.status)
    setModalOpen(true)
  }

  const handleSaveFollowup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!leadId || !title.trim() || !dueDate) {
      toast({
        variant: 'destructive',
        title: 'Preencha os campos obrigatórios',
      })
      return
    }

    setIsSaving(true)
    try {
      const payload: Partial<Followup> = {
        lead: leadId,
        title: title.trim(),
        due_date: new Date(dueDate).toISOString(),
        reminder_datetime: reminderDatetime ? new Date(reminderDatetime).toISOString() : undefined,
        notes: notes.trim() || undefined,
        status: status,
      }

      if (editingFollowupId) {
        await followupService.update(editingFollowupId, payload)
        toast({ title: 'Follow-up atualizado!' })
      } else {
        await followupService.create(payload)
        toast({ title: 'Follow-up agendado com sucesso!' })
      }

      setModalOpen(false)
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao salvar follow-up',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleComplete = async (id: string) => {
    try {
      await followupService.complete(id)
      toast({ title: 'Follow-up marcado como concluído!' })
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao concluir',
      })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await followupService.delete(id)
      toast({ title: 'Follow-up removido.' })
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao remover',
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Carregando follow-ups...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Follow-ups & Lembretes
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Mantenha a cadência de contato com prospects e não perca nenhum retorno importante.
          </p>
        </div>

        <Button
          onClick={handleOpenCreateModal}
          className="btn-primary flex items-center gap-2 h-9 px-4 text-xs font-semibold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Follow-up</span>
        </Button>
      </div>

      {/* Main Tabs (Pendentes / Concluídos) */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as 'pending' | 'completed')}
        className="w-full"
      >
        <div className="flex items-center justify-between pb-2">
          <TabsList className="bg-slate-200/80 p-1 rounded-xl">
            <TabsTrigger
              value="pending"
              className="text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 flex items-center gap-2"
            >
              <span>Pendentes</span>
              <span className="bg-slate-200 text-slate-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {pendingFollowups.length}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="completed"
              className="text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 flex items-center gap-2"
            >
              <span>Concluídos</span>
              <span className="bg-slate-200 text-slate-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {completedFollowups.length}
              </span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* TAB: PENDENTES */}
        <TabsContent value="pending" className="space-y-4 pt-2">
          {pendingFollowups.length === 0 ? (
            <div className="card-subtle bg-white p-12 text-center text-slate-400 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700">Tudo em dia!</h3>
              <p className="text-xs text-slate-400">
                Você não tem nenhum follow-up pendente no momento.
              </p>
              <Button
                size="sm"
                onClick={handleOpenCreateModal}
                className="btn-primary text-xs mt-2"
              >
                Agendar Novo
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingFollowups.map((foll) => {
                const cat = getFollowupCategory(foll)
                const leadObj = foll.expand?.lead

                return (
                  <div
                    key={foll.id}
                    className="card-subtle bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Priority Badge */}
                        {cat.variant === 'rose' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Atrasado
                          </span>
                        )}
                        {cat.variant === 'amber' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Hoje
                          </span>
                        )}
                        {cat.variant === 'sky' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Próximos
                          </span>
                        )}

                        <h3 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {foll.title}
                        </h3>
                      </div>

                      {/* Lead / Company details */}
                      {leadObj && (
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <span className="text-slate-400">Lead:</span>
                          <Link
                            to={`/leads/${leadObj.id}`}
                            className="font-bold text-indigo-600 hover:underline"
                          >
                            {leadObj.name}
                          </Link>
                          {leadObj.expand?.company && (
                            <span className="text-slate-400 flex items-center gap-1">
                              • <Building2 className="w-3 h-3" />
                              {leadObj.expand.company.name}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span>
                          Vencimento: {new Date(foll.due_date).toLocaleDateString('pt-BR')}
                        </span>
                        {foll.reminder_datetime && (
                          <span>
                            • Lembrete:{' '}
                            {new Date(foll.reminder_datetime).toLocaleTimeString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>

                      {foll.notes && (
                        <p className="text-xs text-slate-600 italic bg-slate-50 p-2 rounded-md border border-slate-100">
                          "{foll.notes}"
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <Button
                        size="sm"
                        onClick={() => handleComplete(foll.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-8 px-3 flex items-center gap-1.5 shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Concluir</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenEditModal(foll)}
                        className="h-8 w-8 p-0 text-slate-500 hover:text-slate-900"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(foll.id)}
                        className="h-8 w-8 p-0 text-slate-500 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </TabsContent>

        {/* TAB: CONCLUÍDOS */}
        <TabsContent value="completed" className="space-y-3 pt-2">
          {completedFollowups.length === 0 ? (
            <div className="card-subtle bg-white p-12 text-center text-slate-400">
              <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs">Nenhum follow-up concluído registrado ainda.</p>
            </div>
          ) : (
            completedFollowups.map((foll) => {
              const leadObj = foll.expand?.lead

              return (
                <div
                  key={foll.id}
                  className="card-subtle bg-white/70 p-4 flex items-center justify-between gap-3 opacity-75 hover:opacity-100 transition-opacity"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                        Concluído
                      </span>
                      <h4 className="text-xs font-bold text-slate-700 line-through">
                        {foll.title}
                      </h4>
                    </div>

                    {leadObj && (
                      <p className="text-xs text-slate-500">
                        Lead:{' '}
                        <Link
                          to={`/leads/${leadObj.id}`}
                          className="font-semibold text-slate-700 hover:underline"
                        >
                          {leadObj.name}
                        </Link>
                      </p>
                    )}

                    {foll.completed_at && (
                      <p className="text-[10px] text-slate-400">
                        Finalizado em {new Date(foll.completed_at).toLocaleDateString('pt-BR')} às{' '}
                        {new Date(foll.completed_at).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(foll.id)}
                    className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )
            })
          )}
        </TabsContent>
      </Tabs>

      {/* Create / Edit Follow-up Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              {editingFollowupId ? 'Editar Follow-up' : 'Novo Follow-up'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveFollowup} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">
                Lead Vinculado <span className="text-rose-500">*</span>
              </Label>
              <Select value={leadId} onValueChange={setLeadId}>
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

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">
                Título do Follow-up <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Ligar para confirmar recebimento da proposta"
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Data de Vencimento <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Data & Hora Lembrete</Label>
                <Input
                  type="datetime-local"
                  value={reminderDatetime}
                  onChange={(e) => setReminderDatetime(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            {editingFollowupId && (
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as FollowupStatus)}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pendente">Pendente</SelectItem>
                    <SelectItem value="Concluído">Concluído</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">Notas / Instruções</Label>
              <Textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observações adicionais para a realização da tarefa..."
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
                {isSaving ? 'Salvando...' : 'Salvar Follow-up'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
