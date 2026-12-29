// Keep the existing dashboard command on the same capture-based renderer as the member app.
if (!['rings-crm', 'two-connect', 'ee-institution'].includes(process.argv[2])) {
  throw Error('Choose a dashboard film')
}
await import('../workflows.mjs')
