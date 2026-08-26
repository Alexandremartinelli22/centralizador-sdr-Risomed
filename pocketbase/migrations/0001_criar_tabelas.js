migrate(
  (app) => {
    // 1. companies
    const companies = new Collection({
      name: 'companies',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'website', type: 'text' },
        { name: 'industry', type: 'text' },
        {
          name: 'size',
          type: 'select',
          values: ['1-10', '11-50', '51-200', '201-500', '500+'],
          maxSelect: 1,
        },
        { name: 'location', type: 'text' },
        { name: 'linkedin', type: 'text' },
        { name: 'notes', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_companies_name ON companies (name)'],
    })
    app.save(companies)

    // 2. pipeline_stages
    const pipelineStages = new Collection({
      name: 'pipeline_stages',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'order', type: 'number', required: true },
        { name: 'color', type: 'text', required: true },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_pipeline_stages_order ON pipeline_stages (`order`)'],
    })
    app.save(pipelineStages)

    const companiesId = app.findCollectionByNameOrId('companies').id
    const stagesId = app.findCollectionByNameOrId('pipeline_stages').id

    // 3. leads
    const leads = new Collection({
      name: 'leads',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'text' },
        { name: 'phone', type: 'text' },
        { name: 'linkedin', type: 'text' },
        { name: 'position', type: 'text' },
        { name: 'notes', type: 'text' },
        {
          name: 'company',
          type: 'relation',
          collectionId: companiesId,
          maxSelect: 1,
        },
        {
          name: 'stage',
          type: 'relation',
          collectionId: stagesId,
          required: true,
          maxSelect: 1,
        },
        {
          name: 'source',
          type: 'select',
          values: ['Indicação', 'LinkedIn', 'Site', 'Evento', 'Cold email', 'Outro'],
          maxSelect: 1,
        },
        { name: 'value', type: 'number' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_leads_stage ON leads (stage)',
        'CREATE INDEX idx_leads_company ON leads (company)',
        'CREATE INDEX idx_leads_source ON leads (source)',
      ],
    })
    app.save(leads)

    const leadsId = app.findCollectionByNameOrId('leads').id

    // 4. activities
    const activities = new Collection({
      name: 'activities',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'lead',
          type: 'relation',
          collectionId: leadsId,
          required: true,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'type',
          type: 'select',
          required: true,
          values: ['Chamada', 'E-mail', 'LinkedIn', 'Reunião', 'Nota'],
          maxSelect: 1,
        },
        { name: 'summary', type: 'text', required: true },
        { name: 'date', type: 'date', required: true },
        {
          name: 'outcome',
          type: 'select',
          values: ['Sem resposta', 'Agendado', 'Interessado', 'Não interessado', 'Concluído'],
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_activities_lead ON activities (lead)',
        'CREATE INDEX idx_activities_type ON activities (type)',
        'CREATE INDEX idx_activities_date ON activities (date)',
      ],
    })
    app.save(activities)

    // 5. followups
    const followups = new Collection({
      name: 'followups',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'lead',
          type: 'relation',
          collectionId: leadsId,
          required: true,
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'title', type: 'text', required: true },
        { name: 'due_date', type: 'date', required: true },
        { name: 'reminder_datetime', type: 'date' },
        { name: 'notes', type: 'text' },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['Pendente', 'Concluído'],
          maxSelect: 1,
        },
        { name: 'completed_at', type: 'date' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_followups_lead ON followups (lead)',
        'CREATE INDEX idx_followups_status ON followups (status)',
        'CREATE INDEX idx_followups_reminder ON followups (reminder_datetime)',
      ],
    })
    app.save(followups)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('followups'))
    } catch (_) {}
    try {
      app.delete(app.findCollectionByNameOrId('activities'))
    } catch (_) {}
    try {
      app.delete(app.findCollectionByNameOrId('leads'))
    } catch (_) {}
    try {
      app.delete(app.findCollectionByNameOrId('pipeline_stages'))
    } catch (_) {}
    try {
      app.delete(app.findCollectionByNameOrId('companies'))
    } catch (_) {}
  },
)
