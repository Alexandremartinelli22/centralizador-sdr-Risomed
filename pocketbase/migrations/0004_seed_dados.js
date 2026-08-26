migrate(
  (app) => {
    const companiesCol = app.findCollectionByNameOrId('companies')
    const leadsCol = app.findCollectionByNameOrId('leads')
    const activitiesCol = app.findCollectionByNameOrId('activities')
    const followupsCol = app.findCollectionByNameOrId('followups')

    // Helper stage finder
    const getStageId = (name) => {
      try {
        const rec = app.findFirstRecordByData('pipeline_stages', 'name', name)
        return rec.id
      } catch (_) {
        return ''
      }
    }

    const stageProspeccao = getStageId('Prospecção')
    const stageQualificacao = getStageId('Qualificação')
    const stageProposta = getStageId('Proposta')
    const stageNegociacao = getStageId('Negociação')
    const stageGanho = getStageId('Ganho')
    const stagePerdido = getStageId('Perdido')

    // 1. Companies
    const companiesData = [
      {
        name: 'Clínica Sorriso Vivo',
        industry: 'Odontologia Estética & Implantes',
        size: '11-50',
        location: 'São Paulo, SP',
        website: 'https://sorrisovivo.com.br',
        linkedin: 'https://linkedin.com/company/sorrisovivo',
        notes: 'Rede com 3 consultórios em expansão na capital.',
      },
      {
        name: 'OdontoPrime Soluções Dentárias',
        industry: 'Clínica Geral & Ortodontia',
        size: '51-200',
        location: 'Belo Horizonte, MG',
        website: 'https://odontoprime.med.br',
        linkedin: 'https://linkedin.com/company/odontoprime-mg',
        notes: 'Clínica premium com foco em Invisalign e alinhadores invisíveis.',
      },
      {
        name: 'Instituto Dental Vale',
        industry: 'Cirurgia Bucomaxilofacial & Próteses',
        size: '1-10',
        location: 'São José dos Campos, SP',
        website: 'https://dentalvale.com.br',
        linkedin: 'https://linkedin.com/company/dentalvale',
        notes: 'Clínica especializada fundada pelo Dr. Roberto.',
      },
      {
        name: 'DentalCenter Sul',
        industry: 'Odontologia Multidisciplinar',
        size: '201-500',
        location: 'Curitiba, PR',
        website: 'https://dentalcentersul.com.br',
        linkedin: 'https://linkedin.com/company/dentalcentersul',
        notes: 'Rede consolidada com 7 unidades no Paraná e Santa Catarina.',
      },
      {
        name: 'Sorriso Total Odontologia',
        industry: 'Clínica Popular & Convênios',
        size: '11-50',
        location: 'Campinas, SP',
        website: 'https://sorrisototal.odo.br',
        linkedin: 'https://linkedin.com/company/sorrisototal',
        notes: 'Grande volume de atendimentos diários, buscam automação de agendamentos.',
      },
    ]

    const companyMap = {}

    for (let i = 0; i < companiesData.length; i++) {
      const c = companiesData[i]
      let compRec
      try {
        compRec = app.findFirstRecordByData('companies', 'name', c.name)
      } catch (_) {
        compRec = new Record(companiesCol)
        compRec.set('name', c.name)
        compRec.set('industry', c.industry)
        compRec.set('size', c.size)
        compRec.set('location', c.location)
        compRec.set('website', c.website)
        compRec.set('linkedin', c.linkedin)
        compRec.set('notes', c.notes)
        app.save(compRec)
      }
      companyMap[c.name] = compRec.id
    }

    // 2. Leads (~8 Brazilian leads across stages)
    const leadsData = [
      {
        name: 'Dra. Fernanda Almeida',
        email: 'fernanda@sorrisovivo.com.br',
        phone: '(11) 98765-4321',
        linkedin: 'https://linkedin.com/in/fernanda-almeida-odonto',
        position: 'Sócia-Diretora Clínica',
        company: companyMap['Clínica Sorriso Vivo'],
        stage: stageProposta || stageQualificacao,
        source: 'Indicação',
        value: 18500,
        notes: 'Muito interessada no plano anual do sistema. Pediu demonstração para os sócios.',
      },
      {
        name: 'Dr. Carlos Eduardo Menezes',
        email: 'carlos.menezes@odontoprime.med.br',
        phone: '(31) 99123-8877',
        linkedin: 'https://linkedin.com/in/carlos-menezes-odonto',
        position: 'Gerente de Operações',
        company: companyMap['OdontoPrime Soluções Dentárias'],
        stage: stageNegociacao || stageProposta,
        source: 'LinkedIn',
        value: 34000,
        notes: 'Negociando desconto para pagamento à vista de 5 licenças.',
      },
      {
        name: 'Dr. Roberto Silveira',
        email: 'roberto@dentalvale.com.br',
        phone: '(12) 99744-1122',
        linkedin: 'https://linkedin.com/in/dr-roberto-silveira',
        position: 'Fundador e Cirurgião-Chefe',
        company: companyMap['Instituto Dental Vale'],
        stage: stageQualificacao || stageProspeccao,
        source: 'Site',
        value: 9500,
        notes: 'Buscando modernizar o software de gestão e pré-atendimento de pacientes.',
      },
      {
        name: 'Juliana Camargo',
        email: 'juliana.camargo@dentalcentersul.com.br',
        phone: '(41) 98833-2211',
        linkedin: 'https://linkedin.com/in/juliana-camargo-sdr',
        position: 'Diretora Comercial',
        company: companyMap['DentalCenter Sul'],
        stage: stageGanho || stageNegociacao,
        source: 'Cold email',
        value: 52000,
        notes: 'Contrato assinado para integração com as 7 unidades. Sucesso total!',
      },
      {
        name: 'Dra. Beatriz Fontana',
        email: 'beatriz@sorrisototal.odo.br',
        phone: '(19) 99655-4433',
        linkedin: 'https://linkedin.com/in/beatriz-fontana-odonto',
        position: 'Responsável Técnica',
        company: companyMap['Sorriso Total Odontologia'],
        stage: stageProspeccao,
        source: 'Evento',
        value: 12000,
        notes: 'Conhecemos no Congresso CIOSP. Marcada primeira chamada de descoberta.',
      },
      {
        name: 'Dr. Marcelo Ramos',
        email: 'marcelo.ramos@sorrisovivo.com.br',
        phone: '(11) 97411-9988',
        linkedin: 'https://linkedin.com/in/marcelo-ramos-odonto',
        position: 'Coordenador de Ortodontia',
        company: companyMap['Clínica Sorriso Vivo'],
        stage: stageQualificacao,
        source: 'LinkedIn',
        value: 15000,
        notes: 'Quer testar com a equipe de recepção antes de aprovar com os outros sócios.',
      },
      {
        name: 'Patrícia Nogueira',
        email: 'patricia@odontoprime.med.br',
        phone: '(31) 98322-6655',
        linkedin: 'https://linkedin.com/in/patricia-nogueira-gestao',
        position: 'Supervisora de Atendimento',
        company: companyMap['OdontoPrime Soluções Dentárias'],
        stage: stageProspeccao,
        source: 'Outro',
        value: 8000,
        notes: 'Pediu material explicativo em PDF para apresentar internamente.',
      },
      {
        name: 'Dr. Renato Guimarães',
        email: 'renato@dentalcenter.org.br',
        phone: '(41) 99111-3344',
        linkedin: 'https://linkedin.com/in/renato-guimaraes',
        position: 'Ex-Sócio',
        company: companyMap['DentalCenter Sul'],
        stage: stagePerdido || stageProspeccao,
        source: 'Cold email',
        value: 10000,
        notes: 'Decidiu adiar investimentos de tecnologia para o próximo ano fiscal.',
      },
    ]

    const leadMap = {}

    for (let i = 0; i < leadsData.length; i++) {
      const l = leadsData[i]
      let leadRec
      try {
        leadRec = app.findFirstRecordByData('leads', 'email', l.email)
      } catch (_) {
        leadRec = new Record(leadsCol)
        leadRec.set('name', l.name)
        leadRec.set('email', l.email)
        leadRec.set('phone', l.phone)
        leadRec.set('linkedin', l.linkedin)
        leadRec.set('position', l.position)
        if (l.company) leadRec.set('company', l.company)
        if (l.stage) leadRec.set('stage', l.stage)
        leadRec.set('source', l.source)
        leadRec.set('value', l.value)
        leadRec.set('notes', l.notes)
        app.save(leadRec)
      }
      leadMap[l.email] = leadRec.id
    }

    // 3. Activities
    const now = new Date()
    const dateStr = (daysAgo) => {
      const d = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)
      return d.toISOString().replace('T', ' ').substring(0, 19)
    }

    const activitiesData = [
      {
        leadEmail: 'fernanda@sorrisovivo.com.br',
        type: 'Reunião',
        summary: 'Apresentação da demonstração do Centralizador SDR para Dra. Fernanda e equipe.',
        date: dateStr(1),
        outcome: 'Interessado',
      },
      {
        leadEmail: 'fernanda@sorrisovivo.com.br',
        type: 'E-mail',
        summary:
          'Envio da proposta comercial personalizada com valor de implantação e mensalidade.',
        date: dateStr(0),
        outcome: 'Agendado',
      },
      {
        leadEmail: 'carlos.menezes@odontoprime.med.br',
        type: 'Chamada',
        summary: 'Alinhamento sobre dúvidas contratuais e prazos de SLA de suporte.',
        date: dateStr(2),
        outcome: 'Interessado',
      },
      {
        leadEmail: 'carlos.menezes@odontoprime.med.br',
        type: 'LinkedIn',
        summary: 'Primeiro contato via InMail apresentando soluções de captação de pacientes.',
        date: dateStr(6),
        outcome: 'Agendado',
      },
      {
        leadEmail: 'juliana.camargo@dentalcentersul.com.br',
        type: 'Reunião',
        summary: 'Reunião de fechamento e validação jurídica dos termos de contratação.',
        date: dateStr(3),
        outcome: 'Concluído',
      },
      {
        leadEmail: 'beatriz.fontana@sorrisototal.odo.br',
        type: 'Chamada',
        summary:
          'Tentativa de ligação de qualificação — secretária informou que estava em cirurgia.',
        date: dateStr(0),
        outcome: 'Sem resposta',
      },
      {
        leadEmail: 'roberto@dentalvale.com.br',
        type: 'LinkedIn',
        summary: 'Troca de mensagens sobre dores de no-show em consultas de implante.',
        date: dateStr(4),
        outcome: 'Interessado',
      },
    ]

    for (let i = 0; i < activitiesData.length; i++) {
      const a = activitiesData[i]
      const leadId = leadMap[a.leadEmail]
      if (!leadId) continue

      try {
        // Check if already seeded by summary prefix
        const existing = app.findRecordsByFilter(
          'activities',
          `lead = "${leadId}" && summary ~ "${a.summary.substring(0, 20)}"`,
          '-created',
          1,
          0,
        )
        if (existing && existing.length > 0) continue
      } catch (_) {}

      const actRec = new Record(activitiesCol)
      actRec.set('lead', leadId)
      actRec.set('type', a.type)
      actRec.set('summary', a.summary)
      actRec.set('date', a.date)
      actRec.set('outcome', a.outcome)
      app.save(actRec)
    }

    // 4. Follow-ups (including 1 overdue, 1 due today, 1-2 upcoming)
    const todayStart = new Date()
    todayStart.setHours(14, 0, 0, 0)

    const overdueDate = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000)
    overdueDate.setHours(10, 0, 0, 0)

    const futureDate1 = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000)
    futureDate1.setHours(15, 30, 0, 0)

    const futureDate2 = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000)
    futureDate2.setHours(11, 0, 0, 0)

    const followupsData = [
      {
        leadEmail: 'fernanda@sorrisovivo.com.br',
        title: 'Cobrar feedback da proposta enviada para os sócios',
        due_date: overdueDate.toISOString().replace('T', ' ').substring(0, 19),
        reminder_datetime: overdueDate.toISOString().replace('T', ' ').substring(0, 19),
        notes: 'Verificar se conseguiram analisar os valores da mensalidade.',
        status: 'Pendente',
      },
      {
        leadEmail: 'carlos.menezes@odontoprime.med.br',
        title: 'Enviar minuta contratual com desconto aprovado',
        due_date: todayStart.toISOString().replace('T', ' ').substring(0, 19),
        reminder_datetime: todayStart.toISOString().replace('T', ' ').substring(0, 19),
        notes: 'Diretoria liberou 10% para pagamento à vista. Fechar hoje!',
        status: 'Pendente',
      },
      {
        leadEmail: 'beatriz.fontana@sorrisototal.odo.br',
        title: 'Ligar novamente no consultório após as 16h',
        due_date: futureDate1.toISOString().replace('T', ' ').substring(0, 19),
        reminder_datetime: futureDate1.toISOString().replace('T', ' ').substring(0, 19),
        notes: 'Secretária disse que Dra. Beatriz atende à tarde.',
        status: 'Pendente',
      },
      {
        leadEmail: 'roberto@dentalvale.com.br',
        title: 'Demonstração técnica de no-show e confirmação WhatsApp',
        due_date: futureDate2.toISOString().replace('T', ' ').substring(0, 19),
        reminder_datetime: futureDate2.toISOString().replace('T', ' ').substring(0, 19),
        notes: 'Preparar cases de redução de faltas em clínicas odontológicas.',
        status: 'Pendente',
      },
    ]

    for (let i = 0; i < followupsData.length; i++) {
      const f = followupsData[i]
      const leadId = leadMap[f.leadEmail]
      if (!leadId) continue

      try {
        const existing = app.findRecordsByFilter(
          'followups',
          `lead = "${leadId}" && title ~ "${f.title.substring(0, 20)}"`,
          '-created',
          1,
          0,
        )
        if (existing && existing.length > 0) continue
      } catch (_) {}

      const fRec = new Record(followupsCol)
      fRec.set('lead', leadId)
      fRec.set('title', f.title)
      fRec.set('due_date', f.due_date)
      fRec.set('reminder_datetime', f.reminder_datetime)
      fRec.set('notes', f.notes)
      fRec.set('status', f.status)
      app.save(fRec)
    }
  },
  (app) => {
    // down logic is optional or handled by dropping collections
  },
)
