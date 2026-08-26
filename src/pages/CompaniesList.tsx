import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  Search,
  Plus,
  MapPin,
  Globe,
  Linkedin,
  Users,
  ChevronRight,
  Sparkles,
} from 'lucide-react'
import { companyService, leadService } from '@/services/crm'
import { Company, Lead } from '@/types/crm'
import { useRealtime } from '@/hooks/use-realtime'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function CompaniesList() {
  const navigate = useNavigate()
  const [companies, setCompanies] = useState<Company[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async () => {
    try {
      const [compRes, leadsRes] = await Promise.all([companyService.getAll(), leadService.getAll()])
      setCompanies(compRes)
      setLeads(leadsRes)
    } catch (err) {
      console.error('Erro ao carregar empresas:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useRealtime<Company>('companies', () => loadData())
  useRealtime<Lead>('leads', () => loadData())

  // Count leads per company
  const leadsCountMap = useMemo(() => {
    const map: Record<string, number> = {}
    leads.forEach((l) => {
      if (l.company) {
        map[l.company] = (map[l.company] || 0) + 1
      }
    })
    return map
  }, [leads])

  // Filtered Companies
  const filteredCompanies = useMemo(() => {
    if (!searchTerm.trim()) return companies
    const q = searchTerm.toLowerCase()
    return companies.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.industry?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q),
    )
  }, [companies, searchTerm])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Carregando empresas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Empresas & Clínicas</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Organizações cadastradas com seus respectivos tomadores de decisão e leads.
          </p>
        </div>

        <Button
          onClick={() => navigate('/empresas/nova')}
          className="btn-primary flex items-center gap-2 h-9 px-3.5 text-xs font-semibold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Empresa</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="card-subtle p-4 bg-white flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Buscar por nome da empresa, setor ou cidade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9 text-xs rounded-lg bg-slate-50 border-slate-200"
          />
        </div>
        {searchTerm && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchTerm('')}
            className="text-xs text-slate-500 h-9"
          >
            Limpar
          </Button>
        )}
      </div>

      {/* Grid of Company Cards */}
      {filteredCompanies.length === 0 ? (
        <div className="card-subtle bg-white p-12 text-center text-slate-400">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700">Nenhuma empresa encontrada</h3>
          <p className="text-xs text-slate-400 mt-1">
            {searchTerm
              ? 'Tente buscar com outros termos.'
              : 'Cadastre sua primeira empresa parceira.'}
          </p>
          <Button
            onClick={() => navigate('/empresas/nova')}
            variant="outline"
            size="sm"
            className="mt-4 text-xs font-semibold"
          >
            Cadastrar Empresa
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCompanies.map((comp) => {
            const leadCount = leadsCountMap[comp.id] || 0

            return (
              <div
                key={comp.id}
                onClick={() => navigate(`/empresas/${comp.id}`)}
                className="card-subtle bg-white p-5 flex flex-col justify-between hover:border-indigo-300 transition-all cursor-pointer group hover:-translate-y-0.5"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-base shadow-xs group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                          {comp.name}
                        </h3>
                        {comp.industry && (
                          <p className="text-[11px] text-slate-500 truncate">{comp.industry}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Info Attributes */}
                  <div className="space-y-2 text-xs text-slate-600 my-4 pt-1 border-t border-slate-100">
                    {comp.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{comp.location}</span>
                      </div>
                    )}
                    {comp.size && (
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Porte: {comp.size} colaboradores</span>
                      </div>
                    )}
                    {comp.website && (
                      <div className="flex items-center gap-2">
                        <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <a
                          href={comp.website}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-indigo-600 hover:underline truncate"
                        >
                          {comp.website.replace(/^https?:\/\//, '')}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer with Lead Count Badge */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full text-[11px]">
                    <Users className="w-3 h-3 text-slate-500" />
                    {leadCount} {leadCount === 1 ? 'lead vinculado' : 'leads vinculados'}
                  </span>

                  <span className="text-slate-400 group-hover:text-indigo-600 font-semibold flex items-center gap-0.5 text-[11px] transition-colors">
                    Ver detalhes
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
