const { supabaseAdmin } = require('./supabaseClient')

async function getProfileByUserId(userId) {
  if (!supabaseAdmin || !userId) {
    return { data: null, error: null }
  }

  return supabaseAdmin
    .from('profiles')
    .select('id, firstname, lastname, email, role_id, roles(name)')
    .eq('id', userId)
    .maybeSingle()
}

async function listProfilesWithRoles() {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin
    .from('profiles')
    .select('id, firstname, lastname, email, role_id, created_at, roles(name)')
    .order('created_at', { ascending: false })
}

async function getProfilesByIds(userIds = []) {
  if (!supabaseAdmin || userIds.length === 0) {
    return { data: [], error: null }
  }

  return supabaseAdmin.from('profiles').select('id, firstname, lastname, email').in('id', userIds)
}

async function updateProfileByUserId(userId, payload) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.from('profiles').update(payload).eq('id', userId)
}

module.exports = {
  getProfileByUserId,
  listProfilesWithRoles,
  getProfilesByIds,
  updateProfileByUserId
}
