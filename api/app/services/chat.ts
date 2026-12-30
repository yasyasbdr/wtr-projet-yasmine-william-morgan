import type { Server, Socket } from 'socket.io'
import type { Ack } from '#services/room'
import { countMessage, sendDashboard } from '#services/dashboard'

const MAX_LENGTH = 500

// Vérifications communes au message public et au message privé : null si tout va bien
function checkText(text: unknown) {
  if (typeof text !== 'string' || text.trim() === '') return 'message vide'
  if (text.length > MAX_LENGTH) return `message trop long (${MAX_LENGTH} caractères au maximum)`
  return null
}

export function registerChatHandlers(io: Server, socket: Socket) {
  // L'identité vient du serveur (socket.data), jamais du client
  const me = () => ({ id: socket.data.userId as number, name: socket.data.name as string })

  // cours, slide 57 (chat) et slide 64 (room:message envoyé à une seule room)
  socket.on('chat:message', (payload: { gameId: number; text: string }, ack: Ack) => {
    if (typeof ack !== 'function') return
    // ?? {} : un client modifié pourrait envoyer null, la déstructuration planterait
    const { gameId, text } = payload ?? {}

    // Piège 8 : on n'écrit que dans une partie rejointe. Un joueur exclu
    // en a été retiré (C4), il ne peut donc plus écrire.
    const room = 'game:' + gameId
    if (!socket.rooms.has(room)) {
      return ack({ ok: false, reason: "tu n'es pas dans cette partie" })
    }
    const problem = checkText(text)
    if (problem) return ack({ ok: false, reason: problem })

    // io.to et pas socket.to : l'expéditeur reçoit aussi son message,
    // il s'affiche donc dans le même ordre pour tout le monde
    io.to(room).emit('chat:message', {
      gameId,
      from: me(),
      text: text.trim(),
      sentAt: new Date().toISOString(),
    })
    ack({ ok: true })

    countMessage(gameId)
    sendDashboard(io)
  })

  // Bonus « en train d'écrire » : le client prévient au début et à la fin de sa frappe
  socket.on('chat:typing', (payload: { gameId: number; typing: boolean }, ack: Ack) => {
    if (typeof ack !== 'function') return
    const { gameId, typing } = payload ?? {}
    const room = 'game:' + gameId
    if (!socket.rooms.has(room)) {
      return ack({ ok: false, reason: "tu n'es pas dans cette partie" })
    }

    // cours, slide 65 : socket.to envoie à tous les membres sauf soi.
    // except retire en plus mes autres onglets : je ne me vois pas écrire moi-même.
    socket
      .to(room)
      .except('user:' + socket.data.userId)
      .emit('chat:typing', { gameId, user: me(), typing: typing === true })
    ack({ ok: true })
  })

  // Bonus « messages privés »
  socket.on(
    'chat:private',
    async (payload: { gameId: number; toUserId: number; text: string }, ack: Ack) => {
      if (typeof ack !== 'function') return
      const { gameId, toUserId, text } = payload ?? {}
      const room = 'game:' + gameId
      if (!socket.rooms.has(room)) {
        return ack({ ok: false, reason: "tu n'es pas dans cette partie" })
      }
      if (toUserId === socket.data.userId) {
        return ack({ ok: false, reason: "tu ne peux pas t'écrire à toi-même" })
      }
      const problem = checkText(text)
      if (problem) return ack({ ok: false, reason: problem })

      // Le destinataire doit être dans la même partie : on n'écrit pas à n'importe qui
      const sockets = await io.in(room).fetchSockets()
      const recipient = sockets.find((s) => s.data.userId === toUserId)
      if (!recipient) {
        return ack({ ok: false, reason: "ce joueur n'est pas dans la partie" })
      }

      // cours, slide 59, mais vers la room user:<id> : tous les onglets du destinataire.
      // Aussi vers user:<moi> : la slide 60 rappelle que io.to(id) ne renvoie rien
      // à l'expéditeur. Ainsi tous ses onglets l'affichent, sans ajout local.
      io.to('user:' + toUserId)
        .to('user:' + socket.data.userId)
        .emit('chat:private', {
          gameId,
          from: me(),
          to: { id: toUserId, name: recipient.data.name },
          text: text.trim(),
          sentAt: new Date().toISOString(),
        })
      ack({ ok: true })

      countMessage(gameId)
      sendDashboard(io)
    }
  )
}
