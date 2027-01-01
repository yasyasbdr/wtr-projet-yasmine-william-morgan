import type { Server, Socket } from 'socket.io'
import GameBan from '#models/game_ban'
import User from '#models/user'
import { sendDashboard } from '#services/dashboard'
import { sendMembers, type Ack } from '#services/room'

export function registerModerationHandlers(io: Server, socket: Socket) {
  socket.on('admin:kick', async (payload: { gameId: number; userId: number }, ack: Ack) => {
    if (typeof ack !== 'function') return
    const { gameId, userId } = payload ?? {}
    const room = 'game:' + gameId
    if (!socket.rooms.has(room)) {
      return ack({ ok: false, reason: "tu n'es pas dans cette partie" })
    }

    // Le bouton est caché aux joueurs, mais un client modifié peut envoyer l'événement
    const sender = await User.find(socket.data.userId)
    if (!sender?.isAdmin) return ack({ ok: false, reason: 'réservé aux administrateurs' })

    const sockets = await io.in(room).fetchSockets()
    if (!sockets.some((s) => s.data.userId === userId)) {
      return ack({ ok: false, reason: "ce joueur n'est pas dans la partie" })
    }
    const target = await User.find(userId)
    if (target?.isAdmin) {
      return ack({ ok: false, reason: 'un administrateur ne peut pas être exclu' })
    }

    // Enregistré d'abord : s'il recharge la page, room:join le refuse déjà
    await GameBan.create({ gameId, userId })
    // Quand le code de A sera là : await forfeit(gameId, userId)

    // user:<id> et pas socket.id : tous ses onglets sont prévenus, puis retirés de la partie
    io.to('user:' + userId).emit('room:kicked', { gameId })
    io.in('user:' + userId).socketsLeave(room)
    ack({ ok: true })

    await sendMembers(io, gameId)
    await sendDashboard(io)
  })
}
