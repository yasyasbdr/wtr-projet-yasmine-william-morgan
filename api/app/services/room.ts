import type { Server, Socket } from 'socket.io'
import User from '#models/user'
import { isBanned } from '#services/bans'
import { sendDashboard } from '#services/dashboard'

// Contrat entre nous trois : toute action WebSocket reçoit cette réponse
export type Ack = (reply: { ok: true } | { ok: false; reason: string }) => void

// Le plus grand entier de PostgreSQL : au-delà, la requête échoue et arrête l'API
const MAX_GAME_ID = 2_147_483_647

// Envoie à toute la room la liste des présents : le client l'affiche telle quelle
export async function sendMembers(io: Server, gameId: number) {
  const room = 'game:' + gameId
  const sockets = await io.in(room).fetchSockets()
  // Un Set : un joueur ouvert dans deux onglets n'apparaît qu'une fois
  const ids = [...new Set(sockets.map((s) => s.data.userId as number))]
  // Triés par id : la liste ne change pas d'ordre à chaque mise à jour
  const users = await User.query().whereIn('id', ids).orderBy('id')
  const members = users.map((u) => ({ id: u.id, name: u.fullName ?? u.email }))
  io.to(room).emit('room:members', { gameId, members })
}

export function registerRoomHandlers(io: Server, socket: Socket) {
  // cours, slide 64
  socket.on('room:join', async (gameId: number, ack: Ack) => {
    // Un client modifié qui n'envoie pas d'ack ne doit pas faire planter le serveur
    if (typeof ack !== 'function') return
    // Tant que la table games de A n'existe pas, on vérifie seulement la forme
    if (!Number.isInteger(gameId) || gameId <= 0 || gameId > MAX_GAME_ID) {
      return ack({ ok: false, reason: 'partie inconnue' })
    }
    if (await isBanned(gameId, socket.data.userId)) {
      return ack({ ok: false, reason: 'tu as été exclu de cette partie' })
    }

    await socket.join('game:' + gameId)
    ack({ ok: true })
    await sendMembers(io, gameId)
    await sendDashboard(io)
  })

  socket.on('room:leave', async (gameId: number, ack: Ack) => {
    if (typeof ack !== 'function') return
    const room = 'game:' + gameId
    if (!socket.rooms.has(room)) {
      return ack({ ok: false, reason: "tu n'es pas dans cette partie" })
    }

    await socket.leave(room)
    ack({ ok: true })
    await sendMembers(io, gameId)
    await sendDashboard(io)
  })

  // Onglet fermé ou réseau coupé. On écoute "disconnecting" et pas "disconnect" :
  // à "disconnect", socket.rooms est déjà vide et on ne saurait plus quelles rooms prévenir.
  socket.on('disconnecting', async () => {
    // Copie : on modifie socket.rooms pendant la boucle
    for (const room of [...socket.rooms]) {
      if (!room.startsWith('game:')) continue
      // Le socket est encore dans la room : on le retire avant de compter les présents
      await socket.leave(room)
      await sendMembers(io, Number(room.slice('game:'.length)))
    }
  })
}
