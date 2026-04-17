const authModel = require('../Models/authModel')
const profileModel = require('../Models/profileModel')
const { supabaseAdmin } = require('../Models/supabaseClient')
const {
  setAuthCookie,
  clearAuthCookie,
  getNormalizedRoleName
} = require('../middlewares/authMiddleware')

function showLogin(req, res) {
  if (req.user?.roleName === 'admin') {
    return res.redirect('/admin/dashboard')
  }

  if (req.user) {
    return res.redirect('/')
  }

  res.render('pages/login', {
    title: 'Connexion - MosiMap',
    errorMessage: null,
    successMessage: req.query.signup === 'ok' ? 'Compte créé. Tu peux te connecter.' : null
  })
}

function showSignup(req, res) {
  if (req.user) {
    return res.redirect('/')
  }

  res.render('pages/signup', {
    title: 'Inscription - MosiMap',
    errorMessage: null,
    successMessage: null
  })
}

async function signup(req, res) {
  const { firstname, lastname, email, password } = req.body

  if (!firstname || !lastname || !email || !password) {
    return res.status(400).render('pages/signup', {
      title: 'Inscription - MosiMap',
      errorMessage: 'Tous les champs sont requis.',
      successMessage: null
    })
  }

  if (String(password).length < 8) {
    return res.status(400).render('pages/signup', {
      title: 'Inscription - MosiMap',
      errorMessage: 'Le mot de passe doit contenir au moins 8 caractères.',
      successMessage: null
    })
  }

  if (!supabaseAdmin) {
    return res.status(500).render('pages/signup', {
      title: 'Inscription - MosiMap',
      errorMessage:
        'Configuration manquante: ajoute SUPABASE_SERVICE_ROLE_KEY dans .env pour désactiver la confirmation email.',
      successMessage: null
    })
  }

  const { error } = await authModel.createUser({ firstname, lastname, email, password })

  if (error) {
    return res.status(400).render('pages/signup', {
      title: 'Inscription - MosiMap',
      errorMessage: error.message,
      successMessage: null
    })
  }

  return res.redirect('/login?signup=ok')
}

async function login(req, res) {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).render('pages/login', {
      title: 'Connexion - MosiMap',
      errorMessage: 'Email et mot de passe requis.'
    })
  }

  const { data, error } = await authModel.signInWithPassword({ email, password })

  if (error) {
    return res.status(401).render('pages/login', {
      title: 'Connexion - MosiMap',
      errorMessage: 'Identifiants invalides.'
    })
  }

  const accessToken = data?.session?.access_token

  if (!accessToken) {
    return res.status(500).render('pages/login', {
      title: 'Connexion - MosiMap',
      errorMessage: 'Session invalide. Réessaie.'
    })
  }

  setAuthCookie(res, accessToken)

  const userId = data?.user?.id
  const profileResult = await profileModel.getProfileByUserId(userId)
  const roleName = getNormalizedRoleName(profileResult.data)

  if (roleName === 'admin') {
    return res.redirect('/admin/dashboard')
  }

  return res.redirect('/')
}

function logout(req, res) {
  clearAuthCookie(res)
  return res.redirect('/login')
}

module.exports = {
  showLogin,
  showSignup,
  signup,
  login,
  logout
}
