const vehicleModel = require('../Models/vehicleModel')
const { supabaseAdmin } = require('../Models/supabaseClient')

async function listVehiclesPage(req, res) {
  if (!supabaseAdmin) {
    return res.status(500).send('SUPABASE_SERVICE_ROLE_KEY manquant dans .env')
  }

  const { data: vehicles, error } = await vehicleModel.listVehicles()

  if (error) {
    return res.status(500).send('Erreur lors du chargement des véhicules')
  }

  return res.render('pages/admin-vehicles', {
    title: 'Véhicules - Admin - MosiMap',
    useAdminSidebar: true,
    vehicles: vehicles || [],
    successMessage: req.query.success || null,
    errorMessage: req.query.error || null
  })
}

async function createVehicle(req, res) {
  const { plate_number, model } = req.body

  if (!plate_number || !model) {
    return res.redirect('/admin/vehicles?error=Plaque+et+modèle+requis')
  }

  const result = await vehicleModel.createVehicle({
    plate_number: String(plate_number).trim().toUpperCase(),
    model: String(model).trim()
  })

  if (result.error) {
    return res.redirect(`/admin/vehicles?error=${encodeURIComponent(result.error.message)}`)
  }

  return res.redirect('/admin/vehicles?success=Véhicule+ajouté')
}

async function updateVehicle(req, res) {
  const vehicleId = req.params.id
  const { plate_number, model } = req.body

  if (!vehicleId || !plate_number || !model) {
    return res.redirect('/admin/vehicles?error=Données+invalides')
  }

  const result = await vehicleModel.updateVehicleById(vehicleId, {
    plate_number: String(plate_number).trim().toUpperCase(),
    model: String(model).trim()
  })

  if (result.error) {
    return res.redirect(`/admin/vehicles?error=${encodeURIComponent(result.error.message)}`)
  }

  return res.redirect('/admin/vehicles?success=Véhicule+mis+à+jour')
}

async function deleteVehicle(req, res) {
  const vehicleId = req.params.id

  if (!vehicleId) {
    return res.redirect('/admin/vehicles?error=Véhicule+invalide')
  }

  const result = await vehicleModel.deleteVehicleById(vehicleId)

  if (result.error) {
    return res.redirect(`/admin/vehicles?error=${encodeURIComponent(result.error.message)}`)
  }

  return res.redirect('/admin/vehicles?success=Véhicule+supprimé')
}

module.exports = {
  listVehiclesPage,
  createVehicle,
  updateVehicle,
  deleteVehicle
}
