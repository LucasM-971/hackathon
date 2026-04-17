const { supabaseAdmin } = require('./supabaseClient')

async function listRoles() {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.from('roles').select('id, name').order('name', { ascending: true })
}

async function roleExists(roleId) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.from('roles').select('id').eq('id', roleId).maybeSingle()
}

module.exports = {
  listRoles,
  roleExists
}
