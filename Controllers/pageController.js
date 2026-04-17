function home(req, res) {
  res.render('pages/home', {
    title: 'MosiMap'
  })
}

function profile(req, res) {
  res.send('Profile page')
}

function settings(req, res) {
  res.send('Settings page')
}

function notFound(req, res) {
  res.status(404).send('404 Not Found')
}

module.exports = {
  home,
  profile,
  settings,
  notFound
}
