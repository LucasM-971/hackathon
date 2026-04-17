const authModel = require('../Models/authModel')
const profileModel = require('../Models/profileModel')
const roleModel = require('../Models/roleModel')
const vehicleModel = require('../Models/vehicleModel')
const parkingSessionModel = require('../Models/parkingSessionModel')
const { supabaseAdmin } = require('../Models/supabaseClient')

async function dashboard(req, res) {
  if (!supabaseAdmin) {
    return res.status(500).send('SUPABASE_SERVICE_ROLE_KEY manquant dans .env')
  }

  const rawSearch = typeof req.query.search === 'string' ? req.query.search : ''
  const search = rawSearch.trim().toLowerCase()

  const [{ data: usersData, error: usersError }, { data: rolesData, error: rolesError }] =
    await Promise.all([profileModel.listProfilesWithRoles(), roleModel.listRoles()])

  if (usersError || rolesError) {
    return res.status(500).send('Erreur lors du chargement du dashboard admin')
  }

  const users = (usersData || []).map((user) => ({
    ...user,
    roleName: user.roles?.name || 'user'
  }))

  const filteredUsers = search
    ? users.filter((user) => {
        const line = `${user.firstname} ${user.lastname} ${user.email} ${user.roleName}`.toLowerCase()
        return line.includes(search)
      })
    : users

  return res.render('pages/admin-dashboard', {
    title: 'Dashboard admin - MosiMap',
    useAdminSidebar: true,
    users: filteredUsers,
    roles: rolesData || [],
    search: rawSearch,
    successMessage: req.query.success || null,
    errorMessage: req.query.error || null
  })
}

async function activeSessionsMap(req, res) {
  if (!supabaseAdmin) {
    return res.status(500).send('SUPABASE_SERVICE_ROLE_KEY manquant dans .env')
  }

  const { data: sessionsData, error: sessionsError } = await parkingSessionModel.listActiveSessions()

  if (sessionsError) {
    return res.status(500).send('Erreur lors du chargement des sessions actives')
  }

  const sessionsRaw = (sessionsData || []).filter((session) => {
    return Number.isFinite(Number(session.latitude_in)) && Number.isFinite(Number(session.longitude_in))
  })

  const userIds = [...new Set(sessionsRaw.map((session) => session.user_id).filter(Boolean))]
  const vehicleIds = [...new Set(sessionsRaw.map((session) => session.vehicle_id).filter(Boolean))]

  const [{ data: profilesData }, { data: vehiclesData }] = await Promise.all([
    profileModel.getProfilesByIds(userIds),
    vehicleModel.getVehiclesByIds(vehicleIds)
  ])

  const profilesById = new Map((profilesData || []).map((profile) => [profile.id, profile]))
  const vehiclesById = new Map((vehiclesData || []).map((vehicle) => [String(vehicle.id), vehicle]))

  const activeSessions = sessionsRaw.map((session) => {
    const profile = profilesById.get(session.user_id)
    const vehicle = vehiclesById.get(String(session.vehicle_id))

    const userLabel = profile
      ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || profile.email || 'Utilisateur inconnu'
      : 'Utilisateur inconnu'

    const vehicleLabel = vehicle
      ? [vehicle.plate_number, vehicle.model].filter(Boolean).join(' • ') || 'Véhicule inconnu'
      : 'Véhicule inconnu'

    return {
      id: session.id,
      userLabel,
      vehicleLabel,
      parkedAt: session.parked_at,
      latitude: Number(session.latitude_in),
      longitude: Number(session.longitude_in)
    }
  })

  return res.render('pages/admin-active-sessions-map', {
    title: 'Carte des sessions actives - MosiMap',
    useAdminSidebar: true,
    activeSessions
  })
}

async function updateUser(req, res) {
  if (!supabaseAdmin) {
    return res.redirect('/admin/dashboard?error=Configuration+admin+manquante')
  }

  const userId = req.params.id
  const { firstname, lastname, email, role_id, search = '' } = req.body
  const roleId = Number(role_id)

  if (!firstname || !lastname || !email || !Number.isInteger(roleId)) {
    return res.redirect(`/admin/dashboard?error=Champs+invalides&search=${encodeURIComponent(search)}`)
  }

  const roleExistsResult = await roleModel.roleExists(roleId)

  if (roleExistsResult.error || !roleExistsResult.data) {
    return res.redirect(`/admin/dashboard?error=Rôle+invalide&search=${encodeURIComponent(search)}`)
  }

  const authUpdateResult = await authModel.updateAuthUserById(userId, {
    firstname,
    lastname,
    email
  })

  if (authUpdateResult.error) {
    return res.redirect(
      `/admin/dashboard?error=${encodeURIComponent(authUpdateResult.error.message)}&search=${encodeURIComponent(search)}`
    )
  }

  const profileUpdateResult = await profileModel.updateProfileByUserId(userId, {
    firstname,
    lastname,
    email,
    role_id: roleId
  })

  if (profileUpdateResult.error) {
    return res.redirect(
      `/admin/dashboard?error=${encodeURIComponent(profileUpdateResult.error.message)}&search=${encodeURIComponent(search)}`
    )
  }

  return res.redirect(`/admin/dashboard?success=Utilisateur+mis+à+jour&search=${encodeURIComponent(search)}`)
}

async function deleteUser(req, res) {
  if (!supabaseAdmin) {
    return res.redirect('/admin/dashboard?error=Configuration+admin+manquante')
  }

  const userId = req.params.id
  const search = typeof req.body?.search === 'string' ? req.body.search : ''

  if (!userId) {
    return res.redirect(`/admin/dashboard?error=Utilisateur+invalide&search=${encodeURIComponent(search)}`)
  }

  if (String(req.user?.id) === String(userId)) {
    return res.redirect(`/admin/dashboard?error=Vous+ne+pouvez+pas+supprimer+votre+propre+compte&search=${encodeURIComponent(search)}`)
  }

  const parkingDeleteResult = await parkingSessionModel.deleteParkingSessionsByUserId(userId)

  if (parkingDeleteResult.error) {
    return res.redirect(
      `/admin/dashboard?error=${encodeURIComponent(parkingDeleteResult.error.message)}&search=${encodeURIComponent(search)}`
    )
  }

  const authDeleteResult = await authModel.deleteAuthUserById(userId)

  if (authDeleteResult.error) {
    return res.redirect(
      `/admin/dashboard?error=${encodeURIComponent(authDeleteResult.error.message)}&search=${encodeURIComponent(search)}`
    )
  }

  return res.redirect(`/admin/dashboard?success=Utilisateur+supprimé&search=${encodeURIComponent(search)}`)
}

module.exports = {
  dashboard,
  activeSessionsMap,
  updateUser,
  deleteUser
}
