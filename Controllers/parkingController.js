const parkingSessionModel = require('../Models/parkingSessionModel')
const vehicleModel = require('../Models/vehicleModel')
const { supabaseAdmin } = require('../Models/supabaseClient')

function canUseParkingFeatures(roleName) {
  const normalized = String(roleName || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  return ['admin', 'employee', 'employe'].includes(normalized)
}

async function getVehicles(req, res) {
  if (!canUseParkingFeatures(req.user?.roleName)) {
    return res.status(403).json({
      success: false,
      message: 'Vous devez être employé.'
    })
  }

  if (!supabaseAdmin) {
    return res.status(500).json({
      success: false,
      message: 'Configuration serveur incomplète.'
    })
  }

  const { data: vehicles, error } = await vehicleModel.listVehicles()

  if (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }

  return res.status(200).json({
    success: true,
    vehicles: vehicles || []
  })
}

async function startParking(req, res) {
  if (!canUseParkingFeatures(req.user?.roleName)) {
    return res.status(403).json({
      success: false,
      message: 'Vous devez être employé.'
    })
  }

  if (!supabaseAdmin) {
    return res.status(500).json({
      success: false,
      message: 'Configuration serveur incomplète.'
    })
  }

  const { latitude, longitude, vehicleId } = req.body
  const parsedLatitude = Number(latitude)
  const parsedLongitude = Number(longitude)
  const normalizedVehicleId =
    typeof vehicleId === 'string' || typeof vehicleId === 'number'
      ? String(vehicleId).trim()
      : ''

  if (!Number.isFinite(parsedLatitude) || !Number.isFinite(parsedLongitude) || !normalizedVehicleId) {
    return res.status(400).json({
      success: false,
      message: 'Données invalides.'
    })
  }

  const { data: vehicle, error: vehicleError } = await vehicleModel.getVehicleById(normalizedVehicleId)

  if (vehicleError) {
    return res.status(500).json({
      success: false,
      message: vehicleError.message
    })
  }

  if (!vehicle) {
    return res.status(404).json({
      success: false,
      message: 'Véhicule introuvable.'
    })
  }

  const parkedAt = new Date().toISOString()

  const { data: session, error: parkingError } = await parkingSessionModel.createParkingSession({
    vehicle_id: normalizedVehicleId,
    latitude_in: parsedLatitude,
    longitude_in: parsedLongitude,
    parked_at: parkedAt,
    status: 'parked',
    user_id: req.user.id
  })

  if (parkingError) {
    if (/invalid input syntax for type integer/i.test(parkingError.message || '')) {
      return res.status(500).json({
        success: false,
        message:
          'Schéma incompatible: parking_sessions.user_id attend un entier alors que l’utilisateur connecté est un UUID. Il faut migrer user_id en UUID.'
      })
    }

    return res.status(500).json({
      success: false,
      message: parkingError.message
    })
  }

  return res.status(201).json({
    success: true,
    message: 'Parking enregistré.',
    data: session
  })
}

async function getActiveParking(req, res) {
  if (!supabaseAdmin) {
    return res.status(500).json({
      success: false,
      message: 'Configuration serveur incomplète.'
    })
  }

  const { data: sessions, error } = await parkingSessionModel.getLatestActiveSessionByUserId(req.user.id)

  if (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }

  return res.status(200).json({
    success: true,
    session: sessions?.[0] || null
  })
}

async function updateActiveParkingLocation(req, res) {
  if (!supabaseAdmin) {
    return res.status(500).json({
      success: false,
      message: 'Configuration serveur incomplète.'
    })
  }

  const parsedLatitude = Number(req.body?.latitude)
  const parsedLongitude = Number(req.body?.longitude)

  if (!Number.isFinite(parsedLatitude) || !Number.isFinite(parsedLongitude)) {
    return res.status(400).json({
      success: false,
      message: 'Coordonnées invalides.'
    })
  }

  const { data: sessions, error: activeSessionError } = await parkingSessionModel.getLatestActiveSessionByUserId(
    req.user.id
  )

  if (activeSessionError) {
    return res.status(500).json({
      success: false,
      message: activeSessionError.message
    })
  }

  const activeSession = sessions?.[0]

  if (!activeSession) {
    return res.status(404).json({
      success: false,
      message: 'Aucune session active à mettre à jour.'
    })
  }

  const { data: session, error: updateError } = await parkingSessionModel.updateParkingSessionById(activeSession.id, {
    latitude_in: parsedLatitude,
    longitude_in: parsedLongitude
  })

  if (updateError) {
    return res.status(500).json({
      success: false,
      message: updateError.message
    })
  }

  return res.status(200).json({
    success: true,
    message: 'Position mise à jour.',
    data: session
  })
}

async function endParking(req, res) {
  if (!supabaseAdmin) {
    return res.status(500).json({
      success: false,
      message: 'Configuration serveur incomplète.'
    })
  }

  const parsedLatitude = Number(req.body?.latitude)
  const parsedLongitude = Number(req.body?.longitude)

  const { data: sessions, error: activeSessionError } = await parkingSessionModel.getLatestActiveSessionByUserId(
    req.user.id
  )

  if (activeSessionError) {
    return res.status(500).json({
      success: false,
      message: activeSessionError.message
    })
  }

  const activeSession = sessions?.[0]

  if (!activeSession) {
    return res.status(404).json({
      success: false,
      message: 'Aucune session active à terminer.'
    })
  }

  const updatePayload = {
    left_at: new Date().toISOString(),
    status: 'left'
  }

  if (Number.isFinite(parsedLatitude) && Number.isFinite(parsedLongitude)) {
    updatePayload.latitude_out = parsedLatitude
    updatePayload.longitude_out = parsedLongitude
  }

  const { data: session, error: endError } = await parkingSessionModel.endParkingSessionById(
    activeSession.id,
    updatePayload
  )

  if (endError) {
    return res.status(500).json({
      success: false,
      message: endError.message
    })
  }

  return res.status(200).json({
    success: true,
    message: 'Session terminée.',
    data: session
  })
}

module.exports = {
  getVehicles,
  startParking,
  getActiveParking,
  updateActiveParkingLocation,
  endParking
}
