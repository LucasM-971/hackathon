const { supabaseAdmin } = require('./supabaseClient')

async function listVehicles() {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.from('vehicles').select('id, plate_number, model').order('id', { ascending: true })
}

async function getVehicleById(vehicleId) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.from('vehicles').select('id').eq('id', vehicleId).maybeSingle()
}

async function getVehiclesByIds(vehicleIds = []) {
  if (!supabaseAdmin || vehicleIds.length === 0) {
    return { data: [], error: null }
  }

  return supabaseAdmin.from('vehicles').select('id, plate_number, model').in('id', vehicleIds)
}

async function createVehicle(payload) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.from('vehicles').insert(payload)
}

async function updateVehicleById(vehicleId, payload) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.from('vehicles').update(payload).eq('id', vehicleId)
}

async function deleteVehicleById(vehicleId) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.from('vehicles').delete().eq('id', vehicleId)
}

module.exports = {
  listVehicles,
  getVehicleById,
  getVehiclesByIds,
  createVehicle,
  updateVehicleById,
  deleteVehicleById
}
