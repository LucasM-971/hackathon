const authModel = require('../Models/authModel')
const profileModel = require('../Models/profileModel')

async function showSettings(req, res) {
  const { data: profileData } = await profileModel.getProfileByUserId(req.user.id)

  return res.render('pages/settings', {
    title: 'Paramètres - MosiMap',
    useAdminSidebar: true,
    profile: profileData,
    successMessage: req.query.success || null,
    errorMessage: req.query.error || null
  })
}

async function updateProfile(req, res) {
  const { firstname, lastname, email } = req.body

  if (!firstname || !lastname || !email) {
    return res.redirect('/settings?error=Tous+les+champs+sont+requis')
  }

  const authUpdateResult = await authModel.updateAuthUserById(req.user.id, {
    firstname,
    lastname,
    email
  })

  if (authUpdateResult.error) {
    return res.redirect(`/settings?error=${encodeURIComponent(authUpdateResult.error.message)}`)
  }

  const profileUpdateResult = await profileModel.updateProfileByUserId(req.user.id, {
    firstname,
    lastname,
    email
  })

  if (profileUpdateResult.error) {
    return res.redirect(`/settings?error=${encodeURIComponent(profileUpdateResult.error.message)}`)
  }

  return res.redirect('/settings?success=Profil+mis+à+jour')
}

async function updatePassword(req, res) {
  const { password, passwordConfirm } = req.body

  if (!password || !passwordConfirm) {
    return res.redirect('/settings?error=Mot+de+passe+et+confirmation+requis')
  }

  if (String(password).length < 8) {
    return res.redirect('/settings?error=Le+mot+de+passe+doit+contenir+au+moins+8+caractères')
  }

  if (password !== passwordConfirm) {
    return res.redirect('/settings?error=La+confirmation+du+mot+de+passe+est+incorrecte')
  }

  const passwordUpdateResult = await authModel.updatePasswordByUserId(req.user.id, password)

  if (passwordUpdateResult.error) {
    return res.redirect(`/settings?error=${encodeURIComponent(passwordUpdateResult.error.message)}`)
  }

  return res.redirect('/settings?success=Mot+de+passe+mis+à+jour')
}

module.exports = {
  showSettings,
  updateProfile,
  updatePassword
}
