migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')

    try {
      app.findAuthRecordByEmail('_pb_users_auth_', 'alexandre@armodonto.com')
      return // User already exists
    } catch (_) {}

    const record = new Record(users)
    record.setEmail('alexandre@armodonto.com')
    record.setPassword('Skip@Pass')
    record.setVerified(true)
    record.set('name', 'Alexandre')
    app.save(record)
  },
  (app) => {
    try {
      const record = app.findAuthRecordByEmail('_pb_users_auth_', 'alexandre@armodonto.com')
      app.delete(record)
    } catch (_) {}
  },
)
