require('dotenv').config()

const express = require('express')
const path = require('path')
const expressLayouts = require('express-ejs-layouts')
const routes = require('./routes')
const { attachCurrentUser } = require('./middlewares/authMiddleware')

const app = express()
const PORT = Number(process.env.PORT) || 3000

app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.use(express.static(path.join(__dirname, 'public')))
app.use('/css', express.static(path.join(__dirname, 'Views', 'css')))

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'Views'))

app.use(expressLayouts)
app.set('layout', 'layouts/main')
app.use(attachCurrentUser)

app.use(routes)

function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`)
  })

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const fallbackPort = port + 1
      console.warn(`Port ${port} déjà utilisé. Tentative sur ${fallbackPort}...`)
      startServer(fallbackPort)
      return
    }

    console.error('Erreur serveur:', error)
    process.exit(1)
  })
}

startServer(PORT)