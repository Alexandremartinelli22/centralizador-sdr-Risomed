import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { companyService } from '@/services/crm'
import { Company } from '@/types/crm'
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
import { ArrowLeft, Save, Building2 } from 'lucide-react'
import { toast } from '@/hooks/use-toast'

export default function CompanyForm() {
  const navigate = useNavigate()
  const [isSaving, setIsSaving] = useState(false)

  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('')
  const [size, setSize] = useState<Company['size']>('1-10')
  const [location, setLocation] = useState('')
  const [website, setWebsite] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [notes, setNotes] = useState('')

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (!name.trim()) {
      setErrors({ name: 'O nome da empresa é obrigatório.' })
      return
    }

    setIsSaving(true)

    try {
      const created = await companyService.create({
        name: name.trim(),
        industry: industry.trim() || undefined,
        size: size || undefined,
        location: location.trim() || undefined,
        website: website.trim() || undefined,
        linkedin: linkedin.trim() || undefined,
        notes: notes.trim() || undefined,
      })

      toast({
        title: 'Empresa cadastrada!',
        description: `"${created.name}" foi adicionada com sucesso.`,
      })

      navigate(`/empresas/${created.id}`)
    } catch (err: unknown) {
      const errorObj = err as { message?: string }
      toast({
        variant: 'destructive',
        title: 'Erro ao cadastrar empresa',
        description: errorObj?.message || 'Verifique as informações preenchidas.',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => navigate('/empresas')}
          className="p-2 h-9 w-9 text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Nova Empresa / Clínica
          </h1>
          <p className="text-xs text-slate-500">
            Cadastre uma organização para agrupar múltiplos leads e oportunidades.
          </p>
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="card-subtle bg-white p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Nome */}
          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-semibold text-slate-700">
              Nome da Empresa / Clínica <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Clínica Sorriso & Implantes"
              className={`h-10 text-xs rounded-lg ${
                errors.name ? 'border-rose-500 focus-visible:ring-rose-500' : ''
              }`}
            />
            {errors.name && <p className="text-xs text-rose-500 font-medium">{errors.name}</p>}
          </div>

          {/* Setor / Especialidade */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Setor / Especialidade</Label>
            <Input
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Ex: Odontologia Estética / Ortodontia"
              className="h-10 text-xs rounded-lg"
            />
          </div>

          {/* Porte */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Porte da Empresa</Label>
            <Select value={size} onValueChange={(v) => setSize(v as Company['size'])}>
              <SelectTrigger className="h-10 text-xs rounded-lg">
                <SelectValue placeholder="Selecione o porte" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1-10">1 a 10 colaboradores</SelectItem>
                <SelectItem value="11-50">11 a 50 colaboradores</SelectItem>
                <SelectItem value="51-200">51 a 200 colaboradores</SelectItem>
                <SelectItem value="201-500">201 a 500 colaboradores</SelectItem>
                <SelectItem value="500+">Mais de 500 colaboradores</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Localização */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Localização / Cidade</Label>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ex: Belo Horizonte, MG"
              className="h-10 text-xs rounded-lg"
            />
          </div>

          {/* Website */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Website</Label>
            <Input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://suaclinica.com.br"
              className="h-10 text-xs rounded-lg"
            />
          </div>

          {/* LinkedIn da Empresa */}
          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-semibold text-slate-700">LinkedIn da Empresa</Label>
            <Input
              type="url"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="https://linkedin.com/company/suaempresa"
              className="h-10 text-xs rounded-lg"
            />
          </div>

          {/* Notas */}
          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-semibold text-slate-700">
              Notas & Observações Internas
            </Label>
            <Textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Informações sobre estrutura, filiais, decisores conhecidos..."
              className="text-xs rounded-lg"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/empresas')}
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
                <span>Salvar Empresa</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
