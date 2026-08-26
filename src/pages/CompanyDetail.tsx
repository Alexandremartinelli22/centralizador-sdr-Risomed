import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { companyService, leadService, stageService } from '@/services/crm'
import { Company, Lead, PipelineStage } from '@/types/crm'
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
import {
  ArrowLeft,
  Building2,
  Users,
  MapPin,
  Globe,
  Linkedin,
  Plus,
  Edit,
  Trash2,
  Phone,
  Mail,
  ChevronRight,
  Save,
  AlertTriangle,
} from 'lucide-react'
import { toast } from '@/hooks/use-toast'

export default function CompanyDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [company, setCompany] = useState<Company | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [stages, setStages] = useState<PipelineStage[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Edit Modal State
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editIndustry, setEditIndustry] = useState('')
  const [editSize, setEditSize] = useState<Company['size']>('1-10')
  const [editLocation, setEditLocation] = useState('')
  const [editWebsite, setEditWebsite] = useState('')
  const [editLinkedin, setEditLinkedin] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)

  // Quick Add Lead Modal (pre-filled with this company)
  const [newLeadModalOpen, setNewLeadModalOpen] = useState(false)
  const [leadName, setLeadName] = useState('')
  const [leadPosition, setLeadPosition] = useState('')
  const [leadEmail, setLeadEmail] = useState('')
  const [leadPhone, setLeadPhone] = useState('')
  const [leadStage, setLeadStage] = useState('')
  const [leadValue, setLeadValue] = useState('')
  const [isCreatingLead, setIsCreatingLead] = useState(false)

  // Delete Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadData = async () => {
    if (!id) return
    try {
      const [compRes, allLeads, allStages] = await Promise.all([
        companyService.getById(id),
        leadService.getAll(`company = "${id}"`),
        stageService.getAll(),
      ])
      setCompany(compRes)
      setLeads(allLeads)
      setStages(allStages)

      if (allStages.length > 0) {
        setLeadStage(allStages[0].id)
      }
    } catch (err) {
      console.error('Erro ao carregar empresa:', err)
      toast({
        variant: 'destructive',
        title: 'Empresa não encontrada',
      })
      navigate('/empresas')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  useRealtime<Company>('companies', () => loadData())
  useRealtime<Lead>('leads', () => loadData())

  const openEditModal = () => {
    if (!company) return
    setEditName(company.name || '')
    setEditIndustry(company.industry || '')
    setEditSize(company.size || '1-10')
    setEditLocation(company.location || '')
    setEditWebsite(company.website || '')
    setEditLinkedin(company.linkedin || '')
    setEditNotes(company.notes || '')
    setEditModalOpen(true)
  }

  const handleUpdateCompany = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!company || !editName.trim()) return

    setIsUpdating(true)
    try {
      const updated = await companyService.update(company.id, {
        name: editName.trim(),
        industry: editIndustry.trim() || undefined,
        size: editSize || undefined,
        location: editLocation.trim() || undefined,
        website: editWebsite.trim() || undefined,
        linkedin: editLinkedin.trim() || undefined,
        notes: editNotes.trim() || undefined,
      })

      setCompany(updated)
      setEditModalOpen(false)
      toast({
        title: 'Empresa atualizada!',
      })
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao atualizar',
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleCreateLeadForCompany = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!company || !leadName.trim() || !leadStage) return

    setIsCreatingLead(true)
    try {
      await leadService.create({
        name: leadName.trim(),
        position: leadPosition.trim() || undefined,
        email: leadEmail.trim() || undefined,
        phone: leadPhone.trim() || undefined,
        company: company.id,
        stage: leadStage,
        value: leadValue ? Number(leadValue) : undefined,
      })

      toast({
        title: 'Lead vinculado criado com sucesso!',
      })

      setNewLeadModalOpen(false)
      setLeadName('')
      setLeadPosition('')
      setLeadEmail('')
      setLeadPhone('')
      setLeadValue('')
      loadData()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao cadastrar lead',
      })
    } finally {
      setIsCreatingLead(false)
    }
  }

  const handleDeleteCompany = async () => {
    if (!company) return
    setIsDeleting(true)

    try {
      await companyService.delete(company.id)
      toast({
        title: 'Empresa excluída com sucesso',
      })
      navigate('/empresas')
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao excluir empresa',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading || !company) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Carregando detalhes da empresa...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/empresas')}
            className="p-2 h-9 w-9 text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-md">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{company.name}</h1>
              {company.industry && (
                <p className="text-xs text-slate-500 font-medium">{company.industry}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={openEditModal}
            className="h-9 text-xs font-semibold flex items-center gap-1.5"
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

      {/* Grid: Company Details + Linked Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Company Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card-subtle bg-white p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Dados da Organização
            </h3>

            <div className="space-y-3 text-xs text-slate-700">
              {company.location && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[11px]">Localização</span>
                    <span className="font-semibold text-slate-800">{company.location}</span>
                  </div>
                </div>
              )}

              {company.size && (
                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[11px]">Porte</span>
                    <span className="font-semibold text-slate-800">
                      {company.size} colaboradores
                    </span>
                  </div>
                </div>
              )}

              {company.website && (
                <div className="flex items-start gap-2.5">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[11px]">Website</span>
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-indigo-600 hover:underline"
                    >
                      {company.website}
                    </a>
                  </div>
                </div>
              )}

              {company.linkedin && (
                <div className="flex items-start gap-2.5">
                  <Linkedin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[11px]">LinkedIn</span>
                    <a
                      href={company.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-sky-600 hover:underline"
                    >
                      Página da empresa &rarr;
                    </a>
                  </div>
                </div>
              )}
            </div>

            {company.notes && (
              <div className="pt-3 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 block mb-1">
                  Observações Internas
                </span>
                <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {company.notes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Leads vinculados */}
        <div className="lg:col-span-7 space-y-4">
          <div className="card-subtle bg-white p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Leads Vinculados ({leads.length})
                </h3>
                <p className="text-xs text-slate-500">Contatos e oportunidades nesta empresa</p>
              </div>

              <Button
                onClick={() => setNewLeadModalOpen(true)}
                className="btn-primary text-xs h-8 px-3 flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo Lead</span>
              </Button>
            </div>

            {leads.length === 0 ? (
              <div className="py-8 text-center text-slate-400 space-y-2">
                <Users className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs">Nenhum lead cadastrado para esta empresa.</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setNewLeadModalOpen(true)}
                  className="text-xs"
                >
                  Adicionar Lead Agora
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {leads.map((lead) => {
                  const stageObj = stages.find((s) => s.id === lead.stage)
                  const color = stageObj?.color || '#6366F1'

                  return (
                    <div
                      key={lead.id}
                      onClick={() => navigate(`/leads/${lead.id}`)}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 rounded-lg cursor-pointer transition-colors group"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {lead.name}
                          </h4>
                          {lead.position && (
                            <span className="text-[11px] text-slate-400 truncate">
                              • {lead.position}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1">
                          {lead.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-400" />
                              {lead.phone}
                            </span>
                          )}
                          {lead.email && (
                            <span className="flex items-center gap-1 truncate max-w-[150px]">
                              <Mail className="w-3 h-3 text-slate-400" />
                              {lead.email}
                            </span>
                          )}
                          {lead.value ? (
                            <span className="font-bold text-emerald-700">
                              R$ {lead.value.toLocaleString('pt-BR')}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold"
                          style={{
                            backgroundColor: `${color}1A`,
                            color: color,
                          }}
                        >
                          {stageObj?.name || 'Etapa'}
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Company Dialog */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="sm:max-w-lg bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">Editar Empresa</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleUpdateCompany} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">
                Nome da Empresa <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Setor</Label>
                <Input
                  value={editIndustry}
                  onChange={(e) => setEditIndustry(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Porte</Label>
                <Select value={editSize} onValueChange={(v) => setEditSize(v as Company['size'])}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-10">1 a 10</SelectItem>
                    <SelectItem value="11-50">11 a 50</SelectItem>
                    <SelectItem value="51-200">51 a 200</SelectItem>
                    <SelectItem value="201-500">201 a 500</SelectItem>
                    <SelectItem value="500+">500+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Localização</Label>
                <Input
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Website</Label>
                <Input
                  value={editWebsite}
                  onChange={(e) => setEditWebsite(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">LinkedIn</Label>
              <Input
                value={editLinkedin}
                onChange={(e) => setEditLinkedin(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">Observações</Label>
              <Textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="text-xs"
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setEditModalOpen(false)}
                disabled={isUpdating}
              >
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={isUpdating} className="btn-primary">
                {isUpdating ? 'Salvando...' : 'Salvar Alterações'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Quick Add Lead Modal */}
      <Dialog open={newLeadModalOpen} onOpenChange={setNewLeadModalOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Novo Lead para {company.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Cadastre um decisor diretamente vinculado a esta empresa.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateLeadForCompany} className="space-y-3 pt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">
                Nome do Lead <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="Ex: Dr. Roberto Mendes"
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">Cargo</Label>
              <Input
                value={leadPosition}
                onChange={(e) => setLeadPosition(e.target.value)}
                placeholder="Ex: Cirurgião / Sócio"
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">E-mail</Label>
                <Input
                  type="email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Telefone</Label>
                <Input
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Etapa <span className="text-rose-500">*</span>
                </Label>
                <Select value={leadStage} onValueChange={setLeadStage}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Etapa" />
                  </SelectTrigger>
                  <SelectContent>
                    {stages.map((stg) => (
                      <SelectItem key={stg.id} value={stg.id}>
                        {stg.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">Valor (R$)</Label>
                <Input
                  type="number"
                  value={leadValue}
                  onChange={(e) => setLeadValue(e.target.value)}
                  placeholder="Ex: 10000"
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setNewLeadModalOpen(false)}
                disabled={isCreatingLead}
              >
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={isCreatingLead} className="btn-primary">
                {isCreatingLead ? 'Criando...' : 'Adicionar Lead'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Company Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-2">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <DialogTitle className="text-base font-bold text-slate-900">
              Confirmar exclusão de empresa
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Tem certeza que deseja excluir <strong>{company.name}</strong>? Os leads vinculados
              permanecerão cadastrados, mas sem empresa atribuída.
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
              onClick={handleDeleteCompany}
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
