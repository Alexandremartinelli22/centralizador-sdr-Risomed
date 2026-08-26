migrate(
  (app) => {
    const stagesCol = app.findCollectionByNameOrId('pipeline_stages')

    const stages = [
      { name: 'Prospecção', order: 1, color: '#6366F1' },
      { name: 'Qualificação', order: 2, color: '#3B82F6' },
      { name: 'Proposta', order: 3, color: '#F59E0B' },
      { name: 'Negociação', order: 4, color: '#8B5CF6' },
      { name: 'Ganho', order: 5, color: '#10B981' },
      { name: 'Perdido', order: 6, color: '#F43F5E' },
    ]

    for (let i = 0; i < stages.length; i++) {
      const s = stages[i]
      try {
        app.findFirstRecordByData('pipeline_stages', 'name', s.name)
        // Already exists
      } catch (_) {
        const record = new Record(stagesCol)
        record.set('name', s.name)
        record.set('order', s.order)
        record.set('color', s.color)
        app.save(record)
      }
    }
  },
  (app) => {
    const stages = ['Prospecção', 'Qualificação', 'Proposta', 'Negociação', 'Ganho', 'Perdido']
    for (let i = 0; i < stages.length; i++) {
      try {
        const rec = app.findFirstRecordByData('pipeline_stages', 'name', stages[i])
        app.delete(rec)
      } catch (_) {}
    }
  },
)
