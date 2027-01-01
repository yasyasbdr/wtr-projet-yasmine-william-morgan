/*
|--------------------------------------------------------------------------
| socket.io
|--------------------------------------------------------------------------
|
| Préchargé seulement pour l'environnement "web" (voir adonisrc.ts) :
| les commandes ace n'ont pas de serveur HTTP sur lequel se brancher.
|
*/

import { ServerResponse } from 'node:http'
import { Server } from 'socket.io'
import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import server from '@adonisjs/core/services/server'
import User from '#models/user'
import { registerRoomHandlers } from '#services/room'
import { registerChatHandlers } from '#services/chat'
import { registerModerationHandlers } from '#services/moderation'
import { sendDashboard } from '#services/dashboard'

// Exporté pour que le chat, le coup et la modération puissent émettre
export let io: Server

// app.ready : le serveur HTTP d'Adonis écoute déjà, getNodeServer() le renvoie
app.ready(() => {
  // cours, slide 50 : socket.io se branche sur le serveur HTTP existant
  io = new Server(server.getNodeServer(), {
    // Pas de cors : le navigateur ne voit qu'une origine (proxy Vite ou nginx).
    // Seulement le WebSocket : par défaut socket.io commence en long polling, interdit par le sujet.
    transports: ['websocket'],
  })

  // cours, slide 67 : le middleware s'exécute au handshake, avant "connection".
  // On lit le cookie de session d'Adonis au lieu d'un token : la connexion existe déjà.
  io.use(async (socket, next) => {
    const request = server.createRequest(socket.request, new ServerResponse(socket.request))
    const sessionId = request.cookie('adonis-session')
    const session = sessionId ? request.encryptedCookie(sessionId) : null
    const user = session?.auth_web ? await User.find(session.auth_web) : null
    if (!user) return next(new Error('unauthorized'))

    // L'identité vient du serveur, jamais de socket.id ni du client
    socket.data.userId = user.id
    // Lu une seule fois ici : le chat n'interroge pas la base à chaque message
    socket.data.name = user.fullName ?? user.email
    next()
  })

  io.on('connection', (socket) => {
    // Une room par utilisateur : elle regroupe tous ses onglets.
    // socket.id ne suffit pas (slide 59) : il change à chaque reconnexion.
    socket.join('user:' + socket.data.userId)
    logger.info('socket connecté : user %d', socket.data.userId)
    // Le nombre de connectés a peut-être changé
    sendDashboard(io)

    socket.on('disconnect', () => {
      logger.info('socket parti : user %d', socket.data.userId)
      // À "disconnect", le socket ne compte déjà plus : connectés et présents sont à jour
      sendDashboard(io)
    })

    // Un fichier par domaine : rejoindre, quitter, et savoir qui est là
    registerRoomHandlers(io, socket)
    registerChatHandlers(io, socket)
    registerModerationHandlers(io, socket)
  })
})
