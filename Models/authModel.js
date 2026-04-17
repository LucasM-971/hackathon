const { supabase, supabaseAdmin } = require('./supabaseClient')

async function signInWithPassword({ email, password }) {
  return supabase.auth.signInWithPassword({ email, password })
}

async function createUser({ firstname, lastname, email, password }) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      firstname,
      lastname,
      full_name: `${firstname} ${lastname}`
    }
  })
}

async function updateAuthUserById(userId, { firstname, lastname, email }) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.auth.admin.updateUserById(userId, {
    email,
    user_metadata: {
      firstname,
      lastname,
      full_name: `${firstname} ${lastname}`
    }
  })
}

async function updatePasswordByUserId(userId, password) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.auth.admin.updateUserById(userId, {
    password
  })
}

async function deleteAuthUserById(userId) {
  if (!supabaseAdmin) {
    return { data: null, error: new Error('SUPABASE_SERVICE_ROLE_KEY manquant') }
  }

  return supabaseAdmin.auth.admin.deleteUser(userId)
}

module.exports = {
  signInWithPassword,
  createUser,
  updateAuthUserById,
  updatePasswordByUserId,
  deleteAuthUserById
}
