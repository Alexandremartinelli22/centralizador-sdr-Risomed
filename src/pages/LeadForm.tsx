import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { leadService, stageService, companyService } from '@/services/crm'
import { Lead, PipelineStage, Company, LeadSource } from '@/types/crm'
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
import { ArrowLeft, Save, Building2, Plus, Sparkles } from 'lucide-react'
import { toast } from '@/hooks/use-toast'

export default function LeadForm() {
  const { id } = useParams<{ id: string }>()
  const isEditing = Boolean(id)
  const navigate = useNavigate()

  const [stages, setStages] = useState<PipelineStage[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Form fields
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [position, setPosition] = useState('')
  const [companyId, setCompanyId] = useState<string>('none')
  const [stageId, setStageId] = useState<string>('')
  const [source, setSource] = useState<LeadSource>('Indicação')
  const [value, setValue] = useState<string>('')
  const [notes, setNotes] = useState('')

  // Validation errors
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  // Quick New Company Modal
  const [newCompanyModalOpen, setNewCompanyModalOpen] = useState(false)
  const [newCompanyName, setNewCompanyName] = useState('')
  const [newCompanyIndustry, setNewCompanyIndustry] = useState('')
  const [newCompanyLocation, setNewCompanyLocation] = useState('')
  const [isCreatingCompany, setIsCreatingCompany] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [stagesRes, compRes] = await Promise.all([
          stageService.getAll(),
          companyService.getAll(),
        ])
        setStages(stagesRes)
        setCompanies(compRes)

        if (stagesRes.length > 0 && !isEditing) {
          setStageId(stagesRes[0].id)
        }

        if (isEditing && id) {
          const lead = await leadService.getById(id)
          setName(lead.name || '')
          setEmail(lead.email || '')
          setPhone(lead.phone || '')
          setLinkedin(lead.linkedin || '')
          setPosition(lead.position || '')
          setCompanyId(lead.company || 'none')
          setStageId(lead.stage || (stagesRes[0]?.id ?? ''))
          setSource(lead.source || 'Indicação')
          setValue(lead.value ? String(lead.value) : '')
          setNotes(lead.notes || '')
        }
      } catch (err) {
        console.error('Erro ao carregar dados do formulário:', err)
        toast({
          variant: 'destructive',
          title: 'Erro',
          description: 'Não foi possível carregar as informações do lead.',
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [id, isEditing])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFieldErrors({})

    // Client validation
    const errors: Record<string, string> = {}
    if (!name.trim()) errors.name = 'O nome do lead é obrigatório.'
    if (!stageId) errors.stage = 'A etapa do pipeline é obrigatória.'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setIsSaving(true)

    const payload: Partial<Lead> = {
      name: name.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      linkedin: linkedin.trim() || undefined,
      position: position.trim() || undefined,
      company: companyId !== 'none' ? companyId : undefined,
      stage: stageId,
      source: source || undefined,
      value: value ? Number(value) : undefined,
      notes: notes.trim() || undefined,
    }

    try {
      if (isEditing && id) {
        const updated = await leadService.update(id, payload)
        toast({
          title: 'Lead atualizado com sucesso!',
          description: `Os dados de "${updated.name}" foram salvos.`,
        })
        navigate(`/leads/${updated.id}`)
      } else {
        const created = await leadService.create(payload)
        toast({
          title: 'Lead criado com sucesso!',
          description: `"${created.name}" foi adicionado ao pipeline.`,
        })
        navigate(`/leads/${created.id}`)
      }
    } catch (err: unknown) {
      const errorObj = err as {
        data?: { data?: Record<string, { message: string }> }
        message?: string
      }
      if (errorObj?.data?.data) {
        const pbErrors: Record<string, string> = {}
        for (const [key, val] of Object.entries(errorObj.data.data)) {
          pbErrors[key] = val.message
        }
        setFieldErrors(pbErrors)
      } else {
        toast({
          variant: 'destructive',
          title: 'Erro ao salvar lead',
          description: errorObj?.message || 'Verifique os dados informados e tente novamente.',
        })
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleCreateQuickCompany = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCompanyName.trim()) return

    setIsCreatingCompany(true)
    try {
      const comp = await companyService.create({
        name: newCompanyName.trim(),
        industry: newCompanyIndustry.trim() || undefined,
        location: newCompanyLocation.trim() || undefined,
      })

      setCompanies((prev) => [...prev, comp])
      setCompanyId(comp.id)
      setNewCompanyModalOpen(false)
      setNewCompanyName('')
      setNewCompanyIndustry('')
      setNewCompanyLocation('')

      toast({
        title: 'Empresa criada!',
        description: `"${comp.name}" foi cadastrada e vinculada a este lead.`,
      })
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erro ao cadastrar empresa',
        description: 'Tente novamente com outros dados.',
      })
    } finally {
      setIsCreatingCompany(false)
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Carregando dados do formulário...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="p-2 h-9 w-9 text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {isEditing ? 'Editar Lead' : 'Cadastrar Novo Lead'}
            </h1>
            <p className="text-xs text-slate-500">
              {isEditing
                ? 'Atualize as informações comerciais e etapa deste prospect'
                : 'Preencha os dados de contato e oportunidade para iniciar a prospecção'}
            </p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="card-subtle bg-white p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Nome */}
          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-semibold text-slate-700">
              Nome do Lead <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Dra. Juliana Silveira"
              className={`h-10 text-xs rounded-lg ${
                fieldErrors.name ? 'border-rose-500 focus-visible:ring-rose-500' : ''
              }`}
            />
            {fieldErrors.name && (
              <p className="text-xs text-rose-500 font-medium">{fieldErrors.name}</p>
            )}
          </div>

          {/* Cargo */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Cargo / Função</Label>
            <Input
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="Ex: Cirurgiã-Dentista / Sócia Proprietária"
              className="h-10 text-xs rounded-lg"
            />
          </div>

          {/* Empresa (Select + Criar Nova) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-slate-700">Empresa / Clínica</Label>
              <button
                type="button"
                onClick={() => setNewCompanyModalOpen(true)}
                className="text-[11px] text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Criar nova
              </button>
            </div>
            <Select value={companyId} onValueChange={setCompanyId}>
              <SelectTrigger className="h-10 text-xs rounded-lg">
                <SelectValue placeholder="Selecione uma empresa" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhuma empresa vinculada</SelectItem>
                {companies.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* E-mail */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">E-mail</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contato@clinica.com.br"
              className="h-10 text-xs rounded-lg"
            />
          </div>

          {/* Telefone */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Telefone / WhatsApp</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(11) 98765-4321"
              className="h-10 text-xs rounded-lg"
            />
          </div>

          {/* LinkedIn URL */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Perfil do LinkedIn</Label>
            <Input
              type="url"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="https://linkedin.com/in/perfil"
              className="h-10 text-xs rounded-lg"
            />
          </div>

          {/* Fonte */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Fonte de Aquisição</Label>
            <Select value={source} onValueChange={(val) => setSource(val as LeadSource)}>
              <SelectTrigger className="h-10 text-xs rounded-lg">
                <SelectValue placeholder="Selecione a fonte" />
              </SelectTrigger>
              <SelectContent>
                {sourcesList.map((src) => (
                  <SelectItem key={src} value={src}>
                    {src}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Etapa do Pipeline */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              Etapa do Pipeline <span className="text-rose-500">*</span>
            </Label>
            <Select value={stageId} onValueChange={setStageId}>
              <SelectTrigger
                className={`h-10 text-xs rounded-lg ${
                  fieldErrors.stage ? 'border-rose-500 focus-visible:ring-rose-500' : ''
                }`}
              >
                <SelectValue placeholder="Selecione a etapa" />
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
            {fieldErrors.stage && (
              <p className="text-xs text-rose-500 font-medium">{fieldErrors.stage}</p>
            )}
          </div>

          {/* Valor Estimado */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Valor Estimado (R$)</Label>
            <Input
              type="number"
              step="any"
              min="0"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Ex: 15000"
              className="h-10 text-xs rounded-lg"
            />
          </div>

          {/* Notas / Observações */}
          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-semibold text-slate-700">
              Notas & Histórico Inicial
            </Label>
            <Textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalhes sobre a conversa, dores do cliente, tamanho da equipe..."
              className="text-xs rounded-lg"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(-1)}
            disabled={isSaving}
            className="text-xs h-10 px-4"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
            className="btn-primary flex items-center gap-2 h-10 px-5 text-xs font-semibold"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{isEditing ? 'Salvar Alterações' : 'Criar Lead'}</span>
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Quick Create Company Dialog */}
      <Dialog open={newCompanyModalOpen} onOpenChange={setNewCompanyModalOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              Cadastrar Nova Empresa
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateQuickCompany} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Nome da Empresa <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
                placeholder="Ex: Clínica Sorriso Perfeito"
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Setor / Especialidade</Label>
              <Input
                value={newCompanyIndustry}
                onChange={(e) => setNewCompanyIndustry(e.target.value)}
                placeholder="Ex: Implantes e Estética"
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Localização / Cidade</Label>
              <Input
                value={newCompanyLocation}
                onChange={(e) => setNewCompanyLocation(e.target.value)}
                placeholder="Ex: São Paulo, SP"
                className="h-9 text-xs"
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setNewCompanyModalOpen(false)}
                disabled={isCreatingCompany}
              >
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={isCreatingCompany} className="btn-primary">
                {isCreatingCompany ? 'Criando...' : 'Salvar Empresa'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
