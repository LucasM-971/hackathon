const parkingSessionModel = require('../Models/parkingSessionModel')
const profileModel = require('../Models/profileModel')
const vehicleModel = require('../Models/vehicleModel')
const { supabaseAdmin } = require('../Models/supabaseClient')

async function history(req, res) {
  if (!supabaseAdmin) {
    return res.status(500).send('SUPABASE_SERVICE_ROLE_KEY manquant dans .env')
  }

  const { data: sessionsData, error: sessionsError } = await parkingSessionModel.listParkingSessions({
    userId: req.user.id,
    isAdmin: req.user.roleName === 'admin'
  })

  if (sessionsError) {
    return res.status(500).send('Erreur lors du chargement de l’historique')
  }

  const sessionsRaw = sessionsData || []
  const userIds = [...new Set(sessionsRaw.map((session) => session.user_id).filter(Boolean))]
  const vehicleIds = [...new Set(sessionsRaw.map((session) => session.vehicle_id).filter(Boolean))]

  const [{ data: profilesData }, { data: vehiclesData }] = await Promise.all([
    profileModel.getProfilesByIds(userIds),
    vehicleModel.getVehiclesByIds(vehicleIds)
  ])

  const profilesById = new Map((profilesData || []).map((profile) => [profile.id, profile]))
  const vehiclesById = new Map((vehiclesData || []).map((vehicle) => [String(vehicle.id), vehicle]))

  const sessions = sessionsRaw.map((session) => {
    const profile = profilesById.get(session.user_id)
    const vehicle = vehiclesById.get(String(session.vehicle_id))

    const fullName = profile
      ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || profile.email || 'Utilisateur inconnu'
      : 'Utilisateur inconnu'

    const vehicleLabel = vehicle
      ? [vehicle.plate_number, vehicle.model].filter(Boolean).join(' • ') || 'Véhicule inconnu'
      : 'Véhicule inconnu'

    return {
      ...session,
      userLabel: fullName,
      vehicleLabel,
      statusLabel: session.status === 'parked' ? 'Garé' : 'Sorti'
    }
  })

  return res.render('pages/history', {
    title: 'Historique - MosiMap',
    useAdminSidebar: true,
    sessions,
    isAdmin: req.user.roleName === 'admin'
  })
}

module.exports = {
  history
}
