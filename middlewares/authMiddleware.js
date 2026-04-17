const { supabase } = require('../Models/supabaseClient')
const profileModel = require('../Models/profileModel')

const AUTH_COOKIE_NAME = 'mosimap_access_token'
const ONE_DAY_MS = 24 * 60 * 60 * 1000

function parseCookies(req) {
  const cookieHeader = req.headers.cookie
  if (!cookieHeader) {
    return {}
  }

  return cookieHeader.split(';').reduce((acc, cookiePart) => {
    const [rawName, ...rawValue] = cookiePart.trim().split('=')
    if (!rawName) {
      return acc
    }

    acc[rawName] = decodeURIComponent(rawValue.join('='))
    return acc
  }, {})
}

function getNormalizedRoleName(profile) {
  const roleFromRelation = Array.isArray(profile?.roles)
    ? profile.roles[0]?.name
    : profile?.roles?.name

  const roleName = String(roleFromRelation || '').trim().toLowerCase()
  return roleName || 'user'
}

function setAuthCookie(res, accessToken) {
  res.cookie(AUTH_COOKIE_NAME, accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: ONE_DAY_MS
  })
}

function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  })
}

async function attachCurrentUser(req, res, next) {
  req.user = null

  const cookies = parseCookies(req)
  const accessToken = cookies[AUTH_COOKIE_NAME]

  if (accessToken) {
    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken)

    if (!authError && authData?.user) {
      const profileResult = await profileModel.getProfileByUserId(authData.user.id)
      const profile = profileResult.data
      const roleName = getNormalizedRoleName(profile)

      req.user = {
        id: authData.user.id,
        email: authData.user.email,
        firstname: profile?.firstname || authData.user.user_metadata?.firstname || '',
        lastname: profile?.lastname || authData.user.user_metadata?.lastname || '',
        roleName
      }
    } else {
      clearAuthCookie(res)
    }
  }

  res.locals.currentUser = req.user
  res.locals.isAdmin = req.user?.roleName === 'admin'
  res.locals.showLoginButton = !req.user && !['/login', '/signup'].includes(req.path)

  next()
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.redirect('/login')
  }

  if (req.user.roleName !== 'admin') {
    return res.status(403).send('Accès interdit')
  }

  next()
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect('/login')
  }

  next()
}

function requireAuthApi(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Connexion requise.'
    })
  }

  next()
}

module.exports = {
  AUTH_COOKIE_NAME,
  setAuthCookie,
  clearAuthCookie,
  getNormalizedRoleName,
  attachCurrentUser,
  requireAdmin,
  requireAuth,
  requireAuthApi
}
