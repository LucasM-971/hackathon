const { supabaseAdmin } = require('./supabaseClient')

async function listActiveSessions() {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin
    .from('parking_sessions')
    .select('id, vehicle_id, user_id, latitude_in, longitude_in, parked_at, status')
    .eq('status', 'parked')
    .order('parked_at', { ascending: false })
}

async function listParkingSessions({ userId, isAdmin }) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  let query = supabaseAdmin
    .from('parking_sessions')
    .select(
      'id, vehicle_id, user_id, latitude_in, longitude_in, parked_at, latitude_out, longitude_out, left_at, status, created_at'
    )
    .order('parked_at', { ascending: false })

  if (!isAdmin) {
    query = query.eq('user_id', userId)
  }

  return query
}

async function createParkingSession(payload) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin
    .from('parking_sessions')
    .insert(payload)
    .select('id, vehicle_id, user_id, latitude_in, longitude_in, parked_at, status')
    .single()
}

async function getLatestActiveSessionByUserId(userId) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin
    .from('parking_sessions')
    .select('id, vehicle_id, user_id, latitude_in, longitude_in, parked_at, status')
    .eq('user_id', userId)
    .eq('status', 'parked')
    .order('parked_at', { ascending: false })
    .limit(1)
}

async function endParkingSessionById(sessionId, payload) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin
    .from('parking_sessions')
    .update(payload)
    .eq('id', sessionId)
    .select('id, vehicle_id, user_id, latitude_in, longitude_in, parked_at, latitude_out, longitude_out, left_at, status')
    .single()
}

async function updateParkingSessionById(sessionId, payload) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin
    .from('parking_sessions')
    .update(payload)
    .eq('id', sessionId)
    .select('id, vehicle_id, user_id, latitude_in, longitude_in, parked_at, status')
    .single()
}

async function deleteParkingSessionsByUserId(userId) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.from('parking_sessions').delete().eq('user_id', userId)
}

module.exports = {
  listActiveSessions,
  listParkingSessions,
  createParkingSession,
  getLatestActiveSessionByUserId,
  endParkingSessionById,
  updateParkingSessionById,
  deleteParkingSessionsByUserId
}
