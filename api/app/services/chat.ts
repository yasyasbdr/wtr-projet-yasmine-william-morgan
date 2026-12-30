import type { Server, Socket } from 'socket.io'
import type { Ack } from '#services/room'
import { countMessage, sendDashboard } from '#services/dashboard'

const MAX_LENGTH = 500

export function registerChatHandlers(io: Server, socket: Socket) {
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
    if (typeof text !== 'string' || text.trim() === '') {
      return ack({ ok: false, reason: 'message vide' })
    }
    if (text.length > MAX_LENGTH) {
      return ack({ ok: false, reason: `message trop long (${MAX_LENGTH} caractères au maximum)` })
    }

    // io.to et pas socket.to : l'expéditeur reçoit aussi son message,
    // il s'affiche donc dans le même ordre pour tout le monde
    io.to(room).emit('chat:message', {
      gameId,
      // L'identité vient du serveur (socket.data), jamais du client
      from: { id: socket.data.userId, name: socket.data.name },
      text: text.trim(),
      sentAt: new Date().toISOString(),
    })
    ack({ ok: true })

    countMessage(gameId)
    sendDashboard(io)
  })
}
